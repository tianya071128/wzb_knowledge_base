import { declare } from "@babel/helper-plugin-utils";
import syntaxOptionalChainingAssign from "@babel/plugin-syntax-optional-chaining-assign";
import type { NodePath, types as t } from "@babel/core";
import { skipTransparentExprWrappers } from "@babel/helper-skip-transparent-expression-wrappers";
import { transformOptionalChain } from "@babel/plugin-transform-optional-chaining";

const code = `
// 1) 多级可选链赋值
a.b?.c.d?.e.f = g;

// 2) 括号加 =
(a?.b) = c;

// 3) 括号加 +=
(a2?.b) += c2;

// 4) 不带括号的复合赋值
a3?.b.c?.d.e += 3;

// 5) 值被忽略
function fn6(obj) {
  obj?.prop.x?.y = 2;
}

// 6) 值被使用
const r7 = (obj7?.p.x = 2);

// 7) lhs 不含可选链
a8.b.c = d8;

// 8) lhs 是解构模式
const [x9, y9] = arr9;

// 9) 括号包的不是可选链
(a10.b) = c10;

// 10) 解构默认值里的可选链赋值
function fn11({ k = (o11?.p = 1) } = {}) {}
`;

// 转换结果
`
var _a$b, _a, _a2, _a3, _obj;
function _nullishReceiverError(r) { throw new TypeError("Cannot set property of null or undefined."); }
// 1) 多级可选链赋值
(_a$b = a.b) === null || _a$b === void 0 || (_a$b = _a$b.c.d) === null || _a$b === void 0 || (_a$b.e.f = g);

// 2) 括号加 =
(_a = a) === null || _a === void 0 ? (c, _nullishReceiverError()) : _a.b = c;

// 3) 括号加 +=
(_a2 = a2) === null || _a2 === void 0 ? _nullishReceiverError() : _a2.b += c2;

// 4) 不带括号的复合赋值
(_a3 = a3) === null || _a3 === void 0 || (_a3 = _a3.b.c) === null || _a3 === void 0 || (_a3.d.e += 3);

// 5) 值被忽略
function fn6(obj) {
  var _obj$prop$x;
  obj === null || obj === void 0 || (_obj$prop$x = obj.prop.x) === null || _obj$prop$x === void 0 || (_obj$prop$x.y = 2);
}

// 6) 值被使用
const r7 = (_obj = obj7) === null || _obj === void 0 ? void 0 : _obj.p.x = 2;

// 7) lhs 不含可选链
a8.b.c = d8;

// 8) lhs 是解构模式
const [x9, y9] = arr9;

// 9) 括号包的不是可选链
a10.b = c10;

// 10) 解构默认值里的可选链赋值
function fn11({
  k = (_o => (_o = o11) === null || _o === void 0 ? void 0 : _o.p = 1)()
} = {}) {}
`


// 支持提案语法 可选链左值赋值 `a?.b = value`，原生 JS 不允许把 `?.` 放在赋值左边
// 转成兼容代码，实现语义：链上任意一环是 `null` / `undefined` 就短路、不赋值；全部非空才执行赋值。
export default declare(api => {
  api.assertVersion(REQUIRED_VERSION("^7.22.5 || ^8.0.0"));

  const assumptions = {
    noDocumentAll: api.assumption("noDocumentAll") ?? false,
    pureGetters: api.assumption("pureGetters") ?? false,
  };

  const { types: t } = api;

  return {
    name: "transform-optional-chaining-assign",
    // 同时使用 syntaxOptionalChainingAssign 插件
    // syntaxOptionalChainingAssign 插件主要负责解析可选链赋值语法
    inherits: syntaxOptionalChainingAssign,
    visitor: {
      /**
       * 「赋值表达式」节点
       * 
       *   -【作用】表示"把一个值写入某个目标位置"这个动作本身。
       *   - var a = 1 --> 其中的 a = 1
       */
      AssignmentExpression(path, state) {
        // 获取「赋值表达式」节点的「左值」部分的 NodePath
        let lhs = path.get("left");
        // 判断「左值」部分是否是「表达式」
        // 解构模式 ArrayPattern / ObjectPattern 在语法上不可能写出 ?.，绝无命中可能 → 直接放行
        if (!lhs.isExpression()) return;

        // 判断「左值」是否被括号包裹。括号会改变语义：
        //   a?.b = c    a 为空值 → 静默跳过，不赋值
        //   (a?.b) = c  a 为空值 → 必须抛 TypeError
        const isParenthesized =
          lhs.node.extra?.parenthesized || // Babel AST 节点的 extra 字段，记录了括号信息
          t.isParenthesizedExpression(lhs.node); // estree 模式会生成 ParenthesizedExpression 节点 


        // 跳过透明包装节点
        // 例如：(a?.b) = c（estree 模式）, 顶层节点为: ParenthesizedExpression
        //     -- 此时需要穿透拿到 a?.b
        lhs = skipTransparentExprWrappers(lhs) as NodePath<
          t.LVal & t.Expression
        >;
        // 穿壳后顶层必须是「可选成员表达式」，否则放行
        // 链里只要出现过 ?.，parser 会把每个环节都建成 OptionalMemberExpression
        // 纯普通链 a.b.c = d 顶层只是 MemberExpression，不会命中
        if (!lhs.isOptionalMemberExpression()) return;

        // 构造一个表示 void 0 的节点
        let ifNullish: t.Expression = t.buildUndefinedNode();

        // 原代码带括号：(a?.b) = 1
        // 此时 a 为空值 → 必须抛 TypeError
        if (isParenthesized) {
          // 函数调用 AST 节点 --> _nullishReceiverError()
          ifNullish = t.callExpression(
            // 登记内部 helper，用于生成调用 helper 的代码
            // nullishReceiverError：抛出规范要求的 TypeError
            state.addHelper("nullishReceiverError"),
            [],
          );

          // 只有纯赋值 `=` 才包序列：(右值, 抛错) 保证抛错前右值照常求值
          // `+=` 等复合赋值不包：右值还要在非空分支里参与读-改-写
          if (path.node.operator === "=") {
            // 逗号表达式节点 --> (右值, _nullishReceiverError())
            ifNullish = t.sequenceExpression([
              t.cloneNode(path.node.right),
              ifNullish,
            ]);
          }
        }

        // 真正的降级整体外包：拆空检环、暂存受体、拼产物形态都在委托层完成
        transformOptionalChain(lhs, assumptions, path, ifNullish);
      },
    },
  };
});
