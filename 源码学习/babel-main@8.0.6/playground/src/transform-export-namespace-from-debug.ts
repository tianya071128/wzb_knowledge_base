import { transformSync } from "@babel/core";
// @ts-ignore 忽略类型检查
import exportNamespacePlugin from "@babel/plugin-transform-export-namespace-from";

// 测试「export * as ns from "x"」降级（ES2020 语法，旧工具链不认）。
// 拆成两句：先 import * as 临时名，再具名导出成原来的名字。
//   export * as foo from "bar";
//   → import * as _foo from "bar";  export { _foo as foo };
// 四个场景（对照源码）：
// 1) 普通标识符导出名
// 2) 字符串导出名（exported 是 StringLiteral，取 .value）
// 3) default 作为导出名
// 4) 普通具名导出不该被动（早退分支）
// 5) 名字撞车：已有 _foo 时 generateUid 会避让成 _foo2
const cases = [
  ["普通", `export * as foo from "bar";`],
  ["字符串名", `export * as "some exports" from "foo";`],
  ["default 名", `export * as default from "foo";`],
  ["非命名空间导出（不动）", `export { a, b } from "c";`],
  ["撞名避让", `var _foo = 1;\nexport * as foo from "bar";`],
];

`
===== 普通 =====
import * as _foo from "bar";
export { _foo as foo };
===== 字符串名 =====
import * as _someExports from "foo";
export { _someExports as "some exports" };
===== default 名 =====
import * as _default from "foo";
export { _default as default };
===== 非命名空间导出（不动） =====
export { a, b } from "c";
===== 撞名避让 =====
var _foo = 1;
import * as _foo2 from "bar";
export { _foo2 as foo };
`

for (const [label, code] of cases) {
  const result = transformSync(code, {
    configFile: false,
    babelrc: false,
    sourceType: "module",
    plugins: [exportNamespacePlugin as any],
  });
  console.log(`===== ${label} =====`);
  console.log(result?.code);
}
