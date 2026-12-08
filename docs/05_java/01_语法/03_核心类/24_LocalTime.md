# LocalTime：本地时间

`java.time.LocalTime` 表示不带时区的时间，包含时、分、秒和纳秒。

## 特点

- **不可变**：线程安全
- **不包含日期和时区**：只表示一天中的时间
- **精度**：纳秒级

## 构造器说明

`LocalTime` 构造器私有，**不能 `new`**，通过静态工厂方法创建：

```java
LocalTime now = LocalTime.now();              // 当前时间
LocalTime t1 = LocalTime.of(14, 30);          // 14:30
LocalTime t2 = LocalTime.of(14, 30, 45);      // 14:30:45
LocalTime t3 = LocalTime.parse("14:30:45");   // 解析字符串
```

常用常量：`LocalTime.MIDNIGHT`（00:00）、`LocalTime.NOON`（12:00）。

## 实例方法

### 获取字段:`getHour()` / `getMinute()` / `getSecond()` / `getNano()`

```java
public int getHour()
public int getMinute()
public int getSecond()
public int getNano()
```

```java
LocalTime time = LocalTime.of(14, 30, 45);
time.getHour();   // 14
time.getMinute(); // 30
time.getSecond(); // 45
```

### 转为一天中的秒/纳秒:`toSecondOfDay()` / `toNanoOfDay()`

```java
public int toSecondOfDay()
public long toNanoOfDay()
```

```java
time.toSecondOfDay(); // 52245
```

### 修改字段:`withHour(int)` / `withMinute(int)` / `withSecond(int)` / `withNano(int)`

```java
public LocalTime withHour(int hour)
public LocalTime withMinute(int minute)
```

返回新对象。

```java
time.withHour(10); // 10:30
```

### 加减时间:`plusHours(long)` / `plusMinutes(long)` / `minusHours(long)`

```java
public LocalTime plusHours(long hours)
public LocalTime plusMinutes(long minutes)
public LocalTime minusHours(long hours)
```

```java
time.plusHours(2);   // 16:30
time.minusHours(1);  // 13:30
```

### 比较:`isBefore(LocalTime)` / `isAfter(LocalTime)` / `compareTo(LocalTime)`

```java
public boolean isBefore(LocalTime other)
public boolean isAfter(LocalTime other)
public int compareTo(LocalTime other)
```

```java
LocalTime.of(14, 30).isBefore(LocalTime.of(15, 0)); // true
```

### 格式化:`format(DateTimeFormatter formatter)` / `toString()`

```java
public String format(DateTimeFormatter formatter)
public String toString()
```

```java
time.format(DateTimeFormatter.ofPattern("HH:mm")); // "14:30"
time.toString(); // "14:30:45"
```

## 静态方法

### 获取当前时间:`now()`

```java
public static LocalTime now()
```

### 指定时间:`of(int hour, int minute)`

```java
public static LocalTime of(int hour, int minute)
public static LocalTime of(int hour, int minute, int second)
public static LocalTime of(int hour, int minute, int second, int nanoOfSecond)
```

### 解析字符串:`parse(CharSequence text)`

```java
public static LocalTime parse(CharSequence text)
```

### 从秒/纳秒创建:`ofSecondOfDay(long)` / `ofNanoOfDay(long)`

```java
public static LocalTime ofSecondOfDay(long secondOfDay)
public static LocalTime ofNanoOfDay(long nanoOfDay)
```

```java
LocalTime.ofSecondOfDay(3600); // 01:00
```

## 参考

- [Java 官方文档 - LocalTime](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/LocalTime.html)
