import { declare } from "@babel/helper-plugin-utils";
import type { NodePath, types as t } from "@babel/core";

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

// 输出结果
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


/**
 * Given a bigIntLiteral or NumericLiteral, remove numeric 给定一个bigIntLiteral或NumericLiteral，删除数字
 * separator `_` from its raw representation 从原始表示中分隔出“_”
 *
 * @param {NodePath<BigIntLiteral | NumericLiteral>} { node }: A Babel AST node path Babel AST节点路径
 */
function remover({ node }: NodePath<t.BigIntLiteral | t.NumericLiteral>) {
  const { extra } = node;

  // 判断 raw 里含 "_"
  // @ts-expect-error todo(flow->ts)
  if (extra?.raw?.includes("_")) {
    // 就地改写 raw：全局删掉 "_"，保留 0x/0b/0o 前缀与 n 后缀
    // @ts-expect-error todo(flow->ts)
    extra.raw = extra.raw.replace(/_/g, "");
  }
}

export default declare(api => {
  api.assertVersion(REQUIRED_VERSION("^7.0.0-0 || ^8.0.0"));

  return {
    name: "transform-numeric-separator",
    // 表示不需要修改解析配置，因为插件本身不涉及解析
    // 本身默认值应该就是 false，这里明确表示不需要修改解析配置
    manipulateOptions: undefined,
    visitor: {
      /**
       * NumericLiteral：普通数字字面量，比如 `123`、`3.14`、`0xff`、`0b101`
       */
      NumericLiteral: remover,
      /**
       * BigIntLiteral：BigInt 字面量，比如 `123n`、`0xffn`、`0b101n`
       */
      BigIntLiteral: remover,
    },
  };
});
