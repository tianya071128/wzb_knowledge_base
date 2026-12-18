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
        //          ↑第 0 个是"默认导出说明符"，命名空间那个就挤到第 1 位
        // 所以：第 0 个若是 ExportDefaultSpecifier → 目标在下标 1，否则在下标 0
        const index = t.isExportDefaultSpecifier(specifiers[0]) ? 1 : 0;

        // 如果说明符数组里没有"命名空间导出说明符"，则无需转换，直接返回
        if (!t.isExportNamespaceSpecifier(specifiers[index])) return;

        // 要替换出去的新语句
        const nodes = [];

        // 只有"两种导出挤在一句"的老写法才会进这里：
        //   export v, * as ns from "m"     ← index === 1 说明第 0 个是默认导出说明符 v
        //  处理办法：先把前面那个说明符单独拆成一条完整导出语句，放到 nodes 最前面。
        if (index === 1) {
          nodes.push(
            t.exportNamedDeclaration(
              null,
              // 从原数组里"取出并移除"第 0 个（就是 v）
              [specifiers.shift()!],
              node.source
            ),
          );
        }

        // 取出 "* as ns" 说明符
        const specifier = specifiers.shift()!;

        // 解构出对外名字。这个节点只有一个 exported 字段（对比 ExportSpecifier
        // 还有 local）——因为 * 本身没有局部名可取
        // * as foo
        //       ↑ exported 字段就是对外名字
        const { exported } = specifier;
        // 生成唯一 Identifier（标识符）AST 节点
        const uid = scope.generateUidIdentifier(
          // @ts-expect-error Identifier ?? StringLiteral
          exported.name ?? exported.value,
        );

        // 一次压入两条新语句，对应那句经典拆解：
        //   export * as ns from "m" 
        //        →   import * as _ns from "m";
        //        →   export { _ns as ns };
        nodes.push(
          // 生成 import * as _ns from "m";
          t.importDeclaration(
            [t.importNamespaceSpecifier(uid)],
            t.cloneNode(node.source!),
          ),
          // 生成 export { _ns as ns };
          t.exportNamedDeclaration(null, [
            t.exportSpecifier(t.cloneNode(uid), exported),
          ]),
        );

        // 收尾的"残渣检查"：前面两次 shift 把 * as ns（以及老写法的默认说明符）
        // 都摘走了，如果数组里还剩东西（比如 export { a, b }, * as ns from "m"
        // 里的 a、b），说明原语句还有存在价值，把它（已被改空的 node）
        // 原样追加回篮子——注意此时它已不含命名空间说明符，是一条合法普通导出
        if (node.specifiers.length >= 1) {
          nodes.push(node);
        }

        // 一条语句换成多条语句：replaceWithMultiple（1 换 N）
        //   返回新节点的 path 数组，顺序和 nodes 一致 → 解构取第 1 条 = import 那句 
        const [importDeclaration] = path.replaceWithMultiple(nodes);
        // 新增的 import 是"凭空多出来的声明"，作用域表还不知道 _ns 的存在。
        // registerDeclaration 负责补登记：把 _ns 写进 scope.bindings，
        // 之后的重名避让、遮蔽判断、改名才不会漏了它。
        path.scope.registerDeclaration(importDeclaration);
      },
    },
  };
});
