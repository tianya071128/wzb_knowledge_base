import { declare } from "@babel/helper-plugin-utils";
import { types as t, type Scope } from "@babel/core";

`
// 1) 带上下文的调用
ctx1::ns1.obj1.func1(a1);

// 2) 纯绑定
var f2 = ctx2::ns2.obj2.func2;

// 3) 省略受体
::ns3.obj3.func3();

// 4) 省略受体的纯绑定
var f4 = ::ns4.obj4.func4;

// 5) new 当受体
var h5 = new X5::y5;

// 6) 静态受体
var bar6 = function () {};
foo6::bar6;
var foo6 = {};
::foo6.bar6;

// 7) super
class C7 {
  m7() {
    ::super.bar7;
    ::super.baz7(123);
  }
}

// 8) 三层管道
getPlayers8()::map8(f8)::takeWhile8(g8)::forEach8(h8);

// 9) 函数内混合
function t9(p9) {
  let q9 = {};
  q9 = {};
  p9::fn9(x9);
  q9::fn9(y9);
}
`;

// 测试结果
`
var _context;
// 1) 带上下文的调用
(_context = ctx1, ns1.obj1.func1).call(_context, a1);

// 2) 纯绑定
var f2 = (_context = ctx2, ns2.obj2.func2).bind(_context);

// 3) 省略受体
(_context = ns3.obj3).func3.call(_context);

// 4) 省略受体的纯绑定
var f4 = (_context = ns4.obj4).func4.bind(_context);

// 5) new 当受体
var h5 = (_context = new X5(), y5).bind(_context);

// 6) 静态受体：bar6/foo6 都查到绑定且没被重赋值 → 免暂存
var bar6 = function () {};
bar6.bind(foo6);
var foo6 = {};
foo6.bar6.bind(foo6);

// 7) super：isStatic 命中，但产物要换成 this
class C7 {
  m7() {
    super.bar7.bind(this);
    super.baz7.call(this, 123);
  }
}

// 8) 三层管道：由外向内逐层展开，三层共用同一个 _context
(_context = (_context = (_context = getPlayers8(), map8).call(_context, f8), takeWhile8).call(_context, g8), forEach8).call(_context, h8);

// 9) 形参 p9 静态直用；q9 重赋值过 → 暂存；
//    t9 作用域里全局 _context 已被占，generateDeclaredUidIdentifier 避让成 _context2
function t9(p9) {
  var _context2;
  let q9 = {};
  q9 = {};
  fn9.call(p9, x9);
  (_context2 = q9, fn9).call(_context2, y9);
}
`


