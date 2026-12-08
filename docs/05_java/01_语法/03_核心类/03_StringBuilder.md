# StringBuilder

`java.lang.StringBuilder` 是可变的字符序列，用于高效地创建和修改字符串。

## 特点

- **可变（Mutable）**：内容可以修改，不会产生新对象
- **线程不安全**：性能比 `StringBuffer` 更好
- **高效拼接**：避免了 String 拼接时产生大量临时对象

> **注意**：`StringBuilder` 没有继承 `String`，但实现了 `CharSequence` 接口。

## 构造器

### 创建空序列:`StringBuilder()`

```java
public StringBuilder()
```

默认容量 16。

```java
StringBuilder sb1 = new StringBuilder();
```

### 指定初始容量:`StringBuilder(int capacity)`

```java
public StringBuilder(int capacity)
```

能预估长度时指定容量，避免多次扩容。

```java
StringBuilder sb2 = new StringBuilder(100);
```

### 用字符串初始化:`StringBuilder(String str)`

```java
public StringBuilder(String str)
```

初始容量为 `str.length() + 16`。

```java
StringBuilder sb3 = new StringBuilder("Hello");
```

## 实例方法

### 尾部追加:`append(...)`

```java
public StringBuilder append(String str)
public StringBuilder append(int i)
public StringBuilder append(boolean b)
// ... 多种类型重载
```

在末尾追加内容，返回自身，支持链式调用。

```java
StringBuilder sb = new StringBuilder();
sb.append("Hello").append(" ").append("World");
sb.append(123);  // 整数
sb.append(true); // 布尔值
```

### 指定位置插入:`insert(int offset, ...)`

```java
public StringBuilder insert(int offset, String str)
```

```java
StringBuilder sb = new StringBuilder("HelloWorld");
sb.insert(5, "!");     // "Hello!World"
sb.insert(0, "Say: "); // "Say: Hello!World"
```

### 删除范围字符:`delete(int start, int end)`

```java
public StringBuilder delete(int start, int end)
```

左闭右开区间。

```java
StringBuilder sb = new StringBuilder("Hello World");
sb.delete(5, 11); // "Hello"
```

### 删除单个字符:`deleteCharAt(int index)`

```java
public StringBuilder deleteCharAt(int index)
```

```java
StringBuilder sb = new StringBuilder("Hello");
sb.deleteCharAt(4); // "Hell"
```

### 替换范围字符:`replace(int start, int end, String str)`

```java
public StringBuilder replace(int start, int end, String str)
```

```java
StringBuilder sb = new StringBuilder("Hello");
sb.replace(0, 5, "Hi"); // "Hi"
```

### 修改单个字符:`setCharAt(int index, char ch)`

```java
public void setCharAt(int index, char ch)
```

```java
StringBuilder sb = new StringBuilder("Hello");
sb.setCharAt(0, 'h'); // "hello"
```

### 反转序列:`reverse()`

```java
public StringBuilder reverse()
```

```java
new StringBuilder("Hello").reverse(); // "olleH"
```

### 获取长度:`length()`

```java
public int length()
```

```java
new StringBuilder("Hello World").length(); // 11
```

### 获取容量:`capacity()`

```java
public int capacity()
```

返回当前分配的内存空间大小。

```java
new StringBuilder("Hello World").capacity(); // 27（16 + 11）
```

### 设置长度:`setLength(int newLength)`

```java
public void setLength(int newLength)
```

设为 0 可清空内容。

```java
StringBuilder sb = new StringBuilder("Hello");
sb.setLength(0); // ""
```

### 获取字符:`charAt(int index)`

```java
public char charAt(int index)
```

```java
new StringBuilder("Hello").charAt(0); // 'H'
```

### 截取子串:`substring(int start)`

```java
public String substring(int start)
public String substring(int start, int end)
```

返回新 `String`，不修改原对象。

```java
StringBuilder sb = new StringBuilder("Hello World");
sb.substring(6);    // "World"
sb.substring(0, 5); // "Hello"
```

### 查找子串:`indexOf(String str)` / `lastIndexOf(String str)`

```java
public int indexOf(String str)
public int indexOf(String str, int fromIndex)
public int lastIndexOf(String str)
```

```java
StringBuilder sb = new StringBuilder("Hello World Hello");
sb.indexOf("Hello");     // 0
sb.lastIndexOf("Hello"); // 12
sb.indexOf("Hello", 1);  // 12
```

### 转为字符串:`toString()`

```java
public String toString()
```

```java
String str = new StringBuilder("Hello").toString();
```

## 静态方法

`StringBuilder` **没有静态方法**，所有操作都通过实例方法完成。

## 扩容机制

当内容超出当前容量时自动扩容：

```
新容量 = 旧容量 × 2 + 2
```

```java
StringBuilder sb = new StringBuilder(10);
sb.append("Hello World"); // 长度 11，超出容量
System.out.println(sb.capacity()); // 22
```

> **建议**：能预估长度时创建时指定容量，避免多次扩容。

## StringBuilder vs String 性能对比

```java
// 不推荐：String 拼接（每次产生新对象）
String s = "";
for (int i = 0; i < 10000; i++) {
    s += i;
}

// 推荐：StringBuilder 拼接（只产生一个对象）
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 10000; i++) {
    sb.append(i);
}
String result = sb.toString();
```

> 编译器会优化简单的 String 拼接，但**循环中的拼接无法优化**。

## StringBuilder vs StringBuffer

| 特性     | StringBuilder | StringBuffer                |
| -------- | ------------- | --------------------------- |
| 线程安全 | 否            | 是（方法加 `synchronized`） |
| 性能     | 快            | 较慢                        |
| 引入版本 | Java 5        | Java 1.0                    |

> 绝大多数场景使用 `StringBuilder`，多线程环境才考虑 `StringBuffer`。

## 参考

- [Java 官方文档 - StringBuilder](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html)
