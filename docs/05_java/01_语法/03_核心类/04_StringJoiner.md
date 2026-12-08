# StringJoiner

`java.util.StringJoiner` 用于创建由分隔符分隔的字符串序列，可选前缀和后缀。

> **引入版本**：Java 8

## 特点

- **灵活的分隔符**：可自定义元素之间的分隔符
- **可选前缀和后缀**：如 `[a, b, c]` 的格式
- **链式调用**：`add()` 方法返回自身

## 构造器

### 指定分隔符:`StringJoiner(CharSequence delimiter)`

```java
public StringJoiner(CharSequence delimiter)
```

```java
StringJoiner sj1 = new StringJoiner(",");
```

### 指定分隔符和前后缀:`StringJoiner(CharSequence delimiter, CharSequence prefix, CharSequence suffix)`

```java
public StringJoiner(CharSequence delimiter, CharSequence prefix, CharSequence suffix)
```

```java
StringJoiner sj2 = new StringJoiner(", ", "[", "]");
```

## 实例方法

### 添加元素:`add(CharSequence newElement)`

```java
public StringJoiner add(CharSequence newElement)
```

返回自身，支持链式调用。

```java
StringJoiner sj = new StringJoiner(", ", "[", "]");
sj.add("Apple").add("Banana").add("Cherry");
System.out.println(sj); // "[Apple, Banana, Cherry]"
```

### 合并另一个:`StringJoiner merge(StringJoiner other)`

```java
public StringJoiner merge(StringJoiner other)
```

将另一个 StringJoiner 的内容合并进来。

```java
StringJoiner sj1 = new StringJoiner(", ");
sj1.add("Apple").add("Banana");

StringJoiner sj2 = new StringJoiner(", ");
sj2.add("Cherry").add("Durian");

sj1.merge(sj2);
System.out.println(sj1); // "Apple, Banana, Cherry, Durian"
```

### 设置空值:`setEmptyValue(CharSequence emptyValue)`

```java
public StringJoiner setEmptyValue(CharSequence emptyValue)
```

未添加任何元素时，`toString()` 返回该空值。

```java
StringJoiner sj = new StringJoiner(", ");
sj.setEmptyValue("无数据");
System.out.println(sj); // "无数据"
sj.add("Apple");
System.out.println(sj); // "Apple"
```

### 获取长度:`length()`

```java
public int length()
```

返回当前字符串表示的长度（含前后缀）。

```java
StringJoiner sj = new StringJoiner(", ", "[", "]");
sj.add("Apple").add("Banana");
sj.length(); // 15
```

### 转为字符串:`toString()`

```java
public String toString()
```

```java
sj.toString(); // "[Apple, Banana]"
```

## 静态方法

`StringJoiner` **没有静态方法**，所有操作都通过实例方法完成。

## 与 Stream 配合使用

`Collectors.joining` 内部使用 `StringJoiner`：

```java
List<String> names = List.of("Alice", "Bob", "Charlie");

String result = names.stream()
    .collect(Collectors.joining(", ")); // "Alice, Bob, Charlie"

String result2 = names.stream()
    .collect(Collectors.joining(", ", "[", "]")); // "[Alice, Bob, Charlie]"
```

## 与 String.join 对比

| 特性        | StringJoiner           | String.join |
| ----------- | ---------------------- | ----------- |
| 前缀/后缀   | 支持                   | 不支持      |
| 空值处理    | 支持 `setEmptyValue()` | 不支持      |
| 链式调用    | 支持                   | 不支持      |
| Stream 集成 | 通过 Collector         | 直接转换    |

```java
// String.join 简单场景
String.join(", ", "A", "B", "C"); // "A, B, C"

// StringJoiner 需要前缀/后缀场景
StringJoiner sj = new StringJoiner(", ", "[", "]");
sj.add("A").add("B").add("C");
sj.toString(); // "[A, B, C]"
```

## 实际应用示例

```java
// 构建 SQL IN 子句
List<String> ids = List.of("1", "2", "3", "4");
StringJoiner sj = new StringJoiner(", ", "(", ")");
ids.forEach(sj::add);
String sql = "SELECT * FROM users WHERE id IN " + sj;
// "SELECT * FROM users WHERE id IN (1, 2, 3, 4)"
```

## 参考

- [Java 官方文档 - StringJoiner](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/StringJoiner.html)
