import { declare } from "@babel/helper-plugin-utils";
import { transform, transformOptionalChain } from "./transform.ts";
import type { NodePath, types as t } from "@babel/core";

const code = `
// 1) 值被使用
const v1 = o1?.a.b;

// 1.1) 多级
const v1 = o1?.a?.b.c;

// 2) if 测试位
function t2(o2) {
  if (o2?.a.b) r2();
}

// 3) 取反
const v3 = !o3?.a;

// 4) || 左操作数
function t4(o4) {
  const v4 = o4?.a || d4;
}

// 5) ?? 右操作数且在 if 里
function t5(o5) {
  if (z5 ?? o5?.a) {}
}

// 6) ?? 左操作数
function t6(o6) {
  if (o6?.a ?? z6) {}
}

// 7) delete
function t7(o7) {
  const v7 = delete o7?.a.b;
}

// 8) 可选方法调用
function t8(o8) {
  o8?.m?.(a8);
}

// 9) 括号包方法再调用
function t9(o9) {
  (o9?.m)();
}

// 10) 间接 eval
function t10() {
  eval?.("1");
}

// 11) 参数默认值里的可选链
function t11({ p11 = g11?.q } = {}) {}

// 12) 末行语句
l12?.m;
`;

// 转换结果
`
var _o, _o2, _l;
// 1) 值被使用
const v1 = (_o = o1) === null || _o === void 0 ? void 0 : _o.a.b;

// 2) if 测试位
function t2(o2) {
  if (o2 !== null && o2 !== void 0 && o2.a.b) r2();
}

// 3) 取反
const v3 = !((_o2 = o3) !== null && _o2 !== void 0 && _o2.a);

// 4) || 左操作数
function t4(o4) {
  const v4 = (o4 === null || o4 === void 0 ? void 0 : o4.a) || d4;
}

// 5) ?? 右操作数且在 if 里
function t5(o5) {
  if (z5 ?? (o5 !== null && o5 !== void 0 && o5.a)) {}
}

// 6) ?? 左操作数
function t6(o6) {
  if ((o6 === null || o6 === void 0 ? void 0 : o6.a) ?? z6) {}
}

// 7) delete
function t7(o7) {
  const v7 = o7 === null || o7 === void 0 || delete o7.a.b;
}

// 8) 可选方法调用
function t8(o8) {
  var _o8$m;
  o8 === null || o8 === void 0 || (_o8$m = o8.m) === null || _o8$m === void 0 || _o8$m.call(o8, a8);
}

// 9) 括号包方法再调用：链的爸爸是 CallExpression 而非语句，不算值被忽略 → 三元
function t9(o9) {
  (o9 === null || o9 === void 0 ? void 0 : o9.m.bind(o9))();
}

// 10) 间接 eval
function t10() {
  eval === null || eval === void 0 || (0, eval)("1");
}

// 11) 参数默认值里的可选链
function t11({
  p11 = (_g => (_g = g11) === null || _g === void 0 ? void 0 : _g.q)()
} = {}) {}

// 12) 末行语句：completion record → 三元；未声明全局 l12 要暂存
(_l = l12) === null || _l === void 0 ? void 0 : _l.m;
`

export interface Options {
  /** @deprecated Use the `noDocumentAll` and `pureGetters` assumptions instead. 使用“noDocumentAll”和“pureGetters”假设 */
  loose?: boolean;
}
export default declare((api, options: Options) => {
  api.assertVersion(REQUIRED_VERSION("^7.0.0-0 || ^8.0.0"));

  // 废弃属性警告
  if ("loose" in options) {
    console.warn(
      "@babel/plugin-transform-optional-chaining: The 'loose' option has been deprecated, " + // @babel/plugin-transform可选链接：'loose'选项已被弃用，
        "use the `noDocumentAll` and `pureGetters` assumptions instead (https://babeljs.io/assumptions).", // 改用‘noDocumentAll’和‘pureGetters’假设(https://babeljs.io/assumptions)
    );
  }

  // 解构兜底：没传 loose 时 undefined → false
  // 或者从配置中获取
  const { loose = false } = options;
  const noDocumentAll = api.assumption("noDocumentAll") ?? loose;
  const pureGetters = api.assumption("pureGetters") ?? loose;

  return {
    name: "transform-optional-chaining",
    manipulateOptions: undefined,
    // explode 把 "A|B" 形式的虚拟键展开成两个真实节点类型各自的 handler
    visitor: api.traverse.explode({
      /**
       * OptionalCallExpression: 可选调用表达式, 如 a?.b()、a?.b?.()
       * OptionalMemberExpression: 可选成员表达式, 如 a?.b
       */
      "OptionalCallExpression|OptionalMemberExpression"(
        path: NodePath<t.OptionalCallExpression | t.OptionalMemberExpression>,
      ) {
        // 使用 transform 函数处理
        transform(path, { noDocumentAll, pureGetters });
      },
    }),
  };
});

export { transform, transformOptionalChain };
