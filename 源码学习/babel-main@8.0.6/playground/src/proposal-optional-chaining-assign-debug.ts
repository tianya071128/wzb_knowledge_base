import { transformSync } from "@babel/core";
// @ts-ignore 忽略类型检查
import ocaPlugin from "@babel/plugin-proposal-optional-chaining-assign";

// 测试可选链赋值提案。它允许把可选链写在赋值号左边：
//   a?.b.c = d    a 为 nullish 时整条短路，既不赋值也不报错
//   (a?.b) = c    加了括号那么不同，a 为 nullish 时必须抛 TypeError
// 本站 visitor 只监听 AssignmentExpression，真正的降级全部委托给
// @babel/plugin-transform-optional-chaining 导出的 transformOptionalChain。
//
// 场景安排（1 到 4 对照 fixtures 的 general 组，5 起为自行扩展）：
// 1) 多级可选链赋值：短路链 + 末尾真实赋值
// 2) 括号包裹加 = ：nullish 分支变成（右值, nullishReceiverError()）
// 3) 括号包裹加 += ：operator 不是 = ，序列表达式那支不走
// 4) 不带括号的复合赋值：+= 原样保留
// 5) 值被忽略：作为表达式语句时整条用 || 串联，不产出三元
// 6) 值被使用：放进 const 初始化，看是否变成三元形态
// 7) lhs 不含可选链：本站不该介入
// 8) lhs 是解构模式：走 isExpression 为 false 那条早退（必须是裸解构赋值，
//    const [x] = arr 是 VariableDeclarator，压根不进本站 visitor）
// 9) 括号包非可选链：(a.b) = c 不该命中 isOptionalMemberExpression
// 10) 解构默认值里用可选链赋值：触发 transform 里的 isPattern 分支
const code = `
// 1) 多级可选链赋值
a.b?.c.d?.e.f = g;

// 2) 括号加 =
(a?.b) = c;

// 3) 括号加 +=
(a2?.b) += c2;

// 4) 不带括号的复合赋值
a3?.b.c?.d.e += 3;

// 5) 值被忽略
function fn6(obj) {
  obj?.prop.x?.y = 2;
}

// 6) 值被使用
const r7 = (obj7?.p.x = 2);

// 7) lhs 不含可选链
a8.b.c = d8;

// 8) lhs 是解构模式（裸解构赋值才命中 isExpression 门）
[x9, y9] = arr9;

// 9) 括号包的不是可选链
(a10.b) = c10;

// 10) 解构默认值里的可选链赋值
function fn11({ k = (o11?.p = 1) } = {}) {}
`;

// inherits 的 syntax 插件强制要求 version 选项（见其 src/index.ts 的 v.invariant），
// fixtures 根 options.json 同样传 { version: "2023-07" }，这里照搬
const result = transformSync(code, {
  configFile: false,
  babelrc: false,
  plugins: [[ocaPlugin, { version: "2023-07" }] as any],
});

console.log("转换结果：");

// var _a$b, _a, _a2, _a3, _obj;
// function _nullishReceiverError(r) { throw new TypeError("Cannot set property of null or undefined."); }
// // 1) 多级可选链赋值
// (_a$b = a.b) === null || _a$b === void 0 || (_a$b = _a$b.c.d) === null || _a$b === void 0 || (_a$b.e.f = g);
//
// // 2) 括号加 =
// (_a = a) === null || _a === void 0 ? (c, _nullishReceiverError()) : _a.b = c;
//
// // 3) 括号加 +=
// (_a2 = a2) === null || _a2 === void 0 ? _nullishReceiverError() : _a2.b += c2;
//
// // 4) 不带括号的复合赋值
// (_a3 = a3) === null || _a3 === void 0 || (_a3 = _a3.b.c) === null || _a3 === void 0 || (_a3.d.e += 3);
//
// // 5) 值被忽略
// function fn6(obj) {
//   var _obj$prop$x;
//   obj === null || obj === void 0 || (_obj$prop$x = obj.prop.x) === null || _obj$prop$x === void 0 || (_obj$prop$x.y = 2);
// }
//
// // 6) 值被使用
// const r7 = (_obj = obj7) === null || _obj === void 0 ? void 0 : _obj.p.x = 2;
//
// // 7) lhs 不含可选链
// a8.b.c = d8;
//
// // 8) lhs 是解构模式
// [x9, y9] = arr9;
//
// // 9) 括号包的不是可选链
// a10.b = c10;
//
// // 10) 解构默认值里的可选链赋值
// function fn11({
//   k = (_o => (_o = o11) === null || _o === void 0 ? void 0 : _o.p = 1)()
// } = {}) {}

