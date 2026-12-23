import { types as t, template, type NodePath } from "@babel/core";
import {
  skipTransparentExprWrapperNodes,
  skipTransparentExprWrappers,
} from "@babel/helper-skip-transparent-expression-wrappers";
import {
  willPathCastToBoolean,
  findOutermostTransparentParent,
} from "./util.ts";

// TODO(Babel 9): Use .at(-1)
const last = <T>(arr: T[]) => arr[arr.length - 1];

function isSimpleMemberExpression(
  expression: t.Expression | t.Super,
): expression is t.Identifier | t.Super | t.MemberExpression {
  expression = skipTransparentExprWrapperNodes(expression);
  return (
    t.isIdentifier(expression) ||
    t.isSuper(expression) ||
    (t.isMemberExpression(expression) &&
      !expression.computed &&
      isSimpleMemberExpression(expression.object))
  );
}

/**
 * Test if a given optional chain `path` needs to be memoized 测试给定的可选链“路径”是否需要记忆
 * @param {NodePath} path
 * @returns {boolean}
 */
function needsMemoize(
  path: NodePath<t.OptionalCallExpression | t.OptionalMemberExpression>,
) {
  let optionalPath: NodePath = path;
  const { scope } = path;
  while (
    optionalPath.isOptionalMemberExpression() ||
    optionalPath.isOptionalCallExpression()
  ) {
    const { node } = optionalPath;
    const childPath = skipTransparentExprWrappers(
      optionalPath.isOptionalMemberExpression()
        ? optionalPath.get("object")
        : optionalPath.get("callee"),
    );
    if (node.optional) {
      return !scope.isStatic(childPath.node);
    }

    optionalPath = childPath;
  }
}

const NULLISH_CHECK = template.expression(
  `%%check%% === null || %%ref%% === void 0`,
);
const NULLISH_CHECK_NO_DDA = template.expression(`%%check%% == null`);
const NULLISH_CHECK_NEG = template.expression(
  `%%check%% !== null && %%ref%% !== void 0`,
);
const NULLISH_CHECK_NO_DDA_NEG = template.expression(`%%check%% != null`);

interface OptionalChainAssumptions {
  pureGetters: boolean;
  noDocumentAll: boolean;
}

/**
 * 递归转换整条可选链，生成空值守卫 + 短路逻辑
 *  e.g: 
 *   - o1?.a.b
 *      --> (_o = o1) === null || _o === void 0 ? void 0 : _o.a.b
 *   - 其他情况
 * 
 * @param path 当前可选链节点（OptionalCallExpression / OptionalMemberExpression）
 * @param pureGetters 编译假设：getter 无副作用、可重复读取
 * @param noDocumentAll 编译假设：不兼容历史 document.all 特殊行为，简化空值判断
 * @param replacementPath 最终要被替换的节点路径
 * @param ifNullish 链短路时返回的表达式（undefined / false / true）
 * @param wrapLast 可选钩子，包装链最终结果，用于处理 (a?.b)() 的 bind 绑定 this 场景
 */
