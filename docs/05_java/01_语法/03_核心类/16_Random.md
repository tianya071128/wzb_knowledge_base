# Random：伪随机数

`java.util.Random` 是 Java 中的伪随机数生成器，基于线性同余算法生成随机数序列。

## 特点

- **伪随机**：使用算法生成，不是真正的随机
- **可重现**：使用相同种子会生成相同的随机数序列
- **线程安全**：多线程环境下性能较差
- **均匀分布**：生成的随机数在指定范围内均匀分布

## 构造器

### 默认种子:`Random()`

```java
public Random()
```

以当前时间相关值作为种子，每次运行结果不同。

```java
Random random = new Random();
```

### 指定种子:`Random(long seed)`

```java
public Random(long seed)
```

相同种子产生相同序列，便于测试复现。

```java
Random random = new Random(12345L);
```

## 实例方法

### 生成整数:`nextInt()` / `nextInt(int bound)`

```java
public int nextInt()
public int nextInt(int bound)
```

```java
Random random = new Random();
random.nextInt();     // 任意 int
random.nextInt(100);  // [0, 100)
// [min, max] 范围
int result = random.nextInt(20 - 10 + 1) + 10; // 10-20
```

### 生成长整数:`nextLong()`

```java
public long nextLong()
```

### 生成浮点数:`nextFloat()` / `nextDouble()`

```java
public float nextFloat()
public double nextDouble()
```

返回 `[0.0, 1.0)`。

```java
random.nextFloat();  // [0.0, 1.0)
random.nextDouble(); // [0.0, 1.0)
```

### 生成布尔值:`nextBoolean()`

```java
public boolean nextBoolean()
```

```java
random.nextBoolean(); // true 或 false（各 50%）
```

### 填充随机字节:`nextBytes(byte[] bytes)`

```java
public void nextBytes(byte[] bytes)
```

```java
byte[] bytes = new byte[16];
random.nextBytes(bytes);
```

### 高斯分布:`nextGaussian()`

```java
public double nextGaussian()
```

均值 0、标准差 1 的正态分布。

```java
double value = 100 + 15 * random.nextGaussian(); // 均值 100，标准差 15
```

### 重置种子:`setSeed(long seed)`

```java
public void setSeed(long seed)
```

```java
random.setSeed(12345L); // 重置后序列可复现
```

### 生成随机数流:`ints(...)` / `longs(...)` / `doubles(...)`

```java
public IntStream ints(long streamSize)
public IntStream ints(long streamSize, int randomNumberOrigin, int randomNumberBound)
public LongStream longs(long streamSize)
public DoubleStream doubles(long streamSize)
```

Java 8+。

```java
random.ints(10, 0, 100).forEach(System.out::println); // 10 个 [0,100)
random.doubles(5).forEach(System.out::println);       // 5 个随机 double
```

## 静态方法

`Random` **没有静态方法**，需先创建实例再调用。多线程场景推荐 `ThreadLocalRandom.current()`。

## 种子的作用

```java
Random r1 = new Random(12345);
Random r2 = new Random(12345);
System.out.println(r1.nextInt(100)); // 相同
System.out.println(r2.nextInt(100)); // 相同
```

## 实际应用示例

```java
// 生成数字验证码
public static String generateCode(int length) {
    Random random = new Random();
    StringBuilder sb = new StringBuilder();
    for (int i = 0; i < length; i++) {
        sb.append(random.nextInt(10));
    }
    return sb.toString();
}

// 随机抽取元素
public static <T> T randomElement(List<T> list) {
    return list.get(new Random().nextInt(list.size()));
}
```

## Random vs ThreadLocalRandom vs SecureRandom

| 类                  | 线程安全           | 性能 | 安全性     | 适用场景     |
| ------------------- | ------------------ | ---- | ---------- | ------------ |
| `Random`            | 是（但多线程竞争） | 一般 | 伪随机     | 单线程       |
| `ThreadLocalRandom` | 是（每线程独立）   | 快   | 伪随机     | 多线程       |
| `SecureRandom`      | 是                 | 慢   | 密码学安全 | 安全敏感场景 |

> 单线程用 `Random`，多线程用 `ThreadLocalRandom`，安全敏感场景用 `SecureRandom`。

## 参考

- [Java 官方文档 - Random](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Random.html)
