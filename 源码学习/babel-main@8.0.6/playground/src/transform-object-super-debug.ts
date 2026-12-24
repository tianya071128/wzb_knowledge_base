import { transformSync } from "@babel/core";
// @ts-ignore 忽略类型检查
import osPlugin from "@babel/plugin-transform-object-super";

// 对象字面量方法里的 super.xxx（ES6 规范化前的 Firefox 扩展写法，
// 等价 Object.getPrototypeOf(obj).xxx）降级为 helper 调用：
//   读 super.x      → _superPropGet(_obj, "x", this)
//   写 super.x = v  → _superPropSet(_obj, "x", v, this, ...)
// 为此给对象本身起一个 _obj 变量：`var o = {…}` 变 `var o = _obj = {…}`。
// 本体三件套委托：插件(挑 ObjectMethod) → ReplaceSupers(按 spec/loose 选配方)
// → memberExpressionToFunctions(按成员表达式的用途分发 get/set/call/delete)。
//
// 场景安排（对照 fixtures/object-super 各组）：
// 1) 读属性（statically-bound）
// 2) 写属性
// 3) 普通调用 super.fn(1, 2)
// 4) spread 调用（实参是光 Identifier 时不再包数组）
// 5) 前置 ++（get 完加完再 set，三段序列）
// 6) 后置 ++（多一层暂存保返回旧值）
// 7) delete super.x（规范判非法，产物是当场抛 ReferenceError 的函数）
// 8) 没有 super 的对象（完全不碰，_obj 都不建）
// 9) for-of 循环里的对象（_obj 用 let 推进循环体，每圈独立）
const code = `
// 1)
var o1 = { m1() { return super.x; } };

// 2)
var o2 = { m2() { super.x = 5; } };

// 3)
var o3 = { m3() { super.fn(1, 2); } };

// 4)
var o4 = { m4() { super.fn(...args4); } };

// 5)
var o5 = { m5() { return ++super.n; } };

// 6)
var o6 = { m6() { return super.n++; } };

// 7)
var o7 = { m7() { delete super.x; } };

// 8)
var o8 = { m8() { return 8; } };

// 9)
for (const p9 of arr9) {
  var o9 = { m9() { return super.x; } };
}
`;

const result = transformSync(code, {
  configFile: false,
  babelrc: false,
  plugins: [osPlugin as any],
});

console.log("转换结果：");

console.log(result?.code);

`
var _obj, _obj2, _obj3, _obj4, _obj5, _obj6;
function _superPropSet(t, e, o, r, p, f) { return _set(_getPrototypeOf(f ? t.prototype : t), e, o, r, p); }
function set(e, r, t, o) { return set = "undefined" != typeof Reflect && Reflect.set ? Reflect.set : function (e, r, t, o) { var f, i = _superPropBase(e, r); if (i) { if ((f = Object.getOwnPropertyDescriptor(i, r)).set) return f.set.call(o, t), !0; if (!f.writable) return !1; } if (f = Object.getOwnPropertyDescriptor(o, r)) { if (!f.writable) return !1; f.value = t, Object.defineProperty(o, r, f); } else _defineProperty(o, r, t); return !0; }, set(e, r, t, o); }
function _set(e, r, t, o, f) { if (!set(e, r, t, o || e) && f) throw new TypeError("failed to set property"); return t; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == typeof i ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != typeof t || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != typeof i) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _superPropGet(t, o, e, r) { var p = _get(_getPrototypeOf(1 & r ? t.prototype : t), o, e); return 2 & r && "function" == typeof p ? function (t) { return p.apply(e, t); } : p; }
function _get() { return _get = "undefined" != typeof Reflect && Reflect.get ? Reflect.get.bind() : function (e, t, r) { var p = _superPropBase(e, t); if (p) { var n = Object.getOwnPropertyDescriptor(p, t); return n.get ? n.get.call(arguments.length < 3 ? e : r) : n.value; } }, _get.apply(null, arguments); }
function _superPropBase(t, o) { for (; !{}.hasOwnProperty.call(t, o) && null !== (t = _getPrototypeOf(t));); return t; }
function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
// 1)
var o1 = _obj = {
  m1() {
    return _superPropGet(_obj, "x", this);
  }
};

// 2)
var o2 = _obj2 = {
  m2() {
    _superPropSet(_obj2, "x", 5, this, 1);
  }
};

// 3)
var o3 = _obj3 = {
  m3() {
    _superPropGet(_obj3, "fn", this, 2)([1, 2]);
  }
};

// 4)
var o4 = _obj4 = {
  m4() {
    _superPropGet(_obj4, "fn", this, 2)(args4);
  }
};

// 5)
var o5 = _obj5 = {
  m5() {
    var _super$n;
    return _superPropSet(_obj5, "n", (_super$n = _superPropGet(_obj5, "n", this), ++_super$n), this, 1);
  }
};

// 6)
var o6 = _obj6 = {
  m6() {
    var _super$n2, _super$n3;
    return _superPropSet(_obj6, "n", (_super$n2 = _superPropGet(_obj6, "n", this), _super$n3 = _super$n2++, _super$n2), this, 1), _super$n3;
  }
};

// 7)
var o7 = {
  m7() {
    (function () {
      throw new ReferenceError("'delete super.prop' is invalid");
    })();
  }
};

// 8)
var o8 = {
  m8() {
    return 8;
  }
};

// 9)
for (const p9 of arr9) {
  let _obj7;
  var o9 = _obj7 = {
    m9() {
      return _superPropGet(_obj7, "x", this);
    }
  };
}
`

