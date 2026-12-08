# Set 接口

`java.util.Set` 是 Java 集合框架中的核心接口，继承自 `Collection`。Set 是一个**不包含重复元素**的集合。

## 特点

- **不允许元素重复**
- **默认无序**：不保证按插入顺序排列
  - `LinkedHashSet`：维护双向链表，保持插入顺序
  - `TreeSet`：按自然顺序或 Comparator 排序
- **没有索引**：不支持下标访问

## 构造器说明

`Set` 是**接口，没有构造器**，必须通过实现类创建：

```java
Set<String> set1 = new HashSet<>();        // 哈希表，无序
Set<String> set2 = new LinkedHashSet<>();  // 插入有序
Set<String> set3 = new TreeSet<>();        // 排序
Set<String> set4 = Set.of("A", "B");       // 不可变（Java 9+）
Set<String> set5 = new HashSet<>(existingList); // 从已有集合创建（去重）
```

## 常用实现类

| 实现类          | 底层              | 顺序                       | 判重规则                          |
| --------------- | ----------------- | -------------------------- | --------------------------------- |
| `HashSet`       | 哈希表 (HashMap)  | **无序**                   | `hashCode()` → `equals()`         |
| `LinkedHashSet` | 哈希表 + 双向链表 | **插入有序**               | `hashCode()` → `equals()`         |
| `TreeSet`       | 红黑树            | **自然排序（升序）**       | `compareTo()` / Comparator        |

```java
// TreeSet 自然排序与自定义排序
Set<Integer> set = new TreeSet<>(List.of(3, 1, 2)); // [1, 2, 3]
Set<Integer> desc = new TreeSet<>(Collections.reverseOrder()); // 降序
```

## 实例方法

### 添加元素:`add(E e)`

```java
boolean add(E e)
```

重复元素添加失败，返回 `false`。

```java
set.add("A");
set.add("A"); // false
```

### 批量添加:`addAll(Collection<? extends E> c)`

```java
boolean addAll(Collection<? extends E> c)
```

```java
set.addAll(List.of("C", "D"));
```

### 删除元素:`remove(Object o)`

```java
boolean remove(Object o)
```

```java
set.remove("B");
```

### 批量删除/保留交集:`removeAll(Collection<?> c)` / `retainAll(Collection<?> c)`

```java
boolean removeAll(Collection<?> c)
boolean retainAll(Collection<?> c)
```

```java
set.removeAll(List.of("C"));
set.retainAll(List.of("A", "D"));
```

### 条件删除:`removeIf(Predicate<? super E> filter)`

```java
default boolean removeIf(Predicate<? super E> filter)
```

```java
set.removeIf(item -> item.equals("A"));
```

### 清空:`clear()`

```java
void clear()
```

### 判断包含:`contains(Object o)` / `containsAll(Collection<?> c)`

```java
boolean contains(Object o)
boolean containsAll(Collection<?> c)
```

```java
set.contains("A"); // true
```

### 获取大小:`size()` / `判断为空:isEmpty()`

```java
int size()
boolean isEmpty()
```

### 转为数组:`toArray()` / `toArray(T[] a)`

```java
Object[] toArray()
<T> T[] toArray(T[] a)
```

```java
String[] arr = set.toArray(new String[0]);
```

### 遍历:`forEach(Consumer<? super E> action)` / `iterator()`

```java
default void forEach(Consumer<? super E> action)
Iterator<E> iterator()
```

```java
set.forEach(System.out::println);
```

## 静态方法

### 创建不可变集合:`of(E... elements)`

```java
static <E> Set<E> of(E... elements) // Java 9+
```

不允许 null 和重复元素。

```java
Set<String> set = Set.of("A", "B", "C");
```

### 创建不可变副本:`copyOf(Collection<? extends E> coll)`

```java
static <E> Set<E> copyOf(Collection<? extends E> coll) // Java 10+
```

```java
Set<String> copy = Set.copyOf(existingSet);
```

## 如何判断元素是否相同？

- **HashSet**：先比 `hashCode()`，再比 `equals()`
  - hashCode 不一样一定不相等；hashCode 相等需 `equals()` 二次确认
- **TreeSet**：用 `compareTo()`/比较器，**返回 0 即判定重复**，不用 `equals()`

> 自定义对象放入 HashSet 必须同时重写 `equals()` 和 `hashCode()`。

```java
class Student {
    String name;
    int age;

    @Override
    public boolean equals(Object obj) {
        if (this == obj) return true;
        if (obj == null || getClass() != obj.getClass()) return false;
        Student other = (Student) obj;
        return age == other.age && name.equals(other.name);
    }

    @Override
    public int hashCode() {
        return Objects.hash(name, age);
    }
}
```

## 集合运算

```java
Set<Integer> set1 = new HashSet<>(List.of(1, 2, 3, 4));
Set<Integer> set2 = new HashSet<>(List.of(3, 4, 5, 6));

Set<Integer> intersection = new HashSet<>(set1);
intersection.retainAll(set2); // 交集 [3, 4]

Set<Integer> union = new HashSet<>(set1);
union.addAll(set2); // 并集 [1, 2, 3, 4, 5, 6]

Set<Integer> difference = new HashSet<>(set1);
difference.removeAll(set2); // 差集 [1, 2]
```

## 实现类选择

| 场景             | 推荐            | 原因                 |
| ---------------- | --------------- | -------------------- |
| 一般去重场景     | `HashSet`       | 性能最好，无序       |
| 需要保持插入顺序 | `LinkedHashSet` | 维护插入顺序         |
| 需要排序         | `TreeSet`       | 自动排序，性能较慢   |

> 绝大多数场景使用 `HashSet` 即可。

