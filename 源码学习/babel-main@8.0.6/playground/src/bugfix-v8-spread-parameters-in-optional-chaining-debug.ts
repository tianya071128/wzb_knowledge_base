import { transformSync } from "@babel/core";
// @ts-ignore 忽略类型检查
import bugfixPlugin from "@babel/plugin-bugfix-v8-spread-parameters-in-optional-chaining";
// @ts-ignore 忽略类型检查
import ocPlugin from "@babel/plugin-transform-optional-chaining";

// V8 老 bug（crbug.com/v8/11558）：可选链的实参里出现"spread 后还有别的参数"，
// 如 f?.(...arr, 1)，某些版本会算错参数个数。本插件只把"中招"的可选链
// 提前降级掉，没中招的原样保留（native ?. 更快）。
// 降级本体直接 import 读取端插件导出的 transform——上一站"为什么导出 transform"的答案。
//
// shouldTransform 的两类中招（对照 util.ts 的两个 return true）：
//   f?.(...a, 1)    可选调用环节带病实参
//   o?.m(...a, 1)   调用环节不带 ?.，但链上游有 —— 同样中招
//
// 场景安排（1-4 对照 fixtures/basic，5-7 验证"没中招不动"，8 起自扩）：
// 1) 可选调用 + spread 后还有参数
// 2) 非可选调用但链上有 ?.，spread 后还有参数
// 3) 双层链，调用环节不带 ?.
// 4) a.b?.(...)：链里没有更早的 ?.，调用环节自己就是 → 也中招
// 5) spread 在末位 → 没中招
// 6) 无 spread → 没中招
// 7) 成员访问链无调用 → 没中招
// 8) 计算键链 + 带病调用
const code = `
// 1)
fn1?.(...b1, 1);

// 2)
a2?.b(...c2, 1);

// 3)
a3?.b?.(...c3, 1);

// 4)
a4.b?.(...c4, 1);

// 5) spread 在末位
f5?.(...b5);

// 6) 无 spread
f6?.(a6, b6);

// 7) 纯成员链
a7?.b.c;

// 8) 计算键
a8?.[k8](...b8, 2);
`;

const result = transformSync(code, {
  configFile: false,
  babelrc: false,
  plugins: [bugfixPlugin as any],
});

console.log("转换结果：");

// 预期：1/2/3/4/8 被降级；5/6/7 原样保留 ?.；场景 8 是文件末行 → 三元形
console.log(result?.code);

`
var _fn, _a, _a2, _a2$b, _a4$b, _a3, _a4;
// 1)
(_fn = fn1) === null || _fn === void 0 || _fn(...b1, 1);

// 2)
(_a = a2) === null || _a === void 0 || _a.b(...c2, 1);

// 3)
(_a2 = a3) === null || _a2 === void 0 || (_a2$b = _a2.b) === null || _a2$b === void 0 || _a2$b.call(_a2, ...c3, 1);

// 4)
(_a4$b = (_a3 = a4).b) === null || _a4$b === void 0 || _a4$b.call(_a3, ...c4, 1); 

// 5) spread 在末位
f5?.(...b5);

// 6) 无 spread
f6?.(a6, b6);

// 7) 纯成员链
a7?.b.c;

// 8) 计算键
(_a4 = a8) === null || _a4 === void 0 ? void 0 : _a4[k8](...b8, 2);
`

// ---- bugfix + 读取端同挂（对照 integration fixture）----
// 两个插件监听同一批节点，先手 transform 后类型翻转，另一家必然空转，
// 所以两种顺序产物应完全一致
const bothCode = `
fn9?.(...b9, 1);
a9?.b(...c9, 1);
f9?.(ok9);
`;

const forward = transformSync(bothCode, {
  configFile: false,
  babelrc: false,
  plugins: [ocPlugin as any, bugfixPlugin as any],
});

console.log("\n===== oc 在前 =====");
console.log(forward?.code);

const backward = transformSync(bothCode, {
  configFile: false,
  babelrc: false,
  plugins: [bugfixPlugin as any, ocPlugin as any],
});

console.log("\n===== bugfix 在前 =====");
console.log(backward?.code);

/*
实测结论：
1. 中招判定两类都验证：调用环节自己带 ?.（场景 1/4/8）；调用环节不带但链上游
   有 ?.（场景 2/3）。未中招的（spread 在末位 / 无 spread / 无调用环节，
   场景 5/6/7）原样保留 native ?. —— 这就是 bugfix 家和读取端插件的本质区别：
   只动中病的，不是全量降级。
2. 场景 8 三个看点：
   - 降级产物里 .call 没出现：this 修正只处理 optional:true 的调用环节，
     `(...b8, 2)` 这环 optional:false，成员调用形态原样保留、this 天然对；
   - 它在文件末行 → 三元形，又是"输出形态依赖语句位置"的老规矩；
   - 暂存 uid 叫 _a4 而不是 _a8：generateUid 基于节点名时会截掉数字尾巴，
     冲突后纯数字递增避让，和名字里的数字无关。
3. 双插件互挂两种顺序产物完全一致：先手 transform 把链上节点 type 翻转，
   后手插件的 Optional visitor 或 shouldTransform 都判不中——读取端导出的
   transform 就是给 bugfix 家复用的通道，两家共用同一套降级实现，
   谁先干活谁定成品，顺序不影响结果。
4. shouldTransform 开头注释 "This routine MUST not manipulate NodePath"：
   它和 transform 在同一批节点上先后跑，判定函数若改树会带偏后续插件；
   纯只读的拆链收集（不翻 type）和 transform 里的改写拆链形成对照——
   同一件事的两种写法，区别就在要不要留副作用。
5. chains[i+1] 不会越界：调用环节 optional:false 时，链里必有更深的 optional
   环节（否则 parser 和 assertOptionalChainStart 就不答应 Optional 节点存在），
   这个类型层的安全感由上一站学的校验器提供。
*/
