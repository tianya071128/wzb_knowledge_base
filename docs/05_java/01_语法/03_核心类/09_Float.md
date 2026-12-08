# Float 包装类

`java.lang.Float` 是基本类型 `float` 的包装类。

## 特点

- 占用 4 字节（32 位）
- 遵循 IEEE 754 标准
- 不可变（Immutable）

## 常用字段

```java
Float.MAX_VALUE;          // 3.4028235E38
Float.MIN_VALUE;          // 1.4E-45（最小正数）
Float.POSITIVE_INFINITY;  // 正无穷大
Float.NEGATIVE_INFINITY;  // 负无穷大
Float.NaN;                // 非数字
Float.SIZE;               // 32（位数）
Float.BYTES;              // 4（字节数）
```

## 构造器

### 包装基本值:`Float(float value)`

```java
public Float(float value) // @Deprecated（Java 9+）
```

构造器已废弃，**推荐使用 `valueOf()`**。

```java
Float f = Float.valueOf(3.14f); // 推荐
```

### 包装字符串:`Float(String s)`

```java
public Float(String s) throws NumberFormatException // @Deprecated
```

```java
Float f = Float.valueOf("3.14"); // 推荐替代
```

## 实例方法

### 转为 float:`floatValue()`

```java
public float floatValue()
```

```java
float val = Float.valueOf(3.14f).floatValue();
```

### 转为其他数值类型:`intValue()` / `longValue()` / `doubleValue()`

```java
public int intValue()
public long longValue()
public double doubleValue()
```

```java
Float num = Float.valueOf(3.14f);
int i = num.intValue(); // 3（截断小数）
double d = num.doubleValue();
```

### 转为字符串:`toString()`

```java
public String toString()
```

```java
Float.valueOf(3.14f).toString(); // "3.14"
```

### 判断是否 NaN:`isNaN()`

```java
public boolean isNaN()
```

```java
Float.valueOf(Float.NaN).isNaN(); // true
```

### 判断是否无穷大:`isInfinite()`

```java
public boolean isInfinite()
```

```java
Float.valueOf(Float.POSITIVE_INFINITY).isInfinite(); // true
```

### 比较大小:`compareTo(Float anotherFloat)`

```java
public int compareTo(Float anotherFloat)
```

```java
Float.valueOf(1.0f).compareTo(Float.valueOf(2.0f)); // -1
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

### 获取包装对象:`valueOf(float f)`

```java
public static Float valueOf(float f)
public static Float valueOf(String s) throws NumberFormatException
```

```java
Float.valueOf(3.14f);
Float.valueOf("1.5e2"); // 150.0
```

### 解析字符串:`parseFloat(String s)`

```java
public static float parseFloat(String s) throws NumberFormatException
```

```java
Float.parseFloat("3.14");  // 3.14f
Float.parseFloat("1.5e2"); // 150.0f
```

### 转为字符串:`toString(float f)`

```java
public static String toString(float f)
```

### 特殊值判断:`isNaN(float v)` / `isInfinite(float v)` / `isFinite(float v)`

```java
public static boolean isNaN(float v)
public static boolean isInfinite(float v)
public static boolean isFinite(float v) // Java 8+
```

```java
Float.isNaN(Float.NaN);               // true
Float.isInfinite(Float.POSITIVE_INFINITY); // true
Float.isFinite(3.14f);                // true
```

### 比较两个值:`compare(float f1, float f2)`

```java
public static int compare(float f1, float f2)
```

### 数学运算:`max(float a, float b)` / `min(float a, float b)` / `sum(float a, float b)`

```java
public static float max(float a, float b)
public static float min(float a, float b)
public static float sum(float a, float b)
```

### 位表示转换:`floatToIntBits(float value)` / `intBitsToFloat(int bits)`

```java
public static int floatToIntBits(float value)
public static float intBitsToFloat(int bits)
```

```java
Float.floatToIntBits(3.14f);       // float 转 int 位表示
Float.intBitsToFloat(1076754473);  // int 位表示转 float
```

## NaN 的特殊行为

```java
// NaN 不等于任何值，包括自身
System.out.println(Float.NaN == Float.NaN);        // false
System.out.println(Float.valueOf(Float.NaN).equals(Float.valueOf(Float.NaN))); // true
```

> 判断 NaN 应使用 `isNaN()`，不要用 `==`。

## 参考

- [Java 官方文档 - Float](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Float.html)
