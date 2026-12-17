import { transformSync } from "@babel/core";
// @ts-ignore 忽略类型检查
import numericSeparatorPlugin from "@babel/plugin-transform-numeric-separator";

// 测试「数字分隔符去除」（ES2021 的 1_000_000 语法，旧引擎不认）。
// 关键：value 字段本来就是纯数值（parser 已去掉下划线），
// 唯一带下划线的是 extra.raw（源码原文）——所以插件只改 raw：
// 把 extra.raw 里的 "_" 删掉，generator 输出归一化后的原文形态。
// 四种进制 + BigInt 都要测；无下划线的数字应不受影响。
const code = `
// 十进制
var a = 1_000_000;
// 十六进制（保留 0x 前缀和大小写，只去下划线）
var b = 0xFF_FF;
// 二进制（会被算成十进制输出）
var c = 0b1010_0001;
// 八进制
var d = 0o1_7_7;
// BigInt
var e = 9_007_199_254_740_993n;
// 无下划线：不受影响
var f = 1000;
`;

const result = transformSync(code, {
  configFile: false,
  babelrc: false,
  plugins: [numericSeparatorPlugin as any],
});


`
// 十进制
var a = 1000000;
// 十六进制（保留 0x 前缀和大小写，只去下划线）
var b = 0xFFFF;
// 二进制（会被算成十进制输出）
var c = 0b10100001;
// 八进制
var d = 0o177;
// BigInt
var e = 9007199254740993n;
// 无下划线：不受影响
var f = 1000;
`
console.log("转换结果：");
console.log(result?.code);
