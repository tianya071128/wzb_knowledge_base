import { declare } from "@babel/helper-plugin-utils";
import { types as t } from "@babel/core";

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

// 转换结果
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


export default declare(api => {
  api.assertVersion(REQUIRED_VERSION("^7.0.0-0 || ^8.0.0"));

  return {
    name: "transform-sticky-regex",

    visitor: {
      /**
       * 正则字面量的 AST 节点
       *  {
       *   "type": "RegExpLiteral",
       *   "pattern": "o+",      // 模式体（不含两侧斜杠）
       *   "flags":  "gy",       // 标志串（不含前面的 /）
       *   "extra": {
       *     "raw": "/o+/gy"     // 源码原文，generator 优先用它还原
       *   }
       * }
       */
      RegExpLiteral(path) {
        const { node } = path;

        // 没有 y 标志 → 原样保留（哪怕带 gimsu 其他标志都不关本插件事）。
        if (!node.flags.includes("y")) return;

        // 降级改写：/o+/y → new RegExp("o+", "y")
        path.replaceWith(
          t.newExpression(
            // 函数名: RegExp
            t.identifier("RegExp"),
            [
              t.stringLiteral(node.pattern), // 函数参数: 模式体
              t.stringLiteral(node.flags), // 函数参数: 标志串
            ]
          ),
        );
      },
    },
  };
});
