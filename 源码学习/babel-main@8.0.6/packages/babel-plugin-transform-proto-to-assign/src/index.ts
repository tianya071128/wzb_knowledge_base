import { declare } from "@babel/helper-plugin-utils";
import { types as t, type File } from "@babel/core";

export default declare(api => {
  api.assertVersion(REQUIRED_VERSION("^7.0.0-0 || ^8.0.0"));

  /**
   * 判断对象属性是不是 __proto__ 特殊 key
   * 排除展开元素，toComputedKey 统一处理字面 key / 计算 key 两种写法
   * 例如：{ __proto__: x }、{ ["__proto__"]: x }
   */
  function isProtoKey(node: t.ObjectExpression["properties"][number]) {
    return (
      !t.isSpreadElement(node) && // 排除展开元素
      // 匹配字面 key / 计算 key 两种写法
      t.isStringLiteral(t.toComputedKey(node, node.key), {
        value: "__proto__",
      })
    );
  }

  /**
   * 判断 MemberExpression 是否是访问 __proto__
   * 匹配 obj.__proto__、obj["__proto__"]
   */
  function isProtoAssignmentExpression(
    node: t.Node,
  ): node is t.MemberExpression {
    const left = node;
    return (
      // 是否为 MemberExpression 节点
      t.isMemberExpression(left) &&
      // toComputedKey 把点号写法折算成方括号形态：Identifier 的 __proto__ 变成字符串 "__proto__"，才能和下面的值比对
      t.isStringLiteral(t.toComputedKey(left, left.property), {
        value: "__proto__",
      })
    );
  }

  /**
   * 构建调用 `_defaults` 辅助的语句
   * defaults 内部语义：安全设置 __proto__，替代 `obj.__proto__ = val`
   */
  function buildDefaultsCallExpression(
    expr: t.AssignmentExpression,
    ref: t.MemberExpression["object"],
    file: File,
  ) {
    return t.expressionStatement(
      // 调用 _defaults 辅助函数: _defaults(obj, val)
      t.callExpression(file.addHelper("defaults"), [
        // @ts-expect-error(Babel 7 vs Babel 8) TODO(Babel 8)
        ref,
        expr.right,
      ]),
    );
  }

  return {
    name: "transform-proto-to-assign",

    visitor: {
      /**
       * 「赋值表达式」节点
       *   
       *   e.g: 
       *    - 无副作用 obj5.__proto__ = v5 --> _defaults(obj5, v5)
       *    - 有副作用 console.log(foo7[bar7()].__proto__ = b7) --> console.log((_foo7$bar = foo7[bar7()], _defaults(_foo7$bar, b7), _foo7$bar));
       */ 
      AssignmentExpression(path, { file }) {
        // 左边不是 __proto__ 成员访问，直接跳过
        if (!isProtoAssignmentExpression(path.node.left)) return;


        const nodes = [];
        // 拿到对象本体：obj.__proto__ = xxx → obj
        const left = path.node.left.object;
        // 生成临时变量（当 left 有副作用时才返回标识符）
        const temp = path.scope.maybeGenerateMemoised(left);

        // 如果需要临时变量，则生成赋值语句
        if (temp) {
          // 生成赋值语句
          //  e.g: foo7[bar7()] --> _foo7$bar = foo7[bar7()]
          nodes.push(
            // nodes 里每件都得是语句，赋值是表达式，包一层 expressionStatement
            t.expressionStatement(
              // 赋值表达式节点
              t.assignmentExpression(
                "=",
                temp,
                // left must not be Super when `temp` is an identifier 当'temp'是标识符时，left不能是Super
                left as t.Expression,
              ),
            ),
          );
        }

        // 第二段：_defaults(_foo7$bar, b7) 语句
        nodes.push(
          buildDefaultsCallExpression(
            path.node,
            // 如果有临时变量，则使用临时变量，否则使用原始对象
            t.cloneNode(temp || left),
            file,
          ),
        );

        // 如果有临时变量，第三段为最后的临时变量当整个表达式的值
        if (temp) nodes.push(t.cloneNode(temp));

        // 一条赋值节点替换成多条语句
        path.replaceWithMultiple(nodes);
      },

      /**
       * 「表达式语句」：把一个表达式当成一条独立语句执行
       *  - 这种不需要保留表达式返回值，直接替换成 defaults 调用语句
       *  - e.g: obj5.__proto__ = v5   --> _defaults(obj5, v5)
       */
      ExpressionStatement(path, { file }) {
        const expr = path.node.expression;
        // 只处理纯赋值: obj5.__proto__ = v5;
        // a.__proto__ ||= x 这类复合赋值语义对不上，放行不动
        if (!t.isAssignmentExpression(expr, { operator: "=" })) return;

        // 判断 MemberExpression 是否是访问 __proto__
        if (isProtoAssignmentExpression(expr.left)) {
          // 替换成 defaults 调用语句
          // _defaults(obj5, v5)
          path.replaceWith(
            buildDefaultsCallExpression(expr, expr.left.object, file),
          );
        }
      },
      /**
       * 处理对象字面量 { __proto__: proto, a: 1 } 把 __proto__ 拿出来，剩下普通属性传给 extends 辅助函数
       *  - e.g: { __proto__: proto, a: 1 } --> _extends({}, proto, { a: 1 })
       */
      ObjectExpression(path, { file }) {
        let proto; // __proto__ 的值
        const { node } = path;
        const { properties } = node;

        // 遍历属性，找到第一个 __proto__，移除该属性、保存值
        for (let i = 0; i < properties.length; i++) {
          const prop = properties[i];
          // 判断属性是不是 __proto__ 特殊 key
          if (isProtoKey(prop)) {
            // @ts-expect-error Fixme: we should also handle ObjectMethod with __proto__ key 我们还应该使用__proto__键处理ObjectMethod
            proto = prop.value; // __proto__ 的值, 如果是方法, 是不存在的
            properties.splice(i, 1);
            break;
          }
        }

        // 匹配命中: 如果是方法, proto 为 undefined
        if (proto) {
          const args = [t.objectExpression([]), proto];
          // 删完 __proto__ 后还有别的属性才需要第三个参数
          if (node.properties.length) args.push(node);
          // 调用 extends 辅助函数
          path.replaceWith(t.callExpression(file.addHelper("extends"), args));
        }
      },
    },
  };
});
