import addComments from "./addComments.ts";
import type * as t from "../index.ts";

/**
 * Add comment of certain type to a node. 向节点添加特定类型的注释
 */
/**
 * 给节点添加指定类型的注释（简写包装函数）
 * @param node 目标 AST 节点
 * @param type 注释位置类型：leading / inner / trailing
 * @param content 注释内部文本
 * @param line 是否为单行注释；true → CommentLine，false（默认）→ CommentBlock
 * @returns 返回传入后的 node（支持链式）
 */
export default function addComment<T extends t.Node>(
  node: T,
  type: t.CommentTypeShorthand,
  content: string,
  line?: boolean,
): T {
  // 包成数组交给批量版，落点由 addComments 决定：
  // leading 用 concat 插到最前，其余用 push 追加到末尾。
  // 所以 pure 标记永远排在用户已有注释之前
  return addComments(node, type, [
    {
      // 注释类型：单行注释还是块注释
      type: line ? "CommentLine" : "CommentBlock",
      // 注释内容
      value: content,
    },
  ]);
}
