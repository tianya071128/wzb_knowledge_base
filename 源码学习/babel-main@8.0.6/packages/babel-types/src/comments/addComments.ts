import type * as t from "../index.ts";

/**
 * Add comments of certain type to a node. 向节点添加特定类型的注释
 */
/**
 * 批量给节点添加注释
 * @param node 目标 AST 节点
 * @param type 位置类型：leading / inner / trailing
 * @param comments 注释对象数组
 * @returns node 本身
 */
export default function addComments<T extends t.Node>(
  node: T,
  type: t.CommentTypeShorthand,
  comments: t.Comment[],
): T {
  // 空校验，直接返回
  if (!comments || !node) return node;

  // 拼接字段名：leadingComments / innerComments / trailingComments
  const key = `${type}Comments` as const;

  // 如果节点已存在对应类型的注释，则进行拼接
  if (node[key]) {
    if (type === "leading") {
      // 前置注释：新注释放前面，旧的在后
      node[key] = comments.concat(node[key]);
    } else {
      // 后置注释 / 内部注释：新注释放后面，旧的在前
      node[key].push(...comments);
    }
  }
  // 如果节点不存在对应类型的注释，则直接赋值
  else {
    node[key] = comments;
  }

  // 返回 node 本身
  return node;
}
