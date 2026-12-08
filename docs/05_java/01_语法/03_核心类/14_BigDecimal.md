# BigDecimal：高精度浮点数

`java.math.BigDecimal` 用于表示任意精度的有符号十进制数，适用于需要精确计算的金融、货币等场景。

## 特点

- **任意精度**：可以表示任意大小和精度的小数
- **不可变（Immutable）**：每次运算都返回新对象
- **线程安全**：由于不可变性，天然线程安全
- **精确计算**：避免了浮点数精度丢失问题

## 构造器

### 从字符串创建:`BigDecimal(String val)`

```java
public BigDecimal(String val)
```

**推荐**，精确表示。

```java
BigDecimal a = new BigDecimal("3.14159265358979323846");
```

### 从 double 创建:`BigDecimal(double val)`

```java
public BigDecimal(double val)
```

**不推荐**，会带入 double 的精度误差。

```java
new BigDecimal(3.14); // 3.14000000000000012434...
```

### 从 BigInteger 创建:`BigDecimal(BigInteger val)`

```java
public BigDecimal(BigInteger val)
```

```java
BigDecimal e = new BigDecimal(new BigInteger("123456789"));
```

### 从字符数组创建:`BigDecimal(char[] in)`

```java
public BigDecimal(char[] in)
```

```java
BigDecimal f = new BigDecimal("123.456".toCharArray());
```

> **重要**：优先使用字符串构造器或 `valueOf()`，避免 `double` 构造器。

## 常用常量

```java
BigDecimal.ZERO; // 0
BigDecimal.ONE;  // 1
BigDecimal.TEN;  // 10
```

## 实例方法

### 加法:`add(BigDecimal augend)`

```java
public BigDecimal add(BigDecimal augend)
```

```java
new BigDecimal("10.5").add(new BigDecimal("3.2")); // 13.7
```

### 减法:`subtract(BigDecimal subtrahend)`

```java
public BigDecimal subtract(BigDecimal subtrahend)
```

```java
new BigDecimal("10.5").subtract(new BigDecimal("3.2")); // 7.3
```

### 乘法:`multiply(BigDecimal multiplicand)`

```java
public BigDecimal multiply(BigDecimal multiplicand)
```

```java
new BigDecimal("10.5").multiply(new BigDecimal("3.2")); // 33.60
```

### 除法:`divide(BigDecimal divisor, int scale, RoundingMode roundingMode)`

```java
public BigDecimal divide(BigDecimal divisor, int scale, RoundingMode roundingMode)
public BigDecimal divide(BigDecimal divisor, MathContext mc)
```

除不尽时**必须指定精度和舍入模式**，否则抛 `ArithmeticException`。

```java
new BigDecimal("10.5").divide(new BigDecimal("3.2"), 2, RoundingMode.HALF_UP); // 3.28
```

### 幂运算:`pow(int n)`

```java
public BigDecimal pow(int n)
```

```java
new BigDecimal("10.5").pow(2); // 110.25
```

### 绝对值:`abs()` / `取反:negate()`

```java
public BigDecimal abs()
public BigDecimal negate()
```

### 最大/最小值:`max(BigDecimal val)` / `min(BigDecimal val)`

```java
public BigDecimal max(BigDecimal val)
public BigDecimal min(BigDecimal val)
```

### 比较大小:`compareTo(BigDecimal val)`

```java
public int compareTo(BigDecimal val)
```

比较数值大小，**忽略精度**。

```java
new BigDecimal("10.50").compareTo(new BigDecimal("10.5")); // 0
```

### 判断相等:`equals(Object x)`

```java
public boolean equals(Object x)
```

比较数值**和精度**，`10.50` 与 `10.5` 不相等。

> **注意**：比较 BigDecimal 应使用 `compareTo()`，而不是 `equals()`。

### 设置小数位数:`setScale(int newScale, RoundingMode roundingMode)`

```java
public BigDecimal setScale(int newScale, RoundingMode roundingMode)
```

```java
new BigDecimal("3.14159265").setScale(2, RoundingMode.HALF_UP); // 3.14
```

### 获取精度:`precision()` / `获取标度:scale()`

