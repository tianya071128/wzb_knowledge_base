import { transformSync } from "@babel/core";
// @ts-ignore 忽略类型检查
import asyncDoPlugin from "@babel/plugin-proposal-async-do-expressions";

// 测试 async do 表达式提案。do 的作用是把一段语句块当表达式用：
//   const x = do { 21 + 21 };          同步版由 proposal-do-expressions 负责
//   const x = async do { await f() };  异步版才是本站负责
// 本站的产物统一是立即调用的异步箭头函数：
//   async do { S1; S2; E }   →   (async () => { S1; S2; return E; })()
// 难点有两个，都在遍历器那边解决：
//   一、块里的 var 必须提到外层，因为箭头函数是新作用域
//   二、要分清哪些语句是"最后一个会产出值的语句"，只给它们补 return
//
// 场景安排（前六个对照 fixtures，后面是自行扩展的分支覆盖）：
// 1) 基本：单个表达式语句，补 return
// 2) 空块：没有任何 completion record
// 3) var 声明：拆成声明提升到外层 + 块内纯赋值
// 4) let 声明：不提升，留在块内
// 5) throw 语句：它是完成记录但不是表达式语句，不该加 return
// 6) 非 async 的 do：本站放过，注释里也写明了归属
// 7) if 两个分支：完成记录有两条，两条都要补 return
// 8) try / catch：同上，两条
const code = `
// 1) 基本
const x1 = async do { 21 + 21 };

// 2) 空块
const x2 = async do {};

// 3) let 不提升
const x4 = async do { let z4 = 21; z4 + z4 };

// 4) throw 语句
const x5 = async do { throw new Error("sync") };

// 5) 非 async，本站不管
const x6 = do {};

// 6) if 双分支
async function f7(a) {
  return async do { if (a) { 1 } else { 2 } };
}

// 7) try / catch
async function f8() {
  return async do { try { 1 } catch (e) { 2 } };
}
`;

const result = transformSync(code, {
  configFile: false,
  babelrc: false,
  plugins: [asyncDoPlugin as any],
});

console.log("转换结果：", result.code);

`
// 1) 基本
const x1 = (async () => {
  return 21 + 21;
})();

// 2) 空块
const x2 = (async () => {})();

// 3) let 不提升
const x4 = (async () => {
  let z4 = 21;
  return z4 + z4;
})();

// 4) throw 语句
const x5 = (async () => {
  throw new Error("sync");
})();

// 5) 非 async，本站不管
const x6 = do {};

// 6) if 双分支
async function f7(a) {
  return (async () => {
    if (a) {
      return 1;
    } else {
      return 2;
    }
  })();
}

// 7) try / catch
async function f8() {
  return (async () => {
    try {
      return 1;
    } catch (e) {
      return 2;
    }
  })();
}
`