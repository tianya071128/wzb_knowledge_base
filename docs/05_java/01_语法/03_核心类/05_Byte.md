# Byte 包装类

`java.lang.Byte` 是基本类型 `byte` 的包装类。

## 特点

- 占用 1 字节（8 位）
- 取值范围：-128 ~ 127
- 不可变（Immutable）

## 常用字段

```java
Byte.MAX_VALUE; // 127
Byte.MIN_VALUE; // -128
Byte.SIZE;      // 8（位数）
Byte.BYTES;     // 1（字节数）
Byte.TYPE;      // byte.class
```

## 构造器

### 包装基本值:`Byte(byte value)`

```java
public Byte(byte value) // @Deprecated（Java 9+）
```

构造器已废弃，**推荐使用 `valueOf()`**（可利用缓存）。

```java
Byte b1 = new Byte((byte) 100); // 不推荐
Byte b2 = Byte.valueOf((byte) 100); // 推荐
```

### 包装字符串:`Byte(String s)`

```java
public Byte(String s) throws NumberFormatException // @Deprecated
```

```java
Byte b = Byte.valueOf("100"); // 推荐替代
```

## 实例方法

### 转为 byte:`byteValue()`

```java
public byte byteValue()
```

```java
byte val = Byte.valueOf((byte) 100).byteValue(); // 100
```

### 转为其他数值类型:`intValue()` / `longValue()` / `floatValue()` / `doubleValue()`

```java
public int intValue()
public long longValue()
public float floatValue()
public double doubleValue()
```

```java
Byte b = Byte.valueOf((byte) 100);
int i = b.intValue();
double d = b.doubleValue();
```

### 转为字符串:`toString()`

```java
public String toString()
```

```java
Byte.valueOf((byte) 100).toString(); // "100"
```

### 比较大小:`compareTo(Byte anotherByte)`

```java
public int compareTo(Byte anotherByte)
```

返回负数、0、正数分别表示小于、等于、大于。

```java
Byte.valueOf((byte) 10).compareTo(Byte.valueOf((byte) 20)); // -10
```

### 判断相等:`equals(Object obj)`

```java
public boolean equals(Object obj)
```

```java
Byte.valueOf((byte) 10).equals(Byte.valueOf((byte) 20)); // false
```

### 返回哈希码:`hashCode()`

```java
public int hashCode()
```

Byte 的哈希码就是其值本身。

```java
Byte.valueOf((byte) 100).hashCode(); // 100
```

## 静态方法

### 获取包装对象:`valueOf(byte b)`

```java
public static Byte valueOf(byte b)
public static Byte valueOf(String s) throws NumberFormatException
```

推荐使用，利用缓存。

```java
Byte b = Byte.valueOf((byte) 100);
Byte b2 = Byte.valueOf("100");
```

### 解析字符串:`parseByte(String s)`

```java
public static byte parseByte(String s) throws NumberFormatException
public static byte parseByte(String s, int radix)
```

返回基本类型 `byte`，可指定进制。

```java
Byte.parseByte("100");     // 100
Byte.parseByte("1010", 2); // 10
```

### 转为字符串:`toString(byte b)`

```java
public static String toString(byte b)
```

```java
Byte.toString((byte) 100); // "100"
```

### 比较两个值:`compare(byte x, byte y)`

```java
public static int compare(byte x, byte y)
```

```java
Byte.compare((byte) 10, (byte) 20); // -10
```

## 缓存机制

Byte 缓存了所有可能的值（-128 ~ 127），`valueOf()` 总是返回相同对象：

```java
Byte b1 = Byte.valueOf((byte) 100);
Byte b2 = Byte.valueOf((byte) 100);
System.out.println(b1 == b2); // true
```

## 参考

- [Java 官方文档 - Byte](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Byte.html)
