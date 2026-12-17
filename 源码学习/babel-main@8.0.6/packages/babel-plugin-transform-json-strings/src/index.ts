import { declare } from "@babel/helper-plugin-utils";
import type { NodePath, types as t } from "@babel/core";

const code = `
// 1) 裸 U+2028 / U+2029（要改写）
var a = "before\u2028after";
var b = "x\u2029y";

// 2) 已写成 \\u2028 转义的（raw 里没有真字符，不动）
var c = "\\u2028";

// 3) 反斜杠转义过分隔符（奇数个反斜杠 → 跳过）
var d = "\\\u2028";

// 4) 指令字面量里也处理（DirectiveLiteral 也在 visitor 里）
"use strict\u2028";

// 5) 普通字符串不受影响
var e = "plain";
`;

// 转换结果
`
// 1) 裸 U+2028 / U+2029（要改写）
var a = "before\u2028after";
var b = "x\u2029y";

// 2) 已写成 \u2028 转义的（raw 里没有真字符，不动）
var c = "\u2028";

// 3) 反斜杠转义过分隔符（奇数个反斜杠 → 跳过）
var d = "\\\u2028";

// 4) 指令字面量里也处理（DirectiveLiteral 也在 visitor 里）
"use strict\u2028";

// 5) 普通字符串不受影响
var e = "plain";
输出里是否残留裸 U+2028： true
`



export default declare(api => {
  api.assertVersion(REQUIRED_VERSION("^7.0.0-0 || ^8.0.0"));

  // 扫描整段 raw 源码文本：
  //   (\\*)       捕获组 1 = 连续反斜杠（正则里 \\ 表示一个真反斜杠，* 表示 0 个或多个）
  //   ([\u2028\u2029]) 捕获组 2 = 紧跟其后的行/段分隔符（字符类里直接写两个真字符）
  //   g 全局：一次 replace 清完所有出现
  const regex = /(\\*)([\u2028\u2029])/g;

  // replace 的函数形式回调
  function replace(match: string, escapes: string, separator: string) {
    // If there's an odd number, that means the separator itself was escaped. 如果有一个奇数，这意味着分隔符本身被转义了。
    // "\X" escapes X.“\X”从X中逃脱。
    // "\\X" escapes the backslash, so X is unescaped. “\\X”转义反斜杠，因此X未转义。

    // 判断依据是"分隔符前面连续反斜杠的个数"：
    //   奇数 → 最后一个 \ 与分隔符配对 → 不动（整段原样返回）
    //   偶数 → 全部成对抵消 → 分隔符裸露 → 需要改写
    const isEscaped = escapes.length % 2 === 1;
    if (isEscaped) return match;   // 返回原匹配

    // 改写：保留原反斜杠串 + 把分隔符换成 \uXXXX 文本形式。
    return `${escapes}\\u${separator.charCodeAt(0).toString(16)}`;
  }

  return {
    name: "transform-json-strings",
    // 明确指定 manipulateOptions 为 undefined
    manipulateOptions: undefined,
    visitor: api.traverse.explode({
      /**
       * 把竖线 key 拆开注册 —— 一个函数同时挂到两个节点类型上。
       * 等价于手写 { DirectiveLiteral: fn, StringLiteral: fn }
       * 
       *  - DirectiveLiteral: 指令字面量（"use strict" 这类)
       *  - StringLiteral: 普通字符串
       */
      "DirectiveLiteral|StringLiteral"({
        node,
      }: NodePath<t.DirectiveLiteral | t.StringLiteral>) {
        const { extra } = node;
        
        // 只动 raw，不动 value —— 语义完全等价，纯输出写法问题。
        if (!extra?.raw) return;

        // 把原文里的裸 U+2028/U+2029 换成 \uXXXX 转义文本。
        extra.raw = (extra.raw as string).replace(regex, replace);
      },
    }),
  };
});
