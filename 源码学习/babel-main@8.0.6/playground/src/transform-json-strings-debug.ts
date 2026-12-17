import { transformSync } from "@babel/core";
// @ts-ignore 忽略类型检查
import jsonStringsPlugin from "@babel/plugin-transform-json-strings";

// 测试「JSON 超集字符串修复」。
// 背景：U+2028 LINE SEPARATOR / U+2029 PARAGRAPH SEPARATOR 在 JS 字符串里
// 是合法字符，但 JSON 把它们视为行终止符 —— 直接嵌进 JSON 会解析失败。
// 本插件（preset-env 的 bugfix/shippedProp 类）把源码 raw 里的这两个字符
// 改写成 \u2028 / \u2029 转义形式。
// 关键：只处理"未被反斜杠转义"的字符（奇偶判断），
// 且 extra.raw 是唯一战场（value 不动 —— 字符本来就等价）。
// 用 \u2028 写在模板字符串里会被解析成真字符，正合测试需要。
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

const result = transformSync(code, {
  configFile: false,
  babelrc: false,
  plugins: [jsonStringsPlugin as any],
});

`
// 1) 裸 U+2028 / U+2029（要改写）
var a = "before\u2028after";
var b = "x\u2029y";

// 2) 已写成 \u2028 转义的（raw 里没有真字符，不动）
var c = "\u2028";

// 3) 反斜杠转义过分隔符（奇数个反斜杠 → 跳过）
var d = "\ ";

// 4) 指令字面量里也处理（DirectiveLiteral 也在 visitor 里）
"use strict\u2028";

// 5) 普通字符串不受影响
var e = "plain";
输出里是否残留裸 U+2028： true
`

console.log("转换结果：");
console.log(result?.code);
console.log(
  "输出里是否残留裸 U+2028：",
  result?.code?.includes("\u2028") || result?.code?.includes("\u2029"),
);
