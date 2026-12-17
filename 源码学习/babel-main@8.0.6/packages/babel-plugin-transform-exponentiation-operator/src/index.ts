import { declare } from "@babel/helper-plugin-utils";
import type { types as t, Scope } from "@babel/core";

// 测试「幂运算符降级」（ES2016 语法，旧引擎无 ** 与 **=）。
// 五个场景（对照源码两 visitor + maybeMemoize 三分支）：
// 1) 二元形式：a ** b -> Math.pow(a, b)（直接替换，最简单）
// 2) 标识符赋值：num **= 2 -> num = Math.pow(num, 2)（左侧无副作用，直通）
// 3) 成员赋值（对象非静态）：reader.x **= 2 ->
//    var _reader; (_reader = reader).x = Math.pow(_reader.x, 2)
//    （对象只求值一次：scope.push 提升临时变量声明到作用域顶部）
// 4) 成员赋值（对象+键都非静态）：obj[key()] **= 2 -> 双临时变量
// 5) 函数参数默认值里的 **=（参数是 Pattern，不能注入临时变量）->
//    包 IIFE：(_ref => ...)()
const code = `
// 1) 二元
var r = 2 ** 3;

// 2) 标识符赋值
var num = 4;
num **= 2;

// 3) 成员赋值（对象带副作用风险，需 memoize）
// 对象带副作用风险取值可能会触发 getter，多次取值结果可能不同，需 memoize
reader.x **= 2;

// 4) 对象与键都需要 memoize
obj[key()] **= 2;

// 5) 参数位置：无法注入临时变量 -> IIFE
function fn(a, b = a.b.c **= 2) {
  return b;
}
`;

// var _reader, _obj, _key;
// // 1) 二元
// var r = Math.pow(2, 3);

// // 2) 标识符赋值
// var num = 4;
// num = Math.pow(num, 2);

// // 3) 成员赋值（对象带副作用风险，需 memoize）
// (_reader = reader).x = Math.pow(_reader.x, 2);

// // 4) 对象与键都需要 memoize
// (_obj = obj)[_key = key()] = Math.pow(_obj[_key], 2);

// // 5) 参数位置：无法注入临时变量 -> IIFE
// function fn(a, b = (_a$b => (_a$b = a.b).c = Math.pow(_a$b.c, 2))()) {
//   return b;
// }



