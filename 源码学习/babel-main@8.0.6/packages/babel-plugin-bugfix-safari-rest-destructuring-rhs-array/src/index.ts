import { declare } from "@babel/helper-plugin-utils";
import { shouldTransform } from "./util.ts";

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

// 转换结果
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

export default declare(api => {
  const { types: t, assertVersion } = api;
  assertVersion(REQUIRED_VERSION("^7.0.0-0 || ^8.0.0"));

  return {
    name: "plugin-bugfix-safari-rest-destructuring-rhs-array",

    visitor: {
      /**
       * 「数组解构模式」节点：`[a, b] = ...` 的左边、函数参数的解构形
       */
      ArrayPattern(path) {
        // 检测是否需要转换
        const rhs = shouldTransform(path);
        if (rhs) {
          // The most minimal approach is to add a trailing comma to the rhs array, 最简单的方法是在rhs数组中添加一个尾随逗号
          // but that would be easily reverted by minifiers, so instead we wrap both sides 但这很容易被迷你虫逆转，所以我们把两边都包起来
          // in an array 在数组中

          // 左右各包一层：[a,...r] 变 [[a,...r]]、[1,2] 变 [[1,2]]；
          path.replaceWith(t.arrayPattern([path.node]));
          rhs.replaceWith(t.arrayExpression([rhs.node]));
        }
      },
    },
  };
});
