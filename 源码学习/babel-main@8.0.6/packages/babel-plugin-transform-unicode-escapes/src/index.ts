import { declare } from "@babel/helper-plugin-utils";
import { types as t, type NodePath } from "@babel/core";

/**
 * 把字符串、模板字面量里 ES2015 新增的 `\u{codepoint}` 大括号 Unicode 码点转义写法
 * 转成 ES5 可识别的 `\uXXXX` UTF‑16 转义序列
 * 
 *  e.g: 
 *   `\u{1d49c}`  ->  `\ud835\udd4c`
 */
export default declare(api => {
  api.assertVersion(REQUIRED_VERSION("^7.0.0-0 || ^8.0.0"));

  /** 大括号 Unicode 码点转义写法正则 */
  const surrogate = /[\ud800-\udfff]/g;
  /** 匹配 \u{xxxxxx} 形式：捕获组1 反斜杠序列，捕获组2 十六进制码点 */
  const unicodeEscape = /(\\+)u\{([0-9a-fA-F]+)\}/g;

  function escape(code: number) {
    return "\\u" + code.toString(16).padStart(4, "0");
  }

  function replacer(match: string, backslashes: string, code: string) {
    if (backslashes.length % 2 === 0) {
      return match;
    }

    const char = String.fromCodePoint(parseInt(code, 16));
    const escaped = backslashes.slice(0, -1) + escape(char.charCodeAt(0));

    return char.length === 1 ? escaped : escaped + escape(char.charCodeAt(1));
  }

  /**
   * 扫描字符串，把所有合法 \u{xxx} 降级为 \uXXXX
   */
  function replaceUnicodeEscapes(str: string) {
    return str.replace(unicodeEscape, replacer);
  }

  /**
   * 快速查找：是否存在需要转换的 \u{...}
   * 找到第一个有效项就返回匹配文本，没有则返回 null
   */
  function getUnicodeEscape(str: string) {
    let match;
    // 使用 unicodeEscape 正则从头开始匹配
    while ((match = unicodeEscape.exec(str))) {
      // 偶数反斜杠：跳过，不是有效 unicode 转义
      if (match[1].length % 2 === 0) continue;
      unicodeEscape.lastIndex = 0;
      return match[0];
    }
    return null;
  }

  return {
    name: "transform-unicode-escapes",
    /**
     * 代码生成配置钩子
     * Babel 8 默认 jsesc minimal: true，会直接输出原生 Unicode，会抵消本插件效果
     * 这里关闭 minimal 模式，强制输出转义形式
     */
    manipulateOptions({ generatorOpts }) {
      // Babel 8 will enable jsesc minimal mode by default, which outputs Babel 8默认情况下将启用jsesc最小模式，该模式输出
      // unescaped unicode string 未转义unicode字符串
      if (!generatorOpts.jsescOption) {
        generatorOpts.jsescOption = {};
      }
      // 用户没配置过才设为 false，保留用户显式配置
      generatorOpts.jsescOption.minimal ??= false;
    },
    // explode 把 "StringLiteral|DirectiveLiteral" 这种组合键预先展开成标准 visitor 结构
    visitor: api.traverse.explode({
      /**
       * 「标识符」节点: 变量名、参数名、属性名、函数名，本质都是一个 Identifier。
       * 
       *   -【作用】表示一个"名称"，指向一个"值"。
       *   - var a = 1 --> 其中的 a
       * 
       * 处理标识符：名字中包含代理字符的兼容
       */
      Identifier(path) {
        const { node, key } = path;
        const { name } = node;
        // 替换标识符的名称中的代理字符替换成 _u + 十六进制
        const replaced = name.replace(surrogate, c => {
          return `_u${c.charCodeAt(0).toString(16)}`;
        });
        // 没有代理字符，无需处理
        if (name === replaced) return;

        // 先造好"用原名做值的字符串字面量"，并把旧节点的位置信息搬过来
        const str = t.inherits(t.stringLiteral(name), node);

        // 场景 1：该 Identifier 是对象字面量 key（对象键、class 成员键），直接替换为字符串字面量
        // e.g: { \u{1d49c}() {} }  ->  { "\ud835\udd4c"() {} }
        if (key === "key") {
          path.replaceWith(str);
          return;
        }

        // 场景 2：成员访问属性 obj.xxx / obj?.xxx → 改为计算式 obj["xxx"]
        const { parentPath, scope } = path;
        if (
          // 父节点是成员表达式，且属性是该标识符
          parentPath.isMemberExpression({ property: node }) ||
          // 父节点是可选成员表达式，且属性是该标识符
          parentPath.isOptionalMemberExpression({ property: node })
        ) {
          // 父节点改为计算属性, 生成 obj["xxx"] 格式
          parentPath.node.computed = true;
          path.replaceWith(str);
          return;
        }

        // 场景 3：是变量绑定，作用域重命名，生成安全 uid
        //  e.g: var \u{1d49c} = 1;  ->  var _ud835_udc9c = 1;
        const binding = scope.getBinding(name);
        if (binding) {
          // 重命名绑定
          scope.rename(name, scope.generateUid(replaced));
          return;
        }

        // 无法处理的裸标识符，抛出编译错误
        throw path.buildCodeFrameError(
          `Can't reference '${name}' as a bare identifier`, // 不能将“${name}”作为裸标识符引用
        );
      },

      /**
       * 普通字符串字面量、指令字面量
       * 只修改 raw（源码原始文本），字符值本身不变
       */
      "StringLiteral|DirectiveLiteral"(
        path: NodePath<t.StringLiteral | t.DirectiveLiteral>,
      ) {
        const { node } = path;
        const { extra } = node;

        // 只有从源码解析来的字符串才带 extra.raw（存着 \u{...} 原文）；
        // 代码里现造的没有 raw，也没文本可改。value 不用动——parser 早解码对了
        if (extra?.raw) extra.raw = replaceUnicodeEscapes(extra.raw as string);
      },

      /**
       * 「模板元素」：`a${x}b` 里夹在 ${} 和引号之间的字面段
       *  - 例如 `a${x}b` 中的 `a` 和 `b`
       */
      TemplateElement(path) {
        const { node, parentPath } = path;
        const { value } = node;

        // 只有从源码解析来的模板元素才带 value.raw（存着 \u{...} 原文）；
        // 代码里现造的没有 raw，也没文本可改。value 不用动——parser 早解码对了
        const firstEscape = getUnicodeEscape(value.raw);
        if (!firstEscape) return;

        // 取模板的父层，判断是不是 tag`...` 这种 tagged 模板
        const grandParent = parentPath.parentPath;
        if (grandParent.isTaggedTemplateExpression()) {
          // tag 函数运行时会读 .raw 拿到原文，改了 raw 它拿到的就变了，
          // 没法安全转换，报错
          throw path.buildCodeFrameError(
            `Can't replace Unicode escape '${firstEscape}' inside tagged template literals. You can enable '@babel/plugin-transform-template-literals' to compile them to classic strings.`, // 无法替换标记模板文本中的Unicode转义符“${firstEscape}”。您可以启用“@babel/plugin-transform-template literals”将其编译为经典字符串
          );
        }

        // 普通模板：直接把 raw 里的 \u{1d49c} 换成 \uD835\uDC9C 写法；
        // 只改字符串字段，节点本身不动，所以不用 replaceWith
        value.raw = replaceUnicodeEscapes(value.raw);
      },
    }),
  };
});
