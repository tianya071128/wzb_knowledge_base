import type { NodePath } from "@babel/core";
import { isTransparentExprWrapper } from "@babel/helper-skip-transparent-expression-wrappers";
/**
 * Test if a NodePath will be cast to boolean when evaluated.
 * It respects transparent expression wrappers defined in
 * "@babel/helper-skip-transparent-expression-wrappers"
 *
 * @example
 * // returns true
 * const nodePathADotB = NodePath("if (a.b) {}").get("test"); // a.b
 * willPathCastToBoolean(nodePathADotB)
 * @example
 * // returns false
 * willPathCastToBoolean(NodePath("a.b"))
 * @param {NodePath} path
 * @returns {boolean}
 */
export function willPathCastToBoolean(path: NodePath): boolean {
  const maybeWrapped = findOutermostTransparentParent(path);
  const { node, parentPath } = maybeWrapped;
  if (parentPath.isLogicalExpression()) {
    const { operator, right } = parentPath.node;
    if (
      operator === "&&" ||
      operator === "||" ||
      (operator === "??" && node === right)
    ) {
      return willPathCastToBoolean(parentPath);
    }
  }
  if (parentPath.isSequenceExpression()) {
    const { expressions } = parentPath.node;
    if (expressions[expressions.length - 1] === node) {
      return willPathCastToBoolean(parentPath);
    } else {
      // if it is in the middle of a sequence expression, we don't
      // care the return value so just cast to boolean for smaller
      // output
      return true;
    }
  }
  return (
    parentPath.isConditional({ test: node }) ||
    parentPath.isUnaryExpression({ operator: "!" }) ||
    // @ts-expect-error FIXME: test should allow t.Node
    parentPath.isForStatement({ test: node }) ||
    parentPath.isWhile({ test: node })
  );
}

/**
 * 返回给定路径的最外层透明表达式包装器
 * 
 * Return the outermost transparent expression wrapper of a given path,返回给定路径的最外层透明表达式包装器
 * otherwise returns path itself. 否则返回路径本身
 * @example
 * const nodePathADotB = NodePath("(a.b as any)").get("expression"); // a.b
 * // returns NodePath("(a.b as any)")
 * findOutermostTransparentParent(nodePathADotB);
 * @param {NodePath} path
 * @returns {NodePath}
 */
export function findOutermostTransparentParent(path: NodePath): NodePath {
  // 种子就是入参本身：上面一层壳都没有时，返回的就是它
  let maybeWrapped = path;
  // 向上找「最外层透明壳」, 一层壳都没有就原样返回 path
  path.findParent(p => {
    // 撞到非壳 = 真实语境现身，收工
    if (!isTransparentExprWrapper(p.node)) return true;
    maybeWrapped = p;
    return false;
  });
  return maybeWrapped;
}
