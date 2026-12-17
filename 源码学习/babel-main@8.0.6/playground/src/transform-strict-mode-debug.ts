import { transformSync } from "@babel/core";
// @ts-ignore 忽略类型检查
import strictModePlugin from "@babel/plugin-transform-strict-mode";

// 测试「强制注入 "use strict"」。
// 逻辑极简：进 Program → 已有 use strict 指令就跳过，否则 unshiftContainer
// 把 Directive 插到 directives 数组最前面（★ 真正的容器插入 API）。
// 三个关注点：
// 1) 无指令的脚本：插入 "use strict"
// 2) 已有指令：不重复插入（幂等）
// 3) shebang：interpreter 字段独立于 directives，插入后仍在第一行
// 顺带观察：前置注释归属如何保持（fixtures 的 leading-comments 场景）
const cases = [
  ["普通脚本", "foo();\nbar();"],
  ["已有 use strict", '"use strict";\nfoo();'],
  ["带 shebang", "#!/usr/bin/env node\nvar a = 1;"],
  ["前置注释", "// comment\nmodule.exports = {};"],
];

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

for (const [label, code] of cases) {
  const result = transformSync(code, {
    configFile: false,
    babelrc: false,
    sourceType: "script",
    plugins: [strictModePlugin as any],
  });
  console.log(`===== ${label} =====`);
  console.log(result?.code);
}
