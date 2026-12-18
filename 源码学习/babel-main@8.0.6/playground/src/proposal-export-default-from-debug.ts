import { transformSync } from "@babel/core";
// @ts-ignore 忽略类型检查
import exportDefaultFromPlugin from "@babel/plugin-proposal-export-default-from";
// @ts-ignore 忽略类型检查
import exportNamespacePlugin from "@babel/plugin-transform-export-namespace-from";

// 测试「export default 简写导出」提案降级。
// 目标写法：把从模块直接借出默认导出
//   export foo from "bar";   →   export { default as foo } from "bar";
// 与上一站 export-namespace-from 同为 ExportNamedDeclaration 入口，
// 区别是那边必须造临时变量再拆成 import + export 两句，
// 这边不用临时变量，多数情况原地改一条就够。
//
// 六个场景（对照源码分支）：
// 1) 只有 default 说明符：shift 后数组为空，every 对空数组返回真 → 原地改
// 2) default 混普通说明符：剩下的全是 ExportSpecifier → 同样原地改，default 插到最前
// 3) default 混 * as ns：剩下不全是 ExportSpecifier → 另插一条到前面，原句保留
// 4) 不该动的：函数声明导出、具名导出、星号导出、本地具名导出
// 5) 本地默认导出 export default ...：那是 ExportDefaultDeclaration 节点，入口判不到
// 6) 与 export-namespace-from 同开：看两条插件接力后的最终形态
// 注意两道 parser 层检查，都轮不到插件运行：
//   导出名重复    → SyntaxError: `foo` has already been exported
//   本地导出未定义 → SyntaxError: Export 'local' is not defined
// 都在 babel-parser 里（checkDuplicateExports 与程序尾部校验）
const code = `
// 1) 基本
export fooA from "bar";

// 2) 混普通说明符
export vB, { x, y as w } from "mod";

// 3) 混命名空间说明符
export fooC, * as nsC from "baz";

// 4) 不该动的几种
export function fn() {}
export { named } from "x";
export * from "y";
var localX;
export { localX };

// 5) 本地默认导出，另一个节点类型
export default function def() {}
`;

const result = transformSync(code, {
  configFile: false,
  babelrc: false,
  sourceType: "module",
  plugins: [exportDefaultFromPlugin as any],
});

console.log("转换结果：");

`
 // 1) 基本
 export { default as fooA } from "bar";

 // 2) 混普通说明符
 export { default as vB, x, y as w } from "mod";

 // 3) 混命名空间说明符
 export { default as fooC } from "baz";
 export * as nsC from "baz";

 // 4) 不该动的几种
 export function fn() {}
 export { named } from "x";
 export * from "y";
 var localX;
 export { localX };

 // 5) 本地默认导出，另一个节点类型
 export default function def() {}
`

console.log(result?.code);

// ---- 6) 与 export-namespace-from 接力 ----
// 本站先把 default 拆成具名导出，剩下那条 * as ns 交给上一站的插件继续拆
const chainCode = `
export fooD, * as nsD from "bar";
`;

const chain = transformSync(chainCode, {
  configFile: false,
  babelrc: false,
  sourceType: "module",
  plugins: [exportDefaultFromPlugin as any, exportNamespacePlugin as any],
});

console.log("\n===== 6) 两插件接力 =====");

// export { default as foo } from "bar";
// import * as _ns from "bar";
// export { _ns as ns };

console.log(chain?.code);
