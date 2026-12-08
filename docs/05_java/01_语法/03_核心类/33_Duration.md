# Duration：时间间隔

`java.time.Duration` 表示以时、分、秒、纳秒为单位的时间间隔。

## 特点

- **不可变**：线程安全
- **基于时间**：适用于 Instant、LocalTime、LocalDateTime 之间的计算
- **单位**：秒、纳秒（内部存储）

## 构造器说明

`Duration` 构造器私有，**不能 `new`**，通过静态工厂方法创建：

```java
Duration d1 = Duration.ofSeconds(3600);   // 1小时
Duration d2 = Duration.ofMinutes(30);     // 30分钟
Duration d3 = Duration.ofHours(2);        // 2小时
Duration d4 = Duration.between(t1, t2);   // 两个时间点间隔
Duration d5 = Duration.parse("PT1H30M");  // 解析字符串
```

## 实例方法

### 获取秒和纳秒:`getSeconds()` / `getNano()`

```java
public long getSeconds()
public int getNano()
```

```java
duration.getSeconds(); // 总秒数
duration.getNano();    // 纳秒部分
```

### 转为各单位:`toDays()` / `toHours()` / `toMinutes()` / `toMillis()` / `toNanos()`

```java
public long toDays()
public long toHours()
public long toMinutes()
public long toMillis()
public long toNanos()
```

```java
Duration.ofSeconds(3661).toHours();   // 1
Duration.ofSeconds(3661).toMinutes(); // 61
```

### 获取各部分:`toHoursPart()` / `toMinutesPart()` / `toSecondsPart()`

```java
public int toHoursPart()   // Java 9+
public int toMinutesPart()
public int toSecondsPart()
public int toNanosPart()
```

```java
Duration.ofSeconds(3661).toHoursPart();   // 1
Duration.ofSeconds(3661).toMinutesPart(); // 1
```

### 判断:`isZero()` / `isNegative()`

```java
public boolean isZero()
public boolean isNegative()
```

### 加减:`plusHours(long)` / `plusMinutes(long)` / `plusSeconds(long)`

```java
public Duration plusHours(long hours)
public Duration plusMinutes(long minutes)
public Duration plusSeconds(long seconds)
// 对应 minusXxx
```

```java
duration.plusMinutes(30);
```

### 乘除:`multipliedBy(long)` / `dividedBy(long)`

```java
public Duration multipliedBy(long multiplicand)
public Duration dividedBy(long divisor)
```

```java
duration.multipliedBy(2); // 翻倍
duration.dividedBy(2);    // 减半
```

### 修改:`withSeconds(long)` / `withNanos(long)`

```java
public Duration withSeconds(long seconds)
public Duration withNanos(long nanoOfSecond)
```

## 静态方法

### 指定秒:`ofSeconds(long seconds)`

```java
public static Duration ofSeconds(long seconds)
public static Duration ofSeconds(long seconds, long nanoAdjustment)
```

### 其他单位:`ofMillis(long)` / `ofNanos(long)` / `ofMinutes(long)` / `ofHours(long)` / `ofDays(long)`

```java
public static Duration ofMillis(long millis)
public static Duration ofNanos(long nanos)
public static Duration ofMinutes(long minutes)
public static Duration ofHours(long hours)
public static Duration ofDays(long days)
```

### 计算两个时间点间隔:`between(Temporal start, Temporal end)`

```java
public static Duration between(Temporal startInclusive, Temporal endExclusive)
```

```java
Duration.between(Instant.now(), instant.plusSeconds(3600)); // 1小时
Duration.between(LocalTime.of(10, 0), LocalTime.of(14, 30)); // 4小时30分
```

### 解析字符串:`parse(CharSequence text)`

```java
public static Duration parse(CharSequence text)
```

```java
Duration.parse("PT1H30M"); // 1小时30分钟
Duration.parse("P1DT12H"); // 1天12小时
```

## 使用示例

```java
LocalTime time = LocalTime.of(10, 0);
Duration duration = Duration.ofHours(2);

time.plus(duration);  // 12:00
time.minus(duration); // 08:00

// 计算工作时长
Duration work = Duration.between(LocalTime.of(9, 0), LocalTime.of(17, 30));
System.out.println(work.toHours() + " 小时 " + work.toMinutesPart() + " 分钟"); // 8 小时 30 分钟
```

## Period vs Duration

| 特性     | Period        | Duration                          |
| -------- | ------------- | --------------------------------- |
| 单位     | 年、月、日    | 秒、纳秒                          |
| 适用类型 | LocalDate     | Instant、LocalTime、LocalDateTime |
| 夏令时   | 考虑          | 不考虑                            |

> 日期间隔用 `Period`，时间间隔用 `Duration`。

## 参考

- [Java 官方文档 - Duration](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/Duration.html)
