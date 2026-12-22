import { transformSync, types as t } from "@babel/core";
// @ts-ignore 忽略类型检查
import bugfixPlugin from "@babel/plugin-bugfix-safari-id-destructuring-collision-in-function-expression";

// 测试 Safari 具名函数表达式 bug 修复（bugs.webkit.org/show_bug.cgi?id=220517）。
// bug 表现：Safari 里  (function a([a]) {})  这种"函数名与解构参数同名"会直接报错，
// 因为引擎错误地让函数名和解构出来的变量冲突。
// 修法很轻：不动函数名，只把参数改名。函数名要留着给函数内部递归引用。
//   (function a([a]) { a })   →   (function a([_a]) { _a })
// 判定条件全在 util.ts 的四道关卡里，所以这个插件本体只有 24 行。
//
// 六个场景（对照源码分支）：
// 1) 数组模式解构：命中，改名
// 2) 剩余属性解构：命中
// 3) 对象属性解构：命中，注意属性名 a 保留、只改接收变量
// 4) 目标名已被占用：generateUid 自动避让成 _a2
// 5) 不该动的四种：简单参数同名、匿名函数、箭头函数、函数声明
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

const result = transformSync(code, {
  configFile: false,
  babelrc: false,
  plugins: [bugfixPlugin as any],
});

console.log("转换结果：");

// // 1) 数组模式
// (function a([_a]) {
//   _a;
// });
//
// // 2) 剩余属性
// (function b({
//   ..._b
// }) {
//   _b;
// });
//
// // 3) 对象属性解构
// (function c({
//   c: _c
// }) {
//   _c;
// });
//
// // 5) 不该动的几种
// (function d(d) {
//   d;
// });
// (function ([e]) {
//   e;
// });
// const arrow = f => {
//   let [f2] = [];
//   return f2;
// };
// function g([g]) {
//   g;
// }
// 上面几处都只改了参数名，函数名 a、b、c 原地不动
// 实测补一条：_a 这个编号是全文件累计的——当场景 4 的显式 _a 也在同一个串里时，
// 场景 1 会直接跳到 _a2，拆成单独 transformSync 后才回到 _a

console.log(result?.code);

// ---- 4) 目标名已被占用 ----
// 单独一个文件跑，避开与上面几处的 uid 计数互相干扰
const collideCode = `
(function a([a, _a]) { a + _a });
`;

const collide = transformSync(collideCode, {
  configFile: false,
  babelrc: false,
  plugins: [bugfixPlugin as any],
});

console.log("\n===== 4) 名字冲突时避让 =====");

// (function a([_a2, _a]) {
//   _a2 + _a;
// });

console.log(collide?.code);

// ---- 6) 与 ensureFunctionName 协作 ----
// 匿名函数先被别的插件补上函数名，本插件再改名。
// 这是 fixtures 里 integration/ensure-function-name 的复刻
const ensureNamePlugin = {
  name: "ensure-function-name",
  visitor: {
    FunctionExpression(path: any) {
      path.ensureFunctionName(true);
    },
  },
};

const namedCode = `
var a = function ([a]) { a };
`;

const named = transformSync(namedCode, {
  configFile: false,
  babelrc: false,
  plugins: [ensureNamePlugin as any, bugfixPlugin as any],
});

console.log("\n===== 6) 先补函数名再改名 =====");

// var a = function a([_a]) {
//   _a;
// };

console.log(named?.code);

// ---- 7) 第三方插件注入函数名且没更新作用域信息 ----
// 手工塞 node.id 再 requeue，考察 util.ts 里 Case 2 的处理
const injectIdPlugin = {
  name: "inject-id",
  visitor: {
    FunctionExpression(path: any) {
      const { node } = path;
      if (!node.id) {
        node.id = t.identifier("a");
        path.requeue();
      }
    },
  },
};

const injectCode = `
(function ([a]) { a });
`;

console.log("\n===== 7a) 注入插件排在前 =====");
console.log(
  transformSync(injectCode, {
    configFile: false,
    babelrc: false,
    plugins: [injectIdPlugin as any, bugfixPlugin as any],
  })?.code,
);

console.log("\n===== 7b) 注入插件排在后 =====");
console.log(
  transformSync(injectCode, {
    configFile: false,
    babelrc: false,
    plugins: [bugfixPlugin as any, injectIdPlugin as any],
  })?.code,
);

// ---- 8) 运行时验证 ----
// 改的只是参数名，函数名仍然能在函数体里用于递归，行为不变
const semantics = `
  var res = [];
  var f = function a([x]) { return [x, a.name]; };
  res = f([7]);
`;

const { code: semanticsCode } = transformSync(semantics, {
  configFile: false,
  babelrc: false,
  plugins: [bugfixPlugin as any],
})!;

console.log("\n===== 8) 运行时验证 =====");
console.log(semanticsCode);
console.log(JSON.stringify((new Function(semanticsCode + "\nreturn res;"))()));
