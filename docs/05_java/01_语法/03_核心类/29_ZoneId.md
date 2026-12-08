# ZoneId：时区 ID

`java.time.ZoneId` 表示时区 ID，如 `Asia/Shanghai`、`America/New_York`。

## 特点

- **不可变**：线程安全
- **包含时区规则**：包括夏令时等历史变化
- **格式**：`区域/城市`，如 `Asia/Shanghai`

## 构造器说明

`ZoneId` 是抽象类，构造器受保护，**不能直接 `new`**，通过静态工厂方法创建：

```java
ZoneId systemZone = ZoneId.systemDefault();      // 系统默认时区
ZoneId shanghai = ZoneId.of("Asia/Shanghai");    // 指定时区
ZoneId utc8 = ZoneId.ofOffset("UTC", ZoneOffset.ofHours(8)); // UTC+08:00
```

## 实例方法

### 获取 ID:`getId()`

```java
public String getId()
```

```java
zone.getId(); // "Asia/Shanghai"
```

### 获取时区规则:`getRules()`

```java
public ZoneRules getRules()
```

包含夏令时等偏移规则。

### 规范化:`normalized()`

```java
public ZoneId normalized()
```

如果是固定偏移，返回 `ZoneOffset`。

## 静态方法

### 系统默认时区:`systemDefault()`

```java
public static ZoneId systemDefault()
```

### 指定时区:`of(String zoneId)`

```java
public static ZoneId of(String zoneId)
```

```java
ZoneId.of("America/New_York");
ZoneId.of("Europe/London");
```

### 从偏移创建:`ofOffset(String prefix, ZoneOffset offset)`

```java
public static ZoneId ofOffset(String prefix, ZoneOffset offset)
```

```java
ZoneId.ofOffset("UTC", ZoneOffset.ofHours(8)); // UTC+08:00
```

### 获取所有可用时区:`getAvailableZoneIds()`

```java
public static Set<String> getAvailableZoneIds()
```

```java
ZoneId.getAvailableZoneIds().stream()
    .filter(z -> z.contains("Asia"))
    .sorted()
    .forEach(System.out::println);
```

## 常用时区

| 时区 ID               | 说明           | UTC 偏移      |
| --------------------- | -------------- | ------------- |
| `Asia/Shanghai`       | 中国标准时间   | +08:00        |
| `Asia/Tokyo`          | 日本标准时间   | +09:00        |
| `Asia/Kolkata`        | 印度标准时间   | +05:30        |
| `Europe/London`       | 英国时间       | +00:00/+01:00 |
| `America/New_York`    | 美国东部时间   | -05:00/-04:00 |
| `America/Los_Angeles` | 美国太平洋时间 | -08:00/-07:00 |
| `UTC`                 | 协调世界时     | +00:00        |

## 使用示例

```java
ZoneId zone = ZoneId.of("Asia/Shanghai");
ZonedDateTime zdt = LocalDateTime.of(2024, 1, 15, 14, 30).atZone(zone);

// 时区转换
ZonedDateTime ny = ZonedDateTime.now(zone)
    .withZoneSameInstant(ZoneId.of("America/New_York"));
```

## 参考

- [Java 官方文档 - ZoneId](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/ZoneId.html)
