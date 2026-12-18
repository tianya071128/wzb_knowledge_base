import { transformSync } from "@babel/core";
// @ts-ignore 忽略类型检查
import nullishPlugin from "@babel/plugin-transform-nullish-coalescing-operator";
// @ts-ignore 忽略类型检查
import logicalPlugin from "@babel/plugin-transform-logical-assignment-operators";

// 测试「空值合并运算符降级」（ES2020 的 ??）。
// 核心式子：lhs ?? rhs  →  (临时变量 = lhs) !== null && 临时变量 !== void 0 ? 临时变量 : rhs
// 与上一站 logical-assignment 的关键差别：?? 要把左边的值读出来判断后再返回，
// 所以这里暂存的是整个左侧表达式，上一站只暂存 object 和 property。
//
// 源码里决定产物形态的是三条分支：
//   分支一 免暂存：左侧是变量名且这个变量有绑定，读几遍结果一样
//   分支二 包 IIFE：正在函数参数默认值里，临时变量插不进那个作用域
//   分支三 常规暂存：其余情况，生成临时变量并把值存进去
// 下面 1、2 两组走分支一，7 走分支二，3 到 6 和 8 走分支三。
const code = `
// 1) 已声明变量：走分支一，不生成临时变量
var x;
x ?? "d1";

// 2) 未声明的 aa 没绑定，要暂存；globalThis 是已知全局，不用暂存
aa ?? bb;
globalThis ?? window;

// 3) this 不是 Identifier，走分支三生成 _this
function f3() {
  var v = this ?? {};
}

// 4) 成员访问：暂存整个取值，临时名按内容拼成 _opts$foo
function f4(opts) {
  var v = opts.foo ?? "d4";
}

// 5) 计算键带副作用：只暂存整体值，不再单独处理键
var obj5 = {}, k5 = 0;
obj5[++k5] ?? 5;

// 6) 链式 ?? 是右结合，内层 a6 ?? b6 免暂存，外层才要 _ref
var a6, b6, c6;
a6 ?? b6 ?? c6;

// 7) 函数参数默认值：先包 IIFE 换地盘，第二次进来才注入临时变量
function f7(p, q = p.bar ?? "d7") {}

// 8) 解构默认值：作用域其实是 Program，不包 IIFE，var 直接提到顶层
var { q8 = p8.bar ?? "d8" } = {};
`;

const result = transformSync(code, {
  configFile: false,
  babelrc: false,
  plugins: [nullishPlugin as any],
});

console.log("转换结果：");

// var _aa, _obj5$k, _ref, _p8$bar;
// // 1) 已声明变量：走分支一，不生成临时变量
// var x;
// x !== null && x !== void 0 ? x : "d1";
//
// // 2) 未声明的 aa 没绑定，要暂存；globalThis 是已知全局，不用暂存
// (_aa = aa) !== null && _aa !== void 0 ? _aa : bb;
// globalThis !== null && globalThis !== void 0 ? globalThis : window;
//
// // 3) this 不是 Identifier，走分支三生成 _this
// function f3() {
//   var _this;
//   var v = (_this = this) !== null && _this !== void 0 ? _this : {};
// }
//
// // 4) 成员访问：暂存整个取值，临时名按内容拼成 _opts$foo
// function f4(opts) {
//   var _opts$foo;
//   var v = (_opts$foo = opts.foo) !== null && _opts$foo !== void 0 ? _opts$foo : "d4";
// }
//
// // 5) 计算键带副作用：只暂存整体值，不再单独处理键
// var obj5 = {},
//   k5 = 0;
// (_obj5$k = obj5[++k5]) !== null && _obj5$k !== void 0 ? _obj5$k : 5;
//
// // 6) 链式 ?? 是右结合，内层 a6 ?? b6 免暂存，外层才要 _ref
// var a6, b6, c6;
// (_ref = a6 !== null && a6 !== void 0 ? a6 : b6) !== null && _ref !== void 0 ? _ref : c6;
//
// // 7) 函数参数默认值：先包 IIFE 换地盘，第二次进来才注入临时变量
// function f7(p, q = (_p$bar => (_p$bar = p.bar) !== null && _p$bar !== void 0 ? _p$bar : "d7")()) {}
//
// // 8) 解构默认值：作用域其实是 Program，不包 IIFE，var 直接提到顶层
// var {
//   q8 = (_p8$bar = p8.bar) !== null && _p8$bar !== void 0 ? _p8$bar : "d8"
// } = {};

console.log(result?.code);

// ---- 分支一的 pureGetters 开关：只在参数默认值 + 简单 a.b 时生效 ----
// 开了之后既不生成临时变量，也不包 IIFE，代价是 foo.bar 被读三遍
const pureGettersCode = `
function foo(foo, qux = foo.bar ?? "qux") {}
`;

