import { transformSync, transformFromAstSync, types as t } from "@babel/core";
// @ts-ignore 忽略类型检查
import newTargetPlugin from "@babel/plugin-transform-new-target";

// 测试 new.target 降级。new.target 是 ES2020 语法，老引擎直接语法报错。
// 思路：找不到能替代它的表达式，就靠"当前函数是不是被 new 出来的"来推断，
// 于是产物分三种形态：
//   具名函数/已知函数  →  this instanceof Foo ? this.constructor : void 0
//   匿名函数          →  先给它补一个名字（注入 id），再用上面的三元
//   类里             →  this.constructor
//   方法简写          →  void 0（方法不可能被 new，直接判死）
// 入口挂在 MetaProperty 节点上，这个节点同时承载 new.target / import.meta / function.sent
//
// 场景安排（对照源码分支）：
// 1) 具名函数声明：用原名，不注入
// 2) 匿名函数表达式：注入 _target
// 3) 对象方法简写：命中 t.isMethod，替成 void 0
// 4) 类构造器：命中 func.isClass，替成 this.constructor
// 5) 类普通方法：findParent 跳过 constructor 才算，普通方法自身就是 Method → void 0
// 6) 箭头函数穿透：new.target 写在箭头里，宿主是外层函数
// 7) import.meta：同一种节点但 meta 名不对，原样不动
const code = `
// 1) 具名函数声明
function Foo1() { new.target; }

// 2) 匿名函数表达式
var Foo2 = function () { new.target; };

// 3) 对象方法简写
var obj3 = { m() { return new.target; } };

// 4) 类构造器
class Foo4 { constructor() { new.target; } }

// 5) 类普通方法
class Foo5 { m() { return new.target; } }

// 6) 箭头函数穿透
function Foo6() { var f = () => new.target; }

// 7) 另一种 MetaProperty，不该动
function Foo7() { return import.meta; }
`;

const result = transformSync(code, {
  configFile: false,
  babelrc: false,
  plugins: [newTargetPlugin as any],
});

console.log("转换结果：");

`// 1) 具名函数声明
function Foo1() {
  this instanceof Foo1 ? this.constructor : void 0;
}

// 2) 匿名函数表达式
var Foo2 = function _target() {            ← 注入了名字
  this instanceof _target ? this.constructor : void 0;
};

// 3) 对象方法简写
var obj3 = { m() { return void 0; } };

// 4) 类构造器
class Foo4 { constructor() { this.constructor; } }

// 5) 类普通方法
class Foo5 { m() { return void 0; } }

// 6) 箭头函数穿透
function Foo6() {
  var f = () => this instanceof Foo6 ? this.constructor : void 0;
}

// 7) 另一种 MetaProperty，不该动
function Foo7() { return import.meta; }`

// 七种形态与 fixtures/general/ 下的 function、object、class、arrow 逐字一致

console.log(result?.code);

// ---- 8) 函数名与内部变量重名时给名字让路 ----
// 复刻 fixtures/general/function-duplicate-name
const dupCode = `
function Outer() {
  function Inner() {
    var Inner = new.target;
  }
}
`;

const dup = transformSync(dupCode, {
  configFile: false,
  babelrc: false,
  plugins: [newTargetPlugin as any],
});

console.log("\n===== 8) 重名让路 =====");

// function Outer() {
//   function Inner() {
//     var _Inner = this instanceof Inner ? this.constructor : void 0;
//   }
// }

console.log(dup?.code);

// ---- 9) 顶层裸写 new.target 应当报错 ----
// 实测报的是：unknown: `new.target` can only be used in functions or class properties. (1:0)
// 这句不是插件源码里的那句，而是 parser 的 UnexpectedNewTarget（parse-error/standard-errors.ts）
// 带 (1:0) 位置信息，说明解析阶段就拦住了，根本进不到 visitor
// 源码 L38 那段 buildCodeFrameError 只有在别人直接喂 AST 或第三方插件构造出非法树时才会跑
console.log("\n===== 9) 不在任何函数里 =====");

try {
  transformSync(`new.target;`, {
    configFile: false,
    babelrc: false,
    plugins: [newTargetPlugin as any],
  });
  console.log("没抛错");
} catch (error) {
  console.log((error as Error).message.split("\n").slice(0, 3).join("\n"));
}

// ---- 10) 运行时语义验证 ----
// 普通调用拿到 undefined，new 调用拿到构造函数本身
const semantics = `
  var out = [];
  function Made() { out.push(new.target === Made); }
  new Made();
  Made();
`;

const { code: semanticsCode } = transformSync(semantics, {
  configFile: false,
  babelrc: false,
  plugins: [newTargetPlugin as any],
})!;

console.log("\n===== 10) 运行时验证 =====");
console.log(semanticsCode);
console.log("结果 =", JSON.stringify((new Function(semanticsCode + "\nreturn out;"))()));

// ---- 11) 绕过 parser，手工搭一个顶层 new.target 的 AST ----
// 上一段报错被 parser 的 UnexpectedNewTarget 抢在前面，插件里那句 buildCodeFrameError 根本碰不到
// 只有直接喂 AST（不经过解析）才能走到那里
// 实测报错：
//   unknown file: new.target must be under a (non-arrow) function or a class.
//   (This is an error on an internal node. Probably an internal error.)
// 括号里那句后缀出自 file.buildCodeFrameError：节点自身没 loc 时，
// 它先到子树里找一个有 loc 的节点当估计位置，没找到才拼上这句；
// 找到了还会追加 " Location has been estimated."
const bareAst = t.file(
  t.program(
    [
      t.expressionStatement(
        t.metaProperty(t.identifier("new"), t.identifier("target")),
      ),
    ],
    [],
    "script",
    null,
  ),
  [],
  undefined,
);

console.log("\n===== 11) 直接喂 AST =====");

try {
  const r = transformFromAstSync(bareAst as any, undefined, {
    configFile: false,
    babelrc: false,
    plugins: [newTargetPlugin as any],
  });
  console.log("没报错，产物：", r?.code);
} catch (error) {
  console.log((error as Error).message.split("\n").slice(0, 3).join(" / "));
}
