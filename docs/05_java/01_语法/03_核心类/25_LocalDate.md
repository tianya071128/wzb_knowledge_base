# LocalDate：本地日期

`java.time.LocalDate` 表示不带时区的日期，包含年、月、日。

## 特点

- **不可变**：线程安全
- **不包含时间和时区**：只表示日期
- **精度**：天

## 构造器说明

`LocalDate` 构造器私有，**不能 `new`**，通过静态工厂方法创建：

```java
LocalDate today = LocalDate.now();                 // 当前日期
LocalDate d1 = LocalDate.of(2024, 1, 15);          // 2024-01-15
LocalDate d2 = LocalDate.of(2024, Month.JANUARY, 15);
LocalDate d3 = LocalDate.parse("2024-01-15");      // 解析字符串
LocalDate d4 = LocalDate.ofYearDay(2024, 100);     // 一年中的第 100 天
```

## 实例方法

### 获取字段:`getYear()` / `getMonthValue()` / `getDayOfMonth()`

```java
public int getYear()
public int getMonthValue()
public int getDayOfMonth()
public Month getMonth()
public DayOfWeek getDayOfWeek()
public int getDayOfYear()
```

```java
LocalDate date = LocalDate.of(2024, 1, 15);
date.getYear();       // 2024
date.getMonthValue(); // 1
date.getDayOfMonth(); // 15
date.getDayOfWeek();  // MONDAY
```

### 月份/年份天数:`lengthOfMonth()` / `lengthOfYear()` / `isLeapYear()`

```java
public int lengthOfMonth()
public int lengthOfYear()
public boolean isLeapYear()
```

```java
date.lengthOfMonth(); // 31
date.isLeapYear();    // true
```

### 修改字段:`withYear(int)` / `withMonth(int)` / `withDayOfMonth(int)`

```java
public LocalDate withYear(int year)
public LocalDate withMonth(int month)
public LocalDate withDayOfMonth(int dayOfMonth)
```

返回新对象。

```java
date.withYear(2025);     // 2025-01-15
date.withDayOfMonth(20); // 2024-01-20
```

### 加减日期:`plusYears(long)` / `plusMonths(long)` / `plusWeeks(long)` / `plusDays(long)`

```java
public LocalDate plusYears(long years)
public LocalDate plusMonths(long months)
public LocalDate plusWeeks(long weeks)
public LocalDate plusDays(long days)
// 对应 minusXxx
```

```java
date.plusDays(10);  // 2024-01-25
date.minusYears(1); // 2023-01-15
```

### 比较:`isBefore(LocalDate)` / `isAfter(LocalDate)` / `compareTo(LocalDate)`

```java
public boolean isBefore(LocalDate other)
public boolean isAfter(LocalDate other)
public int compareTo(LocalDate other)
```

```java
LocalDate.of(2024, 1, 15).isBefore(LocalDate.of(2024, 6, 20)); // true
```

### 格式化:`format(DateTimeFormatter formatter)` / `toString()`

```java
public String format(DateTimeFormatter formatter)
public String toString()
```

```java
date.format(DateTimeFormatter.ofPattern("yyyy/MM/dd")); // "2024/01/15"
date.toString(); // "2024-01-15"
```

## 静态方法

### 获取当前日期:`now()`

```java
public static LocalDate now()
```

### 指定日期:`of(int year, int month, int dayOfMonth)`

```java
public static LocalDate of(int year, int month, int dayOfMonth)
public static LocalDate of(int year, Month month, int dayOfMonth)
```

### 解析字符串:`parse(CharSequence text)`

```java
public static LocalDate parse(CharSequence text)
public static LocalDate parse(CharSequence text, DateTimeFormatter formatter)
```

### 从时间戳创建:`ofInstant(Instant instant, ZoneId zone)`

```java
public static LocalDate ofInstant(Instant instant, ZoneId zone)
```

```java
LocalDate.ofInstant(Instant.now(), ZoneId.of("Asia/Shanghai"));
```

### 从一年中第几天创建:`ofYearDay(int year, int dayOfYear)`

```java
public static LocalDate ofYearDay(int year, int dayOfYear)
```

## 计算间隔

```java
LocalDate d1 = LocalDate.of(2024, 1, 15);
LocalDate d2 = LocalDate.of(2024, 6, 20);

Period period = Period.between(d1, d2);
period.getMonths(); // 5
period.getDays();   // 5

long days = ChronoUnit.DAYS.between(d1, d2); // 157
```

## 参考

- [Java 官方文档 - LocalDate](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/LocalDate.html)
