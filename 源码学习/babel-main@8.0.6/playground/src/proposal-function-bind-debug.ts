import { transformSync } from "@babel/core";
// @ts-ignore 忽略类型检查
import bindPlugin from "@babel/plugin-proposal-function-bind";

// 函数绑定提案：`a::f` 把 f 的 this 绑到 a；`a::f(x)` 直接以 a 为 this 调用。
// 原生 JS 没有这套语法，最接近的是 f.bind(a) / f.call(a, x)。
//
// 双 visitor 分工（本站最大机制点）：
//   CallExpression 先手拦截"带括号"的绑定调用，拆掉 BindExpression 装成 .call；
//   剩下来路不明的裸 BindExpression（不带调用）才轮到 BindExpression handler 装 .bind
//
// 场景安排（对照 fixtures/function-bind 五组 + 自扩）：
// 1) 带上下文的调用：受体非静态 → _context 暂存进 callee 序列 + .call 首参
// 2) 纯绑定不带调用 → .bind(_context)
// 3) 省略受体 `::ns.obj.f()` → 就地把 callee.object 换成赋值暂存
// 4) 省略受体的纯绑定
// 5) new 当受体
// 6) 静态受体：var 声明后没再赋值也算静态 → 全免 _context
// 7) super 受体 → context 换成 this
// 8) 三层管道链 → 同一个 _context 复用三层
// 9) 函数内混合：形参静态直用 vs 重赋值变量暂存（_context 让位避让）
const code = `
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

const result = transformSync(code, {
  configFile: false,
  babelrc: false,
  plugins: [bindPlugin as any],
});

console.log("转换结果：");

// var _context;
// // 1) 带上下文的调用
// (_context = ctx1, ns1.obj1.func1).call(_context, a1);
//
// // 2) 纯绑定
// var f2 = (_context = ctx2, ns2.obj2.func2).bind(_context);
//
// // 3) 省略受体
// (_context = ns3.obj3).func3.call(_context);
//
// // 4) 省略受体的纯绑定
// var f4 = (_context = ns4.obj4).func4.bind(_context);
//
// // 5) new 当受体
// var h5 = (_context = new X5(), y5).bind(_context);
//
// // 6) 静态受体：bar6/foo6 都查到绑定且没被重赋值 → 免暂存
// var bar6 = function () {};
// bar6.bind(foo6);
// var foo6 = {};
// foo6.bar6.bind(foo6);
//
// // 7) super：isStatic 命中，但产物要换成 this
// class C7 {
//   m7() {
//     super.bar7.bind(this);
//     super.baz7.call(this, 123);
//   }
// }
//
// // 8) 三层管道：由外向内逐层展开，三层共用同一个 _context
// (_context = (_context = (_context = getPlayers8(), map8).call(_context, f8), takeWhile8).call(_context, g8), forEach8).call(_context, h8);
//
// // 9) 形参 p9 静态直用；q9 重赋值过 → 暂存；
// //    t9 作用域里全局 _context 已被占，generateDeclaredUidIdentifier 避让成 _context2
// function t9(p9) {
//   var _context2;
//   let q9 = {};
//   q9 = {};
//   fn9.call(p9, x9);
//   (_context2 = q9, fn9).call(_context2, y9);
// }

console.log(result?.code);

// ---- 运行时语义验证 ----
// 产物与源码行为一致性：this 指向受体，链式管道按序执行
const runtimeCode = `
const obj = { name: "ctx", greet() { return this.name; } };
const say = obj::obj.greet;
var out = [say(), obj::obj.greet()];
`

const { code: rtCode } = transformSync(runtimeCode, {
  configFile: false,
  babelrc: false,
  plugins: [bindPlugin as any],
})!;

console.log("\n===== 运行时验证 =====");
console.log(new Function(rtCode + "\nreturn out;")());

// [ 'ctx', 'ctx' ]

/*
实测结论：
1. 双 visitor 分工实测：带括号的绑定由 CallExpression handler 先手拦截— —
   它把 BindExpression 拆开（bind.callee 搬到 .call 的宿主位），
   节点从树上消失，后面的 BindExpression handler 扑空；
   不带括号的裸绑定才会命中第二个 handler 装 .bind。两条路互斥，
   不存在双重包裹。
2. inferBindContext 三路分流全部实测：
   受体静态 → 直用本尊（场景 6/9 的 bar6、foo6、p9）；
   无受体且 callee 是成员 → 就地改 callee.object 为赋值（场景 3/4/7）；
   有受体且非静态 → callee 换序列 [赋值, 原callee]（场景 1/2/5/8）。
3. 静态判定与上一站纠错完全咬合：bar6 是 var 且从未重赋值 → 静态；
   q9 被重赋值一次 → 非静态。foo6 在文件里先使用后 var 声明，
   绑定收集是全文件的 → 照样算静态，这就是 static-contexts fixture 的设计点。
4. _context 复用与避让：同一作用域多处非静态共用一个 _context
   （getData/setData 挂在 scope.path 上）；跨作用域再用时
   generateDeclaredUidIdentifier 避让成 _context2（场景 9）。
5. super 受体：isStatic(super) 为真，但 getStaticContext 里三元特判
   把产物换成 thisExpression —— super 不能当普通值递给 bind/call 首参。
6. BindExpression 是 experimental.ts 注册的提案节点：aliases 只有
   Expression，object 字段允许存字面量 null 表示省略受体；
   语法开关靠 manipulateOptions 推 functionBind parser 插件（第五次实战）。
7. 运行时验证：产物与新语法行为一致，this 指向受体。
8. 场景 8 修正预期：箭头函数才展开成多行 function，普通标识符实参
   原样保留，产物单行——fixture complex-call 的箭头写法当初看串了场景。
*/