export default declare(api => {
  api.assertVersion(REQUIRED_VERSION("^7.0.0-0 || ^8.0.0"));

  const { types: t, template } = api;

  // 组装 Math.pow(left, right) —— 本插件的"降级目标形态"。
  function build(left: t.Expression, right: t.Expression) {

    // 构造一个函数调用 AST 节点: 类型为 CallExpression
    return t.callExpression(
      // 构造一个成员表达式节点: 类型为 MemberExpression
      //  -- Math.pow
      t.memberExpression(t.identifier("Math"), t.identifier("pow")),
      //  -- 参数列表: [left, right]
      [left, right],
    );
  }

  /**
   *  对表达式节点做求值一次化（memoize）：
   *    -- render --> _render = render
   * 
   *  - 返回值:
   *     -- assign: 赋值表达式左侧（LHS）
   *         ---> 对应 _render = render
   *     -- ref: 赋值表达式右侧（RHS）
   *         ---> 对应 _render, 后面使用 memoize 的这个 ref
   */
  function maybeMemoize<T extends t.Expression | t.Super>(
    node: T,
    scope: Scope,
  ) {
    // 分支①：静态表达式（无副作用、可安全读两次）。
    // isStatic 认：标识符（局部/全局）、this、super、字面量……
    // 不需要临时变量，但 assign 和 ref 仍是两个节点——
    // 同一表达式在树上要出现两次（写入 + 读取），必须 cloneNode（老规矩）。
    if (scope.isStatic(node)) {
      return { assign: node, ref: t.cloneNode(node) };
    }

    // 分支②：身处"解构模式"位置（函数参数默认值等）。
    // 参数列表里没有语句空间，var _t = x 注入不进去 → 交白卷。
    // 调用方（AssignmentExpression visitor）收到 null 后改包 IIFE。
    if (scope.path.isPattern()) {
      // We cannot inject a temp var in function arguments. 我们无法在函数参数中注入临时变量
      return null;
    }

    // 分支③：带副作用 → 走完整 memoize：
    //   基于节点内容生成不冲突的临时名（
    const id = scope.generateUidIdentifierBasedOnNode(node);

    // scope.push({ id })：把 `var _obj;` 声明注入当前作用域体首
    //   （自动找最近函数/程序作用域；多次 push 合并成一条声明——
    //    实测输出的 var _reader, _obj, _key; 就是这么来的）
    scope.push({ id });
    return {
      // assign = "(_obj = obj)"：链式赋值表达式，求值即暂存、值即原对象，
      // 所以能直接当成员访问的 object 用：(_obj = obj).x = …
      assign: t.assignmentExpression(
        "=",
        t.cloneNode(id),
        // This is not t.Super, because otherwise the .isStatic check above 这不是t.Super，否则上面的.isStatic检查将失效
        // would have returned true. 本会返回true
        node as t.Expression,
      ),
      // ref = "_obj"：之后所有读取都用临时变量（两处出现，cloneNode）
      ref: t.cloneNode(id),
    };
  }

  return {
    name: "transform-exponentiation-operator",

    visitor: {
      /**
       * 赋值表达式的 AST 节点 —— 所有“把右值赋给左值”的表达式形态，注意是表达式不是语句
       *  - e.g: var a = 1; 整体是 ExpressionStatement，里面的 a = 1 才是 AssignmentExpression
       * 
       *  {
       *   "type": "AssignmentExpression",
       *   // 操作符: =、**=、+=、-=、*=、/=、%=、**=、<<=、>>=、>>>=、|=、^=、&=、||=、&&=、??=
       *   "operator": "**=",
       *   // 左侧: 合法节点 Identifier、MemberExpression、Computed、Pattern 等
       *   "left": {
       *     "type": "Identifier",
       *     "name": "a"
       *   },
       *   // 右侧: 合法节点 Expression
       *   "right": {
       *     "type": "Literal",
       *     "value": 1,
       *     "raw": "1"
       *   }
       *  }
       */
      AssignmentExpression(path) {
        // 解构
        //  node: AssignmentExpression 节点本体（含 operator/left/right）
        //  scope: 当前节点的作用域
        const { node, scope } = path;

        // 这里只处理 **= 操作符, 其他的放行
        if (node.operator !== "**=") return;
        // 判断赋值目标 `left` 是不是成员访问：
        //   obj.x **= 2   → MemberExpression（非计算键，property 是 Identifier）
        //   obj[k] **= 2  → MemberExpression（computed = true，property 是表达式）
        if (t.isMemberExpression(node.left)) {
          let member1: t.Expression;
          let member2: t.Expression;

          // 对成员访问的"对象部分"做求值一次化：
          //   reader.x **= 2 里的 reader
          // maybeMemoize 返回：
          //   ① { assign, ref } —— 静态（如 reader 是已声明的普通标识符或 this/super）：
          //      assign 就是原节点、ref 是它的克隆（读两次无副作用，不必暂存）；
          //      非静态时：assign = (_reader = reader)（暂存赋值），ref = _reader
          //   ② null —— 需要暂存但身处函数参数（Pattern）位置，注入不了临时变量：
          //      下面 if (!object) 据此走 template IIFE 包裹的退路。
          // 返回的 object.assign / object.ref 随后分别挂到写入位置和读取位置。
          const object = maybeMemoize(node.left.object, scope);
          if (!object) {
            // We need to inject a temp var, but we are in function parameters 我们需要注入一个临时变量，但当前处于函数参数中
            // and thus cannot. Wrap the expression in an IIFE. It will be 因此无法实现。将表达式用立即调用函数表达式（IIFE）包裹起来。它将会是
            // eventually requeued and transformed. 最终重新入队并转换

            // 生成：(() => a.b.c **= 2)()
            // 之后 requeue 重新访问 → 内层 **= 再次进本 visitor，此时已不在函数参数中，memoize 正常注入
            path.replaceWith(template.expression.ast`(() => ${path.node})()`);
            return;
          }
          
          // 取出键信息，分"计算键 / 普通键"两支构造 member1（写入位置）和
          // member2（读取位置）两个成员访问表达式
          const { property, computed } = node.left;

          /**
           * obj[expr] **= 2：键本身是表达式，可能有副作用（函数调用、getter）
           *  → 键也要 memoize！prop.assign = (_expr = expr)，prop.ref = _expr
           * */
          if (computed) {
            // 键是表达式：可能有副作用，需 memoize
            const prop = maybeMemoize(property, scope)!;

            // 写入位置：(_obj = obj)[_expr = expr] = …
            member1 = t.memberExpression(object.assign, prop.assign, true);

            // 读取位置：(_obj)[_expr] 
            member2 = t.memberExpression(object.ref, prop.ref, true);
          } else {
            // obj.x **= 2：键是固定标识符 x，无副作用 → 键不 memoize；

            // 写入位置：(_obj = obj).x = …
            member1 = t.memberExpression(object.assign, property, false);

            // 读取位置：(_obj).x
            member2 = t.memberExpression(
              object.ref,
              t.cloneNode(property),
              false,
            );
          }

          // 组装成「写入 = Math.pow(读取, 右值)」
          path.replaceWith(
            t.assignmentExpression(
              "=",// **= 降级为普通赋值
              member1, // 写入位置：(_obj = obj).x —— 用的是 assign 份
              build(member2, node.right) //  Math.pow(...) 组装器
            ),
          );
        }
        // 普通 Identifier, 无需考虑副作用
        else {
          // 替换节点: num **= 2; --> num = Math.pow(num, 2);
          path.replaceWith(
            // 构建 a = Math.pow(a, 2) 格式
            t.assignmentExpression(
              "=",
              node.left,
              // 构建 Math.pow(a, 2) 函数调用
              build(
                // 复制左侧节点目标
                // todo: it could be a t.AsExpression
                t.cloneNode(node.left) as t.Identifier,
                node.right,
              ),
            ),
          );
        }
      },

      /**
       * 二元表达式节点: 两个操作数夹一个运算符的一切形态
       *   -- a ** b、a + b、a === b、a in b、a instanceof b
       * 
       * {
       *   "type": "BinaryExpression",
       *   "operator": "**",
       *   "left":  { "type": "NumericLiteral", "value": 2 },
       *   "right": { "type": "NumericLiteral", "value": 3 }
       * }
       */
      BinaryExpression(path) {
        const { node } = path;

        // 只处理 ** 运算符, 其他的放行
        if (node.operator === "**") {
          // 替换节点: 2 ** 3 → Math.pow(2, 3)
          path.replaceWith(build(node.left, node.right));
        }
      },
    },
  };
});
