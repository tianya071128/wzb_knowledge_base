# Collectors：Stream 收集器

`java.util.stream.Collectors` 是 Stream API 的收集器工具类，提供将 Stream 元素收集到各种数据结构的静态方法，通常与 `Stream.collect()` 配合使用。

## 特点

- **工具类**：所有方法都是静态方法
- **Stream 终端操作**：将元素收集到集合或其他结构
- **不可实例化**：构造器私有

## 构造器

### 私有构造器:`Collectors()`

```java
private Collectors() {}
```

纯静态工具类，**不能创建实例**，所有功能通过类名调用。

## 实例方法

`Collectors` **没有实例方法**，所有方法都是静态方法。

## 静态方法

### 收集为 List:`toList()`

```java
static <T> Collector<T, ?, List<T>> toList()
```

```java
List<String> result = Stream.of("Alice", "Bob").collect(Collectors.toList());
List<Integer> evens = Stream.of(1, 2, 3, 4).filter(n -> n % 2 == 0)
    .collect(Collectors.toList()); // [2, 4]
// Java 16+ 简化：stream.toList()（返回不可变 List）
```

### 收集为 Set:`toSet()`

```java
static <T> Collector<T, ?, Set<T>> toSet()
```

自动去重。

```java
Set<String> set = Stream.of("A", "B", "A").collect(Collectors.toSet()); // {A, B}
```

### 收集为指定集合:`toCollection(Supplier<C> collectionFactory)`

```java
static <T, C extends Collection<T>> Collector<T, ?, C> toCollection(Supplier<C> collectionFactory)
```

```java
TreeSet<String> treeSet = Stream.of("Charlie", "Alice", "Bob")
    .collect(Collectors.toCollection(TreeSet::new)); // 自动排序
LinkedList<String> linked = Stream.of("A", "B")
    .collect(Collectors.toCollection(LinkedList::new));
```

### 收集为 Map:`toMap(...)`

```java
static <T, K, U> Collector<T, ?, Map<K, U>> toMap(
    Function<? super T, ? extends K> keyMapper,
    Function<? super T, ? extends U> valueMapper)
static <T, K, U> Collector<T, ?, Map<K, U>> toMap(
    Function<? super T, ? extends K> keyMapper,
    Function<? super T, ? extends U> valueMapper,
    BinaryOperator<U> mergeFunction)
```

`mergeFunction` 处理键冲突，否则重复键抛 `IllegalStateException`。

```java
// 姓名 -> 年龄
Map<String, Integer> map = users.stream()
    .collect(Collectors.toMap(User::getName, User::getAge));

// 姓名 -> 对象本身
Map<String, User> userMap = users.stream()
    .collect(Collectors.toMap(User::getName, Function.identity()));

// 键冲突保留最新
Map<String, Integer> latest = scores.stream()
    .collect(Collectors.toMap(Score::getName, Score::getScore, (old, nw) -> nw));

// 指定 TreeMap
TreeMap<String, Integer> sorted = users.stream()
    .collect(Collectors.toMap(User::getName, User::getAge, (a, b) -> a, TreeMap::new));
```

### 不可变 List:`toUnmodifiableList()`

```java
static <T> Collector<T, ?, List<T>> toUnmodifiableList() // Java 10+
```

```java
List<String> list = Stream.of("A", "B").collect(Collectors.toUnmodifiableList());
// list.add("C"); // UnsupportedOperationException
```

### 不可变 Set:`toUnmodifiableSet()`

```java
static <T> Collector<T, ?, Set<T>> toUnmodifiableSet() // Java 10+
```

### 不可变 Map:`toUnmodifiableMap(...)`

```java
static <T, K, U> Collector<T, ?, Map<K, U>> toUnmodifiableMap(
    Function<? super T, ? extends K> keyMapper,
    Function<? super T, ? extends U> valueMapper) // Java 10+
```

### 字符串连接:`joining(...)`

