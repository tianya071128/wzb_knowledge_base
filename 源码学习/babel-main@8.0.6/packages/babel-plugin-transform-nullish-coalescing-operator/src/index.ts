import { declare } from "@babel/helper-plugin-utils";
import { types as t, template } from "@babel/core";

const cases: Array<[string, string, any[]?, any?]> = [
  ["1) 已声明变量", `var x;\nx ?? "d";`],
  ["2) 未声明 vs globalThis", `a ?? b;\nglobalThis ?? window;`],
  ["3) this", `function f() { var v = this ?? {}; }`],
  ["4) 成员访问", `function foo(opts) { var v = opts.foo ?? "default"; }`],
  ["5) 计算键带副作用", `var obj = {}, k = 0;\nobj[++k] ?? 1;`],
  ["6) 链式右结合", `var a, b, c;\na ?? b ?? c;`],
  ["7) loose 选项", `opts.foo ?? "d";`],
  [
    "8) 假设 noDocumentAll",
    `opts.foo ?? "d";`,
  ],
  [
    "9) 假设 pureGetters + 参数默认值",
    `function foo(foo, qux = foo.bar ?? "qux") {}`,
  ],
  ["10) 参数默认值默认行为", `function foo(foo, qux = foo.bar ?? "qux") {}`],
  ["11) 解构默认值", `var { qux = foo.bar ?? "qux" } = {};`],
];

`
===== 1) 已声明变量 =====
var x;
x !== null && x !== void 0 ? x : "d";
===== 2) 未声明 vs globalThis =====
var _a;
(_a = a) !== null && _a !== void 0 ? _a : b;
globalThis !== null && globalThis !== void 0 ? globalThis : window;
===== 3) this =====
function f() {
  var _this;
  var v = (_this = this) !== null && _this !== void 0 ? _this : {};
}
===== 4) 成员访问 =====
function foo(opts) {
  var _opts$foo;
  var v = (_opts$foo = opts.foo) !== null && _opts$foo !== void 0 ? _opts$foo : "default";
}
===== 5) 计算键带副作用 =====
var _obj$k;
var obj = {},
  k = 0;
(_obj$k = obj[++k]) !== null && _obj$k !== void 0 ? _obj$k : 1;
===== 6) 链式右结合 =====
var _ref;
var a, b, c;
(_ref = a !== null && a !== void 0 ? a : b) !== null && _ref !== void 0 ? _ref : c;
===== 7) loose 选项 =====
var _opts$foo;
(_opts$foo = opts.foo) != null ? _opts$foo : "d";
===== 8) 假设 noDocumentAll =====
var _opts$foo;
(_opts$foo = opts.foo) != null ? _opts$foo : "d";
===== 9) 假设 pureGetters + 参数默认值 =====
function foo(foo, qux = foo.bar !== null && foo.bar !== void 0 ? foo.bar : "qux") {}
===== 10) 参数默认值默认行为 =====
function foo(foo, qux = (_foo$bar => (_foo$bar = foo.bar) !== null && _foo$bar !== void 0 ? _foo$bar : "qux")()) {}
===== 11) 解构默认值 =====
var _foo$bar;
var {
  qux = (_foo$bar = foo.bar) !== null && _foo$bar !== void 0 ? _foo$bar : "qux"   
} = {};
`

export interface Options {
  /** @deprecated Use the `noDocumentAll` assumption instead. 改用“noDocumentAll”假设 */
  loose?: boolean;
}

