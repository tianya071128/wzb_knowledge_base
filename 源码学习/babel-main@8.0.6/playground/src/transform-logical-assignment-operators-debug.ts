import { transformSync } from "@babel/core";
// @ts-ignore 忽略类型检查
import logicalPlugin from "@babel/plugin-transform-logical-assignment-operators";
// @ts-ignore 忽略类型检查
import nullishPlugin from "@babel/plugin-transform-nullish-coalescing-operator";
// @ts-ignore 忽略类型检查
import exponentiationPlugin from "@babel/plugin-transform-exponentiation-operator";

// 测试「逻辑赋值运算符降级」（ES2021 的 ||= &&= ??=）。
// 核心式子：lhs op= rhs  →  lhs op (lhs = rhs)，短路天然保证「只读一次、按需才写」。
// 暂存（memoize）用的是官方 API scope.maybeGenerateMemoised()，
// 与 exponentiation-operator 里手写的 maybeMemoize 是同一件事的两种实现。
// 十二个场景（对照源码分支）：
// 1) 标识符目标：不进 MemberExpression 分支，零暂存
// 2) 静态对象 + 普通键：isStatic(Identifier 且 binding.constant) → 不暂存
// 3) this.x：this 在 isStatic 白名单里
// 4) 非静态 object（deep.obj 可能是 getter）→ 暂存 object
// 5) 计算键带副作用（++key）→ object 静态、只暂存 property
// 6) ★ 字面量计算键 obj["b"]：isStatic 最后那句 return false，无副作用也照样暂存
// 7) object 与 property 双双暂存，两个 uid 合并成一条 var 提到顶部
// 8) 只开本插件：??= 只降一层，?? 本身留着（o 未被改写 → binding.constant 为真，
//    所以这里连 _o 都没有；fixtures 的 null-coalescing-without-other 里
//    因为有 o ??= {} 先写了 o，才会出现 (_o = o).a）
// 9) 再叠 nullish 插件：?? 才被换成三元 + !== void 0（插件接力实证）
// 10) 参数默认值（Pattern 位置）：本插件照样注入临时变量，声明落到 Program 顶部
// 11) 同一位置交给 exponentiation：改走 IIFE，且临时名被塞进形参（push 的隐藏优化）
// 12) 箭头函数表达式体（没有函数体可注入）：同样落到外层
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
  ["9) 接力 nullish 插件后", `let o;\no.a ??= 1;`, [logicalPlugin, nullishPlugin]],
  ["10) 参数默认值位置", `function fn(a = obj.x ||= 1) {}`],
  [
    "11) 同位置对照 exponentiation",
    `function fn(a = obj.x **= 2) {}`,
    [exponentiationPlugin],
  ],
  ["12) 箭头函数表达式体", `var fn = (a = obj.x ||= 1) => a;`],
];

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
===== 9) 接力 nullish 插件后 =====
var _o$a;
let o;
(_o$a = o.a) !== null && _o$a !== void 0 ? _o$a : o.a = 1;
===== 10) 参数默认值位置 =====
var _obj;
function fn(a = (_obj = obj).x || (_obj.x = 1)) {}
===== 11) 同位置对照 exponentiation =====
function fn(a = (_obj => (_obj = obj).x = Math.pow(_obj.x, 2))()) {}
===== 12) 箭头函数表达式体 =====
var _obj;
var fn = (a = (_obj = obj).x || (_obj.x = 1)) => a;
`

for (const [label, code, plugins] of cases) {
  const result = transformSync(code, {
    configFile: false,
    babelrc: false,
    plugins: plugins ?? [logicalPlugin as any],
  });
  console.log(`===== ${label} =====`);
  console.log(result?.code);
}

// 附加：运行时语义验证（对照 fixtures 的 general-semantics 断言逻辑）。
// obj.a 的 getter 在 r1/r2/r3 各读一次共 3 次；setter 只在 r1、r3 写入共 2 次，
// r2 因为 || 短路成立而不写 —— 证明降级形态守住了「只读一次」的语义。
const semantics = `
  var x = 0, gets = 0, sets = 0;
  var obj = {
    get a() { gets++; return x; },
    set a(v) { sets++; x = v; },
  };
  var r1 = (obj.a ||= 1);
  var r2 = (obj.a ||= 2);
  var r3 = (obj.a &&= 5);
  out = { r1, r2, r3, gets, sets, x };
`;

const { code: semanticsCode } = transformSync(semantics, {
  configFile: false,
  babelrc: false,
  plugins: [logicalPlugin as any],
})!;

// 执行结果： {"r1":1,"r2":1,"r3":5,"gets":3,"sets":2,"x":5}
console.log("===== 运行时验证 =====");
console.log((new Function(semanticsCode + "\nreturn out;"))());
