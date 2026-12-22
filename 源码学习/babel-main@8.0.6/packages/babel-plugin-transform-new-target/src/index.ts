import { declare } from "@babel/helper-plugin-utils";
import { types as t, type NodePath } from "@babel/core";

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

// 转换结果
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



// 转换 `new.target` 元属性，用于兼容不支持它的旧环境
export default declare(api => {
  api.assertVersion(REQUIRED_VERSION("^7.0.0-0 || ^8.0.0"));

  return {
    name: "transform-new-target",

    visitor: {
      /**
       * MetaProperty：元属性 AST 节点
       * 对应 JS 元属性语法，例如 new.target、import.meta
       */
      MetaProperty(path) {
        // 拿的是子 path，不是子 node。
        const meta = path.get("meta");
        const property = path.get("property");
        const { scope } = path;

        // 判断是否是 new.target
        // new 在 node.meta 中
        // target 在 node.property 中
        if (
          meta.isIdentifier({ name: "new" }) &&
          property.isIdentifier({ name: "target" })
        ) {
          // 递归向上查找: 找到最内层的函数或类路径
          const func = path.findParent(path => {
            // 判断为类: 命中
            if (path.isClass()) return true;
            // isFunction 命中六种节点：函数声明、函数表达式、对象方法、
            // 类方法、类私有方法、箭头函数。
            // 这里要把箭头函数摘出去，因为箭头函数自己没有 new.target，写在箭头里等于写在外层，
            // 不能停在这里，必须继续往上找
            if (path.isFunction() && !path.isArrowFunctionExpression()) {
              // 判断为构造器方法: 不命中
              if (path.isClassMethod({ kind: "constructor" })) {
                return false;
              }

              return true;
            }

            // 其他情况：不命中
            return false;
          }) as NodePath<
            | t.FunctionDeclaration
            | t.FunctionExpression
            | t.Class
            | t.ClassMethod
            | t.ClassPrivateMethod
          >;

          // 如果没有找到函数或类路径：报错
          // 什么形态会走到这里：new.target 直接写在顶层、或者只包在括号/序列表达式里
          // 而这些在源码层面到不了
          if (!func) {
            // 构造错误并抛出
            throw path.buildCodeFrameError(
              "new.target must be under a (non-arrow) function or a class.", // new.target必须位于（非箭头）函数或类之下
            );
          }

          const { node } = func;

          // Method 别名只有三个成员（definitions/core.ts 里核实过）：
          //   ObjectMethod          对象方法简写  { m() {} }
          //   ClassMethod           类方法        class { m() {} }
          //   ClassPrivateMethod    类私有方法    class { #m() {} }
          // 它们的共同点：都写在某个对象或类的成员位置上，不可能被 new 调用
          //   new obj.m()      → TypeError
          //   new (class { m(){} }) 里的 m 同理
          // 既然永远 new 不起来，方法体里的 new.target 就恒为 undefined，
          // 没必要生成那串 instanceof 三元，直接写成 void 0 最省
          if (t.isMethod(node)) {
            // 方法：直接替换为 void 0
            path.replaceWith(t.buildUndefinedNode());
            return;
          }

          // 构造成员访问节点 --> this.constructor
          const constructor = t.memberExpression(
            // 对象为: this
            t.thisExpression(), 
            // 属性为: constructor
            t.identifier("constructor"),
          );

          // Class 别名覆盖类声明(ClassDeclaration)和类表达式(ClassExpression)两种
          // 能走到这里说明 new.target 是在 constructor 或类字段初始化器里写的，
          // 因为普通方法在上一道 isMethod 就被收走了
          if (func.isClass()) {
            // 类里最省事：new.target 与 this.constructor 等价
            // 替换为: this.constructor
            path.replaceWith(constructor);
            return;
          }

          // 匿名函数没有名字
          if (!node.id) {
            // 匿名函数没有名字：生成一个
            // 有了名字，下面那串 instanceof 才有东西可指
            node.id = scope.generateUidIdentifier("target");
          }
          // 存在函数名的
          else {
            // packages/babel-helper-create-class-features-plugin/src/fields.ts#L192 unshadow


            // 如下解决同名绑定问题
            //  -> function Inner() { var Inner = new.target; }
            //  -> function Inner() { var _Inner = this instanceof Inner ? this.constructor : void 0; }
            // 此时 var Inner 局部变量与函数名 Inner 同名，会冲突
            // 所以需要把同名的局部绑定改掉

            let scope = path.scope;
            const name = node.id.name;

            // 从当前位置逐层往上，走到宿主函数的父作用域就停（不含那层）
            // 为什么不能只看当前层：中间任何一层只要有同名绑定，
            // 生成出来的 this instanceof Foo 里的 Foo 就会被那个绑定截走
            while (scope !== func.parentPath.scope) {
              if (
                scope.hasOwnBinding(name) && // 这一层自己确实有个叫 name 的绑定
                // 而且它绑的那个 Identifier 不是宿主函数的名字节点
                !scope.bindingIdentifierEquals(name, node.id)
              ) {
                // 只传旧名，新名由它内部 generateUidIdentifier 自动生成
                // 改的是那个占名字的局部绑定，宿主函数名不动
                scope.rename(name);
              }
              scope = scope.parent!;
            }
          }

          // 替换为: this instanceof Foo ? this.constructor : void 0
          path.replaceWith(
            // 构造三元表达式
            t.conditionalExpression(
              // 判断条件: this instanceof Foo
              t.binaryExpression(
                "instanceof",
                t.thisExpression(),
                t.cloneNode(node.id),
              ),
              // 为真分支: this.constructor
              constructor,
              // 为假分支: void 0
              t.buildUndefinedNode(),
            ),
          );
        }
      },
    },
  };
});