// 作用: 支持已经没有进入标准的 `::` 函数绑定语法
// 把这种语法编译成原生 `.bind` / `.call` 调用，让代码可以在普通 JS 环境运行
export default declare(api => {
  api.assertVersion(REQUIRED_VERSION("^7.0.0-0 || ^8.0.0"));

  /**
   * 获取 function-bind 插件专用临时变量 id
   * 同一个作用域复用同一个临时变量，避免重复生成多个临时上下文
   * @param scope 当前作用域
   */
  function getTempId(scope: Scope) {
    // 先查作用域的数据缓存：建过就直接复用
    let id = scope.path.getData("functionBind");
    // 缓存里这个是原件，已经挂到树上用过了，再给别处只能用复制品
    if (id) return t.cloneNode(id);

    // 没有就生成一个新变量, 并缓存到作用域数据
    id = scope.generateDeclaredUidIdentifier("context");
    return scope.path.setData("functionBind", id);
  }

  /**
   * 从 BindExpression（:: 绑定表达式）取出 receiver（绑定的 this 对象）
   * @param bind BindExpression
   */
  function getObject(bind: t.BindExpression) {
    // 形式一：obj::func，bind.object 存在且是表达式，直接返回它作为 receiver
    if (t.isExpression(bind.object)) {
      return bind.object;
    }

    // 形式二：::obj.func，bind.object 为空；callee 是 MemberExpression，取它的 object（obj）
    return (bind.callee as t.MemberExpression).object;
  }

  /**
   * 获取 BindExpression（:: 函数绑定）的静态上下文对象
   * @param bind BindExpression 节点
   * @param scope 当前作用域
   * @returns 静态可直接复用的 context；不满足静态条件返回 undefined
   */
  function getStaticContext(bind: t.BindExpression, scope: Scope) {
    // 拿到 :: 左侧的绑定对象（thisReceiver）
    const object = getObject(bind);
    return (
      scope.isStatic(object) && // 判断：object 是静态表达式（无副作用、求值结果固定）
      // 如果 object 是 super，上下文替换成 this；否则直接返回 object
      (t.isSuper(object) ? t.thisExpression() : object)
    );
  }

  /**
   * 推导 BindExpression（::）的绑定 this 上下文，处理静态/非静态两种情况
   *   -- 静态上下文：直接返回
   *   -- 非静态上下文：生成临时变量，缓存绑定对象求值结果
   *        --- 使用临时变量作为 call / bind 的 receiver
   *        --- obj::func --> (_context = obj, func)
   *        --- ::obj.func --> (_context = obj, obj.func)
   *        --- _context 作为绑定的 this 上下文
   * @param bind 当前 BindExpression 节点
   * @param scope 当前作用域
   * @returns 最终给 call / bind 使用的 receiver 表达式
   */
  function inferBindContext(bind: t.BindExpression, scope: Scope) {
    // 先尝试获取静态上下文：无副作用、可重复求值，直接复用
    const staticContext = getStaticContext(bind, scope);
    if (staticContext) return t.cloneNode(staticContext);

    // 非静态：存在副作用，必须用临时变量缓存，保证只求值一次
    const tempId = getTempId(scope);

    // 形态：obj::func
    if (bind.object) {
      // 把 callee 改成逗号表达式
      //  e.g: obj::func --> (_context = obj, func)
      bind.callee = t.sequenceExpression([
        t.assignmentExpression("=", tempId, bind.object),
        bind.callee,
      ]);
    }
    // 形态：::obj.func
    else if (t.isMemberExpression(bind.callee)) {
      // 把 callee 的 object 改成逗号表达式
      //  e.g: ::obj.func --> (_context = obj, obj.func)
      bind.callee.object = t.assignmentExpression(
        "=",
        tempId,
        // @ts-expect-error(Babel 7 vs Babel 8) TODO(Babel 8)
        bind.callee.object,
      );
    }

    // 返回临时变量，作为 call / bind 的 receiver
    return t.cloneNode(tempId);
  }

  return {
    name: "proposal-function-bind",
    // 作用: 让解析器识别 `::` 语法
    manipulateOptions: (_, parser) => parser.plugins.push("functionBind"),

    visitor: {
      /**
       * CallExpression：函数调用表达式 AST 节点
       *  - e.g: ctx1::ns1.obj1.func1(a1)
       *    CallExpression: ctx1::ns1.obj1.func1(a1)
       *    BindExpression: ctx1::ns1.obj1.func1
       */
      CallExpression({ node, scope }) {
        // callee: 调用表达式
        const bind = node.callee;
        // 只处理 `a::f(x)` 这种调用，普通调用直接放行
        if (!t.isBindExpression(bind)) return;

        // 推导绑定的 this 上下文
        const context = inferBindContext(bind, scope);
        // 把 callee 改成 call 表达式
        //  e.g: ctx1::ns1.obj1.func1(a1) 
        //    --> (_context = ctx1, ns1.obj1.func1).call(_context, a1)
        node.callee = t.memberExpression(bind.callee, t.identifier("call"));
        node.arguments.unshift(context); // 把 context 放到参数列表最前面
      },
      /**
       * 「函数绑定表达式」节点：`a::f`，提案语法专属（experimental.ts 注册）
       *   -- e.g: ctx1::ns1.obj1.func1
       */
      BindExpression(path) {
        const { node, scope } = path;

        // 推导绑定的 this 上下文
        const context = inferBindContext(node, scope);

        // 把 callee 改成 bind 表达式
        //   e.g: ctx1::ns1.obj1.func1
        //    --> (_context = ctx1, ns1.obj1.func1).bind(_context)
        path.replaceWith(
          t.callExpression(
            t.memberExpression(node.callee, t.identifier("bind")),
            [context],
          ),
        );
      },
    },
  };
});
