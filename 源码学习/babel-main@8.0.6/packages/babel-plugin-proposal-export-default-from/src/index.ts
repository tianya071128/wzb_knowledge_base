import { declare } from "@babel/helper-plugin-utils";
import { types as t } from "@babel/core";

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

export default declare(api => {
  api.assertVersion(REQUIRED_VERSION("^7.0.0-0 || ^8.0.0"));

  return {
    name: "proposal-export-default-from",
    // 往 parser.plugins 里推一个语法开关的名字
    //   exportDefaultFrom 是 babel-parser 内部注册的插件名，注意是驼峰写法，
    //   不是 npm 包名 @babel/plugin-syntax-export-default-from
    // 推上去之后，parser 才认识这种新语法，才可能产出对应 AST 节点
    manipulateOptions: (_, parser) => parser.plugins.push("exportDefaultFrom"),

    visitor: {
      /** 
       * 具名导出声明节点 --> 对应 ES Module 里各种 `export { ... }` 形式。
       */
      ExportNamedDeclaration(path) {
        const { node } = path;
        const { specifiers, source } = node;

        // 只有当 specifiers[0] 是默认导出重命名形式时才处理
        //  -> export foo from "bar"; 满足
        //  -> export fooC, * as nsC from "baz"; 满足
        if (!t.isExportDefaultSpecifier(specifiers[0])) return;

        // shift "取出并删掉第一项"。删除是有意的: 
        //   export fooA, { x } from "mod"
        //   摘完 specifiers 只剩 [ExportSpecifier x]，下面才能判断剩下的是什么
        const { exported } = specifiers.shift()!;

        // 判断摘掉第一项之后，剩下的是不是全是普通具名说明符
        // 两种情况成立：
        //   export fooA, { x, y as w } from "mod"   剩 [ExportSpecifier, ExportSpecifier]
        //   export fooA from "bar"                  剩空数组，而 every 对空数组恒返回 true
        // 后面这条正是最常见写法的去处，所以不需要为它单独准备分支
        if (specifiers.every(s => t.isExportSpecifier(s))) {
          // 能原地改的原因：原语句本身就带着 source，
          // 而 export { default as fooA, x } from "mod" 是合法语法，
          // 所以只往说明符列表里加一项就够了，不用新增语句
          // export fooA, { x, y as w } from "mod"
          //  --> export { default as fooA, x, y as w } from "mod"
          specifiers.unshift(
            // 生成 default as fooA 类似节点
            t.exportSpecifier(t.identifier("default"), exported),
          );

          // 到此结束。整棵树只动了数组内容，节点本身没被替换，
          // 所以既不用 replaceWith 也不用担心重访
          return;
        }

        // 走到这里说明剩下的说明符里有不能并排写的东西，最常见就是 * as ns：
        //   export { default as foo, * as ns } from "m"    这种语法不成立
        // 所以只能另起一句
        // insertBefore 把新节点插在"当前这条语句"的前面，位置相对自己
        //  e.g: export fooC, * as nsC from "baz";
        //        -> export { default as fooC } from "baz";
        //           export * as nsC from "baz";
        path.insertBefore(
          // 生成 export { default as fooC } from "baz" 这样的节点
          t.exportNamedDeclaration(
            null,
            // 生成 default as fooC 类似节点
            [t.exportSpecifier(t.identifier("default"), exported)],
            // 源文件路径节点
            t.cloneNode(source),
          ),
        );
      },
    },
  };
});
