import { declare } from "@babel/helper-plugin-utils";

const code = `
// 1) 基本
const x1 = async do { 21 + 21 };

// 2) 空块
const x2 = async do {};

// 3) let 不提升
const x4 = async do { let z4 = 21; z4 + z4 };

// 4) throw 语句
const x5 = async do { throw new Error("sync") };

// 5) 非 async，本站不管
const x6 = do {};

// 6) if 双分支
async function f7(a) {
  return async do { if (a) { 1 } else { 2 } };
}

// 7) try / catch
async function f8() {
  return async do { try { 1 } catch (e) { 2 } };
}
`;

// 转换结果
`
// 1) 基本
const x1 = (async () => {
  return 21 + 21;
})();

// 2) 空块
const x2 = (async () => {})();

// 3) let 不提升
const x4 = (async () => {
  let z4 = 21;
  return z4 + z4;
})();

// 4) throw 语句
const x5 = (async () => {
  throw new Error("sync");
})();

// 5) 非 async，本站不管
const x6 = do {};

// 6) if 双分支
async function f7(a) {
  return (async () => {
    if (a) {
      return 1;
    } else {
      return 2;
    }
  })();
}

// 7) try / catch
async function f8() {
  return (async () => {
    try {
      return 1;
    } catch (e) {
      return 2;
    }
  })();
}
`

// 给 `async do {}` 异步块表达式提案做转译，让块语句可以作为表达式、内部使用 await
// 编译成自执行 async 箭头函数
export default declare(({ types: t, assertVersion }) => {
  assertVersion(REQUIRED_VERSION("^7.13.0 || ^8.0.0"));

  return {
    name: "proposal-async-do-expressions",

    /**
     * 作用：向 parser 注册两个语法插件
     *   1. asyncDoExpressions：识别 `async do { ... }`，生成 DoExpression, 靠 async 布尔字段区分
     *   2. doExpressions：识别同步 `do { ... }`，生成 DoExpression
     * 仅开启语法识别，不做转换；后续 visitor 才负责把这两个节点降级
     */
    manipulateOptions: (_, parser) =>
      parser.plugins.push("asyncDoExpressions", "doExpressions"),

    visitor: {
      /**
       * DoExpression：do 块表达式（提案节点，属于 Expression）,统一承载同步 do、async do
       *  - e.g: do { ... } async do {...}
       */
      DoExpression: {
        /**
         * 后序钩子: 嵌套的 async do 里，内层先跑完，外层后跑。
         *  
         * 选 exit 的三条理由：
         *   一、要读 body 里的语句挑完成记录，后序时子树已定稿，
         *       不会再有别的钩子在事后改动块内结构。
         *   二、getCompletionRecords 有副作用，见 family.ts 里对 break 附近
         *       AST 的改动，文档明确禁止同一 path 调用两次。这里 exit 结尾
         *       就把整个节点 replaceWith 掉了，原 path 失效，天然保证只调一次。
         *   三、与 proposal-throw-expressions、transform-function-name 等站
         *       一致的惯例：改写产物要吞掉子树的站点用 exit。
         */
        exit(path) {
          // 如果不是 async do，同步 do 交给 proposal-do-expressions 插件处理，本插件直接退出
          if (!path.node.async) {
            // non-async do expressions are handled by proposal-do-expressions 非异步do表达式由提议do表达式处理
            return;
          }
          // Hoist variable declaration to containing function scope 将变量声明提升到包含函数范围
          // `async do { var x = 1; x }` -> `var x; (async() => { x = 1; return x })()`

          // IIFE 会新建函数作用域，块里的 var 得先提出去，否则归属改变。
          // 只处理 var，let 和 const 原样留在块内
          path.scope.hoistVariables();

          // 提取块体: async do { var x = 1; x } 中的 { var x = 1; x }
          const bodyPath = path.get("body");


          // add implicit returns to all ending expression statements 向所有结束表达式语句添加隐式返回
          // 取"可能作为块完成值"的语句集合，不是最后一条：if 两分支、try 和 catch 各算一条。
          // 必须排在 hoistVariables 之后，否则会把 return 补到错误位置
          const completionRecords = bodyPath.getCompletionRecords();

          // 遍历作为返回块语句集合 completionRecords，把表达式语句改成返回语句
          for (const p of completionRecords) {
            // 只给表达式语句补 return，throw 和变量声明都不动
            if (p.isExpressionStatement()) {
              // 表达式语句改成返回语句
              //  e.g: x -> return x
              p.replaceWith(t.returnStatement(p.node.expression));
            }
          }

          // 换成 async IIFE。箭头函数而非 function 表达式，是为了继承 this、
          // arguments、new.target，保持块在原位置求值的语义
          path.replaceWith(
            // 调用表达式，立即执行
            t.callExpression(
              // 箭头函数表达式，并且为 async 函数
              t.arrowFunctionExpression([], bodyPath.node, /* async */ true),
              [],
            ),
          );
        },
      },
    },
  };
});
