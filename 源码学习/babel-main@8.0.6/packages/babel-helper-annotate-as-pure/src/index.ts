import { addComment, type Node } from "@babel/types";

const PURE_ANNOTATION = "#__PURE__";


/**
 * 判断节点是否已经存在 PURE 注释标记
 * 兼容两种风格：@__PURE__、#__PURE__
 */
const isPureAnnotated = ({ leadingComments }: Node): boolean =>
  // leadingComments: 节点的前置注释
  !!leadingComments &&
  // 两种写法都认：/*#__PURE__*/ 是 terser 和 rollup 的主流形式，
  // /* @__PURE__ */ 是社区手写常见的形式。正则同时覆盖，避免用户写了一种
  // 而 helper 又加另一种造成重复标记 
  leadingComments.some(comment => /[@#]__PURE__/.test(comment.value));


/**
 * 给 AST 节点添加 \/*#__PURE__*\/ 前置注释
 * 支持传入 Node 本身，或者 NodePath（path.node 取值）
 */
export default function annotateAsPure(
  pathOrNode: Node | { node: Node },
): void {
  // 如果是 NodePath 就取 .node，否则直接当作 Node
  const node =
    // @ts-expect-error Node will not have `node` property
    (pathOrNode.node || pathOrNode) as Node;

  // 如果已经添加过注释，则不再添加
  if (isPureAnnotated(node)) {
    return;
  }

  // 在节点前面添加 leading 注释，输出时就是 /*#__PURE__*/
  addComment(node, "leading", PURE_ANNOTATION);
}
