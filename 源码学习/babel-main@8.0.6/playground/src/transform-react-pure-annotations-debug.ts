import { transformSync } from "@babel/core";
// @ts-ignore 忽略类型检查
import purePlugin from "@babel/plugin-transform-react-pure-annotations";

// 测试 React 纯函数注释插件。它不改代码结构，只在调用前挂一个 /*@__PURE__*/ 注释，
// 告诉 terser 等压缩器：这个调用没有副作用，未被引用时可以在死代码消除里整段删掉。
//   import React from "react";
//   React.createElement("div");        →  /*#__PURE__*/React.createElement("div");
// 判定分两条路径，取决于调用写法：
//   一、React.createElement(...)  成员访问，要求非 computed，再查默认导入/命名空间导入
//   二、createElement(...)        裸函数调用，要求具名导入自 react 且在白名单里
// 白名单在源码顶部 PURE_CALLS：react 九个方法加 react-dom 的 createPortal。
//
// 场景安排（1、3、5 对照 fixtures，其余为自行扩展）：
// 1) 默认导入 + 点调用：命中第一条路径
// 2) 命名空间导入：referencesImport 传 "*" 的那支
// 3) 具名导入 + 裸调用：命中第二条路径
// 4) 具名导入但不在白名单：useState 不该标注
// 5) computed 成员访问：对应 fixtures 的 invalid-computed，不该标注
// 6) 方法名撞车但模块不是 react：不该标注
// 7) 嵌套调用：外层和内层都是 CallExpression，看是否各标注一次
// 8) react-dom 的 createPortal：第二张表
// 9) 源码已带 @__PURE__：helper 里 isPureAnnotated 的去重分支
// 10) 普通对象方法恰好同名：没有 import 关联，不该标注
const code = `
// 1) 默认导入 + 点调用
import React from "react";
const a1 = React.createElement("div");

// 2) 命名空间导入
import * as ReactNs from "react";
const a2 = ReactNs.createRef();

// 3) 具名导入 + 裸调用
import { forwardRef } from "react";
const a3 = forwardRef((props, ref) => null);

// 4) 具名导入但不在白名单
import { useState } from "react";
const a4 = useState(0);

// 5) computed 成员访问
const k5 = "createElement";
const a5 = React[k5]("div");

// 6) 方法名撞车但模块不对
import Foo from "other-lib";
const a6 = Foo.createElement("div");

// 7) 嵌套调用
const a7 = React.createElement(React.createElement("span"));

// 8) react-dom
import ReactDOM from "react-dom";
const a8 = ReactDOM.createPortal(child, container);

// 9) 已带 pure 注释
/* @__PURE__ */ React.memo(Base);

// 10) 无 import 关联的同名方法
const Lib = { createElement() {} };
const a9 = Lib.createElement("div");
`;

const result = transformSync(code, {
  configFile: false,
  babelrc: false,
  sourceType: "module",
  plugins: [purePlugin as any],
});

console.log("转换结果：");

`
// 1) 默认导入 + 点调用
import React from "react";
const a1 = /*#__PURE__*/React.createElement("div");

// 2) 命名空间导入
import * as ReactNs from "react";
const a2 = /*#__PURE__*/ReactNs.createRef();

// 3) 具名导入 + 裸调用
import { forwardRef } from "react";
const a3 = /*#__PURE__*/forwardRef((props, ref) => null);

// 4) 具名导入但不在白名单
import { useState } from "react";
const a4 = useState(0);

// 5) computed 成员访问
const k5 = "createElement";
const a5 = React[k5]("div");

// 6) 方法名撞车但模块不对
import Foo from "other-lib";
const a6 = Foo.createElement("div");

// 7) 嵌套调用
const a7 = /*#__PURE__*/React.createElement(/*#__PURE__*/React.createElement("span"));

// 8) react-dom
import ReactDOM from "react-dom";
const a8 = /*#__PURE__*/ReactDOM.createPortal(child, container);

// 9) 已带 pure 注释
/* @__PURE__ */
/*#__PURE__*/React.memo(Base);

// 10) 无 import 关联的同名方法
const Lib = {
  createElement() {}
};
const a9 = Lib.createElement("div");
`

console.log(result?.code);

// ── 补充实验：helper 里的去重分支到底什么时候生效 ──────────────
// 上面第 9 场已带 /* @__PURE__ */ 却还是被再加了一次，怀疑源码注释
// 被 parser 挂到了外层 ExpressionStatement 而非 CallExpression，
// 于是 isPureAnnotated 读 node.leadingComments 读不到。这里打点确认。
// 实测结论，假设成立：
//   A) 注释写在语句最前   CallExpression.leadingComments = null，父语句才持有 → 重复添加
//   B) 同上但写 /*#__PURE__*/  依然 null → 重复添加，说明与注释文本无关
//   C) 注释在等号右侧紧贴调用  CallExpression.leadingComments = [" @__PURE__ "] → 正确跳过
// 即去重只在注释直接附着于 CallExpression 时生效。重复标注本身无害，
// 压缩器看到多个 pure 标记等价于一个。
const probe = () => ({
  name: "leadingComments-probe",
  visitor: {
    CallExpression(path: any) {
      const callee = path.node.callee;
      const name = callee?.property?.name ?? callee?.name;
      if (name === "createElement" || name === "memo") {
        console.log(
          `  CallExpression[${name}] leadingComments =`,
          JSON.stringify(path.node.leadingComments?.map((c: any) => c.value) ?? null),
        );
        console.log(
          `  父 ExpressionStatement leadingComments =`,
          JSON.stringify(
            path.parentPath.node.leadingComments?.map((c: any) => c.value) ?? null,
          ),
        );
      }
    },
  },
});

const code2 = `
import React from "react";

// A) 注释写在语句最前面
/* @__PURE__ */ React.createElement("a");

// B) 用 helper 里那个精确写法
/*#__PURE__*/ React.createElement("b");

// C) 注释在等号右侧，紧贴调用
const c3 = /* @__PURE__ */ React.createElement("c");
`;

console.log("\n注释归属打点：");
transformSync(code2, {
  configFile: false,
  babelrc: false,
  sourceType: "module",
  plugins: [probe as any],
});

console.log("\n只开本插件时的产物：");
console.log(
  transformSync(code2, {
    configFile: false,
    babelrc: false,
    sourceType: "module",
    plugins: [purePlugin as any],
  })?.code,
);
