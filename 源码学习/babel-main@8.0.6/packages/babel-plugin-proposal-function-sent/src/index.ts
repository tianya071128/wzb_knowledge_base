import { declare } from "@babel/helper-plugin-utils";
import wrapFunction from "@babel/helper-wrap-function";
import { types as t, type Visitor } from "@babel/core";

const code = `
// 1) 基本
function* gen1() {
  let sent = function.sent;
}

// 2) 多个 yield
function* gen2() {
  let a = function.sent;
  let b = yield 1;
  let c = function.sent;
}

// 3) yield function.sent
(function* () {
  yield function.sent;
})();

// 4) 纯生成器，不该动
function* gen4() {
  yield 1;
  yield 2;
}
`;


// 转换结果
`
// 顶部内联进来的 helper
function _skipFirstGeneratorNext(t) { return function () { var r = t.apply(this, arguments); return r.next(), r; }; }

// 1) 基本
function gen1() { return _gen.apply(this, arguments); }
function _gen() {
  _gen = _skipFirstGeneratorNext(function* () {
    let _functionSent = yield;      ← 插到函数体最前面的伪 yield
    let sent = _functionSent;
  });
  return _gen.apply(this, arguments);
}

// 2) 多个 yield
function _gen2() {
  _gen2 = _skipFirstGeneratorNext(function* () {
    let _functionSent2 = yield;
    let a = _functionSent2;
    let b = _functionSent2 = yield 1;   ← 原有 yield 被改写成赋值表达式
    let c = _functionSent2;
  });
  ...
}

// 3) yield function.sent
_skipFirstGeneratorNext(function* () {
  let _functionSent3 = yield;
  _functionSent3 = yield _functionSent3;   ← 没有变成两层嵌套赋值，幂等保护生效
})();

// 4) 纯生成器，完全未动
function* gen4() { yield 1; yield 2; }
`


// 实现已经被 TC39 撤回、没有进入标准的提案语法 `function.sent`。
export default declare(api => {
  api.assertVersion(REQUIRED_VERSION("^7.0.0-0 || ^8.0.0"));

  const isFunctionSent = (node: t.MetaProperty) =>
    t.isIdentifier(node.meta, { name: "function" }) &&
    t.isIdentifier(node.property, { name: "sent" });

  const hasBeenReplaced = (
    node: t.Node,
    sentId: string,
  ): node is t.AssignmentExpression =>
    t.isAssignmentExpression(node) &&
    t.isIdentifier(node.left, { name: sentId });

  const yieldVisitor: Visitor<{ sentId: string }> = {
    Function(path) {
      path.skip();
    },

    YieldExpression(path) {
      if (!hasBeenReplaced(path.parent, this.sentId)) {
        path.replaceWith(
          t.assignmentExpression("=", t.identifier(this.sentId), path.node),
        );
      }
    },

    MetaProperty(path) {
      if (isFunctionSent(path.node)) {
        path.replaceWith(t.identifier(this.sentId));
      }
    },
  };

  return {
    name: "proposal-function-sent",
    manipulateOptions: (_, parser) => parser.plugins.push("functionSent"),

    visitor: {
      MetaProperty(path, state) {
        if (!isFunctionSent(path.node)) return;

        const fnPath = path.getFunctionParent()!;

        if (!fnPath.node.generator) {
          throw new Error("Parent generator function not found");
        }

        const sentId = path.scope.generateUid("function.sent");

        fnPath.traverse(yieldVisitor, { sentId });
        // @ts-expect-error A generator must not be an arrow function
        fnPath.node.body.body.unshift(
          t.variableDeclaration("let", [
            t.variableDeclarator(t.identifier(sentId), t.yieldExpression()),
          ]),
        );

        wrapFunction(fnPath, state.addHelper("skipFirstGeneratorNext"));
      },
    },
  };
});
