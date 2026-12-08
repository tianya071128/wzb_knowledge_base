# Comparator：比较器

`java.util.Comparator` 是一个函数式接口，用于定义对象之间的比较规则。

## 特点

- **函数式接口**：只有一个抽象方法 `compare`，可用 Lambda 实现
- **外部比较**：在类外部定义比较逻辑，无需修改类本身
- **灵活排序**：支持多种排序规则，可随时切换

## 接口定义

```java
@FunctionalInterface
public interface Comparator<T> {
    int compare(T o1, T o2);
}
```

- 返回**负数**：`o1 < o2`
- 返回**零**：`o1 == o2`
- 返回**正数**：`o1 > o2`

## 构造器说明

`Comparator` 是**函数式接口，没有构造器**，通过 Lambda、方法引用或静态工厂方法创建：

```java
Comparator<String> byLength = (a, b) -> a.length() - b.length(); // Lambda
Comparator<String> natural = String::compareTo;                  // 方法引用
Comparator<Student> byScore = Comparator.comparingInt(s -> s.score); // 工厂方法
```

## 实例方法

### 比较两个对象:`compare(T o1, T o2)`

```java
int compare(T o1, T o2)
```

唯一的抽象方法，必须实现。

```java
Comparator<String> comp = (a, b) -> a.length() - b.length();
comp.compare("abc", "de"); // 1
```

### 反转排序:`reversed()`

```java
default Comparator<T> reversed()
```

```java
names.sort(Comparator.<String>naturalOrder().reversed()); // 降序
students.sort(Comparator.comparingInt((Student s) -> s.score).reversed());
```

### 链式比较:`thenComparing(Comparator<? super T> other)`

```java
default Comparator<T> thenComparing(Comparator<? super T> other)
default Comparator<T> thenComparingInt(ToIntFunction<? super T> keyExtractor)
```

前一个比较相等时，用后一个比较。

```java
students.sort(Comparator.comparing((Student s) -> s.name)
    .thenComparingInt(s -> s.score));
```

## 静态方法

### 按属性比较:`comparing(Function<? super T, ? extends U> keyExtractor)`

```java
static <T, U extends Comparable<? super U>> Comparator<T> comparing(
    Function<? super T, ? extends U> keyExtractor)
```

```java
students.sort(Comparator.comparing(s -> s.name));
```

### 基本类型优化:`comparingInt(...)` / `comparingLong(...)` / `comparingDouble(...)`

```java
static <T> Comparator<T> comparingInt(ToIntFunction<? super T> keyExtractor)
```

避免自动装箱。

```java
students.sort(Comparator.comparingInt(s -> s.score));
```

### 自然顺序:`naturalOrder()`

```java
static <T extends Comparable<? super T>> Comparator<T> naturalOrder()
```

```java
list.sort(Comparator.naturalOrder()); // 升序
```

### 自然顺序反转:`reverseOrder()`

```java
static <T extends Comparable<? super T>> Comparator<T> reverseOrder()
```

```java
list.sort(Comparator.reverseOrder()); // 降序
```

### 空值处理:`nullsFirst(Comparator)` / `nullsLast(Comparator)`

```java
static <T> Comparator<T> nullsFirst(Comparator<? super T> comparator)
static <T> Comparator<T> nullsLast(Comparator<? super T> comparator)
```

```java
names.sort(Comparator.nullsFirst(String::compareTo)); // null 在前
names.sort(Comparator.nullsLast(String::compareTo));  // null 在后
```

## 与 Comparable 的区别

| 特性     | Comparator             | Comparable             |
| -------- | ---------------------- | ---------------------- |
| 包       | `java.util`            | `java.lang`            |
| 方法     | `compare(T o1, T o2)`  | `compareTo(T o)`       |
| 比较位置 | 类外部（外部比较器）   | 类内部（自然顺序）     |
| 灵活性   | 可定义多种比较规则     | 只有一种自然顺序       |
| 修改需求 | 无需修改被比较的类     | 需要修改类实现接口     |
| 使用场景 | 第三方类、多种排序规则 | 类有明确的默认排序规则 |

## 实际应用

```java
// 多字段排序
employees.sort(
    Comparator.comparing((Employee e) -> e.department)
        .thenComparing(Comparator.comparingInt((Employee e) -> e.salary).reversed())
        .thenComparing(e -> e.name)
);

// 配合 Stream
Optional<Student> top = students.stream()
    .max(Comparator.comparingInt(s -> s.score));

// 配合 TreeSet / TreeMap
Set<String> set = new TreeSet<>(Comparator.comparingInt(String::length));
Map<String, Integer> map = new TreeMap<>(Comparator.reverseOrder());
```

## 参考

- [Java 官方文档 - Comparator](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html)
