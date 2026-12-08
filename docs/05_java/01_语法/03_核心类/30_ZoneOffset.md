# ZoneOffset：时区偏移

`java.time.ZoneOffset` 表示与 UTC 的固定偏移量。

## 特点

- **不可变**：线程安全
- **固定偏移**：不包含夏令时等历史变化
- **格式**：`+HH:mm` 或 `-HH:mm`

## 构造器说明

`ZoneOffset` 构造器私有，**不能 `new`**，通过静态工厂方法或常量创建：

```java
ZoneOffset utc = ZoneOffset.UTC;                  // +00:00
ZoneOffset o1 = ZoneOffset.ofHours(8);            // +08:00
ZoneOffset o2 = ZoneOffset.ofHoursMinutes(5, 30); // +05:30
ZoneOffset o3 = ZoneOffset.of("+08:00");          // 解析字符串
```

## 实例方法

### 获取 ID:`getId()`

```java
public String getId()
```

```java
offset.getId(); // "+08:00"
```

### 获取总秒数:`getTotalSeconds()`

```java
public int getTotalSeconds()
```

```java
ZoneOffset.ofHours(8).getTotalSeconds(); // 28800
```

## 静态方法

### 指定小时偏移:`ofHours(int hours)`

```java
public static ZoneOffset ofHours(int hours)
```

```java
ZoneOffset.ofHours(8);  // +08:00
ZoneOffset.ofHours(-5); // -05:00
```

### 指定时分偏移:`ofHoursMinutes(int hours, int minutes)`

```java
public static ZoneOffset ofHoursMinutes(int hours, int minutes)
```

```java
ZoneOffset.ofHoursMinutes(5, 30); // +05:30（印度）
```

### 指定时分秒偏移:`ofHoursMinutesSeconds(int hours, int minutes, int seconds)`

```java
public static ZoneOffset ofHoursMinutesSeconds(int hours, int minutes, int seconds)
```

### 解析字符串:`of(String offsetId)`

```java
public static ZoneOffset of(String offsetId)
```

```java
ZoneOffset.of("+08:00");
ZoneOffset.of("Z"); // UTC
```

### 从总秒数创建:`ofTotalSeconds(int totalSeconds)`

```java
public static ZoneOffset ofTotalSeconds(int totalSeconds)
```

```java
ZoneOffset.ofTotalSeconds(8 * 3600); // +08:00
```

## 使用示例

```java
ZoneOffset offset = ZoneOffset.ofHours(8);
LocalDateTime dt = LocalDateTime.of(2024, 1, 15, 14, 30);

OffsetDateTime odt = dt.atOffset(offset); // 2024-01-15T14:30+08:00
Instant instant = dt.toInstant(offset);   // 转为时间戳
```

## ZoneOffset vs ZoneId

| 特性     | ZoneOffset | ZoneId          |
| -------- | ---------- | --------------- |
| 类型     | 固定偏移   | 时区规则        |
| 夏令时   | 不支持     | 支持            |
| 历史变化 | 不支持     | 支持            |
| 格式     | `+08:00`   | `Asia/Shanghai` |
| 适用场景 | 简单偏移   | 完整时区处理    |

> 中国无夏令时，两者效果相同；美国等有夏令时的地区必须用 `ZoneId`。

## 参考

- [Java 官方文档 - ZoneOffset](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/ZoneOffset.html)
