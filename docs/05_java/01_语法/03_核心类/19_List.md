# List 接口

`java.util.List` 是 Java 集合框架中的核心接口，继承自 `Collection`。List 是一个**有序、可重复**的集合，每个元素都有对应的索引位置。

## 特点

- **有序**：按元素存入顺序保存，不是排序
- **允许元素重复**
- **支持数字下标索引**（从 0 开始）

## 继承关系

```
Iterable
    ↳ Collection
        ↳ List
           ├─ ArrayList
           ├─ LinkedList
           └─ Vector
```

## 构造器说明

`List` 是**接口，没有构造器**，不能直接 `new List()`，必须通过实现类创建：

```java
List<String> list1 = new ArrayList<>();   // 动态数组，最常用
List<String> list2 = new LinkedList<>();  // 双向链表
List<String> list3 = List.of("A", "B");   // 不可变列表（Java 9+）
List<String> list4 = new ArrayList<>(existingList); // 从已有集合创建
```

## 常用实现类

| 实现类       | 底层结构             | 特点                                                     |
| ------------ | -------------------- | -------------------------------------------------------- |
| `ArrayList`  | **动态 Object 数组** | 查询快，增删慢；线程不安全；开发最常用                   |
| `LinkedList` | 双向链表             | 查询慢，首尾增删快；线程不安全；实现 List+Deque 双端队列 |
| `Vector`     | Object 数组          | 全部方法 `synchronized`，线程安全，性能差，基本淘汰       |

`ArrayList` 默认初始容量 10，扩容为原来的 1.5 倍。`LinkedList` 额外提供双端队列操作：

```java
LinkedList<String> linked = new LinkedList<>();
linked.addFirst("Head");
linked.addLast("Tail");
linked.getFirst();
linked.removeLast();
```

## 实例方法

### 尾部添加:`add(E e)`

```java
boolean add(E e)
```

```java
list.add("A");
```

### 指定位置插入:`add(int index, E element)`

```java
void add(int index, E element)
```

原有元素后移。

```java
list.add(1, "C");
```

### 批量添加:`addAll(Collection<? extends E> c)`

```java
boolean addAll(Collection<? extends E> c)
boolean addAll(int index, Collection<? extends E> c)
```

```java
list.addAll(other);
```

### 按下标获取:`get(int index)`

```java
E get(int index)
```

```java
String s = list.get(0);
```

### 覆盖元素:`set(int index, E element)`

```java
E set(int index, E element)
```

返回旧值。

```java
String old = list.set(0, "AA");
```

### 按下标删除:`remove(int index)`

```java
E remove(int index)
```

返回被删元素。

```java
String del = list.remove(0);
```

### 按对象删除:`remove(Object o)`

```java
boolean remove(Object o)
```

删除第一个匹配元素，依赖 `equals()`。

```java
list.remove("B");
```

### 条件删除:`removeIf(Predicate<? super E> filter)`

```java
default boolean removeIf(Predicate<? super E> filter)
```

```java
list.removeIf(item -> item.equals("c"));
```

### 批量删除/保留交集:`removeAll(Collection<?> c)` / `retainAll(Collection<?> c)`

```java
boolean removeAll(Collection<?> c)
boolean retainAll(Collection<?> c)
```

```java
list.removeAll(other);  // 删除集合中存在的
list.retainAll(other);  // 只保留交集
```

### 清空:`clear()`

```java
void clear()
```

### 获取大小:`size()` / `判断为空:isEmpty()`

```java
int size()
boolean isEmpty()
```

### 判断包含:`contains(Object o)` / `containsAll(Collection<?> c)`

```java
boolean contains(Object o)
boolean containsAll(Collection<?> c)
```

依赖 `equals()`。

```java
list.contains("A");
```

### 查找下标:`indexOf(Object o)` / `lastIndexOf(Object o)`

```java
int indexOf(Object o)
int lastIndexOf(Object o)
```

找不到返回 -1。

```java
list.indexOf("B");
```

### 排序:`sort(Comparator<? super E> c)`

```java
default void sort(Comparator<? super E> c)
```

```java
nums.sort(Collections.reverseOrder());        // 降序
names.sort((a, b) -> a.length() - b.length()); // 按长度
```

### 截取子列表:`subList(int fromIndex, int toIndex)`

```java
List<E> subList(int fromIndex, int toIndex)
```

返回**视图，不是新集合**：修改 sub 原 list 跟着变；原 list 结构性修改后再操作 sub 会抛 `ConcurrentModificationException`。

```java
List<Integer> sub = list.subList(1, 4); // 左闭右开
// 独立副本
List<String> copy = new ArrayList<>(list.subList(1, 3));
```

### 转为数组:`toArray()` / `toArray(T[] a)`

```java
Object[] toArray()
<T> T[] toArray(T[] a)
```

```java
String[] arr = list.toArray(new String[0]); // 推荐，不丢失类型
```

### 遍历:`forEach(Consumer<? super E> action)` / `iterator()`

```java
default void forEach(Consumer<? super E> action)
Iterator<E> iterator()
```

```java
list.forEach(System.out::println);
```

## 静态方法

### 创建不可变列表:`of(E... elements)`

```java
static <E> List<E> of(E... elements) // Java 9+
```

不允许 null，不可修改。

```java
List<String> list = List.of("A", "B", "C");
// list.add("D"); // UnsupportedOperationException
```

### 创建不可变副本:`copyOf(Collection<? extends E> coll)`

```java
static <E> List<E> copyOf(Collection<? extends E> coll) // Java 10+
```

```java
List<String> copy = List.copyOf(existingList);
```

## 如何判断元素是否相同？

`contains()`、`remove()`、`indexOf()` 都依赖 `equals()`：

1. **查找元素为 null**：用 `==` 判断
2. **查找不为 null**：调用 `o.equals(集合内元素)`，不是 `==`

```java
public int indexOf(Object o) {
    if (o == null) {
        for (int i = 0; i < size; i++)
            if (elementData[i] == null) return i;
    } else {
        for (int i = 0; i < size; i++)
            if (o.equals(elementData[i])) return i;
    }
    return -1;
}
```

> 自定义对象必须重写 `equals()`（通常也重写 `hashCode()`），否则 `contains()` 等无法正确工作。

## 遍历方式

```java
// 1. 索引 for
for (int i = 0; i < list.size(); i++) System.out.println(list.get(i));
// 2. 增强 for
for (String item : list) System.out.println(item);
// 3. 迭代器
Iterator<String> it = list.iterator();
while (it.hasNext()) System.out.println(it.next());
// 4. forEach / Stream
list.forEach(System.out::println);
list.stream().forEach(System.out::println);
```

