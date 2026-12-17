import { declare } from "@babel/helper-plugin-utils";
import { types as t } from "@babel/core";

const cases = [
  ["普通", `export * as foo from "bar";`],
  ["字符串名", `export * as "some exports" from "foo";`],
  ["default 名", `export * as default from "foo";`],
  ["非命名空间导出（不动）", `export { a, b } from "c";`],
  ["撞名避让", `var _foo = 1;\nexport * as foo from "bar";`],
];

// 测试结果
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

export default declare(api => {
  api.assertVersion(REQUIRED_VERSION("^7.0.0-0 || ^8.0.0"));

  return {
    name: "transform-export-namespace-from",
    manipulateOptions: undefined,
    visitor: {
      /**
       * 具名导出声明节点, 对应 ES Module 里各种 `export { ... }` 形式。
       */
      ExportNamedDeclaration(path) {
        // 取出节点和作用域，再把说明符数组单独拎出来
        const { node, scope } = path;
        const { specifiers } = node;

        // 先定位 "* as ns" 排在第几位。
        // 因为存在一种老写法把两种导出塞进同一句：
        //   export v, * as ns from "m"
        //   ↑第 0 个是"默认导出说明符"，命名空间那个就挤到第 1 位
        // 所以：第 0 个若是 ExportDefaultSpecifier → 目标在下标 1，否则在下标 0
        const index = t.isExportDefaultSpecifier(specifiers[0]) ? 1 : 0;

        // 如果说明符数组里没有"命名空间导出说明符"，则无需转换，直接返回
        if (!t.isExportNamespaceSpecifier(specifiers[index])) return;

        const nodes = [];

        if (index === 1) {
          nodes.push(
            t.exportNamedDeclaration(null, [specifiers.shift()!], node.source),
          );
        }

        const specifier = specifiers.shift()!;
        const { exported } = specifier;
        const uid = scope.generateUidIdentifier(
          // @ts-expect-error Identifier ?? StringLiteral
          exported.name ?? exported.value,
        );

        nodes.push(
          t.importDeclaration(
            [t.importNamespaceSpecifier(uid)],
            t.cloneNode(node.source!),
          ),
          t.exportNamedDeclaration(null, [
            t.exportSpecifier(t.cloneNode(uid), exported),
          ]),
        );

        if (node.specifiers.length >= 1) {
          nodes.push(node);
        }

        const [importDeclaration] = path.replaceWithMultiple(nodes);
        path.scope.registerDeclaration(importDeclaration);
      },
    },
  };
});
