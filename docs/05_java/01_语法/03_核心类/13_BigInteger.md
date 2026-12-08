# BigInteger：超大整数

`java.math.BigInteger` 用于表示任意精度的整数，可以处理超出 `long` 范围的整数运算。

## 特点

- **任意大小**：可以表示任意大小的整数
- **不可变（Immutable）**：每次运算都返回新对象
- **线程安全**：由于不可变性，天然线程安全
- **性能较低**：比基本类型运算慢，仅在需要时使用

## 构造器

### 从字符串创建:`BigInteger(String val)`

```java
public BigInteger(String val)
```

```java
BigInteger a = new BigInteger("123456789012345678901234567890");
```

### 指定进制创建:`BigInteger(String val, int radix)`

```java
public BigInteger(String val, int radix)
```

```java
BigInteger d = new BigInteger("FF", 16);  // 255
BigInteger e = new BigInteger("1010", 2); // 10
```

### 从字节数组创建:`BigInteger(byte[] val)`

```java
public BigInteger(byte[] val)
```

按二进制补码表示解析。

```java
byte[] bytes = {1, 0, 0, 0, 0, 0, 0, 0};
BigInteger c = new BigInteger(bytes);
```

### 生成随机数:`BigInteger(int numBits, Random rnd)`

```java
public BigInteger(int numBits, Random rnd)
```

```java
BigInteger f = new BigInteger(128, new java.util.Random()); // 128 位随机数
```

## 常用常量

```java
BigInteger.ZERO; // 0
BigInteger.ONE;  // 1
BigInteger.TEN;  // 10
BigInteger.TWO;  // 2（Java 9+）
```

## 实例方法

### 加法:`add(BigInteger val)`

```java
public BigInteger add(BigInteger val)
```

```java
new BigInteger("100").add(new BigInteger("30")); // 130
```

### 减法:`subtract(BigInteger val)`

```java
public BigInteger subtract(BigInteger val)
```

```java
new BigInteger("100").subtract(new BigInteger("30")); // 70
```

### 乘法:`multiply(BigInteger val)`

```java
public BigInteger multiply(BigInteger val)
```

```java
new BigInteger("100").multiply(new BigInteger("30")); // 3000
```

### 除法:`divide(BigInteger val)`

```java
public BigInteger divide(BigInteger val)
```

整数除法。

```java
new BigInteger("100").divide(new BigInteger("30")); // 3
```

### 取余:`remainder(BigInteger val)`

```java
public BigInteger remainder(BigInteger val)
```

```java
new BigInteger("100").remainder(new BigInteger("30")); // 10
```

### 同时求商和余数:`divideAndRemainder(BigInteger val)`

```java
public BigInteger[] divideAndRemainder(BigInteger val)
```

```java
BigInteger[] r = new BigInteger("100").divideAndRemainder(new BigInteger("30"));
// r[0] = 3（商），r[1] = 10（余数）
```

### 幂运算:`pow(int exponent)`

```java
public BigInteger pow(int exponent)
```

```java
new BigInteger("100").pow(3); // 1000000
```

### 绝对值:`abs()` / `取反:negate()`

```java
public BigInteger abs()
public BigInteger negate()
```

```java
new BigInteger("-100").abs();    // 100
new BigInteger("100").negate();  // -100
```

### 比较大小:`compareTo(BigInteger val)`

```java
public int compareTo(BigInteger val)
```

```java
new BigInteger("100").compareTo(new BigInteger("200")); // -1
```

### 判断相等:`equals(Object x)`

```java
public boolean equals(Object x)
```

### 最大/最小值:`max(BigInteger val)` / `min(BigInteger val)`

```java
public BigInteger max(BigInteger val)
public BigInteger min(BigInteger val)
```

```java
a.max(b); // 较大值
a.min(b); // 较小值
```

### 判断符号:`signum()`

```java
public int signum()
```

正数返回 1，负数返回 -1，零返回 0。

