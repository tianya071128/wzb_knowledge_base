import { transformSync } from "@babel/core";
// @ts-ignore 忽略类型检查
import dynamicImportPlugin from "@babel/plugin-transform-dynamic-import";
// @ts-ignore 忽略类型检查
import modulesCommonjsPlugin from "@babel/plugin-transform-modules-commonjs";

// 测试动态 import 转换插件。
// 这个插件很特别：自己一行 AST 都不改，只负责两件事
//   一、在每个文件上打一个标记，告诉 modules 插件"这里有 import()，你们该动手了"
//   二、检查有没有配 modules 插件，没配就直接报错
// 真正改写 import() 的是 modules-commonjs / amd / systemjs，改写方向由它们决定。
// 对应 fixtures：missing-module-transform 测抛错，commonjs/* 测正常产物，
//                amd/missing-plugin 测只配 modules 时的原样保留。
//
// 场景安排：
// 1) 只配本站插件：应当抛 MODULES_NOT_FOUND
// 2) 本站 + modules-commonjs：import() 被换成 Promise + require
// 3) 只配 modules-commonjs、不配本站：import() 原样不动
// 4) 探针插件：把 file 上那两个 key 读出来，证明握手方向
// 5) 数字说明符 import(2)：要绕一圈转字符串
// 6) parserOpts.createImportExpression 关掉时的形态差异
const code = `
import("mod");
`;

console.log("===== 1) 只配本站插件 =====");

// unknown file: @babel/plugin-transform-dynamic-import depends on a modules
// transform plugin. Supported plugins are:
//  - @babel/plugin-transform-modules-commonjs ^7.4.0
//  - @babel/plugin-transform-modules-amd ^7.4.0
//  - @babel/plugin-transform-modules-systemjs ^7.4.0
// 与 fixtures/missing-module-transform/options.json 里的 throws 前两句逐字一致
// 注意那个用例的 input.js 是空文件也照样报错，因为检查在 Program 入口无条件执行

try {
  const bad = transformSync(code, {
    configFile: false,
    babelrc: false,
    sourceType: "module",
    plugins: [dynamicImportPlugin as any],
  });
  console.log("没抛错，产物：", bad?.code);
} catch (error) {
  console.log((error as Error).message.split("\n").slice(0, 6).join("\n"));
}

// ---- 2) 本站 + modules-commonjs ----
const withModulesCode = `
const modP = import("mod");
export const value = 1;
`;

const ok = transformSync(withModulesCode, {
  configFile: false,
  babelrc: false,
  sourceType: "module",
  plugins: [dynamicImportPlugin as any, modulesCommonjsPlugin as any],
});

console.log("\n===== 2) 本站 + modules-commonjs =====");

// "use strict";
// Object.defineProperty(exports, "__esModule", { value: true });
// exports.value = void 0;
// function _interopRequireWildcard(e, t) { ...完整函数体... }
// const modP = Promise.resolve().then(() => _interopRequireWildcard(require("mod")));
// const value = exports.value = 1;
// 对比 fixtures/commonjs/module/output.js 写的是 babelHelpers.interopRequireWildcard(...)：
// 那边测了 helperMode: global，本站没配所以走默认的内联注入，同一机制两种形态

console.log(ok?.code);

// ---- 3) 只配 modules-commonjs ----
// 没有本站打的标记，modules-commonjs 的 visitor 第一行就 return 了
const onlyModules = transformSync(withModulesCode, {
  configFile: false,
  babelrc: false,
  sourceType: "module",
  plugins: [modulesCommonjsPlugin as any],
});

console.log("\n===== 3) 只配 modules-commonjs，不配本站 =====");

// import("mod") 原样保留，只处理静态 import/export
// 实测：const modP = import("mod");  —— 改写动作没发生，证据就是本站那个标记没人打

console.log(onlyModules?.code);

// ---- 4) 探针插件读 file 标记 ----
// 实测输出：
//   @babel/plugin-proposal-dynamic-import = 8.0.1        ← 本站 pre 打的，值是当前包版本
//   @babel/plugin-transform-modules-* = commonjs          ← modules-commonjs pre 打的
//   节点类型 = ImportExpression
const probePlugin = {
  name: "probe",
  visitor: {
    Program(path: any, state: any) {
      const file = state.file;
      console.log(
        "  @babel/plugin-proposal-dynamic-import =",
        file.get("@babel/plugin-proposal-dynamic-import"),
      );
      console.log(
        "  @babel/plugin-transform-modules-* =",
        file.get("@babel/plugin-transform-modules-*"),
      );
      console.log(
        "  节点类型 =",
        file.ast.program.body.some((stmt: any) =>
          JSON.stringify(stmt).includes("ImportExpression"),
        )
          ? "ImportExpression"
          : "CallExpression + Import callee",
      );
    },
  },
};

console.log("\n===== 4) 探针读跨插件标记 =====");

transformSync(withModulesCode, {
  configFile: false,
  babelrc: false,
  sourceType: "module",
  plugins: [dynamicImportPlugin as any, modulesCommonjsPlugin as any, probePlugin as any],
});

// ---- 5) 说明符是数字 ----
const numberCode = `import(2);`;

console.log("\n===== 5) import(2) =====");

console.log(
  transformSync(numberCode, {
    configFile: false,
    babelrc: false,
    sourceType: "module",
    plugins: [dynamicImportPlugin as any, modulesCommonjsPlugin as any],
  })?.code,
);

// ---- 6) 关掉 createImportExpression ----
// parser 该选项决定 import() 解析成 ImportExpression 还是 CallExpression
console.log("\n===== 6) createImportExpression: false =====");

console.log(
  transformSync(code, {
    configFile: false,
    babelrc: false,
    sourceType: "module",
    parserOpts: { createImportExpressions: false },
    plugins: [dynamicImportPlugin as any, modulesCommonjsPlugin as any],
  })?.code,
);

// ---- 9) 时序验证：为什么那个检查写在 Program 而不是 pre ----
// 把探针排在 modules-commonjs 之前，看两个阶段各自能读到什么
const timingProbe = {
  name: "timing-probe",
  pre() {
    console.log(
      "  pre 阶段      =",
      this.file.get("@babel/plugin-transform-modules-*"),
    );
  },
  visitor: {
    Program() {
      console.log(
        "  Program 阶段  =",
        this.file.get("@babel/plugin-transform-modules-*"),
      );
    },
  },
};

console.log("\n===== 9) pre 与 Program 两个阶段读标记 =====");

// 实测：
//   pre 阶段      = undefined
//   Program 阶段  = commonjs
// 因为 pre 是按插件配置顺序依次跑的，探针排在前面时 modules 插件的 pre 还没执行。
// 所以本站那个存在性检查绝对不能写在 pre 里，否则“明明配了却报错”

transformSync(code, {
  configFile: false,
  babelrc: false,
  sourceType: "module",
  plugins: [timingProbe as any, modulesCommonjsPlugin as any],
});
