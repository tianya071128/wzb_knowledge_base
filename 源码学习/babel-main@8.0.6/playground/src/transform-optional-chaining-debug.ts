import { transformSync } from "@babel/core";
// @ts-ignore 忽略类型检查
import ocPlugin from "@babel/plugin-transform-optional-chaining";
// @ts-ignore 忽略类型检查
import ocaPlugin from "@babel/plugin-proposal-optional-chaining-assign";

// 读取端可选链降级本体。上一站 proposal-optional-chaining-assign 已穿过
// 其主菜 transform.ts，本站补齐外壳 index.ts + util.ts 与新机制：
//   willPathCastToBoolean 语境收窄、ifNullish 三态、delete 特判、wrapLast bind
//
// 场景安排：
// 1) 值被使用：const 初始化 → 三元 + void 0
// 2) if 测试位：布尔上下文 → NEG 反向模板 && 串联
// 3) ! 取反：同上，且整个 && 链被括号包住
// 4) || 左操作数：递归后落到非布尔语境 → 仍三元
// 5) ?? 右操作数 + if：递归通过 → NEG &&
// 6) ?? 左操作数：false 也是有效左值，不可收窄 → 三元
// 7) delete：ifNullish=true 字面量 → 恒 || 短路形
// 8) 可选方法调用：方法+受体双暂存，.call 修 this
// 9) (o?.m)()：wrapLast 用 bind 修 this
// 10) eval?.()：专属支路，(0, eval) 间接调用
// 11) 参数默认值 Pattern：needsMemoize → IIFE 包裹重排队
// 12) 末行语句：completion record → 三元，对照 || 形的位置依赖
const code = `
// 1) 值被使用
const v1 = o1?.a.b;

// 1.1) 多级
const v2 = o1?.a?.b.c;

// 2) if 测试位
function t2(o2) {
  if (o2?.a.b) r2();
}

// 3) 取反
const v3 = !o3?.a;

// 4) || 左操作数
function t4(o4) {
  const v4 = o4?.a || d4;
}

// 5) ?? 右操作数且在 if 里
function t5(o5) {
  if (z5 ?? o5?.a) {}
}

// 6) ?? 左操作数
function t6(o6) {
  if (o6?.a ?? z6) {}
}

// 7) delete
function t7(o7) {
  const v7 = delete o7?.a.b;
}

// 8) 可选方法调用
function t8(o8) {
  o8?.m?.(a8);
}

// 9) 括号包方法再调用
function t9(o9) {
  (o9?.m)();
}

// 10) 间接 eval
function t10() {
  eval?.("1");
}

// 11) 参数默认值里的可选链
function t11({ p11 = g11?.q } = {}) {}

// 12) 末行语句
l12?.m;
`;

const result = transformSync(code, {
  configFile: false,
  babelrc: false,
  plugins: [ocPlugin as any],
});

console.log("转换结果：");

// var _o, _o2, _l;
// // 1) 值被使用
// const v1 = (_o = o1) === null || _o === void 0 ? void 0 : _o.a.b;
//
// // 1.1) 多级
// const v2 = (_o2 = o1) === null || _o2 === void 0 || (_o2 = _o2.a) === null || _o2 === void 0 ? void 0 : _o2.b.c;
// // 2) if 测试位
// function t2(o2) {
//   if (o2 !== null && o2 !== void 0 && o2.a.b) r2();
// }
//
// // 3) 取反
// const v3 = !((_o2 = o3) !== null && _o2 !== void 0 && _o2.a);
//
// // 4) || 左操作数
// function t4(o4) {
//   const v4 = (o4 === null || o4 === void 0 ? void 0 : o4.a) || d4;
// }
//
// // 5) ?? 右操作数且在 if 里
// function t5(o5) {
//   if (z5 ?? (o5 !== null && o5 !== void 0 && o5.a)) {}
// }
//
// // 6) ?? 左操作数
// function t6(o6) {
//   if ((o6 === null || o6 === void 0 ? void 0 : o6.a) ?? z6) {}
// }
//
// // 7) delete
// function t7(o7) {
//   const v7 = o7 === null || o7 === void 0 || delete o7.a.b;
// }
//
// // 8) 可选方法调用
// function t8(o8) {
//   var _o8$m;
//   o8 === null || o8 === void 0 || (_o8$m = o8.m) === null || _o8$m === void 0 || _o8$m.call(o8, a8);
// }
//
// // 9) 括号包方法再调用：链的爸爸是 CallExpression 而非语句，不算值被忽略 → 三元
// function t9(o9) {
//   (o9 === null || o9 === void 0 ? void 0 : o9.m.bind(o9))();
// }
//
// // 10) 间接 eval
// function t10() {
//   eval === null || eval === void 0 || (0, eval)("1");
// }
//
// // 11) 参数默认值里的可选链
// function t11({
//   p11 = (_g => (_g = g11) === null || _g === void 0 ? void 0 : _g.q)()
// } = {}) {}
//
// // 12) 末行语句：completion record → 三元；未声明全局 l12 要暂存
// (_l = l12) === null || _l === void 0 ? void 0 : _l.m;

console.log(result?.code);

