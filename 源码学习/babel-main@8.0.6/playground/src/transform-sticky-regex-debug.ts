import { transformSync } from "@babel/core";
// @ts-ignore 忽略类型检查
import stickyRegexPlugin from "@babel/plugin-transform-sticky-regex";

// 测试「粘性正则 y 标志降级」（ES2015 的 /x/y，旧引擎不支持）。
// 手法：正则字面量 → new RegExp(pattern, flags)，把标志塞进字符串参数。
// 四个场景：
// 1) 带 y：/o+/y -> new RegExp("o+", "y")
// 2) 多标志 /y+g：y 与 g 组合 -> "gy"（flags 原样带过去）
// 3) 不带 y：原样保留正则字面量
// 4) 模式含特殊字符（反斜杠、引号）：验证 pattern 转成字符串字面量后的转义
const code = `
// 1) 基本
var a = /o+/y;

// 2) 多标志
var b = /o+/gy;

// 3) 无 y：不动
var c = /o+/g;

// 4) 模式含反斜杠转义（\\d 在源码里是 \d）：验证 pattern 转字符串后正确再转义
var d = /[\\d]+/y;

// 5) 方法调用位置
"abc".match(/b/y);
`;

const result = transformSync(code, {
  configFile: false,
  babelrc: false,
  plugins: [stickyRegexPlugin as any],
});

`
// 1) 基本
var a = new RegExp("o+", "y");

// 2) 多标志
var b = new RegExp("o+", "gy");

// 3) 无 y：不动
var c = /o+/g;

// 4) 模式含反斜杠转义（\d 在源码里是 d）：验证 pattern 转字符串后正确再转义
var d = new RegExp("[\\d]+", "y");

// 5) 方法调用位置
"abc".match(new RegExp("b", "y"));
`

console.log("转换结果：");
console.log(result?.code);