```java
public int precision()
public int scale()
```

```java
new BigDecimal("3.14159265").precision(); // 8（有效数字）
new BigDecimal("3.14159265").scale();     // 8（小数位数）
```

### 去除末尾零:`stripTrailingZeros()`

```java
public BigDecimal stripTrailingZeros()
```

```java
new BigDecimal("10.500").stripTrailingZeros(); // 10.5
```

### 取余:`remainder(BigDecimal divisor)`

```java
public BigDecimal remainder(BigDecimal divisor)
```

```java
new BigDecimal("10").remainder(new BigDecimal("3")); // 1
```

### 除法取整:`divideToIntegralValue(BigDecimal divisor)`

```java
public BigDecimal divideToIntegralValue(BigDecimal divisor)
```

```java
new BigDecimal("10").divideToIntegralValue(new BigDecimal("3")); // 3
```

### 同时求商和余数:`divideAndRemainder(BigDecimal divisor)`

```java
public BigDecimal[] divideAndRemainder(BigDecimal divisor)
```

### 转为基本类型:`intValue()` / `longValue()` / `floatValue()` / `doubleValue()`

```java
public int intValue()
public long longValue()
public float floatValue()
public double doubleValue()
```

```java
new BigDecimal("123.456").intValue(); // 123（截断小数）
```

### 转为 BigInteger:`toBigInteger()` / `toBigIntegerExact()`

```java
public BigInteger toBigInteger()
public BigInteger toBigIntegerExact()
```

`toBigIntegerExact()` 有小数部分时抛异常。

### 转为字符串:`toString()` / `toPlainString()` / `toEngineeringString()`

```java
public String toString()
public String toPlainString()
public String toEngineeringString()
```

```java
new BigDecimal("123.456").toPlainString(); // "123.456"（不用科学计数法）
```

## 静态方法

### 从 long/double 创建:`valueOf(long val)` / `valueOf(double val)`

```java
public static BigDecimal valueOf(long val)
public static BigDecimal valueOf(double val)
```

`valueOf(double)` 内部走 `Double.toString`，比 `new BigDecimal(double)` 精确。

```java
BigDecimal.valueOf(12345L);
BigDecimal.valueOf(3.14); // 3.14（推荐）
```

## 舍入模式（RoundingMode）

| 模式 | 说明 | 2.5 的结果 |
| --- | --- | --- |
| `HALF_UP` | 四舍五入（常用） | 3 |
| `HALF_DOWN` | 五舍六入 | 2 |
| `HALF_EVEN` | 银行家舍入（五看奇偶） | 2 |
| `UP` | 远离零 | 3 |
| `DOWN` | 靠近零 | 2 |
| `CEILING` | 向正无穷 | 3 |
| `FLOOR` | 向负无穷 | 2 |
| `UNNECESSARY` | 不允许舍入，否则抛异常 | - |

```java
new BigDecimal("2.5").setScale(0, RoundingMode.HALF_UP);   // 3
new BigDecimal("2.5").setScale(0, RoundingMode.HALF_EVEN); // 2
new BigDecimal("3.5").setScale(0, RoundingMode.HALF_EVEN); // 4
```

## 实际应用示例

```java
// 金额计算
BigDecimal price = new BigDecimal("19.99");
BigDecimal total = price.multiply(new BigDecimal("3")); // 59.97

// 折扣（保留两位小数）
BigDecimal finalPrice = total.multiply(new BigDecimal("0.85"))
    .setScale(2, RoundingMode.HALF_UP); // 50.97
```

## BigDecimal vs double

| 特性     | BigDecimal | double      |
| -------- | ---------- | ----------- |
| 精度     | 任意精度   | 约 15-17 位 |
| 性能     | 慢         | 快          |
| 精度丢失 | 无         | 有          |
| 适用场景 | 金融、货币 | 科学计算    |

```java
System.out.println(0.1 + 0.2); // 0.30000000000000004（double）
new BigDecimal("0.1").add(new BigDecimal("0.2")); // 0.3（精确）
```

> 金融、货币等精确计算场景必须使用 `BigDecimal`。

## 参考

- [Java 官方文档 - BigDecimal](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html)
