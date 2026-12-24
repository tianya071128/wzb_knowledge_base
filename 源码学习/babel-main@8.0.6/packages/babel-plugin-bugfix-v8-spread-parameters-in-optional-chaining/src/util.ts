import { skipTransparentExprWrappers } from "@babel/helper-skip-transparent-expression-wrappers";
import { types as t, type NodePath } from "@babel/core";
// https://crbug.com/v8/11558

// check if there is a spread element followed by another argument. 检查是否有一个spread元素后面跟着另一个参数
// (...[], 0) or (...[], ...[])

function matchAffectedArguments(argumentNodes: t.CallExpression["arguments"]) {
  // findIndex 只报第一个 spread 的位置，找不到给 -1
  const spreadIndex = argumentNodes.findIndex(node => t.isSpreadElement(node));
  // 如果有 spread 元素，并且它不是最后一个参数
  return spreadIndex >= 0 && spreadIndex !== argumentNodes.length - 1;
}

/**
 * 判断这条可选链是否命中 V8 展开参数 bug，是否需要修复
 * 
 * Check whether the optional chain is affected by https://crbug.com/v8/11558. 检查可选链是否受到以下因素的影响https://crbug.com/v8/11558.
 * This routine MUST not manipulate NodePath 此例程不得操纵NodePath
 *
 * @export
 * @param {(NodePath<t.OptionalMemberExpression | t.OptionalCallExpression>)} path
 * @returns {boolean}
 */
export function shouldTransform(
  path: NodePath<t.OptionalMemberExpression | t.OptionalCallExpression>,
): boolean {
  let optionalPath: NodePath<t.Expression> = path;
  // 收集整条可选链上所有可选节点（由外 -> 内）
  const chains: (t.OptionalCallExpression | t.OptionalMemberExpression)[] = [];

  // 第一轮：从最外环往链头收集所有 Optional 环节，碰到非 Optional 节点即到头
  for (;;) {
    // 情况: 可选成员表达式
    if (optionalPath.isOptionalMemberExpression()) {
      // 添加可选成员表达式节点
      chains.push(optionalPath.node);
      // 继续往 object 方向走，剥开透明包装（括号、类型断言等）
      optionalPath = skipTransparentExprWrappers(optionalPath.get("object"));
    }
    // 情况: 可选调用表达式
    else if (optionalPath.isOptionalCallExpression()) {
      // 添加可选调用表达式节点
      chains.push(optionalPath.node);
      // 继续往 callee 方向走，剥开透明包装（括号、类型断言等）
      optionalPath = skipTransparentExprWrappers(optionalPath.get("callee"));
    }
    // 情况: 普通表达式, 退出
    else {
      break;
    }
  }

  // 第二轮：找实参有问题的调用环节（chains[0] 是最外环，下标越大越靠链头）
  for (let i = 0; i < chains.length; i++) {
    const node = chains[i];
    if (
      t.isOptionalCallExpression(node) && // 是否为可选调用表达式
      matchAffectedArguments(node.arguments) // 是否有受影响的实参
    ) {
      // f?.(...[], 0)
      // 情况 1：f?.(...arr, 0)，调用本身就是 optional，短路点就在这个调用
      if (node.optional) {
        return true;
      }
      // o?.m(...[], 0)
      // when node.optional is false, chains[i + 1] is always well defined 当 node.optional 为 false 时，链[i]总是被很好地定义
      // 情况 2：o?.m(...arr, 0)
      // 调用本身 optional=false，但它的 callee 是前面的可选成员（o?.m）
      const callee = chains[i + 1];
      if (t.isOptionalMemberExpression(callee, { optional: true })) {
        return true;
      }
    }
  }
  return false;
}
