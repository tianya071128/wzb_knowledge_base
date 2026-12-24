import { declare } from "@babel/helper-plugin-utils";
import { transform } from "@babel/plugin-transform-optional-chaining";
import { shouldTransform } from "./util.ts";
import type { NodePath, types as t } from "@babel/core";

const code = `
// 1)
fn1?.(...b1, 1);

// 2)
a2?.b(...c2, 1);

// 3)
a3?.b?.(...c3, 1);

// 4)
a4.b?.(...c4, 1);

// 5) spread 在末位
f5?.(...b5);

// 6) 无 spread
f6?.(a6, b6);

// 7) 纯成员链
a7?.b.c;

// 8) 计算键
a8?.[k8](...b8, 2);
`;

// 转换结果
`
var _fn, _a, _a2, _a2$b, _a4$b, _a3, _a4;
// 1)
(_fn = fn1) === null || _fn === void 0 || _fn(...b1, 1);

// 2)
(_a = a2) === null || _a === void 0 || _a.b(...c2, 1);

// 3)
(_a2 = a3) === null || _a2 === void 0 || (_a2$b = _a2.b) === null || _a2$b === void 0 || _a2$b.call(_a2, ...c3, 1);

// 4)
(_a4$b = (_a3 = a4).b) === null || _a4$b === void 0 || _a4$b.call(_a3, ...c4, 1); 

// 5) spread 在末位
f5?.(...b5);

// 6) 无 spread
f6?.(a6, b6);

// 7) 纯成员链
a7?.b.c;

// 8) 计算键
(_a4 = a8) === null || _a4 === void 0 ? void 0 : _a4[k8](...b8, 2);
`

/**
 * 负责修复：V8 8–9 中，可选调用 + 非末尾展开参数时短路错误
 * 
 *  e.g:
 *   - func?.(...arr, 123)
 * 
 *   规范预期：
 *    如果 `func` 是 `null` / `undefined` → 直接短路，完全不执行调用、不展开 `arr`。
 *    
 *   受 bug 的 V8 错误行为：
 *    即使 `func` 是空值，依然会去处理 `...arr`，展开逻辑会跑，不符合可选链短路语义。
 *    `func?.(...arr)`、`func?.(a, ...arr)` 没问题，展开在最后，不会触发这个 bug
 * 
 *   转换结果为:
 *     (_func = func) == null ? undefined : _func(...arr, 123);
 */
export default declare(api => {
  api.assertVersion(REQUIRED_VERSION("^7.0.0-0 || ^8.0.0"));

  const noDocumentAll = api.assumption("noDocumentAll") ?? false;
  const pureGetters = api.assumption("pureGetters") ?? false;

  return {
    name: "bugfix-v8-spread-parameters-in-optional-chaining",

    visitor: api.traverse.explode({
      /**
       * OptionalCallExpression:「可选调用表达式」节点：可选链的调用环节，如 a?.b()、a?.b?.()
       * parser 会把链上每个调用环节都建成此类型，非 ?. 环节仅 optional: false
       * 
       * OptionalMemberExpression:「可选成员表达式」节点：可选链的成员环节，如 a?.b、a?.b?.c
       */
      "OptionalCallExpression|OptionalMemberExpression"(
        path: NodePath<t.OptionalCallExpression | t.OptionalMemberExpression>,
      ) {
        // 检测是否需要转换
        if (shouldTransform(path)) {
          // 转换, 直接进行转换
          transform(path, { noDocumentAll, pureGetters });
        }
      },
    }),
  };
});