```java
static Collector<CharSequence, ?, String> joining(CharSequence delimiter)
static Collector<CharSequence, ?, String> joining(
    CharSequence delimiter, CharSequence prefix, CharSequence suffix)
```

```java
String joined = names.stream().collect(Collectors.joining(", ")); // "Alice, Bob"
String formatted = names.stream().collect(Collectors.joining(", ", "[", "]")); // "[Alice, Bob]"
```

### 计数:`counting()`

```java
static <T> Collector<T, ?, Long> counting()
```

```java
long count = numbers.stream().collect(Collectors.counting()); // 等价 stream.count()
```

### 求和:`summingInt(...)` / `summingLong(...)` / `summingDouble(...)`

```java
static <T> Collector<T, ?, Integer> summingInt(ToIntFunction<? super T> mapper)
```

```java
int totalAge = users.stream().collect(Collectors.summingInt(User::getAge)); // 75
```

### 平均值:`averagingInt(...)` / `averagingLong(...)` / `averagingDouble(...)`

```java
static <T> Collector<T, ?, Double> averagingInt(ToIntFunction<? super T> mapper)
```

```java
double avgAge = users.stream().collect(Collectors.averagingInt(User::getAge)); // 25.0
```

### 最大值:`maxBy(Comparator)` / `最小值:minBy(Comparator)`

```java
static <T> Collector<T, ?, Optional<T>> maxBy(Comparator<? super T> comparator)
static <T> Collector<T, ?, Optional<T>> minBy(Comparator<? super T> comparator)
```

```java
Optional<User> oldest = users.stream()
    .collect(Collectors.maxBy(Comparator.comparingInt(User::getAge)));
```

### 分组:`groupingBy(...)`

```java
static <T, K> Collector<T, ?, Map<K, List<T>>> groupingBy(
    Function<? super T, ? extends K> classifier)
static <T, K, A, D> Collector<T, ?, Map<K, D>> groupingBy(
    Function<? super T, ? extends K> classifier,
    Collector<? super T, A, D> downstream)
```

```java
// 按部门分组
Map<String, List<User>> byDept = users.stream()
    .collect(Collectors.groupingBy(User::getDepartment));

// 分组后计数
Map<String, Long> countByDept = users.stream()
    .collect(Collectors.groupingBy(User::getDepartment, Collectors.counting()));

// 多级分组
Map<String, Map<Integer, List<User>>> multi = users.stream()
    .collect(Collectors.groupingBy(User::getDepartment,
        Collectors.groupingBy(User::getAge)));
```

### 分区:`partitioningBy(...)`

```java
static <T> Collector<T, ?, Map<Boolean, List<T>>> partitioningBy(
    Predicate<? super T> predicate)
static <T, A, D> Collector<T, ?, Map<Boolean, D>> partitioningBy(
    Predicate<? super T> predicate, Collector<? super T, A, D> downstream)
```

按条件分为 true/false 两组。

```java
Map<Boolean, List<User>> part = users.stream()
    .collect(Collectors.partitioningBy(u -> u.getAge() > 20));

Map<Boolean, Long> countPart = users.stream()
    .collect(Collectors.partitioningBy(u -> u.getAge() > 20, Collectors.counting()));
```

## 方法速查表

| 分类 | 方法 | 说明 |
| --- | --- | --- |
| 收集为集合 | `toList` / `toSet` / `toCollection` | List / Set / 指定集合 |
| 收集为 Map | `toMap` | 键值映射 |
| 不可变集合 | `toUnmodifiableList/Set/Map` | Java 10+ |
| 字符串 | `joining` | 连接 |
| 统计 | `counting` / `summing*` / `averaging*` / `maxBy` / `minBy` | 计数/求和/均值/极值 |
| 分组分区 | `groupingBy` / `partitioningBy` | 分组 / 二分区 |

## 参考

- [Java 官方文档 - Collectors](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html)
