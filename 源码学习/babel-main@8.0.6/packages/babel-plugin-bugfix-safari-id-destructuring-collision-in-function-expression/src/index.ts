import { declare } from "@babel/helper-plugin-utils";
import { shouldTransform } from "./util.ts";

const code = `
// 1) 数组模式
(function a([a]) { a });

// 2) 剩余属性
(function b({ ...b }) { b });

// 3) 对象属性解构
(function c({ c }) { c });

// 5) 不该动的几种
(function d(d) { d });          // 简单参数，不触发 bug
(function ([e]) { e });          // 匿名，没有函数名
const arrow = (f) => { let [f2] = []; return f2 };
function g([g]) { g }           // 函数声明，没有"函数名与参数冲突"这一说
`;

`// 1) 数组模式
(function a([_a]) {
  _a;
});

// 2) 剩余属性
(function b({
  ..._b
}) {
  _b;
});

// 3) 对象属性解构
(function c({
  c: _c
}) {
  _c;
});

// 5) 不该动的几种
(function d(d) {
  d;
});
(function ([e]) {
  e;
});
const arrow = f => {
  let [f2] = [];
  return f2;
};
function g([g]) {
  g;
}`


// 测试 Safari 具名函数表达式 bug 修复（bugs.webkit.org/show_bug.cgi?id=220517）。
// bug 表现：Safari 里  (function a([a]) {})  这种"函数名与解构参数同名"会直接报错，
// 因为引擎错误地让函数名和解构出来的变量冲突。
// 修法很轻：不动函数名，只把参数改名。函数名要留着给函数内部递归引用。
//   (function a([a]) { a })   →   (function a([_a]) { _a })
// 判定条件全在 util.ts 的四道关卡里，所以这个插件本体只有 24 行。
export default declare(api => {
  api.assertVersion(REQUIRED_VERSION("^7.16.0 || ^8.0.0"));

  return {
    name: "plugin-bugfix-safari-id-destructuring-collision-in-function-expression",

    visitor: {
      /**
       * 函数表达式的 AST 节点
       *   e.g: var f = function (a) {}
       *        arr.map(function (x) { return x * 2 }) 这种也属于函数表达式
       */
      FunctionExpression(path) {
        // 使用 shouldTransform 函数判断是否需要转换
        const name = shouldTransform(path);

        // 需要转换
        if (name) {
          // Now we have (function a([a]) {}) 现在我们有（函数a（[a]）{}）
          const { scope } = path;


          // invariant: path.node.id is always an Identifier here 不变量：path.node.id在这里始终是一个标识符

          // 生成一个新的参数名
          const newParamName = scope.generateUid(name);

          // 作用域变量的重命名: 只改名字，不动任何节点结构
          scope.rename(name, newParamName);
        }
      },
    },
  };
});
