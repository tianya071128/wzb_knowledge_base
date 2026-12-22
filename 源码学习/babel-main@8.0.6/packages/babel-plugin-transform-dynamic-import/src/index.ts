import { declare } from "@babel/helper-plugin-utils";

const SUPPORTED_MODULES = new Set(["commonjs", "amd", "systemjs"]);

const MODULES_NOT_FOUND = `\
@babel/plugin-transform-dynamic-import depends on a modules
transform plugin. Supported plugins are:
 - @babel/plugin-transform-modules-commonjs ^7.4.0
 - @babel/plugin-transform-modules-amd ^7.4.0
 - @babel/plugin-transform-modules-systemjs ^7.4.0

If you are using Webpack or Rollup and thus don't want
Babel to transpile your imports and exports, you can use
the @babel/plugin-syntax-dynamic-import plugin and let your
bundler handle dynamic imports.
`;


// 这个插件很特别：自己一行 AST 都不改，只负责两件事
//   一、在每个文件上打一个标记，告诉 modules 插件"这里有 import()，你们该动手了"
//   二、检查有没有配 modules 插件，没配就直接报错
// 真正改写 import() 的是 modules-commonjs / amd / systemjs，改写方向由它们决定。
export default declare(api => {
  api.assertVersion(REQUIRED_VERSION("^7.0.0-0 || ^8.0.0"));

  return {
    name: "transform-dynamic-import",
    manipulateOptions: undefined,
    /**
     * pre：插件前置钩子，在访问 visitor 之前执行
     */
    pre() {
      // We keep using the old name, for compatibility with older 为了与旧名称兼容，我们继续使用旧名称
      // version of the CommonJS transform. CommonJS转换的版本。

      // 这个插件曾叫 @babel/plugin-proposal-dynamic-import（提案期），
      // 后来改名成 transform-dynamic-import，但标记的 key 一个字没动。
      // 原因是仓库里有三个下游都在读这串字符串，硬改 key 得三方同时改：
      //   modules-commonjs  L188  if (!this.file.has("@babel/plugin-proposal-dynamic-import")) return;
      //   modules-amd       L95   同上
      //   modules-systemjs  L204  同样读，但读不到是抛错而不是放过


      // 在当前 File 对象上存一个自定义标记：key 为插件名，value 为插件版本
      // 作用：标记这个文件已经被该插件处理过，避免重复多次转换
      this.file.set(
        "@babel/plugin-proposal-dynamic-import",
        PACKAGE_JSON.version,
      );
    },

    visitor: {
      /**
       * Program: 整个 AST 的根节点
       */
      Program() {
        // 读 modules 插件在它自己 pre() 里写的标记
        // 这个 key 末尾的 * 不是通配符，就是一串普通字符串，
        // 作者拿它表示"某一个 modules 插件"，真正的名字写在值里
        const modules = this.file.get("@babel/plugin-transform-modules-*");

        // 值只能是 commonjs / amd / systemjs 之一
        if (!SUPPORTED_MODULES.has(modules)) {
          // 如果值不是这三个之一，就报错
          throw new Error(MODULES_NOT_FOUND);
        }
      },
    },
  };
});