export function transformOptionalChain(
  path: NodePath<t.OptionalCallExpression | t.OptionalMemberExpression>,
  { pureGetters, noDocumentAll }: OptionalChainAssumptions,
  replacementPath: NodePath<t.Expression>,
  ifNullish: t.Expression,
  wrapLast?: (value: t.Expression) => t.Expression,
) {
  const { scope } = path;

  // Replace `function (a, x = a.b?.c) {}` to `function (a, x = (() => a.b?.c)() ){}` 将“函数（a，x=a.b？.c）{}”替换为“函数（α，x=（（）=>a.b？c
  // so the temporary variable can be injected in correct scope 因此，可以在正确的范围内注入临时变量
  // 特殊场景：出现在解构/模式匹配（Pattern）内部，临时包一层立即执行函数
  // 原因：模式位置不能直接注入临时变量，套 IIFE 把可选链挪进函数体，保证临时变量作用域正确
  // 二次访问时 scope 已是箭头函数, 二次访问时继续处理
  if (scope.path.isPattern() && needsMemoize(path)) {
    // 替换为 IIFE 节点
    replacementPath.replaceWith(
      template.expression.ast`(() => ${replacementPath.node})()`,
    );
    // The injected optional chain will be queued and eventually transformed when visited 注入的可选链将排队，并在访问时最终转换
    return;
  }

  // 收集整条链上所有带 optional = true 的节点
  // 从外到内:
  //  - e.g: o?.a?.b
  //    [o?.a?.b, o?.a]
  const optionals = [];

  // 两个作用:
  //  1. 收集整条链上所有带 optional = true 的节点
  //  2. 把链上所有节点 type 原地翻转成普通节点
  let optionalPath = path;
  while (
    optionalPath.isOptionalMemberExpression() || // 判断是否是可选成员表达式
    optionalPath.isOptionalCallExpression() // 判断是否是可选调用表达式
  ) {
    const { node } = optionalPath;
    // 如果这一步标记了 optional，加入待校验列表
    if (node.optional) {
      optionals.push(node);
    }

    // 翻转节点类型动作

    // 可选成员表达式
    if (optionalPath.isOptionalMemberExpression()) {
      // 原地翻转节点类型
      // @ts-expect-error todo(flow->ts) avoid changing more type
      optionalPath.node.type = "MemberExpression";
      // 继续向内走 object，剥开透明包装
      // @ts-expect-error todo(flow->ts)
      optionalPath = skipTransparentExprWrappers(optionalPath.get("object"));
    } 
    // 可选调用表达式
    else if (optionalPath.isOptionalCallExpression()) {
      // 原地翻转节点类型
      // @ts-expect-error todo(flow->ts) avoid changing more type
      optionalPath.node.type = "CallExpression";
      // 继续向内走 callee，剥开透明包装
      // @ts-expect-error todo(flow->ts)
      optionalPath = skipTransparentExprWrappers(optionalPath.get("callee"));
    }
  }

  // 异常 AST：标记为可选节点，但没有任何 optional 断点，直接退出
  if (optionals.length === 0) {
    // Malformed AST: there was an OptionalMemberExpression node AST格式错误：存在OptionalMemberExpression节点
    // with no actual optional elements. 没有实际的可选元素。
    return;
  }

  // 保存每一级的校验表达式、引用
  const checks = [];

  let tmpVar;

  // 从后向前遍历
  //  - e.g: o?.a?.b
  //    optionals: [o?.a?.b, o?.a]
  //    遍历顺序: o?.a -> o?.a?.b
  for (let i = optionals.length - 1; i >= 0; i--) {
    // type 已被手动翻转，TS 仍当 Optional 系，双重断言回真实形态
    const node = optionals[i] as unknown as
      t.MemberExpression | t.CallExpression;

    // 判断当前节点是否是调用表达式
    const isCall = t.isCallExpression(node);

    // 当前环节的"链上素材"：调用环节取 callee，成员环节取 object
    const chainWithTypes = isCall
      ? // V8 intrinsics must not be an optional call V8内部函数不能是可选调用
        (node.callee as t.Expression)
      : node.object;
    
    // 剥开透明包装，获取当前环节的源头表达式
    const chain = skipTransparentExprWrapperNodes(chainWithTypes);

    /**
     * 当前环节下 “要去访问 / 调用” 的引用
     *  - 如果是静态安全表达式：`ref` 直接等于原表达式；
     *  - 如果有副作用、不能重复求值：`ref` 是新生成的临时变量（`_a`、`_b` 这类 uid）
     * 
     * e.g: a?.b
     *  - 如果有副作用 --> ref 为: _a 新生成的临时变量, 用于接收 check 的值
     *  - 如果是静态安全表达式 --> ref 为: a 原表达式
     */
    let ref;
    /**
     * 当前环节下 “判空表达式”
     *  - 如果是静态安全表达式：`check` 直接等于原表达式；
     *  - 如果有副作用、不能重复求值：`check` 是赋值表达式 `(_a = obj.xxx)`
     */
    let check; // 填进判空模板 %%check%% 槽的表达式

    // eval?.() 特殊处理：转为间接 (0, eval)("1")
    if (isCall && t.isIdentifier(chain, { name: "eval" })) {
      check = ref = chain;
      // `eval?.()` is an indirect eval call transformed to `(0,eval)()` `eval？.（）`是一个间接eval调用，转换为`（0，eval）（）`
      // 将 eval 调用者转换为 (0, eval)
      node.callee = t.sequenceExpression([t.numericLiteral(0), ref]);
    }
    // 假设 getter 纯净, 不用缓存，直接使用 callee：o.m 直读两遍，省掉 _o$m 暂存
    else if (pureGetters && isCall && isSimpleMemberExpression(chain)) {
      // If we assume getters are pure (avoiding a Function#call) and we are at the call, 如果我们假设getter是纯的（避免函数#调用），并且我们正在进行调用，
      // we can avoid a needless memoize. We only do this if the callee is a simple member 我们可以避免不必要的记忆。我们只在被叫方是简单成员时才这样做
      // expression, to avoid multiple calls to nested call expressions. 表达式，以避免对嵌套调用表达式的多次调用。
      check = ref = node.callee;
    }
    // 静态受体——形参/局部量：重读无副作用，同样免暂存
    else if (scope.isStatic(chain)) {
      check = ref = chainWithTypes;
    }
    // 其他的情况: 有副作用 / 非静态，生成临时 uid 变量缓存结果，防止重复求值
    else {
      // We cannot reuse the tmpVar for calls, because we need to 我们不能重用tmpVar进行调用，因为我们需要
      // store both the method and the receiver. 存储方法和接收器

      // 共用一个临时变量, 变量只需要读取一次, 后面重复使用
      if (!tmpVar || isCall) {
        // 生成临时变量
        tmpVar = scope.generateUidIdentifierBasedOnNode(chain);
        scope.push({ id: t.cloneNode(tmpVar) });
      }

      // 此时读取的变量为临时变量
      ref = tmpVar;
      // 生成判空表达式为 _a = obj.xxx 形式
      check = t.assignmentExpression(
        "=",
        t.cloneNode(tmpVar),
        // Here `chainWithTypes` MUST NOT be cloned because it could be 这里的`chainWithTypes`不能被克隆，因为它可能
        // updated when generating the memoised context of a call 在生成通话的记忆上下文时进行更新
        // expression. It must be an Expression when `ref` is an identifier 表达。当`ref`是标识符时，它必须是表达式
        chainWithTypes as t.Expression,
      );

      // 把节点的 callee / object 替换成临时变量
      if (isCall) {
        node.callee = ref;
      } else {
        node.object = ref;
      }
    }

    // Ensure call expressions have the proper `this` 确保调用表达式具有正确的`this`
    // `foo.bar()` has context `foo`. `foo.bar（）`有上下文`foo`。
    if (isCall && t.isMemberExpression(chain)) {
      if (pureGetters && isSimpleMemberExpression(chain)) {
        // To avoid a Function#call, we can instead re-grab the property from the context object.
        // `a.?b.?()` translates roughly to `_a.b != null && _a.b()`
        node.callee = chainWithTypes;
      } else {
        // Otherwise, we need to memoize the context object, and change the call into a Function#call.
        // `a.?b.?()` translates roughly to `(_b = _a.b) != null && _b.call(_a)`
        const { object } = chain;
        let context: t.Expression;
        if (t.isSuper(object)) {
          context = t.thisExpression();
        } else {
          const memoized = scope.maybeGenerateMemoised(object);
          if (memoized) {
            context = memoized;
            chain.object = t.assignmentExpression("=", memoized, object);
          } else {
            context = object;
          }
        }

        node.arguments.unshift(t.cloneNode(context));
        // @ts-expect-error node.callee can not be an V8IntrinsicIdentifier: V8 intrinsic is disallowed in optional chain
        node.callee = t.memberExpression(node.callee, t.identifier("call"));
      }
    }

    // 保存整理的判空表达式和引用并复制一份
    const data = { check: t.cloneNode(check), ref: t.cloneNode(ref) };
    // We make `ref` non-enumerable, so that @babel/template doesn't throw 我们使`ref`不可枚举，这样@babel/template就不会抛出
    // in the noDocumentAll template if it's not used. 如果不使用，请在noDocumentAll模板中。
    Object.defineProperty(data, "ref", { enumerable: false });
    // 收集起来, 循环外再统一拼成一条完整的大判空表达式
    checks.push(data);
  }

  /**
   * result 就是产物里"非空时干什么"的那一半：整条拆完装好的链本体
   *  - e.g: delete o?.a.b  比较特殊的
   *          -->  result 为: delete 语句
   *  - e.g: o3?.a --> 一般就是整体的表达式
   *          -->  result 为: o3?.a 表达式
   */
  let result = replacementPath.node;
  // 只有 (o?.m)() 那种场景外面才传了 wrapLast：给链本体再套一层 .bind(受体)
  // 其他场景这个参数没传，链本体原装直接用
  if (wrapLast) result = wrapLast(result);

  // 验 caller 的身份：ifNullish 是调用方递来的暗号
  //  - true 是 delete 场景专用的
  const ifNullishBoolean = t.isBooleanLiteral(ifNullish);
  // 再细看是不是 false：false 表示"这里只关心真假"（if/!/&& 那种语境）
  const ifNullishFalse = ifNullishBoolean && ifNullish.value === false;
  // 不是布尔、又是 void 0 写法 → 普通读取（oca 不带括号的短路也长这样）
  // 三个都不是 → caller 塞的是自定义表达式，比如 oca 带括号的抛错调用
  const ifNullishVoid =
    !ifNullishBoolean && t.isUnaryExpression(ifNullish, { operator: "void" });

  const isEvaluationValueIgnored =
    (t.isExpressionStatement(replacementPath.parent) &&
      !replacementPath.isCompletionRecord()) ||
    (t.isSequenceExpression(replacementPath.parent) &&
      last(replacementPath.parent.expressions) !== replacementPath.node);

  // prettier-ignore
  const tpl = ifNullishFalse
    ?( noDocumentAll ? NULLISH_CHECK_NO_DDA_NEG : NULLISH_CHECK_NEG)
    :( noDocumentAll ? NULLISH_CHECK_NO_DDA : NULLISH_CHECK);
  const logicalOp = ifNullishFalse ? "&&" : "||";

  const check = checks
    .map(tpl)
    .reduce((expr, check) => t.logicalExpression(logicalOp, expr, check));

  replacementPath.replaceWith(
    ifNullishBoolean || (ifNullishVoid && isEvaluationValueIgnored)
      ? t.logicalExpression(logicalOp, check, result)
      : t.conditionalExpression(check, ifNullish, result),
  );
}

