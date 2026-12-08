# ZonedDateTime：带时区的日期时间

`java.time.ZonedDateTime` 表示带时区的日期时间。

## 特点

- **不可变**：线程安全
- **包含时区**：可以处理时区转换
- **处理夏令时**：自动处理夏令时变化

## 构造器说明

`ZonedDateTime` 构造器私有，**不能 `new`**，通过静态工厂方法创建：

```java
ZonedDateTime now = ZonedDateTime.now();                       // 系统默认时区
ZonedDateTime ny = ZonedDateTime.now(ZoneId.of("America/New_York"));
ZonedDateTime zdt = LocalDateTime.of(2024, 1, 15, 14, 30)
    .atZone(ZoneId.of("Asia/Shanghai"));
ZonedDateTime parsed = ZonedDateTime.parse("2024-01-15T14:30:45+08:00[Asia/Shanghai]");
```

## 实例方法

### 获取日期时间字段:`getYear()` / `getHour()`

```java
public int getYear()
public int getMonthValue()
public int getDayOfMonth()
public int getHour()
public int getMinute()
```

```java
zdt.getYear(); // 2024
zdt.getHour(); // 14
```

### 获取时区信息:`getZone()` / `getOffset()`

```java
public ZoneId getZone()
public ZoneOffset getOffset()
```

```java
zdt.getZone();   // Asia/Shanghai
zdt.getOffset(); // +08:00
```

### 时区转换（同一时刻）:`withZoneSameInstant(ZoneId zone)`

```java
public ZonedDateTime withZoneSameInstant(ZoneId zone)
```

保持时刻不变，转换到目标时区的本地时间。

```java
shanghai.withZoneSameInstant(ZoneId.of("America/New_York")); // 纽约时间
```

### 时区转换（同一本地时间）:`withZoneSameLocal(ZoneId zone)`

```java
public ZonedDateTime withZoneSameLocal(ZoneId zone)
```

保持本地时间不变，仅替换时区。

```java
shanghai.withZoneSameLocal(ZoneId.of("America/New_York")); // 14:30 纽约
```

### 修改与加减:`withYear(int)` / `plusDays(long)` / `plusHours(long)`

```java
public ZonedDateTime withYear(int year)
public ZonedDateTime plusDays(long days)
public ZonedDateTime plusHours(long hours)
```

```java
zdt.plusDays(10); // 2024-01-25T14:30+08:00
```

### 转为其他类型:`toLocalDate()` / `toLocalTime()` / `toLocalDateTime()` / `toInstant()`

```java
public LocalDate toLocalDate()
public LocalTime toLocalTime()
public LocalDateTime toLocalDateTime()
public Instant toInstant()
public OffsetDateTime toOffsetDateTime()
```

```java
zdt.toLocalDateTime(); // 去掉时区
zdt.toInstant();       // UTC 时间戳
long ts = zdt.toInstant().toEpochMilli();
```

### 格式化:`format(DateTimeFormatter formatter)` / `toString()`

```java
public String format(DateTimeFormatter formatter)
public String toString()
```

```java
zdt.format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss VV"));
// "2024-01-15 14:30:45 Asia/Shanghai"
```

## 静态方法

### 获取当前时间:`now()` / `now(ZoneId zone)`

```java
public static ZonedDateTime now()
public static ZonedDateTime now(ZoneId zone)
```

### 指定完整信息:`of(...)`

```java
public static ZonedDateTime of(int year, int month, int day,
    int hour, int minute, int second, int nano, ZoneId zone)
public static ZonedDateTime of(LocalDateTime localDateTime, ZoneId zone)
```

### 解析字符串:`parse(CharSequence text)`

```java
public static ZonedDateTime parse(CharSequence text)
```

## 参考

- [Java 官方文档 - ZonedDateTime](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/ZonedDateTime.html)
