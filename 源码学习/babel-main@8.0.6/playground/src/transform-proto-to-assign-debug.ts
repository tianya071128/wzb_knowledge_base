import { transformSync } from "@babel/core";
// @ts-ignore 忽略类型检查
import protoPlugin from "@babel/plugin-transform-proto-to-assign";

// 历史包袱插件：`__proto__` 在对象字面量里是 Firefox 老扩展语法，
// ES6 才标准化成 setter。降级到无 __proto__ 语义的环境时：
//   字面量 { __proto__: p, ...rest } → extends({}, p, rest)（拷贝近似）
//   赋值 obj.__proto__ = v（值位）  → 序列 (_t = obj, defaults(_t, v), _t)
//   赋值在语句位                    → defaults(obj, v)（不需要返回值，免暂存）
// 注意这是"改变行为的近似转换"（setter 语义变拷贝），老插件的历史选择。
//
// 场景安排（对照三组 fixtures + 自扩）：
// 1) 光板 __proto__ 字面量
// 2) __proto__ + 其他键（两种顺序同果）
// 3) 引号键 "__proto__"
// 4) 计算键 ["__proto__"]（字符串才算，标识符键 [__proto__] 不算——待验证）
// 5) 语句位赋值（免暂存）
// 6) 值位赋值（静态受体也暂存？maybeGenerateMemoised 说了算）
// 7) 值位带下标副作用 foo[bar()]（_foo$bar 命名现场）
// 8) 链式双赋值混合（外层语句位先吃、内层值位后处理）
// 9) __proto__ 当方法名（源码 TODO 承认的洞，实测比"未处理"更糟：方法被删）
const code = `
// 1)
var o1 = { __proto__: p1 };

// 2)
var o2 = { k2: 1, __proto__: p2 };
var o2b = { __proto__: p2, k2b: 1 };

// 3)
var o3 = { "__proto__": p3, k3: 1 };

// 4)
var o4 = { ["__proto__"]: p4, k4: 1 };
var o4b = { [__proto__]: p4, k4b: 1 };

// 5)
obj5.__proto__ = v5;

// 6)
var v6 = (foo6.__proto__ = b6);

// 7)
console.log(foo7[bar7()].__proto__ = b7);

// 8)
a8.__proto__ = b8.__proto__ = c8;

// 9)
var o9 = { __proto__() {} };
`;

const result = transformSync(code, {
  configFile: false,
  babelrc: false,
  plugins: [protoPlugin as any],
});

console.log("转换结果：");

// 预期：1/2/3/4 走 extends；4b 计算标识符键不动；9 的方法被直接删掉（bug，见结论）；
// 5 免暂存 defaults；6/7 序列三段；8 外内分两手
console.log(result?.code);

`
var _foo, _foo7$bar, _b;
function _defaults(e, r) { for (var t = Object.getOwnPropertyNames(r), o = 0; o < t.length; o++) { var n = t[o], a = Object.getOwnPropertyDescriptor(r, n); a && a.configurable && void 0 === e[n] && Object.defineProperty(e, n, a); } return e; }
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
// 1)
var o1 = _extends({}, p1);

// 2)
var o2 = _extends({}, p2, {
  k2: 1
});
var o2b = _extends({}, p2, {
  k2b: 1
});

// 3)
var o3 = _extends({}, p3, {
  k3: 1
});

// 4)
var o4 = _extends({}, p4, {
  k4: 1
});
var o4b = {
  [__proto__]: p4,
  k4b: 1
};

// 5)
_defaults(obj5, v5);

// 6)
var v6 = (_foo = foo6, _defaults(_foo, b6), _foo);

// 7)
console.log((_foo7$bar = foo7[bar7()], _defaults(_foo7$bar, b7), _foo7$bar));     

// 8)
_defaults(a8, (_b = b8, _defaults(_b, c8), _b));

// 9)
var o9 = {};
`