// ---- 报错场景（对照 super-destructuring 组 throws）----
console.log("\n===== 解构目标里的 super =====");
try {
  transformSync(
    `const foo = { bar(props) { ;([super.client] = props); } };`,
    { configFile: false, babelrc: false, plugins: [osPlugin as any] },
  );
  console.log("没抛错");
} catch (e) {
  console.log("抛错：", (e as Error).message.split("\n")[0]);
}

// Destructuring to a super field is not supported yet.

// ---- 运行时语义验证（对照 simple.js）----
const rt = transformSync(
  `
var a = { name() { return "Suyash"; } };
var b = { name() { return super.name() + " Verma"; } };
Object.setPrototypeOf(b, a);
result = b.name();
`,
  { configFile: false, babelrc: false, plugins: [osPlugin as any] },
)!.code;

console.log("\n===== 运行时验证 =====");
console.log(new Function(rt + "\nreturn result;")());

// Suyash Verma

/*
实测结论：
1. 产物套路全验证：读 → _superPropGet(_obj, "x", this)；写 → _superPropSet(…,
   this, 1)；调用 → _superPropGet(…, this, 2)([1, 2])——flag 2 就是 Call 位。
2. 懒建 _obj 实证的精彩处：场景 7 的 delete 产物是抛错函数、不引用 _obj，
   于是 getObjectRef 从没被调——var o7 = {…} 连赋值都没加；场景 8 同理。
3. spread 优化实测：super.fn(...args4) 的实参是光 Identifier → 直接传
   (args4) 不再包数组；super.fn(1, 2) 才包成 [1, 2]。
4. 自增两种形态：前置 (++super.n) 套一层暂存；后置 (super.n++) 双层暂存
   分别保旧值和写回，和 proto-to-assign 站的三段序列同一套路。
5. 循环场景：let _obj7 被推进循环体首行（每圈独立一份，super 绑定才对）；
   名字仍接全局编号（前面已用掉 _obj～_obj6）。
6. 报错文案与官方 throws 断言逐字吻合；运行时验证 "Suyash Verma" 通过。
7. helper 展开链很深：_superPropGet → _get → _superPropBase → _getPrototypeOf，
   写路径带 Reflect.set 降级链——这是 spec 模式的代价，fixture 里
   loop-es5-compat 组还要叠 shorthand/block-scoping 连挂。
8. 对象方法恒按 isStatic 处理（getObjectRef 拿到的就是对象本体，
   不需要 .prototype 标志位），所以 get 产物永远不带第 4 参。
*/
