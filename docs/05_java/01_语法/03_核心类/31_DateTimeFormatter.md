# DateTimeFormatter：日期时间格式化器

`java.time.format.DateTimeFormatter` 用于格式化和解析日期时间。

## 特点

- **不可变**：线程安全
- **功能强大**：支持多种预定义格式和自定义模式
- **替代 SimpleDateFormat**：线程安全，无需担心并发问题

## 构造器说明

`DateTimeFormatter` 构造器私有，**不能 `new`**，通过静态工厂方法或预定义常量获取：

```java
DateTimeFormatter f1 = DateTimeFormatter.ofPattern("yyyy-MM-dd");
DateTimeFormatter f2 = DateTimeFormatter.ISO_LOCAL_DATE; // 预定义常量
```

## 实例方法

### 格式化:`format(TemporalAccessor temporal)`

```java
public String format(TemporalAccessor temporal)
```

```java
f1.format(LocalDate.of(2024, 1, 15)); // "2024-01-15"
```

### 解析:`parse(CharSequence text)`

```java
public TemporalAccessor parse(CharSequence text)
```

通常配合各日期类的 `parse(text, formatter)` 使用。

```java
LocalDate.parse("2024/01/15", DateTimeFormatter.ofPattern("yyyy/MM/dd"));
```

### 指定语言环境:`withLocale(Locale locale)`

```java
public DateTimeFormatter withLocale(Locale locale)
```

```java
f1.withLocale(Locale.CHINESE);
```

## 静态方法

### 自定义模式:`ofPattern(String pattern)`

```java
public static DateTimeFormatter ofPattern(String pattern)
public static DateTimeFormatter ofPattern(String pattern, Locale locale)
```

```java
DateTimeFormatter.ofPattern("yyyy/MM/dd HH:mm:ss");
DateTimeFormatter.ofPattern("yyyy年MM月dd日 HH时mm分ss秒");
```

## 预定义格式化器

```java
DateTimeFormatter.ISO_LOCAL_DATE;      // "2024-01-15"
DateTimeFormatter.ISO_LOCAL_TIME;      // "14:30:45"
DateTimeFormatter.ISO_LOCAL_DATE_TIME; // "2024-01-15T14:30:45"
DateTimeFormatter.ISO_ZONED_DATE_TIME; // 带时区
DateTimeFormatter.BASIC_ISO_DATE;      // "20240115"
DateTimeFormatter.RFC_1123_DATE_TIME;  // "Mon, 15 Jan 2024 14:30:45 GMT"
```

## 常用模式字母

| 字母 | 含义             | 示例                                  |
| ---- | ---------------- | ------------------------------------- |
| `y`  | 年               | `yyyy` → 2024                         |
| `M`  | 月               | `MM` → 01, `MMMM` → 一月              |
| `d`  | 日               | `dd` → 15                             |
| `H`  | 小时（24小时制） | `HH` → 14                             |
| `h`  | 小时（12小时制） | `hh` → 02                             |
| `m`  | 分钟             | `mm` → 30                             |
| `s`  | 秒               | `ss` → 45                             |
| `S`  | 纳秒             | `SSS` → 毫秒                          |
| `a`  | AM/PM            | `a` → 下午                            |
| `E`  | 星期             | `EEEE` → 星期一                       |
| `z`  | 时区名称         | `z` → CST                             |
| `Z`  | 时区偏移         | `Z` → +0800                           |
| `V`  | 时区 ID          | `VV` → Asia/Shanghai                  |

## 本地化

```java
DateTimeFormatter cn = DateTimeFormatter.ofPattern("yyyy年MM月dd日 EEEE", Locale.CHINESE);
DateTimeFormatter en = DateTimeFormatter.ofPattern("yyyy-MM-dd EEEE", Locale.ENGLISH);

dt.format(cn); // "2024年01月15日 星期一"
dt.format(en); // "2024-01-15 Monday"
```

## 参考

- [Java 官方文档 - DateTimeFormatter](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/format/DateTimeFormatter.html)
