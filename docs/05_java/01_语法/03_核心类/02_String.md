# String 字符串

`java.lang.String` 是 Java 中最常用的引用类型，表示不可变的 Unicode 字符序列。

## 特点

- **不可变（Immutable）**：字符串创建后内容不能改变，修改操作会返回新对象
- **线程安全**：由于不可变性，天然线程安全
- **final 类**：`String` 类被 `final` 修饰，不能被继承
- **字符编码**：内部使用 `byte[]` 存储，Java 9+ 支持 Latin-1 和 UTF-16 两种编码

## 构造器

### 字面量创建:`String(String literal)`

```java
String s1 = "hello"; // 字面量，放入字符串常量池
```

### 构造新对象:`String(String original)`

```java
public String(String original)
```

在堆中创建新对象，即使内容相同也不复用常量池。

```java
String s2 = new String("hello");
```

### 字符数组创建:`String(char[] value)`

```java
public String(char[] value)
```

```java
char[] chars = {'h', 'e', 'l', 'l', 'o'};
String s3 = new String(chars); // "hello"
```

### 字节数组创建:`String(byte[] bytes)`

```java
public String(byte[] bytes)
public String(byte[] bytes, Charset charset)
```

按编码将字节解码为字符串，推荐显式指定编码。

```java
byte[] bytes = {104, 101, 108, 108, 111};
String s4 = new String(bytes);                          // 平台默认编码
String s5 = new String(bytes, StandardCharsets.UTF_8);  // 指定 UTF-8
```

## 字符串常量池

Java 使用**字符串常量池**来优化字符串的内存使用：

```java
String s1 = "hello";           // 放入常量池
String s2 = "hello";           // 复用常量池中的对象
String s3 = new String("hello");  // 堆中新对象

System.out.println(s1 == s2);       // true（同一对象）
System.out.println(s1 == s3);       // false（不同对象）
System.out.println(s1.equals(s3));  // true（内容相同）

// intern()：将字符串放入常量池或获取池中的引用
String s4 = s3.intern();
System.out.println(s1 == s4);  // true
```

## 实例方法

### 获取长度:`length()`

```java
public int length()
```

```java
"Hello World".length(); // 11
```

### 获取指定位置字符:`charAt(int index)`

```java
public char charAt(int index)
```

下标从 0 开始，越界抛出 `StringIndexOutOfBoundsException`。

```java
String str = "Hello World";
str.charAt(0); // 'H'
str.charAt(6); // 'W'
```

### 查找子串首次位置:`indexOf(String str)`

```java
public int indexOf(String str)
```

返回子串第一次出现的下标，找不到返回 `-1`。

```java
String str = "Hello World";
str.indexOf("World"); // 6
str.indexOf("xyz");   // -1
```

### 查找子串末次位置:`lastIndexOf(String str)`

```java
public int lastIndexOf(String str)
```

```java
"Hello World".lastIndexOf("l"); // 9
```

### 截取子串:`substring(int beginIndex)`

```java
public String substring(int beginIndex)
public String substring(int beginIndex, int endIndex)
```

区间为左闭右开 `[beginIndex, endIndex)`，返回新字符串。

```java
String str = "Hello World";
str.substring(6);     // "World"
str.substring(0, 5);  // "Hello"
```

### 判断是否为空:`isEmpty()`

```java
public boolean isEmpty()
```

长度为 0 时返回 `true`。

```java
"Hello".isEmpty(); // false
"".isEmpty();      // true
```

### 判断是否为空白:`isBlank()`

```java
public boolean isBlank() // Java 11+
```

空白字符（空格、制表符等）也返回 `true`。

```java
"   ".isBlank(); // true
```

### 判断内容相等:`equals(Object anObject)`

```java
public boolean equals(Object anObject)
```

比较内容必须用 `equals`，不能用 `==`。

```java
"Hello".equals("Hello"); // true
```

### 忽略大小写比较:`equalsIgnoreCase(String anotherString)`

```java
public boolean equalsIgnoreCase(String anotherString)
```

```java
"Hello".equalsIgnoreCase("hello"); // true
```

### 判断前缀:`startsWith(String prefix)`

```java
public boolean startsWith(String prefix)
```

```java
"Hello".startsWith("He"); // true
```

### 判断后缀:`endsWith(String suffix)`

