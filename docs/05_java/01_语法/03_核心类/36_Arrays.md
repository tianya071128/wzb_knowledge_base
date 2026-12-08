# Arrays

`java.util.Arrays` 是 Java 提供的数组工具类，包含排序、搜索、比较、填充等数组操作方法。

## 构造器

### 私有构造器:`Arrays()`

```java
private Arrays() {}
```

纯静态工具类，**不能创建实例**，所有功能通过类名调用。

## 实例方法

`Arrays` **没有实例方法**，所有方法都是静态方法。

## 静态方法

### 排序:`sort(...)`

```java
static void sort(int[] a)
static void sort(int[] a, int fromIndex, int toIndex)
static <T> void sort(T[] a, Comparator<? super T> c)
```

```java
int[] numbers = {5, 2, 8, 1, 9};
Arrays.sort(numbers); // [1, 2, 5, 8, 9]
Arrays.sort(numbers, 1, 4); // 指定范围排序

Integer[] nums = {5, 2, 8};
Arrays.sort(nums, Comparator.reverseOrder()); // 降序
```

> 基本类型数组不支持自定义排序，需用包装类型数组。

### 并行排序:`parallelSort(...)`

```java
static void parallelSort(int[] a) // Java 8+
```

利用多核 CPU，大数据量时更快。

```java
Arrays.parallelSort(largeArray);
```

### 二分查找:`binarySearch(...)`

```java
static int binarySearch(int[] a, int key)
```

要求数组**已排序**，不存在返回负数（插入点负值 - 1）。

```java
Arrays.binarySearch(new int[]{1, 2, 3, 5, 8}, 5); // 3
```

### 比较数组:`equals(...)` / `deepEquals(...)`

```java
static boolean equals(int[] a, int[] a2)
static boolean deepEquals(Object[] a1, Object[] a2)
```

```java
Arrays.equals(new int[]{1, 2}, new int[]{1, 2}); // true
Arrays.deepEquals(matrix1, matrix2); // 多维数组深度比较
```

### 填充:`fill(...)`

```java
static void fill(int[] a, int val)
static void fill(int[] a, int fromIndex, int toIndex, int val)
```

```java
int[] arr = new int[5];
Arrays.fill(arr, 10); // [10, 10, 10, 10, 10]
```

### 复制指定长度:`copyOf(...)`

```java
static int[] copyOf(int[] original, int newLength)
```

更长补 0，更短截断。

```java
Arrays.copyOf(new int[]{1, 2, 3}, 5); // [1, 2, 3, 0, 0]
```

### 复制指定范围:`copyOfRange(...)`

```java
static int[] copyOfRange(int[] original, int from, int to)
```

左闭右开。

```java
Arrays.copyOfRange(new int[]{1, 2, 3, 4, 5}, 1, 4); // [2, 3, 4]
```

### 数组转 List:`asList(T... a)`

```java
static <T> List<T> asList(T... a)
```

返回**固定大小**的 List，不能增删。

```java
List<String> list = Arrays.asList("Alice", "Bob");
// list.add("C"); // UnsupportedOperationException
```

> 基本类型数组不能直接转 `List<Integer>`，需用包装类型或 `Arrays.stream(arr).boxed()`。

### 字符串表示:`toString(...)` / `deepToString(...)`

```java
static String toString(int[] a)
static String deepToString(Object[] a)
```

```java
Arrays.toString(new int[]{1, 2, 3}); // "[1, 2, 3]"
Arrays.deepToString(matrix);         // 多维数组
```

### 获取数组流:`stream(...)`

```java
static IntStream stream(int[] array) // Java 8+
```

```java
int sum = Arrays.stream(new int[]{1, 2, 3}).sum(); // 6
List<Integer> evens = Arrays.stream(numbers).filter(n -> n % 2 == 0)
    .boxed().collect(Collectors.toList());
```

### 查找不匹配位置:`mismatch(...)`

```java
static int mismatch(int[] a, int[] a2) // Java 9+
```

返回首个不同元素的索引，完全相同返回 -1。

```java
Arrays.mismatch(new int[]{1, 2, 3}, new int[]{1, 2, 9}); // 2
```

## Arrays 与 Collections 对比

| 特性           | Arrays                  | Collections                      |
| -------------- | ----------------------- | -------------------------------- |
| **操作对象**   | 数组                    | 集合（List, Set, Map）           |
| **排序**       | `Arrays.sort()`         | `Collections.sort()`             |
| **查找**       | `Arrays.binarySearch()` | `Collections.binarySearch()`     |
| **转集合**     | `Arrays.asList()`       | -                                |
| **不可变集合** | -                       | `Collections.unmodifiableList()` |

## 注意事项

1. `binarySearch()` 要求数组已排序；
2. 基本类型数组不能直接用 `asList()` 转 `List<Integer>`；
3. `asList()` 返回固定大小 List，不能增删；
4. 一维数组用 `toString()`，多维用 `deepToString()`；
5. 并行排序适用大数据量，小数组用 `sort()`。
