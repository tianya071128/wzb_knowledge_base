# Character 包装类

`java.lang.Character` 是基本类型 `char` 的包装类。

## 特点

- 占用 2 字节（16 位）
- 取值范围：0 ~ 65535（Unicode）
- 不可变（Immutable）

## 常用字段

```java
Character.MAX_VALUE;      // '\uffff'（65535）
Character.MIN_VALUE;      // '\u0000'（0）
Character.SIZE;           // 16（位数）
Character.BYTES;          // 2（字节数）
Character.MIN_CODE_POINT; // 0
Character.MAX_CODE_POINT; // 0x10FFFF
```

## 构造器

### 包装字符:`Character(char value)`

```java
public Character(char value) // @Deprecated（Java 9+）
```

构造器已废弃，**推荐使用 `valueOf()`**。

```java
Character c = Character.valueOf('A'); // 推荐
```

## 实例方法

### 转为 char:`charValue()`

```java
public char charValue()
```

```java
char ch = Character.valueOf('A').charValue(); // 'A'
```

### 转为字符串:`toString()`

```java
public String toString()
```

```java
Character.valueOf('A').toString(); // "A"
```

### 比较大小:`compareTo(Character anotherCharacter)`

```java
public int compareTo(Character anotherCharacter)
```

```java
Character.valueOf('A').compareTo(Character.valueOf('B')); // -1
```

### 判断相等:`equals(Object obj)`

```java
public boolean equals(Object obj)
```

### 返回哈希码:`hashCode()`

```java
public int hashCode()
```

## 静态方法

### 获取包装对象:`valueOf(char c)`

```java
public static Character valueOf(char c)
```

```java
Character.valueOf('A');
Character.valueOf((char) 65); // 'A'
```

### 字符判断:`isLetter(char ch)` / `isDigit(char ch)` / `isLetterOrDigit(char ch)`

```java
public static boolean isLetter(char ch)
public static boolean isDigit(char ch)
public static boolean isLetterOrDigit(char ch)
```

```java
Character.isLetter('A');        // true
Character.isDigit('1');         // true
Character.isLetterOrDigit('A'); // true
```

### 空白判断:`isWhitespace(char ch)` / `isSpaceChar(char ch)`

```java
public static boolean isWhitespace(char ch)
public static boolean isSpaceChar(char ch)
```

```java
Character.isWhitespace(' ');  // true
Character.isWhitespace('\n'); // true
Character.isSpaceChar(' ');   // true
```

### 大小写判断:`isUpperCase(char ch)` / `isLowerCase(char ch)`

```java
public static boolean isUpperCase(char ch)
public static boolean isLowerCase(char ch)
```

```java
Character.isUpperCase('A'); // true
Character.isLowerCase('a'); // true
```

### 大小写转换:`toUpperCase(char ch)` / `toLowerCase(char ch)`

```java
public static char toUpperCase(char ch)
public static char toLowerCase(char ch)
```

```java
Character.toUpperCase('a'); // 'A'
Character.toLowerCase('A'); // 'a'
```

### 转为字符串:`toString(char c)`

```java
public static String toString(char c)
```

```java
Character.toString('A'); // "A"
```

### 获取字符类型:`getType(char ch)`

```java
public static int getType(char ch)
```

```java
Character.getType('A'); // UPPERCASE_LETTER（1）
Character.getType('1'); // DECIMAL_DIGIT_NUMBER（9）
```

### 代码点操作:`codePointAt(CharSequence seq, int index)` / `toChars(int codePoint)`

```java
public static int codePointAt(CharSequence seq, int index)
public static char[] toChars(int codePoint)
```

```java
Character.codePointAt("Hello", 0); // 72（'H'）
Character.toChars(65);             // ['A']
Character.toChars(0x1F600);        // 代理对（两个 char）
```

## 代理对（Surrogate Pair）

Unicode 代码点超过 0xFFFF 的字符需要两个 char（代理对）表示：

```java
Character.isHighSurrogate('\uD83D'); // true（高代理）
Character.isLowSurrogate('\uDE00');  // true（低代理）
Character.isSurrogatePair('\uD83D', '\uDE00'); // true

// 组合代理对为代码点
Character.toCodePoint('\uD83D', '\uDE00'); // 0x1F600（😀）
```

## 参考

- [Java 官方文档 - Character](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Character.html)
