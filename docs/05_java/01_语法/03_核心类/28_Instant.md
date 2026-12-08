# Instant：时间戳

`java.time.Instant` 表示时间线上的一个点，即 UTC 时间戳。

## 特点

- **不可变**：线程安全
- **基于 UTC**：与时区无关
- **精度**：纳秒级
- **用途**：记录事件发生的精确时刻

## 构造器说明

`Instant` 构造器私有，**不能 `new`**，通过静态工厂方法创建：

```java
Instant now = Instant.now();
Instant i1 = Instant.ofEpochSecond(1705305045);    // 秒级时间戳
Instant i2 = Instant.ofEpochMilli(1705305045000L); // 毫秒级时间戳
Instant i3 = Instant.parse("2024-01-15T06:30:45Z");
```

## 实例方法

### 获取时间戳:`getEpochSecond()` / `toEpochMilli()` / `getNano()`

```java
public long getEpochSecond()
public long toEpochMilli()
public int getNano()
```

```java
instant.getEpochSecond(); // 秒级时间戳
instant.toEpochMilli();   // 毫秒级时间戳
instant.getNano();        // 纳秒部分
```

### 加减:`plusSeconds(long)` / `plusMillis(long)` / `plusNanos(long)`

```java
public Instant plusSeconds(long seconds)
public Instant plusMillis(long millis)
public Instant plusNanos(long nanos)
// 对应 minusXxx
```

```java
instant.plusSeconds(60); // 加 60 秒
```

### 比较:`isBefore(Instant)` / `isAfter(Instant)`

```java
public boolean isBefore(Instant other)
public boolean isAfter(Instant other)
```

```java
instant1.isBefore(instant2); // true
```

### 附加时区:`atZone(ZoneId zone)` / `atOffset(ZoneOffset offset)`

```java
public ZonedDateTime atZone(ZoneId zone)
public OffsetDateTime atOffset(ZoneOffset offset)
```

```java
instant.atZone(ZoneId.of("Asia/Shanghai")); // 转为带时区时间
```

## 静态方法

### 获取当前时刻:`now()`

```java
public static Instant now()
```

### 从时间戳创建:`ofEpochSecond(long)` / `ofEpochMilli(long)`

```java
public static Instant ofEpochSecond(long epochSecond)
public static Instant ofEpochSecond(long epochSecond, long nanoAdjustment)
public static Instant ofEpochMilli(long epochMilli)
```

### 解析字符串:`parse(CharSequence text)`

```java
public static Instant parse(CharSequence text)
```

## 计算间隔

```java
Instant i1 = Instant.now();
Instant i2 = i1.plusSeconds(3600);

Duration duration = Duration.between(i1, i2);
duration.toHours(); // 1

long seconds = ChronoUnit.SECONDS.between(i1, i2); // 3600
```

## 与其他类型转换

```java
ZonedDateTime zdt = instant.atZone(ZoneId.of("Asia/Shanghai"));
LocalDateTime dt = LocalDateTime.ofInstant(instant, ZoneId.of("Asia/Shanghai"));
Date legacyDate = Date.from(instant); // 旧 API
```

## 参考

- [Java 官方文档 - Instant](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/Instant.html)
