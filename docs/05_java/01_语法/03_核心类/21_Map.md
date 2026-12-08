# Map 接口

`java.util.Map` 是 Java 集合框架中的核心接口。Map 存储**键值对（Key-Value）**，每个键映射到一个值，键不能重复。

> **注意**：Map 不继承自 `Collection`，但属于集合框架的一部分。

## 特点

- **键值对存储**：每个元素包含键（Key）和值（Value）
- **键不能重复**，值可以重复
- **默认无序**：
  - `LinkedHashMap`：维护双向链表，保持插入顺序
  - `TreeMap`：按键自然顺序或 Comparator 排序

## 构造器说明

`Map` 是**接口，没有构造器**，必须通过实现类创建：

```java
Map<String, Integer> map1 = new HashMap<>();        // 哈希表，无序
Map<String, Integer> map2 = new LinkedHashMap<>();  // 插入有序
Map<String, Integer> map3 = new TreeMap<>();        // 按键排序
Map<String, Integer> map4 = Map.of("A", 1, "B", 2); // 不可变（Java 9+）
Map<String, Integer> map5 = new HashMap<>(existingMap);
```

## 常用实现类

| 实现类          | 底层              | 顺序                       | 键判重规则                 | 线程安全     |
| --------------- | ----------------- | -------------------------- | -------------------------- | ------------ |
| `HashMap`       | 哈希表            | **无序**                   | `hashCode()` → `equals()`  | 否           |
| `LinkedHashMap` | 哈希表 + 双向链表 | **插入有序**               | `hashCode()` → `equals()`  | 否           |
| `TreeMap`       | 红黑树            | **按键自然排序**           | `compareTo()` / Comparator | 否           |
| `Hashtable`     | 哈希表            | 无序                       | `hashCode()` → `equals()`  | 是（已过时） |

```java
Map<String, Integer> map = new TreeMap<>(); // 按键升序
Map<String, Integer> desc = new TreeMap<>(Collections.reverseOrder()); // 降序
```

## 实例方法

### 添加键值对:`put(K key, V value)`

```java
V put(K key, V value)
```

返回旧值，无旧值返回 null；键重复则覆盖。

```java
map.put("A", 1);
map.put("A", 100); // 覆盖
```

### 批量添加:`putAll(Map<? extends K, ? extends V> m)`

```java
void putAll(Map<? extends K, ? extends V> m)
```

### 键不存在才添加:`putIfAbsent(K key, V value)`

```java
default V putIfAbsent(K key, V value)
```

```java
map.putIfAbsent("D", 4);
```

### 根据键获取:`get(Object key)`

```java
V get(Object key)
```

```java
Integer val = map.get("A");
```

### 获取或默认值:`getOrDefault(Object key, V defaultValue)`

```java
default V getOrDefault(Object key, V defaultValue)
```

```java
map.getOrDefault("D", 0);
```

### 替换值:`replace(K key, V value)`

```java
default V replace(K key, V value)
default boolean replace(K key, V oldValue, V newValue)
```

```java
map.replace("A", 200);
map.replace("B", 2, 20); // 旧值匹配才替换
```

### 全部替换:`replaceAll(BiFunction<? super K, ? super V, ? extends V> function)`

```java
default void replaceAll(BiFunction<? super K, ? super V, ? extends V> function)
```

```java
map.replaceAll((key, value) -> value * 10);
```

### 计算新值:`compute(K key, BiFunction remappingFunction)`

```java
default V compute(K key, BiFunction<? super K, ? super V, ? extends V> remappingFunction)
```

返回 null 则删除该键。

```java
map.compute("A", (key, old) -> old + 1);
```

### 不存在才计算:`computeIfAbsent(K key, Function mappingFunction)`

```java
default V computeIfAbsent(K key, Function<? super K, ? extends V> mappingFunction)
```

```java
map.computeIfAbsent("X", key -> 999);
```