export default declare((api, options: Options) => {
  api.assertVersion(REQUIRED_VERSION("^7.0.0-0 || ^8.0.0"));

  // 警告：loose 选项已弃用，改用“noDocumentAll”假设
  if ("loose" in options) {
    console.warn(
      "@babel/plugin-transform-nullish-coalescing-operator: The 'loose' option has been deprecated, " +
        "use the `noDocumentAll` assumption instead (https://babeljs.io/assumptions).",
    );
  }

  // 使用“noDocumentAll”假设 --> 可在配置文件中配置
  // noDocumentAll：假设代码里不碰 document.all 这个怪异对象
  const noDocumentAll = api.assumption("noDocumentAll") ?? options.loose;
  // pureGetters：假设读属性没有副作用，多次读结果一样
  const pureGetters = api.assumption("pureGetters") ?? false;

  return {
    name: "transform-nullish-coalescing-operator",
    manipulateOptions: undefined,
    visitor: {
      /**
       * "短路逻辑运算"节点，只有三种写法：
       *   a || b      a && b      a ?? b
       */
      LogicalExpression(path) {
        const { node, scope } = path;
        // 只处理 "a ?? b" 这种写法
        if (node.operator !== "??") {
          return;
        }

        let ref; // 最终代表"左边的值"的那个名字
        let assignment; // 填在判断条件位置上的表达式，要么是值本身，要么是 _x = 值


        // skip creating extra reference when `left` is pure 当'left'为纯时，跳过创建额外引用
        // 没有副作用的
        if (
          // 条件 A 管"左边是属性访问"的情况，六个要求必须同时成立：
          (pureGetters && // 用户明确读属性没有副作用
            scope.path.isPattern() && // 当前正处在函数参数默认值里
            t.isMemberExpression(node.left) && // 左边是取属性的写法
            !node.left.computed && // 用的是点号而不是计算属性
            t.isIdentifier(node.left.object) && // 点号左边本身只是个变量名
            t.isIdentifier(node.left.property)) || // 点号右边也只是个名字

          // 条件B 管"左边就是个变量名"的情况：
          (t.isIdentifier(node.left) && // 左边只是个变量名
            (pureGetters || // 用户明确读属性没有副作用
              // globalThis
              scope.hasBinding(node.left.name))) // 或者左边是已声明的变量
        ) {
          // 直接拿原节点当值，另一处用克隆副本，产物是
          //   x !== null && x !== void 0 ? x : "d"
          ref = node.left;
          assignment = t.cloneNode(node.left);
        }
        // 分支二：正在函数参数默认值里，临时变量的声明插不进那个作用域
        // 先套一层 IIFE，凭空造出一个函数体当地盘，然后 return
        // 这个新表达式会被重新排队，第二次进来时 scope.path 已经变成箭头函数，走分支三
        else if (scope.path.isPattern()) {
          // Replace `function (a, x = a.b ?? c) {}` to `function (a, x = (() => a.b ?? c)() ){}` 将“函数（a，x=a.b？？c）{}”替换为“函数（α，x=（（）=>a.b？？c
          // so the temporary variable can be injected in correct scope 因此，可以在正确的范围内注入临时变量
          path.replaceWith(template.statement.ast`(() => ${path.node})()`);
          // The injected nullish expression will be queued and eventually transformed when visited 注入的nullish表达式将被排队，并在访问时最终转换
          return;
        }
        // 分支三：常规做法，造临时变量把值存下来
        else {
          // 按左侧内容拼个可读的名字：opts.foo 得到 _opts$foo
          ref = scope.generateUidIdentifierBasedOnNode(node.left);
          // 在当前作用域顶部插入 var _opts$foo;
          scope.push({ id: t.cloneNode(ref) });
          // 条件位置放赋值表达式：(_opts$foo = opts.foo)
          // 保证赋值只发生一次, 将副作用保存到 ref 里, 后面用 ref 读值
          assignment = t.assignmentExpression("=", ref, node.left);
        }

        // 最后一步：把整个 a ?? b 换成三元表达式，然后替换掉原节点
        path.replaceWith(
          t.conditionalExpression(
            // We cannot use `!= null` in spec mode because 我们不能使用！在规范模式下为null，因为
            // `document.all == null` and `document.all` is not "nullish". `document.all==null `和`document.all `不是“null”。
            
            // document.all 是个特例，宽松比较下它 == null 成立，但它并不是空值。
            // 所以严格按规范时必须拆成两条 !==，不能图省事写一条 !=
            noDocumentAll
              // 不需要考虑 document.all 的情况, 直接 != null 即可
              // 产物形如  (_opts$foo = opts.foo) != null
              ? t.binaryExpression("!=", assignment, t.nullLiteral())
              // 默认严格模式：两条判断用 && 连起来
              // 产物形如  (_opts$foo = opts.foo) !== null && _opts$foo !== void 0
              : t.logicalExpression(
                  "&&",
                  t.binaryExpression("!==", assignment, t.nullLiteral()),
                  t.binaryExpression(
                    "!==",
                    t.cloneNode(ref),
                    t.buildUndefinedNode(),
                  ),
                ),
            t.cloneNode(ref),
            // 兜底值直接搬过来，原来的 ?? 节点即将废弃，不必克隆
            node.right,
          ),
        );
      },
    },
  };
});