```java
new BigInteger("100").signum(); // 1
```

### 位运算:and/or/xor/not

```java
public BigInteger and(BigInteger val)
public BigInteger or(BigInteger val)
public BigInteger xor(BigInteger val)
public BigInteger not()
```

```java
BigInteger a = new BigInteger("12"); // 1100
BigInteger b = new BigInteger("10"); // 1010
a.and(b); // 8
a.or(b);  // 14
a.xor(b); // 6
a.not();  // -13
```

### 移位:`shiftLeft(int n)` / `shiftRight(int n)`

```java
public BigInteger shiftLeft(int n)
public BigInteger shiftRight(int n)
```

```java
new BigInteger("12").shiftLeft(2);  // 48
new BigInteger("12").shiftRight(2); // 3
```

### 位操作:`setBit(int n)` / `clearBit(int n)` / `flipBit(int n)` / `testBit(int n)`

```java
public BigInteger setBit(int n)
public BigInteger clearBit(int n)
public BigInteger flipBit(int n)
public boolean testBit(int n)
```

```java
BigInteger a = new BigInteger("12");
a.setBit(0);   // 13
a.clearBit(2); // 8
a.testBit(2);  // true
```

### 转为基本类型:`intValue()` / `longValue()` / `floatValue()` / `doubleValue()`

```java
public int intValue()
public long longValue()
public float floatValue()
public double doubleValue()
```

可能溢出或丢失精度。

```java
new BigInteger("12345").intValue(); // 12345
```

### 转为字符串:`toString()` / `toString(int radix)`

```java
public String toString()
public String toString(int radix)
```

```java
new BigInteger("12345").toString(16); // "3039"
```

### 转为字节数组:`toByteArray()`

```java
public byte[] toByteArray()
```

### 最大公约数:`gcd(BigInteger val)`

```java
public BigInteger gcd(BigInteger val)
```

```java
new BigInteger("12").gcd(new BigInteger("8")); // 4
```

### 模运算:`mod(BigInteger m)` / `modPow(BigInteger exp, BigInteger m)` / `modInverse(BigInteger m)`

```java
public BigInteger mod(BigInteger m)
public BigInteger modPow(BigInteger exponent, BigInteger m)
public BigInteger modInverse(BigInteger m)
```

```java
new BigInteger("12").mod(new BigInteger("8")); // 4（结果始终非负）
new BigInteger("2").modPow(new BigInteger("10"), new BigInteger("1000")); // 24
new BigInteger("7").modInverse(new BigInteger("11")); // 8
```

### 素数判断:`isProbablePrime(int certainty)` / `nextProbablePrime()`

```java
public boolean isProbablePrime(int certainty)
public BigInteger nextProbablePrime()
```

```java
new BigInteger("17").isProbablePrime(100); // true
new BigInteger("14").nextProbablePrime();  // 17
```

## 静态方法

### 从 long 创建:`valueOf(long val)`

```java
public static BigInteger valueOf(long val)
```

推荐用于小整数，可复用缓存。

```java
BigInteger b = BigInteger.valueOf(123456789L);
```

## 实际应用示例

```java
// 计算阶乘
public static BigInteger factorial(int n) {
    BigInteger result = BigInteger.ONE;
    for (int i = 2; i <= n; i++) {
        result = result.multiply(BigInteger.valueOf(i));
    }
    return result;
}
factorial(100); // 158 位数字
```

## BigInteger vs long

| 特性     | BigInteger         | long           |
| -------- | ------------------ | -------------- |
| 范围     | 任意精度           | -2^63 ~ 2^63-1 |
| 性能     | 慢                 | 快             |
| 运算符   | 方法调用           | + - \* / %     |
| 适用场景 | 超大整数、精确计算 | 一般整数运算   |

> 只有在 `long` 无法满足需求时才使用 `BigInteger`。

## 参考

- [Java 官方文档 - BigInteger](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigInteger.html)
