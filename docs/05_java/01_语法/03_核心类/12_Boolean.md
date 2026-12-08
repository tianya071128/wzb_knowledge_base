# Boolean 包装类

`java.lang.Boolean` 是基本类型 `boolean` 的包装类。

## 特点

- 取值只有 `true` 和 `false`
- 不可变（Immutable）
- 内部只有两个实例：`Boolean.TRUE` 和 `Boolean.FALSE`

## 常用字段

```java
Boolean.TRUE;  // 代表 true 的常量
Boolean.FALSE; // 代表 false 的常量
Boolean.TYPE;  // boolean.class
```

## 构造器

### 包装基本值:`Boolean(boolean value)`

```java
public Boolean(boolean value) // @Deprecated（Java 9+）
```

构造器已废弃，**推荐使用 `valueOf()` 或常量**。

```java
Boolean b = Boolean.valueOf(true); // 推荐
Boolean b2 = Boolean.TRUE;         // 推荐
```

### 包装字符串:`Boolean(String s)`

```java
public Boolean(String s) // @Deprecated
```

```java
Boolean b = Boolean.valueOf("true"); // 推荐替代
```

## 实例方法

### 转为 boolean:`booleanValue()`

```java
public boolean booleanValue()
```

```java
boolean val = Boolean.valueOf(true).booleanValue(); // true
```

### 转为字符串:`toString()`

```java
public String toString()
```

```java
Boolean.valueOf(true).toString(); // "true"
```

### 比较大小:`compareTo(Boolean b)`

```java
public int compareTo(Boolean b)
```

`true` 大于 `false`。

```java
Boolean.TRUE.compareTo(Boolean.FALSE); // 1
```

### 判断相等:`equals(Object obj)`

```java
public boolean equals(Object obj)
```

```java
Boolean.TRUE.equals(Boolean.FALSE); // false
```

### 返回哈希码:`hashCode()`

```java
public int hashCode()
```

## 静态方法

### 获取包装对象:`valueOf(boolean b)`

```java
public static Boolean valueOf(boolean b)
public static Boolean valueOf(String s)
```

字符串解析不区分大小写，非 `"true"` 都返回 `false`。

```java
Boolean.valueOf(true);
Boolean.valueOf("TRUE"); // true
Boolean.valueOf("abc");  // false
```

### 解析字符串:`parseBoolean(String s)`

```java
public static boolean parseBoolean(String s)
```

返回基本类型 `boolean`。

```java
Boolean.parseBoolean("true"); // true
Boolean.parseBoolean("abc");  // false
```

### 转为字符串:`toString(boolean b)`

```java
public static String toString(boolean b)
```

```java
Boolean.toString(true); // "true"
```

### 逻辑运算:`logicalAnd(boolean a, boolean b)` / `logicalOr(...)` / `logicalXor(...)`

```java
public static boolean logicalAnd(boolean a, boolean b)
public static boolean logicalOr(boolean a, boolean b)
public static boolean logicalXor(boolean a, boolean b)
```

```java
Boolean.logicalAnd(true, false); // false
Boolean.logicalOr(true, false);  // true
Boolean.logicalXor(true, false); // true
```

### 比较两个值:`compare(boolean x, boolean y)`

```java
public static int compare(boolean x, boolean y)
```

```java
Boolean.compare(true, false); // 1
```

## 缓存机制

Boolean 只有两个实例，`valueOf()` 总是返回同一对象：

```java
Boolean b1 = Boolean.valueOf(true);
Boolean b2 = Boolean.valueOf(true);
System.out.println(b1 == b2); // true
```

> **建议**：使用 `Boolean.TRUE`/`Boolean.FALSE` 常量或 `valueOf()`，避免构造器。

## 参考

- [Java 官方文档 - Boolean](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Boolean.html)
