# Math：数学运算

`java.lang.Math` 是一个工具类，提供了常用的数学运算方法，所有方法都是静态方法。

## 特点

- **工具类**：所有方法都是静态方法，直接通过类名调用
- **final 类**：不能被继承
- **私有构造器**：不能创建实例

## 构造器

### 私有构造器:`Math()`

```java
private Math() {}
```

`Math` 是纯静态工具类，构造器私有，**不能也不需要创建实例**，所有功能通过类名调用。

## 常用常量

```java
Math.PI; // 3.141592653589793（圆周率）
Math.E;  // 2.718281828459045（自然对数底数）
```

## 实例方法

`Math` **没有实例方法**，所有方法都是静态方法。

## 静态方法

### 向上取整:`ceil(double a)`

```java
public static double ceil(double a)
```

```java
Math.ceil(3.2);  // 4.0
Math.ceil(-3.2); // -3.0
```

### 向下取整:`floor(double a)`

```java
public static double floor(double a)
```

```java
Math.floor(3.8);  // 3.0
Math.floor(-3.2); // -4.0
```

### 四舍五入:`round(double a)` / `round(float a)`

```java
public static long round(double a)
public static int round(float a)
```

```java
Math.round(3.5);  // 4（返回 long）
Math.round(3.5f); // 4（返回 int）
```

### 绝对值:`abs(...)`

```java
public static int abs(int a)
public static long abs(long a)
public static float abs(float a)
public static double abs(double a)
```

```java
Math.abs(-10);   // 10
Math.abs(-3.14); // 3.14
```

### 最大值:`max(...)` / `最小值:min(...)`

```java
public static int max(int a, int b)
public static double max(double a, double b)
// ... 多种类型重载
```

```java
Math.max(10, 20);     // 20
Math.min(3.14, 2.71); // 2.71
```

### 幂运算:`pow(double a, double b)`

```java
public static double pow(double a, double b)
```

```java
Math.pow(2, 3);   // 8.0
Math.pow(4, 0.5); // 2.0
```

### 平方根:`sqrt(double a)` / `立方根:cbrt(double a)`

```java
public static double sqrt(double a)
public static double cbrt(double a)
```

```java
Math.sqrt(16); // 4.0
Math.cbrt(27); // 3.0
```

### 自然对数:`log(double a)` / `常用对数:log10(double a)`

```java
public static double log(double a)
public static double log10(double a)
```

```java
Math.log(Math.E); // 1.0
Math.log10(100);  // 2.0
```

### 三角函数:sin/cos/tan/asin/acos/atan

```java
public static double sin(double a)
public static double cos(double a)
public static double tan(double a)
public static double asin(double a)
public static double acos(double a)
public static double atan(double a)
```

参数为弧度。

```java
Math.sin(Math.PI / 2); // 1.0
Math.cos(0);           // 1.0
Math.atan(1);          // π/4
```

### 角度弧度转换:`toRadians(double angdeg)` / `toDegrees(double angrad)`

```java
public static double toRadians(double angdeg)
public static double toDegrees(double angrad)
```

```java
Math.toRadians(180);   // π
Math.toDegrees(Math.PI); // 180.0
```

### 随机数:`random()`

```java
public static double random()
```

返回 `[0.0, 1.0)` 的随机数。更推荐 `Random` 或 `ThreadLocalRandom`。

```java
(int)(Math.random() * 10); // 0-9 随机整数
```

### 精确运算:addExact/subtractExact/multiplyExact

```java
public static int addExact(int x, int y)
public static int subtractExact(int x, int y)
public static int multiplyExact(int x, int y)
```

溢出时抛出 `ArithmeticException`，而非静默回绕。

```java
Math.addExact(Integer.MAX_VALUE, 1); // 抛 ArithmeticException
```

### 符号函数:`signum(double d)`

```java
public static double signum(double d)
```

```java
Math.signum(-10); // -1.0
Math.signum(0);   // 0.0
```

### 复制符号:`copySign(double magnitude, double sign)`

```java
public static double copySign(double magnitude, double sign)
```

```java
Math.copySign(3.0, -1.0); // -3.0
```

### 获取指数:`getExponent(double d)`

```java
public static int getExponent(double d)
```

```java
Math.getExponent(8.0); // 3（2^3 = 8）
```

### 相邻浮点数:nextAfter/nextUp/nextDown

```java
public static double nextAfter(double start, double direction)
public static double nextUp(double d)
public static double nextDown(double d)
```

```java
Math.nextUp(1.0); // 比 1.0 大的下一个 double
```

## Math vs StrictMath

| 特性     | Math                 | StrictMath         |
| -------- | -------------------- | ------------------ |
| 性能     | 可能更快（平台相关） | 跨平台一致         |
| 精度     | 平台相关             | 严格遵循算法       |
| 适用场景 | 一般计算             | 需要跨平台一致结果 |

## 参考

- [Java 官方文档 - Math](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html)
