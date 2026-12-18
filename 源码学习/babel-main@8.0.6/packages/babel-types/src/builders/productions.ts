import { numericLiteral, unaryExpression } from "./generated/index.ts";

/**
 * 生成一个表示 void 0 的节点
 */
export function buildUndefinedNode() {
  return unaryExpression("void", numericLiteral(0), true);
}