// ---- noDocumentAll 假设 ----
// 判空模板整族换成 ==/!= null 松比较
const ddaCode = `
function tA(a13) {
  if (a13?.b) r13();
  const c13 = a13?.b;
}
`;

console.log("\n===== noDocumentAll =====");
console.log(
  transformSync(ddaCode, {
    configFile: false,
    babelrc: false,
    plugins: [ocPlugin as any],
    assumptions: { noDocumentAll: true },
  })?.code,
);

// function tA(a13) {
//   if (a13 != null && a13.b) r13();
//   const c13 = a13 == null ? void 0 : a13.b;
// }

// ---- pureGetters 假设 ----
// 对照场景 8：简单成员链的方法不建 _o14$m 暂存，直接 o14.m 读两遍，
// 也不 .call，因为假定 getter 纯、重复属性读取无副作用
const pgCode = `
function tB(o14) {
  o14?.m?.(x14);
}
`;

console.log("\n===== pureGetters =====");
console.log(
  transformSync(pgCode, {
    configFile: false,
    babelrc: false,
    plugins: [ocPlugin as any],
    assumptions: { pureGetters: true },
  })?.code,
);

// function tB(o14) {
//   o14 === null || o14 === void 0 || o14.m === null || o14.m === void 0 || o14.m(x14);
// }

// ---- TS 透明壳 ----
// findOutermostTransparentParent 上溯到最外层 as 壳再判定 callee，
// bind 修正依旧命中；壳本身原样保留在产物里
const tsCode = `
function tC(o15) {
  ((o15?.m) as any)();
}
`;

console.log("\n===== TS 透明壳 =====");
console.log(
  transformSync(tsCode, {
    configFile: false,
    babelrc: false,
    parserOpts: { plugins: ["typescript"] },
    plugins: [ocPlugin as any],
  })?.code,
);

// function tC(o15) {
//   ((o15 === null || o15 === void 0 ? void 0 : o15.m.bind(o15)) as any)();
// }

// ---- 与 oca 站同挂：双插件互锁 ----
// 探针排最前，看降级前 OptionalMemberExpression 出现几次；
// 再验证赋值左值的链只被改写一遍
const probe = {
  name: "probe-optional-node",
  visitor: {
    OptionalMemberExpression(path: any) {
      console.log(`  探针：命中 OptionalMemberExpression optional=${path.node.optional}`);
    },
  },
};

const bothCode = `
g16?.h = 1;
k16?.m;
`;

console.log("\n===== 双插件互锁 =====");
console.log(
  transformSync(bothCode, {
    configFile: false,
    babelrc: false,
    plugins: [probe, [ocaPlugin, { version: "2023-07" }] as any, ocPlugin as any],
  })?.code,
);

// 探针只打印一次：赋值左值的链被 oca 先手改写，类型已翻转，探针看不见
//   探针：命中 OptionalMemberExpression optional=true
// var _g, _k;
// (_g = g16) === null || _g === void 0 || (_g.h = 1);
// (_k = k16) === null || _k === void 0 ? void 0 : _k.m;

/*
实测结论：
1. willPathCastToBoolean 递归规则实测：&& 与 || 的两边都递归上溯，?? 只有
   右边递归；序列非末项直接真，末项继续上溯；终点看父型：if/while/for 的
   test、一元 ! 为真。场景 2/3/5 被收窄成 NEG && 链，场景 4/6 仍三元。
   ?? 左边不收窄：false 也能有效触发 ??，不能提前丢原值。
2. ifNullish 三态全部实测：false → NEG 模板 + && 串联；true → 正向模板 +
   || 且恒为短路形（delete 专用）；void 0 → 看值是否被忽略再分三元/短路。
3. 场景 9 修正认知："值被忽略"查的是链的直接爸爸，不是整条语句。
   (o?.m)() 里链挂在 callee 位，爸爸不是 ExpressionStatement → 三元。
   上一站 oca 的 replacementPath 是整条赋值，才能直接命中语句判定。
4. bind 与 call 两套 this 修正分工：(o?.m)() 调用在括号外 → wrapLast
   建 .bind；o?.m?.() 调用环节本身可选 → 方法+受体双暂存后 .call。
5. eval?.() 专属支路：callee 换成 (0, eval) 序列间接调用，不建临时变量；
   而 foo.eval?.() 走普通方法支路带 .call。
6. uid 名数字尾巴会被截掉：o1→_o、l12→_l、g11→_g，撞名再递增（o3→_o2）；
   编号跨场景全文件累计。
7. 双插件互锁实证：探针排最前却只命中一次——oca 对 AssignmentExpression
   的改写发生在下钻之前，委托层把链上节点 type 原地翻成 MemberExpression，
   探针与同趟的 oc 都再也看不见那条链；第二行的普通读取链才轮到探针+oc。
   一趟双插件互不踩踏，"先外后内 + 类型翻转防护"推断成立。
8. TS 壳场景：as 节点原样保留在产物里（本站不卸 TS 语法），
   findOutermostTransparentParent 上溯到最外层壳后仍能识别 callee →
   bind 照常命中；与直接下钻的 skip 系 helper 方向相反。
9. index.ts 的 loose 已废弃：传入会 console.warn，但仍保留回退链
   assumption ?? loose ?? false，与 nullish-coalescing 那站同源。
*/
