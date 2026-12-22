import { transformSync } from "@babel/core";
// @ts-ignore 忽略类型检查
import throwExpressionsPlugin from "@babel/plugin-proposal-throw-expressions";
// @ts-ignore 忽略类型检查
import functionSentPlugin from "@babel/plugin-proposal-function-sent";

// 测试 throw 表达式提案。让 throw 能出现在表达式位置：
//   const x = cond ? 1 : throw new Error();
//   arr.map(v => v ?? throw new Error());
// parser 把这种写法解析成 UnaryExpression，operator 就是 "throw"
//（types/src/constants/index.ts L56 里 UNARY_OPERATORS 第二位就是它），
// 所以入口直接挂 UnaryExpression，判一下 operator 就行。
//
// 降级手法是把「语句」包装成「立即调用的函数」：
//   throw E   →   (function (e) { throw e; })(E)
// 关键在于实参 E 留在调用点求值，也就是仍在原来的函数上下文里，
// 因此 E 里写的 this / arguments / yield / await 全都保持原语义。
// 若图省事写成 (function(){ throw E; })()，这些特殊标识符就会被新函数上下文改变含义。
//
// 场景安排（对照 fixtures/stupid-fixture-nesting-folder 全组）：
// 1) 函数体内最基本的形态
// 2) 逻辑表达式右侧
// 3) 默认参数位置
// 4) 序列表达式里
// 5) this 与 arguments 作操作数
// 6) yield 与 await 作操作数
// 7) 真正的 throw 语句：是 ThrowStatement 节点，本站不该动
const code = `
// 1) 函数体内
function t1() {
  const x = (throw new Error("boom1"));
}

// 2) 逻辑表达式右侧
const t2 = true && throw new Error("boom2");

// 3) 默认参数
function t3(a = throw new Error("boom3")) {}

// 4) 序列表达式
const t4 = (throw new Error("boom4"), 1);

// 5) this 与 arguments 作操作数
function t5() {
  const a = (throw new Error(this));
  const b = (throw new Error(...arguments));
}

// 6) yield 与 await 作操作数
async function* t6() {
  const a = (throw new Error(yield 1));
  const b = (throw new Error(await 2));
}

// 7) throw 语句，不该动
function t7() {
  throw new Error("normal");
}
`;

const result = transformSync(code, {
  configFile: false,
  babelrc: false,
  plugins: [throwExpressionsPlugin as any],
});

console.log("转换结果：");

`
// 1) 函数体内
function t1() {
  const x = function (e) {
    throw e;
  }(new Error("boom1"));
}

// 2) 逻辑表达式右侧
const t2 = true && function (e) {
  throw e;
}(new Error("boom2"));

// 3) 默认参数
function t3(a = function (e) {
  throw e;
}(new Error("boom3"))) {}

// 4) 序列表达式
const t4 = (function (e) {
  throw e;
}(new Error("boom4")), 1);

// 5) this 与 arguments 作操作数
function t5() {
  const a = function (e) {
    throw e;
  }(new Error(this));
  const b = function (e) {
    throw e;
  }(new Error(...arguments));
}

// 6) yield 与 await 作操作数
async function* t6() {
  const a = function (e) {
    throw e;
  }(new Error(yield 1));
  const b = function (e) {
    throw e;
  }(new Error(await 2));
}

// 7) throw 语句，不该动
function t7() {
  throw new Error("normal");
}
`

console.log(result?.code);

// ---- 8) 与 function-sent 同开 ----
// 上一站暂停的那个插件，两者可以同时用：本站先把 throw 拆成 IIFE，
// function.sent 留在实参位置等下一站处理
const bothCode = `
function* t8() {
  const x = (throw new Error(function.sent));
}
`;

const both = transformSync(bothCode, {
  configFile: false,
  babelrc: false,
  plugins: [throwExpressionsPlugin as any, functionSentPlugin as any],
});

console.log("\n===== 8) 两插件同开 =====");

// function _skipFirstGeneratorNext(t) { ...内联 helper... }
// function t8() { return _t.apply(this, arguments); }
// function _t() {
//   _t = _skipFirstGeneratorNext(function* () {
//     let _functionSent = yield;
//     const x = function (e) { throw e; }(new Error(_functionSent));
//   });
//   return _t.apply(this, arguments);
// }
// 两插件各干各的：本站先把 throw 拆成 IIFE，function.sent 留在实参位置；
// 下一站再把实参里的 function.sent 换成 _functionSent，互不干扰

console.log(both?.code);

// ---- 9) 运行时验证 ----
// 验证两件事：确实抛出，且操作数里的 this 仍是外层函数的 this
const semantics = `
  var captured = null;
  var err = null;
  function Runner() {
    this.tag = "instance";
    try {
      var x = (throw new Error(this.tag));
    } catch (e) {
      err = e.message;
    }
  }
  new Runner();
  captured = err;
`;

const { code: semanticsCode } = transformSync(semantics, {
  configFile: false,
  babelrc: false,
  plugins: [throwExpressionsPlugin as any],
})!;

console.log("\n===== 9) 运行时验证 =====");
console.log(semanticsCode);
console.log("抛出内容 =", JSON.stringify((new Function(semanticsCode + "\nreturn captured;"))()));
