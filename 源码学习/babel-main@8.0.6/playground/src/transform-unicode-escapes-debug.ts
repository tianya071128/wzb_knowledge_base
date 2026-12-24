import { transformSync } from "@babel/core";
// @ts-ignore 忽略类型检查
import uePlugin from "@babel/plugin-transform-unicode-escapes";
// @ts-ignore 忽略类型检查
import tlPlugin from "@babel/plugin-transform-template-literals";

// ES6 允许 `\u{1d49c}` 这种大括号 Unicode 转义，甚至用在标识符上（等价于 𝒜）；
// ES5 老引擎只认 `\uXXXX` 四位数形式、也不认裸的代理对字符。
// 本插件把两种写法（源码里的真字符 raw / 大括号转义 escaped）都改写成老引擎能读的形式：
//   标识符   → 改名 _uD835_uDC9C 之类（rename 或降级成字符串键）
//   字符串等 → 把 raw 里的 \u{...} 换成 \uXXXX\uXXXX 代理对转义
// 反直觉点：字符串本体 value 早被 parser 算好了，改的只是 extra.raw / value.raw
// 这些"源码文本"层的东西。
//
// 场景安排（对照 fixtures 两大类 escaped/raw 的位置矩阵）：
// 1) 声明+引用大括号转义标识符 → scope.rename 成 _u 名
// 2) 对象简写 { \u{..} }（有声明）→ 键换字符串、值用改名后的标识符
// 3) 成员属性 obj.\u{..} → 转方括号 + computed=true
// 4) 可选链属性 obj?.\u{..} → 同上（Optional 版）
// 5) 对象键 \u{..}: → key 位置整个换成字符串
// 6) 字符串各种反斜杠花样（偶数个 \ 不是转义、要原样留着）
// 7) 模板字符串同款花样
// 8) \u0061 四位老式转义 → parser 早归一了，插件根本不管
// 9) class 方法名是大括号转义
// 10) 指令（文件最前的字符串语句）
// 注意用 String.raw：否则 \u{...} 在本文件 TS 层就被解码成字符了，
// 到了 babel 手里只剩 raw 形态，escaped 大类测不到
const code = String.raw`"dir\u{1d49c} tail";
// 1)
var \u{1d49c} = 1;
\u{1d49c};

// 2)
var \u{1d49c} = 2;
var o2 = { \u{1d49c} };

// 3)
obj3.\u{1d49c};

// 4)
obj4?.\u{1d49c};

// 5)
var o5 = { \u{1d49c}: 5 };

// 6)
"a\u{1d49c}b";
"\\u{1d49c}";
"\\\u{1d49c}";
"\\\\u{1d49c}";

// 7) 的模板行另拼：反引号在模板里没法直接写，换普通字符串（\u{ 照旧安全）
` +
  "`a\\u{1d49c}b`;\n" +
  "`\\\\u{1d49c}`;\n" +
  "`\\\\\\u{1d49c}`;\n" +
  String.raw`
// 8)
var \u00618 = 1;
\u00618;

// 9)
class C9 { \u{1d49c}() {} }
`;

const result = transformSync(code, {
  configFile: false,
  babelrc: false,
  plugins: [uePlugin as any],
});

console.log("转换结果：");

console.log(result?.code);

// "dir\ud835\udc9c tail";

// // 1)
// var _ud835_udc9c = 1;
// _ud835_udc9c;

// // 2)
// var _ud835_udc9c = 2;
// var o2 = {
//   "\uD835\uDC9C": _ud835_udc9c
// };

// // 3)
// obj3["\uD835\uDC9C"];

// // 4)
// obj4?.["\uD835\uDC9C"];

// // 5)
// var o5 = {
//   "\uD835\uDC9C": 5
// };

// // 6)
// "a\ud835\udc9cb";
// "\\u{1d49c}";
// "\\\ud835\udc9c";
// "\\\\u{1d49c}";

// // 7) 的模板行另拼：反引号在模板里没法直接写，换普通字符串（\u{ 照旧安全）        
// `a\ud835\udc9cb`;
// `\\u{1d49c}`;
// `\\\ud835\udc9c`;

// // 8)
// var a8 = 1;
// a8;

// // 9)
// class C9 {
//   "\uD835\uDC9C"() {}
// }

// ---- 三处官方报错（对照 options.json 的 throws）----
console.log("\n===== 报错段 =====");
for (const snippet of [
  `\u{1d49c};`, // 没声明的 unicode 裸标识符
  `var o = { \u{1d49c} };`, // shorthand 值位找不到绑定（对照 *-global fixture）
  "tag`a\\u{1d49c}b`;", // tagged 模板不敢动
]) {
  try {
    transformSync(snippet, {
      configFile: false,
      babelrc: false,
      plugins: [uePlugin as any],
    });
    console.log("没抛错：", snippet);
  } catch (e) {
    console.log("抛错：", (e as Error).message.split("\n")[0]);
  }
}

// ---- tagged 模板 + template-literals 连挂（对照 tagged-template-transformed）----
// 模板先被降级成普通字符串后，unicode-escapes 就能安全改写
const combo = transformSync("tag`a\\u{1d49c}b`;", {
  configFile: false,
  babelrc: false,
  plugins: [uePlugin as any, tlPlugin as any],
});

console.log("\n===== tagged + template-literals 连挂 =====");
console.log(combo?.code);

/*
实测结论：
1. 标识符三类位置分流全验证：声明/引用 → scope.rename 成 _ud835_udc9c；
   对象键、成员属性、可选链属性、class 方法名 → 换成字符串字面量，
   成员位置额外设 computed=true 逼生成器出方括号；
   没声明的 unicode 裸引用 → 直接报错，不猜全局。
2. escaped 和 raw 两路输入殊途同归：源码里 `\u{1d49c}` 和字面 𝒜 字符
   经 parser 后都是 Identifier.name=𝒜，产物完全相同（fixtures 双组同果）。
3. 反斜杠奇偶规则实测："\\u{…}"（偶数，是普通文本）原样；
   "a\u{…}b"（奇数）照改——replacer 的 backslashes.length % 2 判断。
4. \u0061 四位老式转义根本不等插件：parser 已把它归一成标识符 a，
   unicodeEscape 正则只认大括号形式。
5. 码点有空洞：数学脚本区（1d49c 附近）存在未分配位，
   拿去当标识符是 parser 直接报 Invalid Unicode escape，活不到插件这一步；
   fixtures 统一用 1d49c 就是避开空洞。
6. 同码点同文件多处声明 = 同一个绑定：rename 一次全改，
   出现两行 var _ud835_udc9c（var 重声明合法但语义已串）。
7. 指令（directive）也改 raw：首行 "dir…" 输出成 \ud835 代理对转义。
8. 报错文案与官方 throws 断言逐字吻合（bare identifier / tagged template）。
9. 与 template-literals 连挂后报错消失的真相：父节点先被访问，
   tl 的 TemplateLiteral handler 把整个模板（含元素）换掉，
   ue 的 TemplateElement handler 根本没轮到——不是协同而是遮罩；
   官方 fixture 的 raw 数组也保留了 \u{1d49c} 文本，与实测一致。
10. manipulateOptions 在这里的作用是改 generator：强制 jsesc minimal=false，
    非 ASCII 字符输出时统统转成 \uXXXX——不这么做，Babel 8 默认会把
    𝒜 字符原样印出去，老引擎白读。
*/