console.log(result?.code);

// ---- noDocumentAll 假设对照 ----
// 实测走 NULLISH_CHECK_NO_DDA 模板，收窄成 == null；顶层唯一语句是
// completion record，所以不走 || 短路形而是三元。另外 a 是未声明的
// 全局标识符，isStatic 为假，受体仍要被暂存进 _a
const ddaCode = `
a?.b = c;
`;

console.log("\n===== noDocumentAll =====");
console.log(
  transformSync(ddaCode, {
    configFile: false,
    babelrc: false,
    plugins: [[ocaPlugin, { version: "2023-07" }] as any],
    assumptions: { noDocumentAll: true },
  })?.code,
);

// var _a;
// (_a = a) == null ? void 0 : _a.b = c;

/*
实测结论：
1. version 选项会透传给 inherits 的 syntax 插件：[plugin, opts] 的 opts
   同时交给本体和 inherits 链处理，syntax 插件用 v.invariant 硬性卡
   version === "2023-07"，不传直接抱错、一个用例都跑不了。
2. 三元形还是 || 短路形，由委托层 transformOptionalChain 的两个量决定：
   - ifNullish 是不是 void 0（不带括号时 buildUndefinedNode）；
   - isEvaluationValueIgnored：父级是 ExpressionStatement 且
     !isCompletionRecord()，或父级是序列表达式且自己不是末项。
   两者都真 → `check || result`；否则 → `check ? ifNullish : result`。
3. 同一行语句换个位置形态就变：fixture general/basic 里
   `a.b?.c.d?.e.f = g;` 是文件唯一语句（末尾，是 completion record）→ 三元；
   本站场景 1 后面还有九条语句 → || 短路。对照 fixtures 逐字节比对时
   这是个隐蔽变量，输出形态依赖语句在程序中的位置而非只有自身语法。
   函数体内的语句永远不是 completion record（isCompletionRecord 遇到
   函数边界直接返回 allowInsideFunction=undefined），所以场景 5 必是 || 形，
   与 fixture value-ignored 一致。
4. 括号语义在本站落地为 ifNullish：非空分支照常赋值，nullish 分支抛
   nullishReceiverError；operator === "=" 时额外包序列 (右值, 抛错)，
   保证抛错前右值副作用照常执行；+= 这类不走（复合赋值的右值要参与
   非空分支的读取，不能提前单独求值）。序列里的右值用了 cloneNode：
   原右值节点还挂在非空分支的赋值里，同一个对象不能挂两处。
5. 三道早退门实测全部按预期不介入：解构模式 lhs（isExpression 假，
   注意得是裸解构赋值 `[x, y] = arr`；`const [x, y] = arr` 是
   VariableDeclarator，根本不触发本站 visitor）、
   lhs 无可选链、括号包普通成员链（skipTransparentExprWrappers 后
   isOptionalMemberExpression 为假）；场景 9 产物里括号被生成器丢掉了，
   extra.parenthesized 不影响输出。
6. 场景 10 命中委托层的 Pattern 包裹分支：scope.path.isPattern() 且
   needsMemoize → 整条先包成 (() => expr)() 重新排队，二次访问时
   临时变量落进箭头函数作用域；又命中 scope.push 的形参优化，
   _o 直接成了箭头函数形参。与 nullish-coalescing 那站的探针实测同构。
7. 两个 assumption（noDocumentAll / pureGetters）在本站只负责组装进
   assumptions 对象交给委托层；pureGetters 只影响可选调用和计算键暂存
   粒度，赋值 lhs 场景里只有 noDocumentAll 有可见差异（见对照段）。
8. nullishReceiverError 是 minVersion 7.22.6 的内部 helper，默认 inline
   模式直接内联进产物顶部（签名里的形参 r 用不上，仅为规避 lint）。
9. 受体要不要暂存看 scope.isStatic：函数形参 obj（场景 5）第一环
   直接 `obj === null` 不建临时变量；未声明的全局 a / obj7（场景 2、6、
   dda 段）isStatic 为假，写成 `(_a = a) === null || _a === void 0`，
   防止全局 getter 被读两遍。这与 nullish-coalescing 那站的暂存粒度
   结论同源，只是宿主从二元表达式换成了赋值左值链。
*/
