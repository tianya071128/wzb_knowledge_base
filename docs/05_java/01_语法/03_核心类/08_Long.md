# Long 包装类

`java.lang.Long` 是基本类型 `long` 的包装类。

## 特点

- 占用 8 字节（64 位）
- 取值范围：-2^63 ~ 2^63-1
- 不可变（Immutable）

## 常用字段

```java
Long.MAX_VALUE; // 9223372036854775807
Long.MIN_VALUE; // -9223372036854775808
Long.SIZE;      // 64（位数）
Long.BYTES;     // 8（字节数）
```

## 构造器

### 包装基本值:`Long(long value)`

```java
public Long(long value) // @Deprecated（Java 9+）
```

构造器已废弃，**推荐使用 `valueOf()`**。

```java
Long l = Long.valueOf(100L); // 推荐
```

### 包装字符串:`Long(String s)`

```java
public Long(String s) throws NumberFormatException // @Deprecated
```

```java
Long l = Long.valueOf("100"); // 推荐替代
```

## 实例方法

### 转为 long:`longValue()`

```java
public long longValue()
```

```java
long val = Long.valueOf(100L).longValue();
```

### 转为其他数值类型:`intValue()` / `floatValue()` / `doubleValue()`

```java
public int intValue()
public float floatValue()
public double doubleValue()
```

```java
Long num = Long.valueOf(100L);
int i = num.intValue();
double d = num.doubleValue();
```

### 转为字符串:`toString()`

```java
public String toString()
```

```java
Long.valueOf(100L).toString(); // "100"
```

### 比较大小:`compareTo(Long anotherLong)`

```java
public int compareTo(Long anotherLong)
```

```java
Long.valueOf(10L).compareTo(Long.valueOf(20L)); // -1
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

### 获取包装对象:`valueOf(long l)`

```java
public static Long valueOf(long l)
public static Long valueOf(String s) throws NumberFormatException
public static Long valueOf(String s, int radix)
```

```java
Long.valueOf(100L);
Long.valueOf("FF", 16); // 255
```

### 解析字符串:`parseLong(String s)`

```java
public static long parseLong(String s) throws NumberFormatException
public static long parseLong(String s, int radix)
```

```java
Long.parseLong("100");     // 100L
Long.parseLong("1010", 2); // 10L
Long.parseLong("FF", 16);  // 255L
```

### 转为字符串:`toString(long l)`

```java
public static String toString(long l)
```

```java
Long.toString(100L); // "100"
```

### 进制字符串:`toBinaryString(long l)` / `toHexString(long l)` / `toOctalString(long l)`

```java
public static String toBinaryString(long l)
public static String toHexString(long l)
public static String toOctalString(long l)
```

```java
Long.toBinaryString(10L); // "1010"
Long.toHexString(255L);   // "ff"
Long.toOctalString(8L);   // "10"
```

### 比较两个值:`compare(long x, long y)`

```java
public static int compare(long x, long y)
```

```java
Long.compare(10L, 20L); // -1
```

### 数学运算:`max(long a, long b)` / `min(long a, long b)` / `sum(long a, long b)`

```java
public static long max(long a, long b)
public static long min(long a, long b)
public static long sum(long a, long b)
```

```java
Long.max(10L, 20L); // 20L
Long.sum(10L, 20L); // 30L
```

### 位操作:`bitCount(long l)` / `reverseBytes(long l)`

```java
public static int bitCount(long l)
public static long reverseBytes(long l)
```

```java
Long.bitCount(15L); // 4
```

## 缓存机制

Long 缓存了 -128 ~ 127：

```java
Long l1 = Long.valueOf(100L);
Long l2 = Long.valueOf(100L);
System.out.println(l1 == l2); // true

Long l3 = Long.valueOf(200L);
Long l4 = Long.valueOf(200L);
System.out.println(l3 == l4); // false
```

## 参考

- [Java 官方文档 - Long](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Long.html)
