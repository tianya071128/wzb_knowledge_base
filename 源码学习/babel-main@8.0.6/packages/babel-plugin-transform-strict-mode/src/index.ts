import { declare } from "@babel/helper-plugin-utils";
import { types as t } from "@babel/core";

// 测试「强制注入 "use strict"」。
// 逻辑极简：进 Program → 已有 use strict 指令就跳过，否则 unshiftContainer
// 把 Directive 插到 directives 数组最前面（★ 真正的容器插入 API）。
// 三个关注点：
// 1) 无指令的脚本：插入 "use strict"
// 2) 已有指令：不重复插入（幂等）
// 3) shebang：interpreter 字段独立于 directives，插入后仍在第一行
// 顺带观察：前置注释归属如何保持（fixtures 的 leading-comments 场景）
[
  ["普通脚本", "foo();\nbar();"],
  ["已有 use strict", '"use strict";\nfoo();'],
  ["带 shebang", "#!/usr/bin/env node\nvar a = 1;"],
  ["前置注释", "// comment\nmodule.exports = {};"],
];

// 转换结果
`
===== 普通脚本 =====
"use strict";

foo();
bar();
===== 已有 use strict =====
"use strict";

foo();
===== 带 shebang =====
#!/usr/bin/env node
"use strict";

var a = 1;
===== 前置注释 =====
"use strict";

// comment
module.exports = {};
`


export default declare(api => {
  api.assertVersion(REQUIRED_VERSION("^7.0.0-0 || ^8.0.0"));

  return {
    name: "transform-strict-mode",

    visitor: {
      /**
       * 根节点（Root），一份 JS 文件整体对应的 AST
       * 
       *  interface Program {
       *    // 节点类型标识
       *    type: "Program";
       *    // 源码类型，脚本还是模块
       *    sourceType: "script" | "module";
       *    // 指令列表
       *    directives: Directive[];
       *    // 语句列表
       *    body: Statement[];
       *  }
       */
      Program(path) {
        const { node } = path;

        // 幂等保护：已有 "use strict" 就直接放弃注入。
        //   为什么不用 path.isInStrictMode()？—— 那个判定包含"module 源码天然严格"、
        //   class 体内等隐式严格场景；本插件的目标是**产出可见的指令文本**
        //   （给下游/给运行时的老引擎看），所以必须精确匹配"显式指令存在与否"
        for (const directive of node.directives) {
          if (directive.value.value === "use strict") return;
        }

        // 把 "use strict" 插到文件指令列表的最前面
        path.unshiftContainer(
          "directives",
          // 构造指令节点
          t.directive(t.directiveLiteral("use strict")),
        );
      },
    },
  };
});
