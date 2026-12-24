import { transformSync } from "@babel/core";
// @ts-ignore 忽略类型检查
import bugfixPlugin from "@babel/plugin-bugfix-safari-rest-destructuring-rhs-array";
// @ts-ignore 忽略类型检查
import destructuringPlugin from "@babel/plugin-transform-destructuring";

// Safari 老 bug（babel#17773）：`var [a, ...rest] = [1, 2]` 这种
// "左边带 rest 的数组模式 = 右边纯字面量数组、元素个数还刚好相等"的解构，
// 某些 Safari 版本 rest 拿错值。修法：左右各再包一层数组，错位破掉 bug 触发条件。
// 官方注释：更简单的修法是在右数组加尾逗号，但压缩器会把它删掉，所以改用包数组。
//
// 中招三条件（util.ts）：
//   左：最后一个元素是 rest，且整个模式挂在 var 声明或赋值表达式上
//   右：去掉透明壳后是 ArrayExpression，长度与左槽位数相等、
//       无空洞（null 槽）、无 spread、无尾逗号
//
// 场景安排：
// 1) 标准中招（var 形）→ 两侧包数组
// 2) 长度不等 → 不动
// 3) 右边不是字面量 → 不动
// 4) 左末位不是 rest → 不动
// 5) 左边只有一个 rest（fixture basic 的 rest2 形）→ 中招
// 6) 右长 3 ≠ 左 2 → 不动（顺带含洞）
// 7) 右含 spread → 不动
// 8) 右带尾逗号 → 不动
// 9) 裸赋值 + 括号透明壳 → 中招
// 10) for 头 init 里 → 中招（父级仍是 VariableDeclarator）
// 11) 模式套模式：内层 ArrayPattern 的爸是 ArrayPattern → 不动
const code = `
// 1)
var [a1, ...r1] = [1, 2];

// 2)
var [a2, ...r2] = [1, 2, 3];

// 3)
var [a3, ...r3] = arr3;

// 4)
var [a4, b4] = [1, 2];

// 5)
var [...r5] = [1];

// 6)
var [a6, ...r6] = [1, , 2];

// 7)
var [a7, ...r7] = [...b7, 2];

// 8)
var [a8, ...r8] = [1, 2,];

// 9)
[a9, ...r9] = ([1, 2]);

// 10)
for (let [i10, ...r10] = [0, 1]; i10; ) {}

// 11)
[[a11, ...r11]] = [1, 2];
`;

const result = transformSync(code, {
  configFile: false,
  babelrc: false,
  plugins: [bugfixPlugin as any],
});

console.log("转换结果：");

// 1/5/9/10 包成 [[...]] = [[...]]；其余原样；场景 8 尾逗号会被生成器丢掉，
// 但插件确实没动它（判假靠 extra.trailingComma，输出丢尾巴不影响语义）
console.log(result?.code);

`
// 1)
var [[a1, ...r1]] = [[1, 2]];

// 2)
var [a2, ...r2] = [1, 2, 3];

// 3)
var [a3, ...r3] = arr3;

// 4)
var [a4, b4] = [1, 2];

// 5)
var [[...r5]] = [[1]];

// 6)
var [a6, ...r6] = [1,, 2];

// 7)
var [a7, ...r7] = [...b7, 2];

// 8)
var [a8, ...r8] = [1, 2];

// 9)
[[a9, ...r9]] = [[1, 2]];

// 10)
for (let [[i10, ...r10]] = [[0, 1]]; i10;) {}

// 11)
[[a11, ...r11]] = [1, 2];
`

// ---- 与 transform-destructuring 同挂（对照 integration 组）----
// 包完数组后 destructuring 把嵌套形态解开，最终和无 bugfix 时产物一致
const intCode = `var [x, ...rest] = [1, 2];`;

const both = transformSync(intCode, {
  configFile: false,
  babelrc: false,
  plugins: [
    destructuringPlugin as any,
    bugfixPlugin as any,
  ],
});

console.log("\n===== 同挂 destructuring =====");
console.log(both?.code);

// var x = 1, rest = [2];

// ---- 运行时语义验证 ----
const rtCode = transformSync(`
var q = 0, qs = [];
[q, ...qs] = ([1, 2]);
`, {
  configFile: false,
  babelrc: false,
  plugins: [bugfixPlugin as any, destructuringPlugin as any],
})!.code;

console.log("\n===== 运行时验证 =====");
console.log(rtCode);
console.log(new Function(rtCode + "\nreturn [q, qs];")());

// [ 1, [ 2 ] ]

/*
实测结论：
1. 中招三条件逐项验证：末位 rest + 父级是 var 声明或赋值 + 右侧"等长纯字面量
   数组"（场景 1/5/9/10 中招；长度不等/非字面量/无 rest/含 spread 都不动）。
2. 修法就两行：左右各包一层数组，破掉"槽位数刚好相等"的触发条件；
   官方注释交代了不用"右数组加尾逗号"的原因——压缩器会把逗号删掉。
3. 场景 8 新发现：带尾逗号的右侧没被包（判定生效），但生成器输出时把尾逗号
   丢了——判定吃的是 extra.trailingComma（raw 层信息），输出不吃，语义无损。
4. 与 destructuring 同挂：包完的嵌套形态又被解构插件解开，最终产物
   var x = 1, rest = [2] 和没 bugfix 时完全一样——包数组只防运行时 bug，
   对后续编译链路透明。
5. for 头 init 也管：父级链是 VariableDeclarator，照样中招照样包。
6. 模式套模式不管：内层 ArrayPattern 的爸是 ArrayPattern，两个分支都不认，
   rhsPath 为 null 直接放过（场景 11）。
7. 两次 replaceWith 都不需要 clone：原节点被替换后从原位置摘除，
   新数组包着旧节点挂回去，全程仍是一个爸。
8. 运行时验证通过；产物里 _arrayLikeToArray helper 是 destructuring 家的事，
   给大件站留个眼熟。
*/
