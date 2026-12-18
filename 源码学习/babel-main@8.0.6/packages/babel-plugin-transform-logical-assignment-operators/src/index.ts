import { declare } from "@babel/helper-plugin-utils";
import { types as t } from "@babel/core";

const cases: Array<[string, string, any[]?]> = [
  ["1) 标识符目标", `a ||= 1;\nb &&= 2;\nc ??= 3;`],
  ["2) 静态对象 + 普通键", `var obj = {};\nobj.x ||= 1;`],
  ["3) this.x 不暂存", `class C { m() { this.x ||= 1; } }`],
  [
    "4) 非静态 object",
    `var deep = { get obj() { return {}; } };\ndeep.obj.x &&= 1;`,
  ],
  ["5) 计算键 ++key", `var obj = {}, key = 0;\nobj[++key] ||= 1;`],
  ["6) 字面量计算键仍被暂存", `var obj = {};\nobj["b"] ??= 2;`],
  [
    "7) 双重暂存",
    `var deep = { get obj() { return {}; } }, key = 0;\ndeep.obj[++key] ||= 3;`,
  ],
  ["8) 只开 logical：?? 保留", `let o;\no.a ??= 1;`],
  ["9) 参数默认值位置", `function fn(a = obj.x ||= 1) {}`],
  ["10) 箭头函数表达式体", `var fn = (a = obj.x ||= 1) => a;`],
];


// 测试用例

`
===== 1) 标识符目标 =====
a || (a = 1);
b && (b = 2);
c ?? (c = 3);
===== 2) 静态对象 + 普通键 =====
var obj = {};
obj.x || (obj.x = 1);
===== 3) this.x 不暂存 =====
class C {
  m() {
    this.x || (this.x = 1);
  }
}
===== 4) 非静态 object =====
var _deep$obj;
var deep = {
  get obj() {
    return {};
  }
};
(_deep$obj = deep.obj).x && (_deep$obj.x = 1);
===== 5) 计算键 ++key =====
var _key;
var obj = {},
  key = 0;
obj[_key = ++key] || (obj[_key] = 1);
===== 6) 字面量计算键仍被暂存 =====
var _b;
var obj = {};
obj[_b = "b"] ?? (obj[_b] = 2);
===== 7) 双重暂存 =====
var _deep$obj, _key;
var deep = {
    get obj() {
      return {};
    }
  },
  key = 0;
(_deep$obj = deep.obj)[_key = ++key] || (_deep$obj[_key] = 3);
===== 8) 只开 logical：?? 保留 =====
let o;
o.a ?? (o.a = 1);
===== 9) 参数默认值位置 =====
var _obj;
function fn(a = (_obj = obj).x || (_obj.x = 1)) {}
===== 10) 箭头函数表达式体 =====
var _obj;
var fn = (a = (_obj = obj).x || (_obj.x = 1)) => a;
`

export default declare(api => {
  api.assertVersion(REQUIRED_VERSION("^7.0.0-0 || ^8.0.0"));

  return {
    name: "transform-logical-assignment-operators",
    manipulateOptions: undefined,
    visitor: {
      /**
       * 「赋值表达式」节点
       * 
       *   -【作用】表示"把一个值写入某个目标位置"这个动作本身。
       *   - var a = 1 --> 其中的 a = 1
       */
      AssignmentExpression(path) {
        // 获取当前节点和作用域
        const { node, scope } = path;
        const { operator, left, right } = node;

        // 把运算符末尾的 = 剪掉，得到它背后的普通运算符：
        //   "||="  →  "||"
        //   "+="   →  "+"
        //   "="    →  ""        空字符串
        // 剪这一刀是为了后面能直接拿现成的逻辑运算符名单来比对，
        // 不用写 operator === "||=" || operator === "&&=" || operator === "??="
        const operatorTrunc = operator.slice(0, -1);
        // 剪完之后是 "||"、"&&"、"??" 三者之一的才需要进行后续处理
        if (!t.LOGICAL_OPERATORS.includes(operatorTrunc)) {
          return;
        }

        // 把赋值目标复制一份，取名 lhs，专门放到"读"的位置上用。
        //
        // 为什么非要复制？因为降级后的写法里 obj.x 会出现两次：
        //
        //   obj.x ||= 1        改成        obj.x || (obj.x = 1)
        //      ↑ 读一次（决定要不要走右边）      ↑ 写一次
        //
        // 左边这份用克隆出来的 lhs，右边那份用原来的 left。
        // 同一个 AST 节点不能同时挂在树上两个位置
        const lhs = t.cloneNode(left) as t.Identifier | t.MemberExpression;
        
        // 判断赋值目标是不是"取成员"的写法，三种情况走的路不同：
        //
        //   a ||= 1        left 是 Identifier       → 不进这个 if
        //   obj.x ||= 1    left 是 MemberExpression → 进 if
        //   [x, y] ||= 1   left 是 ArrayPattern     → 不进 if
        if (t.isMemberExpression(left)) {
          /**
           * e.g: 
           *  getStore().count ||= 1
           *  
           *  →  var _getStore;
           *     (_getStore = getStore()).count || (_getStore.count = 1)
           */
          const { object, property, computed } = left;

          // 如果对象有副作用，或者对象是函数调用，或者对象是 new 操作符，或者对象是成员表达式等等
          // 那么需要先用一个临时变量 memo 存起来
          const memo = scope.maybeGenerateMemoised(object);
          if (memo) {
            // 写的那一份换成纯临时变量
            // 这里 left 会在后面时处理为: _getStore.count
            // 所以需要使用缓存的 memo 作为 left.object
            left.object = memo;

            // 读的那一份换成"先赋值再取成员"：(_getStore = getStore()).count
            // 放在读的位置是因为 || 左边先求值，正好由它负责真正跑一次 getStore()
            // 并把结果存进临时变量，后面写的时候直接用存好的
            (lhs as t.MemberExpression).object = t.assignmentExpression(
              "=",
              t.cloneNode(memo),
              // object must not be Super when `memo` is an identifier 当“memo”是标识符时，对象不能是Super
              object as t.Expression,
            );
          }

          // 如果是计算属性，那么键名部分也要处理
          if (computed) {
            // 键也可能是带副作用的表达式，比如 ++key、getKey()，同样会用到两次，
            // 所以走一模一样的暂存流程
            const memo = scope.maybeGenerateMemoised(property);
            if (memo) {
              // 写的位置：obj[_key] = 1
              // _key 使用添加的临时变量
              left.property = memo;
              // 读的位置：obj[(_key = ++key)]，由它先跑一次 ++key 把值存好
              (lhs as t.MemberExpression).property = t.assignmentExpression(
                "=",
                t.cloneNode(memo),

                property,
              );
            }
          }
        }

        // 最后一步组装：把整个赋值节点换成"逻辑运算 + 里侧一个普通赋值"
        //  e.g: a ||= 1    →    a || (a = 1)
        path.replaceWith(
          t.logicalExpression(
            // @ts-expect-error operatorTrunc has been tested by t.LOGICAL_OPERATORS
            operatorTrunc,
            lhs,
            // 右半边：用 left 和 right 拼一个普通赋值
            // left 在上面根据需要会被重写
            t.assignmentExpression("=", left, right),
          ),
        );
      },
    },
  };
});
