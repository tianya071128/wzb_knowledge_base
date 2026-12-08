# Period：日期间隔

`java.time.Period` 表示以年、月、日为单位的时间间隔。

## 特点

- **不可变**：线程安全
- **基于日期**：适用于 LocalDate 之间的计算
- **单位**：年、月、日

## 构造器说明

`Period` 构造器私有，**不能 `new`**，通过静态工厂方法创建：

```java
Period p1 = Period.of(2, 3, 15);   // 2年3月15天
Period p2 = Period.ofYears(2);     // 2年
Period p3 = Period.ofMonths(3);    // 3个月
Period p4 = Period.ofDays(15);     // 15天
Period p5 = Period.between(date1, date2); // 两个日期间隔
Period p6 = Period.parse("P2Y3M15D");     // 解析字符串
```

## 实例方法

### 获取字段:`getYears()` / `getMonths()` / `getDays()`

```java
public int getYears()
public int getMonths()
public int getDays()
```

```java
Period.of(2, 3, 15).getYears();  // 2
Period.of(2, 3, 15).getMonths(); // 3
Period.of(2, 3, 15).getDays();   // 15
```

### 判断:`isZero()` / `isNegative()`

```java
public boolean isZero()
public boolean isNegative()
```

### 加减:`plusYears(long)` / `plusMonths(long)` / `plusDays(long)`

```java
public Period plusYears(long years)
public Period plusMonths(long months)
public Period plusDays(long days)
// 对应 minusXxx
```

```java
period.plusYears(1); // 年数加 1
```

### 修改字段:`withYears(int)` / `withMonths(int)` / `withDays(int)`

```java
public Period withYears(int years)
public Period withMonths(int months)
public Period withDays(int days)
```

```java
period.withYears(5); // 替换年数
```

### 规范化:`normalized()`

```java
public Period normalized()
```

将月数规范到 0-11（年进位），天数不变。

## 静态方法

### 指定年月日:`of(int years, int months, int days)`

```java
public static Period of(int years, int months, int days)
```

### 单一单位:`ofYears(int)` / `ofMonths(int)` / `ofWeeks(int)` / `ofDays(int)`

```java
public static Period ofYears(int years)
public static Period ofMonths(int months)
public static Period ofWeeks(int weeks)
public static Period ofDays(int days)
```

```java
Period.ofWeeks(2); // 14天
```

### 计算两个日期间隔:`between(LocalDate startDate, LocalDate endDate)`

```java
public static Period between(LocalDate startDate, LocalDate endDate)
```

```java
Period.between(LocalDate.of(2024, 1, 15), LocalDate.of(2024, 6, 20)); // 5月5天
```

### 解析字符串:`parse(CharSequence text)`

```java
public static Period parse(CharSequence text)
```

```java
Period.parse("P2Y3M15D"); // 2年3月15天
```

## 使用示例

```java
LocalDate date = LocalDate.of(2024, 1, 15);
Period period = Period.of(2, 3, 15);

date.plus(period);  // 2026-04-30
date.minus(period); // 减去间隔

// 计算年龄
Period age = Period.between(LocalDate.of(1990, 5, 15), LocalDate.now());
System.out.println(age.getYears() + " 岁");
```

## 参考

- [Java 官方文档 - Period](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/Period.html)
