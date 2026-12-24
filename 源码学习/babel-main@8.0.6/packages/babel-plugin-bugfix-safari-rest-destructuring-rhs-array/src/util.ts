import type { NodePath, types as t } from "@babel/core";
import { skipTransparentExprWrappers } from "@babel/helper-skip-transparent-expression-wrappers";

/**
 * 校验：该路径是不是“简单数组字面量”，并且元素数量恰好等于 N
 * 
 * Check whether a path is an ArrayExpression with exactly N non-spread & non-hole elements and no trailing comma 检查路径是否是一个包含恰好N个非展开和非空洞元素且没有尾随逗号的ArrayExpression
 *
 * NOTE: When running `yarn knip`, this export is marked as unused. It's actually used 注意：当运行“yarn knip”时，此导出标记为未使用。它确实被使用过
 * in ../../test/util.skip-bundled.js.
 */
export function isPathSimpleArrayWithLength(
  path: NodePath,
  N: number,
): path is NodePath<t.ArrayExpression> {
  // 必须是数组字面量
  if (!path.isArrayExpression()) {
    return false;
  }
  const elementPaths = path.get("elements");
  return (
    // 元素数量恰好等于 N
    elementPaths.length === N &&
    // 每一项都存在节点，并且不能是 ... 展开元素
    elementPaths.every(
      elementPath => elementPath.node && !elementPath.isSpreadElement(),
    ) &&
    // 不能带末尾逗号标记（trailingComma）
    !path.node.extra?.trailingComma
  );
}

/**
 * 判断是否命中 Safari rest 解构右侧数组字面量 bug，需要修复
 * 
 * Check whether an array pattern may be affected by 检查阵列模式是否会受到以下因素的影响
 * https://github.com/babel/babel/issues/17773#issuecomment-3842765704
 * @param path The array pattern NodePath
 * @returns The RHS NodePath if the pattern should be transformed, or false if it can be left as-is.
 */
export function shouldTransform(
  path: NodePath<t.ArrayPattern>,
): NodePath<t.Expression> | false {
  // 获取槽位列表
  const elementPaths = path.get("elements");
  const elementPathsLength = elementPaths.length;

  // 条件 1：数组解构最后一项是 RestElement（...rest）
  if (
    elementPathsLength > 0 &&
    elementPaths[elementPathsLength - 1].isRestElement()
  ) {
    const { parentPath } = path; // 父级路径
    const rhsPath = parentPath.isVariableDeclarator() // 父级是否是变量声明
      ? parentPath.get("init") // 获取初始化表达式: `var a = 1` 中的 `1`
      : parentPath.isAssignmentExpression() // 父级是否是赋值表达式
        ? parentPath.get("right") // 获取赋值表达式的右边: `a = 1` 中的 `1`
        : null;

    // 条件三：右侧要有东西（防 `var [a, ...r];` 这种光声明没赋值），
    // 且剥掉括号、类型强转这些壳之后是长度和左槽位数相等的纯字面量数组
    if (
      rhsPath?.node &&
      isPathSimpleArrayWithLength(
        skipTransparentExprWrappers(rhsPath),
        elementPathsLength,
      )
    ) {
      // 返回这个右侧节点，后续 visitor 对它包装修复
      return rhsPath;
    }
  }
  return false;
}