const pureGetters = transformSync(pureGettersCode, {
  configFile: false,
  babelrc: false,
  plugins: [nullishPlugin as any],
  assumptions: { pureGetters: true },
});

console.log("\n===== pureGetters 假设 =====");
console.log(pureGetters?.code);

// function foo(foo, qux = foo.bar !== null && foo.bar !== void 0 ? foo.bar : "qux") {}

// ---- 条件写法开关：loose 与 noDocumentAll 效果相同 ----
// 严格模式必须写两条 !==，因为 document.all == null 为真但它不是 nullish；
// 允许 noDocumentAll 时并成一条 !=，代码更短
const noDocCode = `
opts.foo ?? "d";
`;

console.log("\n===== loose 选项 =====");
console.log(
  transformSync(noDocCode, {
    configFile: false,
    babelrc: false,
    plugins: [[nullishPlugin, { loose: true }] as any],
  })?.code,
);

// var _opts$foo;
// (_opts$foo = opts.foo) != null ? _opts$foo : "d";

console.log("\n===== noDocumentAll 假设 =====");
console.log(
  transformSync(noDocCode, {
    configFile: false,
    babelrc: false,
    plugins: [nullishPlugin as any],
    assumptions: { noDocumentAll: true },
  })?.code,
);

// var _opts$foo;
// (_opts$foo = opts.foo) != null ? _opts$foo : "d";

// ---- 与 logical-assignment 接力：两层临时变量叠加 ----
// ??= 先被上一站降成 ?? 加普通赋值，这里再把 ?? 换成三元
// _o 和 _b 来自上一站，存的是 o 和 "b"；_o$a 和 _o2$_b 来自本站，存的是取到的值
const chainCode = `
let o;
o ??= {};
o.a ??= 1;
o["b"] ??= 2;
`;

const chain = transformSync(chainCode, {
  configFile: false,
  babelrc: false,
  plugins: [nullishPlugin as any, logicalPlugin as any],
});

console.log("\n===== 与 logical 接力 =====");
console.log(chain?.code);

// var _o, _o$a, _o2, _b, _o2$_b;
// let o;
// o !== null && o !== void 0 ? o : o = {};
// (_o$a = (_o = o).a) !== null && _o$a !== void 0 ? _o$a : _o.a = 1;
// (_o2$_b = (_o2 = o)[_b = "b"]) !== null && _o2$_b !== void 0 ? _o2$_b : _o2[_b] = 2;

// ---- 运行时语义：?? 只把 null 和 undefined 视为空值 ----
// 0、空串、false、NaN 都算有值，这正是 ?? 与 || 的分界
const semantics = `
var out = [];
out.push(0 ?? "d");
out.push("" ?? "d");
out.push(false ?? "d");
out.push(null ?? "d");
out.push(undefined ?? "d");
out.push(0 || "d");
`;

const { code: semanticsCode } = transformSync(semantics, {
  configFile: false,
  babelrc: false,
  plugins: [nullishPlugin as any],
})!;

console.log("\n===== 运行时验证 =====");
console.log((new Function(semanticsCode + "\nreturn out;"))());

// [0, '', false, 'd', 'd', 'd']

// ---- 探针：确认 7 和 8 的作用域归属差别 ----
// 分支条件写的是 scope.path.isPattern()，这里把 scope.path 的节点类型打出来
// 探针必须排在 nullish 插件前面，否则 ?? 已经被换掉就采不到了
const probe = {
  name: "probe-scope-path",
  visitor: {
    LogicalExpression(path: any) {
      if (path.node.operator !== "??") return;
      console.log(`  探针：?? 挂在 ${path.scope.path.node?.type} 的 scope 上`);
    },
  },
};

const probeCode = `
function f7(p, q = p.bar ?? "d7") {}
var { q8 = p8.bar ?? "d8" } = {};
`;

console.log("\n===== 探针 =====");
transformSync(probeCode, {
  configFile: false,
  babelrc: false,
  plugins: [probe, nullishPlugin as any],
});

/*
实测结论：
  函数参数默认值 → scope.path 是 AssignmentPattern → isPattern 为真 → 包 IIFE
  解构默认值     → scope.path 是 Program          → isPattern 为假 → 直接注 var
参数默认值那栏打印了两次，第二次是 ArrowFunctionExpression：
说明 IIFE 包好后整个表达式被重新排队访问，这回不在 Pattern 里了，
临时变量正常注入，并命中 scope.push 的形参优化，所以 _p$bar 落在箭头函数形参位。
*/