/**
 * 可选链转换主入口函数
 * @param path 当前 OptionalCallExpression / OptionalMemberExpression 节点路径
 * @param assumptions 编译假设：noDocumentAll、pureGetters
 */
export function transform(
  path: NodePath<t.OptionalCallExpression | t.OptionalMemberExpression>,
  assumptions: OptionalChainAssumptions,
) {
  const { scope } = path;

  // maybeWrapped points to the outermost transparent expression wrapper maybeWrapped指向最外层的透明表达式包装
  // or the path itself 或者路径本身

  // 向上找「最外层透明壳」, 一层壳都没有就原样返回 path
  //  e.g: delete ((o?.m) as any)
  //   - 在这里 path 指向 o?.m
  //   - maybeWrapped 指向 ((o?.m) as any)
  const maybeWrapped = findOutermostTransparentParent(path);
  // 取壳的父级，也就是链的真实语境
  const { parentPath } = maybeWrapped;

  // 父级是 delete 运算符
  // e.g: delete (o?.m)
  if (parentPath.isUnaryExpression({ operator: "delete" })) {
    // 特殊处理:
    //  e.g: delete o?.a.b
    //    -->  o === null || o === void 0 || delete o.a.b
    transformOptionalChain(
      path,
      assumptions,
      parentPath,
      t.booleanLiteral(true),
    );
  }
  // 其他情况, 统一处理
  else {
    let wrapLast: ((value: t.Expression) => t.Expression) | undefined;
    if (
      parentPath.isCallExpression({ callee: maybeWrapped.node }) &&
      // note that the first condition must implies that `path.optional` is `true`, 请注意，第一个条件必须意味着`path.option`为`true`
      // otherwise the parentPath should be an OptionalCallExpression 否则 parentPath 应该是 OptionalColl 表达式
      path.isOptionalMemberExpression()
    ) {
      // Ensure (a?.b)() has proper `this`
      wrapLast = ((replacement: t.MemberExpression) => {
        // `(a?.b)()` to `(a == null ? undefined : a.b.bind(a))()`
        // object must not be Super as super?.foo is invalid

        const object = skipTransparentExprWrapperNodes(
          replacement.object,
        ) as t.Expression;
        let baseRef: t.Expression | undefined;
        if (!assumptions.pureGetters || !isSimpleMemberExpression(object)) {
          // memoize the context object when getters are not always pure
          // or the object is not a simple member expression
          // `(a?.b.c)()` to `(a == null ? undefined : (_a$b = a.b).c.bind(_a$b))()`
          baseRef = scope.maybeGenerateMemoised(object)!;
          if (baseRef) {
            replacement.object = t.assignmentExpression("=", baseRef, object);
          }
        }
        return t.callExpression(
          t.memberExpression(replacement, t.identifier("bind")),
          [t.cloneNode(baseRef ?? object)],
        );
      }) as (value: t.Expression) => t.Expression;
    }

    transformOptionalChain(
      path,
      assumptions,
      path,
      willPathCastToBoolean(maybeWrapped)
        ? t.booleanLiteral(false)
        : t.buildUndefinedNode(),
      wrapLast,
    );
  }
}
