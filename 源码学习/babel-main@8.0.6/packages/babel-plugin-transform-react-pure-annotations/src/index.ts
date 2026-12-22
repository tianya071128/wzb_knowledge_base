import { declare } from "@babel/helper-plugin-utils";
import annotateAsPure from "@babel/helper-annotate-as-pure";
import { types as t, type NodePath } from "@babel/core";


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

// 转换结果:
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

// Mapping of React top-level methods that are pure.
// This plugin adds a /*#__PURE__#/ annotation to calls to these methods,
// so that terser and other minifiers can safely remove them during dead
// code elimination.
// See https://reactjs.org/docs/react-api.html
const PURE_CALLS: [string, Set<string>][] = [
  [
    "react",
    new Set([
      "cloneElement",
      "createContext",
      "createElement",
      "createFactory",
      "createRef",
      "forwardRef",
      "isValidElement",
      "memo",
      "lazy",
    ]),
  ],
  ["react-dom", new Set(["createPortal"])],
];

// 给指定的 React 工具函数调用添加 `/*#__PURE__*/` 注释标记
// 辅助打包压缩工具做 tree‑shaking，不改变代码运行行为。
export default declare(api => {
  api.assertVersion(REQUIRED_VERSION("^7.0.0-0 || ^8.0.0"));

  return {
    name: "transform-react-pure-annotations",
    visitor: {
      /**
       * CallExpression：函数调用表达式 AST 节点
       *  - e.g: f(1, 2, 3)
       */
      CallExpression(path) {
        // 判断当前调用是否是需要标记的 React 调用
        if (isReactCall(path)) {
          // 是：添加 /*#__PURE__*/ 注释标记
          annotateAsPure(path);
        }
      },
    },
  };
});

/**
 * 判断当前 CallExpression 是否是需要标记 #__PURE__ 的 React 调用
 * 覆盖两种写法：
 * 1. 命名导入：import { forwardRef, memo } from "react"; 
 *    forwardRef(Comp)
 * 2. 成员访问：import React from "react"; 或者 import * as React from "react";
 *    React.memo(Comp)
 */
function isReactCall(path: NodePath<t.CallExpression>) {
  // If the callee is not a member expression, then check if it matches 如果被叫方不是成员表达式，则检查它是否匹配
  // a named import, e.g. `import {forwardRef} from 'react'`. 命名导入，例如“react”中的“import{forwardRef}”。

  // 取出被调用方: path.callee 的 path 路径
  const calleePath = path.get("callee");

  // 路径一：裸函数调用，对应 import { forwardRef } from "react" 后直接 forwardRef()
  if (!calleePath.isMemberExpression()) {
    // 遍历预设表 PURE_CALLS：key 是模块名（"react"），value 是方法集合
    for (const [module, methods] of PURE_CALLS) {
      for (const method of methods) {
        // referencesImport：Babel 工具，判断这个标识符是否来自该模块的指定导出
        if (calleePath.referencesImport(module, method)) {
          // 命中: 是指定的 react 模块 或 react-dom 模块中导出的指定方法
          return true;
        }
      }
    }

    // 否则没有命中
    return false;
  }

  // Otherwise, check if the member expression's object matches 否则，检查成员表达式的对象是否匹配
  // a default import (`import React from 'react'`) or namespace 默认导入（从'React'导入React）或命名空间
  // import (`import * as React from 'react'), and check if the import（`import*as React from `React'），并检查
  // property matches one of the pure methods. 属性与纯方法之一匹配。

  // 路径二：成员访问的函数调用形式
  // 对应 import React from "react" 或者 import * as React from "react" 的 React.memo(Comp)
  const object = calleePath.get("object");
  const callee = calleePath.node;
  // computed 为真: 计算属性, 属性名运行时才知道, 不符合要求
  if (!callee.computed && t.isIdentifier(callee.property)) {
    const propertyName = callee.property.name;
    for (const [module, methods] of PURE_CALLS) {
      // object 是默认导入 import React from "react" 或者命名空间导入 import * as React from "react"
      if (
        object.referencesImport(module, "default") ||
        object.referencesImport(module, "*")
      ) {
        // 判断属性名在纯方法列表里
        return methods.has(propertyName);
      }
    }
  }

  // 否则没有命中
  return false;
}
