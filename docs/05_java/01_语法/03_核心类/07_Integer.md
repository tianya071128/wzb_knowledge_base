# Integer 包装类

`java.lang.Integer` 是基本类型 `int` 的包装类。

## 特点

- 占用 4 字节（32 位）
- 取值范围：-2^31 ~ 2^31-1（约 -21 亿 ~ 21 亿）
- 不可变（Immutable）

## 常用字段

```java
Integer.MAX_VALUE; // 2147483647
Integer.MIN_VALUE; // -2147483648
Integer.SIZE;      // 32（位数）
Integer.BYTES;     // 4（字节数）
```

## 构造器

### 包装基本值:`Integer(int value)`

```java
public Integer(int value) // @Deprecated（Java 9+）
```

构造器已废弃，**推荐使用 `valueOf()`**。

```java
Integer i = Integer.valueOf(100); // 推荐
```

### 包装字符串:`Integer(String s)`

```java
public Integer(String s) throws NumberFormatException // @Deprecated
```

```java
Integer i = Integer.valueOf("100"); // 推荐替代
```

## 实例方法

### 转为 int:`intValue()`

```java
public int intValue()
```

```java
int val = Integer.valueOf(100).intValue(); // 100
```

### 转为其他数值类型:`longValue()` / `floatValue()` / `doubleValue()`

```java
public long longValue()
public float floatValue()
public double doubleValue()
```

```java
Integer num = Integer.valueOf(100);
long l = num.longValue();
double d = num.doubleValue();
```

### 转为字符串:`toString()`

```java
public String toString()
```

```java
Integer.valueOf(100).toString(); // "100"
```

### 比较大小:`compareTo(Integer anotherInteger)`

```java
public int compareTo(Integer anotherInteger)
```

```java
Integer.valueOf(10).compareTo(Integer.valueOf(20)); // -1
```

### 判断相等:`equals(Object obj)`

```java
public boolean equals(Object obj)
```

```java
Integer.valueOf(10).equals(Integer.valueOf(20)); // false
```

### 返回哈希码:`hashCode()`

```java
public int hashCode()
```

```java
Integer.valueOf(100).hashCode(); // 100
```

## 静态方法

### 获取包装对象:`valueOf(int i)`

```java
public static Integer valueOf(int i)
public static Integer valueOf(String s) throws NumberFormatException
public static Integer valueOf(String s, int radix)
```

```java
Integer.valueOf(100);
Integer.valueOf("FF", 16);  // 255
Integer.valueOf("1010", 2); // 10
```

### 解析字符串:`parseInt(String s)`

```java
public static int parseInt(String s) throws NumberFormatException
public static int parseInt(String s, int radix)
```

返回基本类型 `int`。

```java
Integer.parseInt("100");     // 100
Integer.parseInt("1010", 2); // 10
Integer.parseInt("FF", 16);  // 255
```

### 转为字符串:`toString(int i)`

```java
public static String toString(int i)
public static String toString(int i, int radix)
```

```java
Integer.toString(100);     // "100"
Integer.toString(10, 2);   // "1010"
Integer.toString(255, 16); // "ff"
```

### 进制字符串:`toBinaryString(int i)` / `toHexString(int i)` / `toOctalString(int i)`

```java
public static String toBinaryString(int i)
public static String toHexString(int i)
public static String toOctalString(int i)
```

```java
Integer.toBinaryString(10); // "1010"
Integer.toHexString(255);   // "ff"
Integer.toOctalString(8);   // "10"
```

### 比较两个值:`compare(int x, int y)`

```java
public static int compare(int x, int y)
```

```java
Integer.compare(10, 20); // -1
```

### 数学运算:`max(int a, int b)` / `min(int a, int b)` / `sum(int a, int b)`

```java
public static int max(int a, int b)
public static int min(int a, int b)
public static int sum(int a, int b)
```

```java
Integer.max(10, 20); // 20
Integer.min(10, 20); // 10
Integer.sum(10, 20); // 30
```

### 位操作:`bitCount(int i)` / `reverseBytes(int i)`

```java
public static int bitCount(int i)
public static int reverseBytes(int i)
```

```java
Integer.bitCount(15);             // 4（二进制中 1 的个数）
Integer.reverseBytes(0x12345678); // 反转字节顺序
```

## 缓存机制

Integer 缓存了 -128 ~ 127：

```java
Integer i1 = Integer.valueOf(100);
Integer i2 = Integer.valueOf(100);
System.out.println(i1 == i2); // true（缓存范围内）

Integer i3 = Integer.valueOf(200);
Integer i4 = Integer.valueOf(200);
System.out.println(i3 == i4); // false（超出缓存）
```

> **注意**：`==` 比较 Integer 只在 -128 ~ 127 内可靠，比较值应使用 `equals()`。

## 参考

- [Java 官方文档 - Integer](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html)
