# ThreadLocalRandom：多线程伪随机数

`java.util.concurrent.ThreadLocalRandom` 是 Java 7 引入的随机数生成器，专为多线程环境设计。

## 特点

- **线程本地**：每个线程有独立的随机数生成器，避免竞争
- **高性能**：比 `Random` 在多线程环境下快得多
- **伪随机**：使用算法生成，不是真正的随机
- **不可创建实例**：只能通过 `current()` 获取实例

## 构造器

### 受保护构造器:`ThreadLocalRandom()`

```java
protected ThreadLocalRandom()
```

构造器受保护且内部限制实例化，**不能通过 `new` 创建**，必须使用静态方法 `current()` 获取当前线程的实例。

## 实例方法

### 生成整数:`nextInt()` / `nextInt(int bound)` / `nextInt(int origin, int bound)`

```java
public int nextInt()
public int nextInt(int bound)
public int nextInt(int origin, int bound)
```

```java
ThreadLocalRandom random = ThreadLocalRandom.current();
random.nextInt();        // 任意 int
random.nextInt(100);     // [0, 100)
random.nextInt(10, 20);  // [10, 20)
```

### 生成长整数:`nextLong(...)`

```java
public long nextLong()
public long nextLong(long bound)
public long nextLong(long origin, long bound)
```

```java
random.nextLong(10, 20); // [10, 20)
```

### 生成浮点数:`nextFloat()` / `nextDouble(...)`

```java
public float nextFloat()
public double nextDouble()
public double nextDouble(double bound)
public double nextDouble(double origin, double bound)
```

```java
random.nextDouble();          // [0.0, 1.0)
random.nextDouble(1.0, 10.0); // [1.0, 10.0)
```

### 生成布尔值:`nextBoolean()`

```java
public boolean nextBoolean()
```

### 高斯分布:`nextGaussian()`

```java
public double nextGaussian()
```

### 生成随机数流:`ints(...)` / `longs(...)` / `doubles(...)`

```java
public IntStream ints(long streamSize)
public IntStream ints(long streamSize, int origin, int bound)
public DoubleStream doubles(long streamSize)
```

```java
random.ints(10, 0, 100).forEach(System.out::println);
```

## 静态方法

### 获取当前线程实例:`current()`

```java
public static ThreadLocalRandom current()
```

唯一的获取入口，返回当前线程专属的实例。

```java
ThreadLocalRandom random = ThreadLocalRandom.current();
```

## 实际应用示例

```java
// 多线程环境（推荐）
ExecutorService executor = Executors.newFixedThreadPool(10);
for (int i = 0; i < 100; i++) {
    executor.submit(() -> {
        int r = ThreadLocalRandom.current().nextInt(100); // 无竞争
    });
}

// 生成 [min, max] 随机整数
public static int randomInt(int min, int max) {
    return ThreadLocalRandom.current().nextInt(min, max + 1);
}
```

## ThreadLocalRandom vs Random

| 特性     | ThreadLocalRandom | Random                 |
| -------- | ----------------- | ---------------------- |
| 线程安全 | 是（每线程独立）  | 是（但多线程竞争）     |
| 性能     | 快（无竞争）      | 多线程下慢（CAS 竞争） |
| 创建方式 | `current()`       | `new Random()`         |
| 可重现性 | 不支持种子        | 支持种子               |
| 适用场景 | 多线程            | 单线程                 |

> 多线程环境下优先使用 `ThreadLocalRandom`。

## 参考

- [Java 官方文档 - ThreadLocalRandom](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadLocalRandom.html)
