# Double 包装类

`java.lang.Double` 是基本类型 `double` 的包装类。

## 特点

- 占用 8 字节（64 位）
- 遵循 IEEE 754 标准
- 不可变（Immutable）

## 常用字段

```java
Double.MAX_VALUE;          // 1.7976931348623157E308
Double.MIN_VALUE;          // 4.9E-324（最小正数）
Double.POSITIVE_INFINITY;  // 正无穷大
Double.NEGATIVE_INFINITY;  // 负无穷大
Double.NaN;                // 非数字
Double.SIZE;               // 64（位数）
Double.BYTES;              // 8（字节数）
```

## 构造器

### 包装基本值:`Double(double value)`

```java
public Double(double value) // @Deprecated（Java 9+）
```

构造器已废弃，**推荐使用 `valueOf()`**。

```java
Double d = Double.valueOf(3.14); // 推荐
```

### 包装字符串:`Double(String s)`

```java
public Double(String s) throws NumberFormatException // @Deprecated
```

```java
Double d = Double.valueOf("3.14"); // 推荐替代
```

## 实例方法

### 转为 double:`doubleValue()`

```java
public double doubleValue()
```

```java
double val = Double.valueOf(3.14).doubleValue();
```

### 转为其他数值类型:`intValue()` / `longValue()` / `floatValue()`

```java
public int intValue()
public long longValue()
public float floatValue()
```

```java
Double num = Double.valueOf(3.14);
int i = num.intValue(); // 3（截断小数）
long l = num.longValue();
```

### 转为字符串:`toString()`

```java
public String toString()
```

```java
Double.valueOf(3.14).toString(); // "3.14"
```

### 判断是否 NaN:`isNaN()`

```java
public boolean isNaN()
```

```java
Double.valueOf(Double.NaN).isNaN(); // true
```

### 判断是否无穷大:`isInfinite()`

```java
public boolean isInfinite()
```

### 比较大小:`compareTo(Double anotherDouble)`

```java
public int compareTo(Double anotherDouble)
```

```java
Double.valueOf(1.0).compareTo(Double.valueOf(2.0)); // -1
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

### 获取包装对象:`valueOf(double d)`

```java
public static Double valueOf(double d)
public static Double valueOf(String s) throws NumberFormatException
```

```java
Double.valueOf(3.14);
Double.valueOf("1.5e10"); // 1.5E10
```

### 解析字符串:`parseDouble(String s)`

```java
public static double parseDouble(String s) throws NumberFormatException
```

```java
Double.parseDouble("3.14");  // 3.14
Double.parseDouble("1.5e2"); // 150.0
```

### 转为字符串:`toString(double d)`

```java
public static String toString(double d)
```

### 特殊值判断:`isNaN(double v)` / `isInfinite(double v)` / `isFinite(double v)`

```java
public static boolean isNaN(double v)
public static boolean isInfinite(double v)
public static boolean isFinite(double v) // Java 8+
```

```java
Double.isNaN(Double.NaN);               // true
Double.isInfinite(Double.POSITIVE_INFINITY); // true
Double.isFinite(3.14);                  // true
```

### 比较两个值:`compare(double d1, double d2)`

```java
public static int compare(double d1, double d2)
```

### 数学运算:`max(double a, double b)` / `min(double a, double b)` / `sum(double a, double b)`

```java
public static double max(double a, double b)
public static double min(double a, double b)
public static double sum(double a, double b)
```

### 位表示转换:`doubleToLongBits(double value)` / `longBitsToDouble(long bits)`

```java
public static long doubleToLongBits(double value)
public static double longBitsToDouble(long bits)
```

```java
Double.doubleToLongBits(3.14);              // double 转 long 位表示
Double.longBitsToDouble(4614253070214989087L); // long 位表示转 double
```

## NaN 的特殊行为

```java
System.out.println(Double.NaN == Double.NaN); // false
System.out.println(Double.valueOf(Double.NaN).equals(Double.valueOf(Double.NaN))); // true
```

> 判断 NaN 应使用 `isNaN()`，不要用 `==`。

## 精度问题

```java
System.out.println(0.1 + 0.2);        // 0.30000000000000004
System.out.println(0.1 + 0.2 == 0.3); // false
```

> 精确计算应使用 `BigDecimal`。

## 参考

- [Java 官方文档 - Double](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Double.html)