```java
public boolean endsWith(String suffix)
```

```java
"Hello".endsWith("lo"); // true
```

### 判断包含子串:`contains(CharSequence s)`

```java
public boolean contains(CharSequence s)
```

```java
"Hello".contains("ell"); // true
```

### 转大写:`toUpperCase()`

```java
public String toUpperCase()
```

```java
"Hello".toUpperCase(); // "HELLO"
```

### 转小写:`toLowerCase()`

```java
public String toLowerCase()
```

```java
"Hello".toLowerCase(); // "hello"
```

### 去除首尾空白:`trim()` / `strip()`

```java
public String trim()   // 只支持 ASCII 空白
public String strip()  // Java 11+，支持 Unicode 空白
```

```java
"  Hello  ".trim();  // "Hello"
"  Hello  ".strip(); // "Hello"
```

### 替换内容:`replace(CharSequence target, CharSequence replacement)`

```java
public String replace(CharSequence target, CharSequence replacement)
```

替换所有匹配的字面量内容（非正则）。

```java
"Hello".replace("l", "x");   // "Hexxo"
"Hello".replace("ll", "xx"); // "Hexxo"
```

### 正则替换:`replaceAll(String regex, String replacement)` / `replaceFirst(...)`

```java
public String replaceAll(String regex, String replacement)   // 替换所有匹配
public String replaceFirst(String regex, String replacement) // 只替换第一个
```

```java
"Hello".replaceAll("[aeiou]", "*");  // "H*ll*"
"Hello".replaceFirst("[aeiou]", "*"); // "H*llo"
```

### 分割字符串:`split(String regex)`

```java
public String[] split(String regex)
public String[] split(String regex, int limit)
```

```java
"a,b,c,d".split(",");    // ["a", "b", "c", "d"]
"a,b,c,d".split(",", 2); // ["a", "b,c,d"]
```

### 转字符数组:`toCharArray()`

```java
public char[] toCharArray()
```

```java
char[] chars = "Hello".toCharArray(); // ['H','e','l','l','o']
```

### 转字节数组:`getBytes()`

```java
public byte[] getBytes()
public byte[] getBytes(Charset charset)
```

推荐显式指定编码。

```java
byte[] bytes = "Hello".getBytes(StandardCharsets.UTF_8);
```

### 重复字符串:`repeat(int count)`

```java
public String repeat(int count) // Java 11+
```

```java
"abc".repeat(3); // "abcabcabc"
```

### 放入常量池:`intern()`

```java
public String intern()
```

返回常量池中的引用，若不存在则放入。

```java
String s = new String("hello").intern();
```

## 静态方法

### 连接字符串:`join(CharSequence delimiter, CharSequence... elements)`

```java
public static String join(CharSequence delimiter, CharSequence... elements)
public static String join(CharSequence delimiter, Iterable<? extends CharSequence> elements)
```

```java
String.join("-", "a", "b", "c");          // "a-b-c"
String.join(",", List.of("a", "b", "c")); // "a,b,c"
```

### 格式化字符串:`format(String format, Object... args)`

```java
public static String format(String format, Object... args)
```

常用占位符：`%s` 字符串、`%d` 整数、`%f` 浮点数、`%.2f` 保留两位小数、`%n` 换行。

```java
String.format("Name: %s, Age: %d", "Tom", 20);
String.format("Price: %.2f", 3.14159); // "Price: 3.14"
```

### 任意类型转字符串:`valueOf(Object obj)`

```java
public static String valueOf(Object obj)
public static String valueOf(int i)
public static String valueOf(boolean b)
// ... 多种基本类型重载
```

```java
String.valueOf(123);  // "123"
String.valueOf(true); // "true"
String.valueOf(null); // "null"
```

## 不可变性原理

```java
// String 内部结构（简化）
public final class String {
    private final byte[] value;  // final 修饰，不可修改

    // 所有修改操作都返回新对象
    public String substring(int beginIndex, int endIndex) {
        return new String(value, beginIndex, endIndex - beginIndex);
    }
}
```

**不可变的好处**：

1. **线程安全**：可被多个线程共享
2. **缓存哈希码**：适合作为 HashMap 的键
3. **字符串常量池**：节省内存
4. **安全性**：作为参数传递时不会被修改

## 参考

- [Java 官方文档 - String](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html)
