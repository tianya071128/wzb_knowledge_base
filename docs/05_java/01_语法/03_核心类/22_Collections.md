# Collections：集合工具类

`java.util.Collections` 是一个工具类，提供了大量操作集合的静态方法。

## 特点

- **工具类**：所有方法都是静态方法
- **操作集合**：提供排序、搜索、同步、不可变集合等操作
- **不可实例化**：构造器是私有的

## 构造器

### 私有构造器:`Collections()`

```java
private Collections() {}
```

纯静态工具类，**不能创建实例**，所有功能通过类名调用。

## 实例方法

`Collections` **没有实例方法**，所有方法都是静态方法。

## 静态方法

### 排序:`sort(List<T> list)`

```java
static <T extends Comparable<? super T>> void sort(List<T> list)
static <T> void sort(List<T> list, Comparator<? super T> c)
```

```java
List<Integer> list = new ArrayList<>(List.of(3, 1, 4, 1, 5));
Collections.sort(list);                            // 升序
Collections.sort(list, Collections.reverseOrder()); // 降序
```

### 二分查找:`binarySearch(List<? extends T> list, T key)`

```java
static <T extends Comparable<? super T>> int binarySearch(List<? extends T> list, T key)
```

要求列表已排序，返回索引。

```java
Collections.binarySearch(List.of(1, 2, 3, 4, 5), 5); // 4
```

### 最大值:`max(Collection<? extends T> coll)` / `最小值:min(...)`

```java
static <T extends Object & Comparable<? super T>> T max(Collection<? extends T> coll)
static <T> T min(Collection<? extends T> coll)
```

```java
Collections.max(List.of(1, 2, 3)); // 3
Collections.min(List.of(1, 2, 3)); // 1
```

### 统计出现次数:`frequency(Collection<?> c, Object o)`

```java
static int frequency(Collection<?> c, Object o)
```

```java
Collections.frequency(List.of("a", "b", "a"), "a"); // 2
```

### 洗牌:`shuffle(List<?> list)`

```java
static void shuffle(List<?> list)
static void shuffle(List<?> list, Random rnd)
```

```java
Collections.shuffle(list);
Collections.shuffle(list, new Random(42)); // 可重现
```

### 旋转:`rotate(List<?> list, int distance)`

```java
static void rotate(List<?> list, int distance)
```

正数向右，负数向左。

```java
Collections.rotate(list, 2); // 向右旋转 2 位
```

### 交换:`swap(List<?> list, int i, int j)`

```java
static void swap(List<?> list, int i, int j)
```

```java
Collections.swap(list, 0, 4);
```

### 填充:`fill(List<? super T> list, T obj)`

```java
static <T> void fill(List<? super T> list, T obj)
```

```java
Collections.fill(list, "A"); // 全部替换为 A
```

### 复制:`copy(List<? super T> dest, List<? extends T> src)`

```java
static <T> void copy(List<? super T> dest, List<? extends T> src)
```

目标列表长度必须 >= 源列表长度。

```java
Collections.copy(dest, src);
```

### 批量添加:`addAll(Collection<? super T> c, T... elements)`

```java
static <T> boolean addAll(Collection<? super T> c, T... elements)
```

```java
Collections.addAll(list, "A", "B", "C");
```

### 判断无交集:`disjoint(Collection<?> c1, Collection<?> c2)`

```java
static boolean disjoint(Collection<?> c1, Collection<?> c2)
```

```java
Collections.disjoint(List.of(1, 2), List.of(3, 4)); // true
```

### 逆序比较器:`reverseOrder()`

```java
static <T> Comparator<T> reverseOrder()
```

```java
Collections.sort(list, Collections.reverseOrder());
```

### 不可变视图:`unmodifiableList(List)` / `unmodifiableSet(Set)` / `unmodifiableMap(Map)`

```java
static <T> List<T> unmodifiableList(List<? extends T> list)
static <T> Set<T> unmodifiableSet(Set<? extends T> s)
static <K, V> Map<K, V> unmodifiableMap(Map<? extends K, ? extends V> m)
```

```java
List<String> immutable = Collections.unmodifiableList(list);
// immutable.add("D"); // UnsupportedOperationException
```

> Java 9+ 推荐直接用 `List.of()`、`Set.of()`、`Map.of()`。

### 同步视图:`synchronizedList(List)` / `synchronizedSet(Set)` / `synchronizedMap(Map)`

```java
static <T> List<T> synchronizedList(List<T> list)
static <T> Set<T> synchronizedSet(Set<T> s)
static <K, V> Map<K, V> synchronizedMap(Map<K, V> m)
```

```java
List<String> syncList = Collections.synchronizedList(new ArrayList<>());
// 迭代时需手动同步
synchronized (syncList) {
    for (String item : syncList) System.out.println(item);
}
```

> 多线程推荐 `ConcurrentHashMap`、`CopyOnWriteArrayList` 等并发集合。

### 单元素集合:`singletonList(T o)` / `singleton(T o)` / `singletonMap(K key, V value)`

```java
static <T> List<T> singletonList(T o)
static <T> Set<T> singleton(T o)
static <K, V> Map<K, V> singletonMap(K key, V value)
```

```java
Collections.singletonList("A");     // [A]
Collections.singleton("A");         // [A]
Collections.singletonMap("A", 1);   // {A=1}
```

### 空集合:`emptyList()` / `emptySet()` / `emptyMap()`

```java
static <T> List<T> emptyList()
static <T> Set<T> emptySet()
static <K, V> Map<K, V> emptyMap()
```

常用于方法返回值，避免返回 null。

```java
return Collections.emptyList();
```

## Collections vs Collection

| 特性   | Collections      | Collection       |
| ------ | ---------------- | ---------------- |
| 类型   | 工具类           | 接口             |
| 作用   | 提供集合操作方法 | 集合框架的根接口 |
| 方法   | 静态方法         | 实例方法         |

## 参考

- [Java 官方文档 - Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html)
