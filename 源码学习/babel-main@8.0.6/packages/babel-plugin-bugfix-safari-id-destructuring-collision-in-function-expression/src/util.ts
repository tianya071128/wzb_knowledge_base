import type { NodePath, types as t } from "@babel/core";

/**
 * 如果函数 ID 应被转换，则返回其名称；否则返回 false
 * 
 * Check whether a function expression can be affected by 检查函数表达式是否可能受到影响
 * https://bugs.webkit.org/show_bug.cgi?id=220517
 * @param path The function expression NodePath 函数表达式节点路径
 * @returns the name of function id if it should be transformed, otherwise returns false 如果函数 ID 应被转换，则返回其名称；否则返回 false
 */
export function shouldTransform(
  path: NodePath<t.FunctionExpression>,
): string | false {
  const { node } = path;
  /** 函数 ID 节点 */
  const functionId = node.id;

  // 关卡一：匿名函数
  //   function ([a]) {}   没有名字，不存在"名字和参数撞车"，直接放过
  if (!functionId) return false;

  /** 函数 ID 的名称 */
  const name = functionId.name;

  
  // On collision, `getOwnBinding` returns the param binding 发生碰撞时，`getOwnBinding` 返回参数绑定
  // with the id binding be registered as constant violation 以ID绑定方式注册为常量违规

  // 取"本作用域内这个名字的绑定"。注意是 getOwnBinding 不是 getBinding，
  // 后者会一路向上找到外层去，这里要的就是当前函数自己这一层
  //   --> 为什么撞名时拿到的是参数而不是函数名？看作用域收集器 collector 的 Function 处理
  //   -->     Function(path) {
  //   -->       for (const param of path.get("params"))
  //   -->         path.scope.registerBinding("param", param);        ← 先登记参数
  //   -->       if (path.isFunctionExpression() && path.node.id)
  //   -->         path.scope.registerBinding("local", path.get("id"), path);  ← 后登记函数名
  //   -->     }
  //   --> 顺序是先参数后函数名，而 registerBinding 发现表里已有同名绑定时
  //   --> 不会覆盖，只把后者追加进 constantViolations
  //   --> 所以 (function a([a]) {}) 里查 "a" 得到的是那个参数绑定
  const paramNameBinding = path.scope.getOwnBinding(name);

  // 关卡二：表里根本查不到这个名字
  // 正常情况函数表达式一定有个 kind 为 local 的自身名字绑定，查不到说明这个名字
  // 从来没被作用域系统登记过，两种来源：
  //   Case 1  helper-name-function 给函数补名字时打了 NOT_LOCAL_BINDING
  //          （故意不登记，因为这个名字只是给生成器看的，不该参与引用统计）
  //   Case 2  第三方插件直接 node.id = t.identifier("a")，改完没同步作用域信息
  // 这两种情况手里的绑定数据不可信，硬改名可能改错引用，所以宁可放过
  if (paramNameBinding === undefined) {
    // Case 1: the function id is injected by babel-helper-name-function, which 情况1：函数ID由babel-helper-name-function注入，该函数
    // assigns `NOT_LOCAL_BINDING` to the `functionId` and thus not registering id 将 `NOT_LOCAL_BINDING` 赋值给 `functionId`，因此不注册该 ID
    // in scope tracking 在作用域跟踪中
    // Case 2: the function id is injected by a third party plugin which does not update the 情况2：函数ID由第三方插件注入，但该插件未更新
    // scope info 作用域信息
    return false;
  }

  // 关卡三：查到的绑定不是参数
  // BindingKind 一共九种，这里只涉及两种（定义在 scope/binding.ts）：
  //   "param"  函数参数
  //   "local"  函数表达式自己的名字
  // 也就是说 (function a([b]) {}) 这种名字没跟参数撞车的，返回的是 local，直接放过。
  // 只有撞到参数，kind 才会是 param
  if (paramNameBinding.kind !== "param") {
    // the function id does not reproduce in params
    return false;
  }


  // 关卡四：撞到的是一个"简单参数"
  //   (function d(d) {})   简单参数 —— 登记时 binding.identifier 就是那个参数节点本身，
  //                        和 binding.path.node 是同一个对象，相等
  //   (function a([a]) {}) 解构参数 —— path 指向整个 [a]，identifier 指向里面的 a，
  //                        两个不同对象，不相等
  // 而 Safari 这个 bug 只在解构模式下发作，简单参数同名是正常的，不用管
  if (paramNameBinding.identifier === paramNameBinding.path.node) {
    // the param binding is a simple parameter param绑定是一个简单的参数
    // e.g. (function a(a) {})
    return false;
  }

  // 命中: 需要转换
  return name;
}
