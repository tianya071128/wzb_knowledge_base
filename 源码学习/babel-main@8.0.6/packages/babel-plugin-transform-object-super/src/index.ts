import { declare } from "@babel/helper-plugin-utils";
import ReplaceSupers from "@babel/helper-replace-supers";
import { types as t } from "@babel/core";
import type { File, NodePath } from "@babel/core";

/**
 * 替换单个 ObjectMethod 内部的 Super 节点
 * @param path 当前对象方法的 path
 * @param getObjectRef 懒获取对象字面量的临时标识符
 * @param file 文件上下文，用来注入 helper
 */
function replacePropertySuper(
  path: NodePath<t.ObjectMethod>,
  getObjectRef: () => t.Identifier,
  file: File,
) {
  // ReplaceSupers 是 Babel 内置辅助类：专门遍历、替换 super 属性访问
  const replaceSupers = new ReplaceSupers({
    getObjectRef: getObjectRef, // 传取法不传值，_obj 用不用得着由 helper 决定
    methodPath: path,
    file: file,
  });

  // 执行替换：把方法体内 super.xxx / super[expr] 转为 _get(...)
  replaceSupers.replace();
}

export default declare(api => {
  api.assertVersion(REQUIRED_VERSION("^7.0.0-0 || ^8.0.0"));

  // 缓存循环场景下需要后续推入作用域的 let 变量
  const newLets = new Set<{
    scopePath: NodePath;
    id: t.Identifier;
  }>();

  return {
    name: "transform-object-super",

    visitor: {
      /**
       * 循环相关节点:
       *  - DoWhileStatement: do-while
       *  - ForInStatement: for...in
       *  - ForStatement: for
       *  - WhileStatement: while
       *  - ForOfStatement: for...of
       */
      Loop: {
        exit(path) {
          newLets.forEach(v => {
            if (v.scopePath === path) {
              path.scope.push({
                id: v.id,
                kind: "let",
              });
              path.scope.crawl();
              path.requeue();
              newLets.delete(v);
            }
          });
        },
      },
      /**
       * 对象字面量节点 - 表示一个"对象"
       *  - var o1 = { m1() { return super.x; } }
       *     -> var o1 = _obj = { m1() { return _superPropGet(_obj, "x", this); } };
       */
      ObjectExpression(path, state) {
        // _obj 惰性创建：第一次调用才生成并记住，之后每次拿同一个
        let objectRef: t.Identifier | undefined;
        // 获取 _obj 引用, helper 决定用不用——不用就根本不建
        const getObjectRef = () =>
          (objectRef = objectRef || path.scope.generateUidIdentifier("obj"));

        // 遍历对象字面量的属性，处理方法节点
        path.get("properties").forEach(propPath => {
          // 只有方法成员才合法含 super（普通属性值里写 super 是语法错误）
          if (!propPath.isMethod()) return;

          // 替换该方法里面所有 super 访问
          replacePropertySuper(propPath, getObjectRef, state.file);
        });

        // _obj 真被建出来（对象里确实用了 super）才走这段收尾
        if (objectRef) {
          // 向上找最近的函数 / Program / Loop，作为这个临时变量的宿主作用域
          const scopePath = path.findParent(
            p => p.isFunction() || p.isProgram() || p.isLoop(),
          )!;
          // 如果父层是循环，用 let；否则 var
          const useLet = scopePath.isLoop();
          // For transform-block-scoping
          if (useLet) {
            // 循环场景，延后推入，放到上面 Loop exit 处理
            newLets.add({ scopePath, id: t.cloneNode(objectRef) });
          } else {
            // 普通函数 / 顶层，作用域直接 push var
            path.scope.push({
              id: t.cloneNode(objectRef),
              kind: "var",
            });
          }

          // {…} 变 _obj = {…}：赋值把对象本体塞进临时变量，表达式身份不变
          // 这样后续 _get 就可以拿到这个对象，再取它的原型
          path.replaceWith(
            t.assignmentExpression("=", t.cloneNode(objectRef), path.node),
          );
        }
      },
    },
  };
});
