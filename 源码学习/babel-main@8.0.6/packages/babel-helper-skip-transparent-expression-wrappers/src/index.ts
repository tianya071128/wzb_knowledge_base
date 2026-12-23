import {
  isParenthesizedExpression,
  isTSAsExpression,
  isTSNonNullExpression,
  isTSSatisfiesExpression,
  isTSTypeAssertion,
  isTypeCastExpression,
} from "@babel/types";

import type * as t from "@babel/types";
import type { NodePath } from "@babel/traverse";

export type TransparentExprWrapper =
  | t.TSAsExpression
  | t.TSSatisfiesExpression
  | t.TSTypeAssertion
  | t.TSNonNullExpression
  | t.TypeCastExpression
  | t.ParenthesizedExpression;

// A transparent expression wrapper is an AST node that most plugins will wish 透明表达式包装器是大多数插件所希望的AST节点
// to skip, as its presence does not affect the behaviour of the code. This 跳过，因为它的存在不会影响代码的行为。这
// includes expressions used for types, and extra parenthesis. For example, in 包括用于类型的表达式和外括号。例如，在
// (a as any)(), this helper can be used to skip the TSAsExpression when （a as any）（），此辅助程序可用于在以下情况下跳过TSAsExpression
// determining the callee. 确定被叫方。 
/**
 * 「透明壳」唯一判定：这六种节点要么编译期被擦除、要么不在产物留痕，
 * 运行时行为与内层表达式完全一致，向下钻和向上爬都查这一份清单
 */
export function isTransparentExprWrapper(
  node: t.Node,
): node is TransparentExprWrapper {
  return (
    isTSAsExpression(node) ||  // x as T
    isTSSatisfiesExpression(node) || // x satisfies T
    isTSTypeAssertion(node) || // <T>x 老式 TS 断言
    isTSNonNullExpression(node) || // x!
    isTypeCastExpression(node) || // Flow 方言的 (x: T)
    isParenthesizedExpression(node) // 仅 estree 模式会产出此节点
  );
}

export function skipTransparentExprWrappers(
  path: NodePath<t.Expression>,
): NodePath<t.Expression> {
  while (isTransparentExprWrapper(path.node)) {
    path = (path as NodePath<TransparentExprWrapper>).get("expression");
  }
  return path;
}

export function skipTransparentExprWrapperNodes<T extends t.Node>(
  node: T,
): T extends t.Expression ? t.Expression : T;
export function skipTransparentExprWrapperNodes(
  node: t.Expression | t.Super,
): t.Expression | t.Super {
  while (isTransparentExprWrapper(node)) {
    node = node.expression;
  }
  return node;
}
