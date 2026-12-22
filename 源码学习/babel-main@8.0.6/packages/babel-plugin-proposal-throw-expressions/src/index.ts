import { declare } from "@babel/helper-plugin-utils";
import { types as t } from "@babel/core";

const code = `
// 1) 函数体内
function t1() {
  const x = (throw new Error("boom1"));
}

// 2) 逻辑表达式右侧
const t2 = true && throw new Error("boom2");

// 3) 默认参数
function t3(a = throw new Error("boom3")) {}

// 4) 序列表达式
const t4 = (throw new Error("boom4"), 1);

// 5) this 与 arguments 作操作数
function t5() {
  const a = (throw new Error(this));
  const b = (throw new Error(...arguments));
}

// 6) yield 与 await 作操作数
async function* t6() {
  const a = (throw new Error(yield 1));
  const b = (throw new Error(await 2));
}

// 7) throw 语句，不该动
function t7() {
  throw new Error("normal");
}
`;

// 转换结果
`
// 1) 函数体内
function t1() {
  const x = function (e) {
    throw e;
  }(new Error("boom1"));
}

// 2) 逻辑表达式右侧
const t2 = true && function (e) {
  throw e;
}(new Error("boom2"));

// 3) 默认参数
function t3(a = function (e) {
  throw e;
}(new Error("boom3"))) {}

// 4) 序列表达式
const t4 = (function (e) {
  throw e;
}(new Error("boom4")), 1);

// 5) this 与 arguments 作操作数
function t5() {
  const a = function (e) {
    throw e;
  }(new Error(this));
  const b = function (e) {
    throw e;
  }(new Error(...arguments));
}

// 6) yield 与 await 作操作数
async function* t6() {
  const a = function (e) {
    throw e;
  }(new Error(yield 1));
  const b = function (e) {
    throw e;
  }(new Error(await 2));
}

// 7) throw 语句，不该动
function t7() {
  throw new Error("normal");
}
`

// throw 表达式提案转译插件
// 提案语法: 允许 `throw expr` 作为表达式
// 转译结果: `throw expr` 会被转译成 IIFE `(function (e) { throw e; })(expr)`
export default declare(api => {
  api.assertVersion(REQUIRED_VERSION("^7.0.0-0 || ^8.0.0"));

  return {
    name: "proposal-throw-expressions",
    // 告诉 Babel 需要启用 throwExpressions 语法
    // 给 parser 开启 throwExpressions 语法支持，让 parser 能识别 throw 表达式、生成 ThrowExpression 节点
    manipulateOptions: (_, parser) => parser.plugins.push("throwExpressions"),

    visitor: {
      /**
       * 一元表达式 AST 节点
       *  - 代表前缀一元运算符：void、delete、!、+、-、~、typeof
       *  - e.g. void 0, delete obj.a, !true, +1, -2, ~3, typeof "string"
       */
      UnaryExpression(path) {
        const { operator, argument } = path.node;
        // 判断当前一元表达式的操作符是否是 throw
        if (operator !== "throw") return;

        // 构造 FunctionExpression 节点
        //  对应 function (e) { throw e; }
        const arrow = t.functionExpression(
          null, // 函数名。匿名函数表达式必须传 null
          [t.identifier("e")], // 参数列表
          // 函数体: { throw e; }
          t.blockStatement([t.throwStatement(t.identifier("e"))]),
        );


        // 替换为函数调用表达式节点
        //  对应 (function (e) { throw e; })(expr)
        path.replaceWith(t.callExpression(arrow, [argument]));
      },
    },
  };
});
