# LocalDateTime：本地日期时间

`java.time.LocalDateTime` 表示不带时区的日期时间，包含年、月、日、时、分、秒和纳秒。

## 特点

- **不可变**：线程安全
- **不包含时区**：只表示日期和时间
- **精度**：纳秒级

## 构造器说明

`LocalDateTime` 构造器私有，**不能 `new`**，通过静态工厂方法创建：

```java
LocalDateTime now = LocalDateTime.now();
LocalDateTime dt1 = LocalDateTime.of(2024, 1, 15, 14, 30);
LocalDateTime dt2 = LocalDateTime.of(date, time); // 组合 LocalDate + LocalTime
LocalDateTime dt3 = LocalDateTime.parse("2024-01-15T14:30:45");
```

## 实例方法

### 获取日期字段:`getYear()` / `getMonthValue()` / `getDayOfMonth()`

```java
public int getYear()
public int getMonthValue()
public int getDayOfMonth()
public DayOfWeek getDayOfWeek()
```

```java
dt.getYear();       // 2024
dt.getDayOfMonth(); // 15
```

### 获取时间字段:`getHour()` / `getMinute()` / `getSecond()` / `getNano()`

```java
public int getHour()
public int getMinute()
public int getSecond()
public int getNano()
```

```java
dt.getHour();   // 14
dt.getMinute(); // 30
```

### 拆分日期时间:`toLocalDate()` / `toLocalTime()`

```java
public LocalDate toLocalDate()
public LocalTime toLocalTime()
```

```java
dt.toLocalDate(); // 2024-01-15
dt.toLocalTime(); // 14:30:45
```

### 修改字段:`withYear(int)` / `withHour(int)`

```java
public LocalDateTime withYear(int year)
public LocalDateTime withHour(int hour)
// withMonth/withDayOfMonth/withMinute/withSecond 等
```

```java
dt.withYear(2025); // 2025-01-15T14:30
dt.withHour(10);   // 2024-01-15T10:30
```

### 加减:`plusDays(long)` / `plusHours(long)` / `minusXxx(...)`

```java
public LocalDateTime plusDays(long days)
public LocalDateTime plusHours(long hours)
// plusYears/plusMonths/plusMinutes 及对应 minus
```

```java
dt.plusDays(10);  // 2024-01-25T14:30
dt.plusHours(2);  // 2024-01-15T16:30
```

### 比较:`isBefore(LocalDateTime)` / `isAfter(LocalDateTime)`

```java
public boolean isBefore(LocalDateTime other)
public boolean isAfter(LocalDateTime other)
```

### 附加时区:`atZone(ZoneId zone)`

```java
public ZonedDateTime atZone(ZoneId zone)
```

```java
dt.atZone(ZoneId.of("Asia/Shanghai")); // 带时区
```

### 转为时间戳:`toInstant(ZoneOffset offset)`

```java
public Instant toInstant(ZoneOffset offset)
```

```java
long ts = dt.toInstant(ZoneOffset.ofHours(8)).toEpochMilli();
```

### 格式化:`format(DateTimeFormatter formatter)` / `toString()`

```java
public String format(DateTimeFormatter formatter)
public String toString()
```

```java
dt.format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")); // "2024-01-15 14:30:45"
```

## 静态方法

### 获取当前日期时间:`now()`

```java
public static LocalDateTime now()
```

### 指定日期时间:`of(...)`

```java
public static LocalDateTime of(int year, int month, int day, int hour, int minute)
public static LocalDateTime of(LocalDate date, LocalTime time)
```

### 解析字符串:`parse(CharSequence text)`

```java
public static LocalDateTime parse(CharSequence text)
public static LocalDateTime parse(CharSequence text, DateTimeFormatter formatter)
```

### 从时间戳创建:`ofInstant(Instant instant, ZoneId zone)`

```java
public static LocalDateTime ofInstant(Instant instant, ZoneId zone)
```

## 参考

- [Java 官方文档 - LocalDateTime](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/LocalDateTime.html)