### 存在才计算:`computeIfPresent(K key, BiFunction remappingFunction)`

```java
default V computeIfPresent(K key, BiFunction<? super K, ? super V, ? extends V> remappingFunction)
```

```java
map.computeIfPresent("B", (key, old) -> old * 2);
```

### 合并值:`merge(K key, V value, BiFunction remappingFunction)`

```java
default V merge(K key, V value, BiFunction<? super V, ? super V, ? extends V> remappingFunction)
```

键不存在直接添加，存在则合并。

```java
map.merge("C", 100, (old, newVal) -> old + newVal);
```

### 根据键删除:`remove(Object key)`

```java
V remove(Object key)
default boolean remove(Object key, Object value)
```

```java
map.remove("B");
map.remove("A", 1); // 键值都匹配才删除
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

### 判断包含:`containsKey(Object key)` / `containsValue(Object value)`

```java
boolean containsKey(Object key)
boolean containsValue(Object value)
```

### 遍历:`forEach(BiConsumer<? super K, ? super V> action)`

```java
default void forEach(BiConsumer<? super K, ? super V> action)
```

```java
map.forEach((key, value) -> System.out.println(key + " = " + value));
```

### 获取键视图:`keySet()`

```java
Set<K> keySet()
```

### 获取值视图:`values()`

```java
Collection<V> values()
```

### 获取键值对视图:`entrySet()`

```java
Set<Map.Entry<K, V>> entrySet()
```

## 静态方法

### 创建不可变 Map:`of(K k1, V v1, ...)`

```java
static <K, V> Map<K, V> of(K k1, V v1, ...) // Java 9+，最多 10 对
```

```java
Map<String, Integer> map = Map.of("A", 1, "B", 2);
```

### 从 Entry 创建:`ofEntries(Map.Entry<? extends K, ? extends V>... entries)`

```java
static <K, V> Map<K, V> ofEntries(Map.Entry<? extends K, ? extends V>... entries)
```

```java
Map<String, Integer> map = Map.ofEntries(
    Map.entry("A", 1), Map.entry("B", 2));
```

### 创建不可变副本:`copyOf(Map<? extends K, ? extends V> map)`

```java
static <K, V> Map<K, V> copyOf(Map<? extends K, ? extends V> map) // Java 10+
```

## 如何判断键是否相同？

- **HashMap**：先比 `hashCode()`，再比 `equals()`
- **TreeMap**：用 `compareTo()`/比较器，返回 0 即重复

> 自定义对象作为键必须同时重写 `equals()` 和 `hashCode()`。

## 集合视图（与原 Map 联动）

三种视图是原 Map 的**实时映射**，修改视图会直接影响原 Map：

| 视图方法     | 返回类型               | 说明             |
| ------------ | ---------------------- | ---------------- |
| `keySet()`   | `Set<K>`               | 所有键           |
| `values()`   | `Collection<V>`        | 所有值           |
| `entrySet()` | `Set<Map.Entry<K, V>>` | 所有键值对       |

```java
map.keySet().remove("A"); // 同步删除原 Map 的键 A
map.entrySet().removeIf(e -> e.getValue() > 1); // 按条件删除
```

## 遍历方式

```java
// 1. entrySet（推荐）
for (Map.Entry<String, Integer> e : map.entrySet()) {
    System.out.println(e.getKey() + " = " + e.getValue());
}
// 2. keySet
for (String key : map.keySet()) System.out.println(key + " = " + map.get(key));
// 3. forEach
map.forEach((k, v) -> System.out.println(k + " = " + v));
```

## 实现类选择

| 场景             | 推荐            | 原因                 |
| ---------------- | --------------- | -------------------- |
| 一般键映射场景   | `HashMap`       | 性能最好，无序       |
| 需要保持插入顺序 | `LinkedHashMap` | 维护插入顺序         |
| 需要按键排序     | `TreeMap`       | 自动排序，性能较慢   |

> 绝大多数场景使用 `HashMap` 即可。

