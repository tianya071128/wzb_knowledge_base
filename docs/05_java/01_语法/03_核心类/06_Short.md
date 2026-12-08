# Short 包装类

`java.lang.Short` 是基本类型 `short` 的包装类。

## 特点

- 占用 2 字节（16 位）
- 取值范围：-32768 ~ 32767
- 不可变（Immutable）

## 常用字段

```java
Short.MAX_VALUE; // 32767
Short.MIN_VALUE; // -32768
Short.SIZE;      // 16（位数）
Short.BYTES;     // 2（字节数）
```

## 构造器

### 包装基本值:`Short(short value)`

```java
public Short(short value) // @Deprecated（Java 9+）
```

构造器已废弃，**推荐使用 `valueOf()`**。

```java
Short s = Short.valueOf((short) 1000); // 推荐
```

### 包装字符串:`Short(String s)`

```java
public Short(String s) throws NumberFormatException // @Deprecated
```

```java
Short s = Short.valueOf("1000"); // 推荐替代
```

## 实例方法

### 转为 short:`shortValue()`

```java
public short shortValue()
```

```java
short val = Short.valueOf((short) 1000).shortValue();
```

### 转为其他数值类型:`intValue()` / `longValue()` / `floatValue()` / `doubleValue()`

```java
public int intValue()
public long longValue()
public float floatValue()
public double doubleValue()
```

```java
Short s = Short.valueOf((short) 1000);
int i = s.intValue();
long l = s.longValue();
```

### 转为字符串:`toString()`

```java
public String toString()
```

```java
Short.valueOf((short) 1000).toString(); // "1000"
```

### 比较大小:`compareTo(Short anotherShort)`

```java
public int compareTo(Short anotherShort)
```

```java
Short.valueOf((short) 10).compareTo(Short.valueOf((short) 20)); // -10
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

### 获取包装对象:`valueOf(short s)`

```java
public static Short valueOf(short s)
public static Short valueOf(String s) throws NumberFormatException
public static Short valueOf(String s, int radix)
```

```java
Short.valueOf((short) 1000);
Short.valueOf("FF", 16); // 255
```

### 解析字符串:`parseShort(String s)`

```java
public static short parseShort(String s) throws NumberFormatException
public static short parseShort(String s, int radix)
```

```java
Short.parseShort("1000");     // 1000
Short.parseShort("1010", 2);  // 10
Short.parseShort("FF", 16);   // 255
```

### 转为字符串:`toString(short s)`

```java
public static String toString(short s)
```

```java
Short.toString((short) 1000); // "1000"
```

### 比较两个值:`compare(short x, short y)`

```java
public static int compare(short x, short y)
```

### 反转字节顺序:`reverseBytes(short s)`

```java
public static short reverseBytes(short s)
```

```java
Short.reverseBytes((short) 0x1234); // 0x3412
```

## 缓存机制

Short 缓存了 -128 ~ 127：

```java
Short s1 = Short.valueOf((short) 100);
Short s2 = Short.valueOf((short) 100);
System.out.println(s1 == s2); // true

Short s3 = Short.valueOf((short) 1000);
Short s4 = Short.valueOf((short) 1000);
System.out.println(s3 == s4); // false
```

## 参考

- [Java 官方文档 - Short](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Short.html)
