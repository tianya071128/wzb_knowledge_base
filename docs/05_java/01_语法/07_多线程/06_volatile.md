# 可见性保证:volatile

`volatile` 是 Java 提供的**轻量级同步机制**，用于修饰变量。它保证两件事：**可见性**（一个线程的修改，其他线程立即可见）和**有序性**（禁止指令重排序），但**不保证原子性**。可以把它理解为「弱化版的 synchronized」——开销更小，能力也更有限。

```java
// 保证 stop 标志对所有线程立即可见
private volatile boolean stop = false;
```

## 解决什么问题

### 可见性问题

Java 内存模型中，每个线程有自己的**工作内存**（对应 CPU 缓存），共享变量保存在**主内存**中。线程读写变量时，可能一直使用自己缓存中的副本：

```java
class Worker {
    private boolean stop = false; // 没有 volatile

    public void run() {
        while (!stop) {
            // 空循环
        }
        System.out.println("已停止");
    }

    public void shutdown() {
        stop = true; // 另一个线程调用
    }
}
```

即使另一个线程调用了 `shutdown()`，`run()` 所在线程也可能**永远看不到** `stop = true`：JIT 编译器发现循环体内没有修改 `stop`，可能把读取优化掉，直接死循环。

加上 `volatile` 即可解决：

```java
private volatile boolean stop = false;
```

此时每次读取都从主内存获取最新值，每次写入都立即刷回主内存，`shutdown()` 的修改对 `run()` 立即可见。

### 有序性问题

编译器和 CPU 为了性能会对指令**重排序**。单线程下结果不变，但多线程下可能观察到「不符合代码顺序」的现象，最经典的是**双重检查锁定（DCL）单例**：

```java
class Singleton {
    private static volatile Singleton instance; // 必须加 volatile

    public static Singleton getInstance() {
        if (instance == null) {                 // 第一次检查（无锁）
            synchronized (Singleton.class) {
                if (instance == null) {         // 第二次检查（有锁）
                    instance = new Singleton();
                }
            }
        }
        return instance;
    }
}
```

`new Singleton()` 实际分三步：

```
1. 分配内存空间
2. 初始化对象
3. 把引用指向内存地址（instance 不再为 null）
```

步骤 2 和 3 可能被重排序为 1 → 3 → 2。此时另一个线程在第一次检查时发现 `instance != null`，直接返回——拿到的却是一个**尚未初始化完成的半成品对象**。`volatile` 禁止这种重排序，保证「引用可见时对象一定已初始化完毕」。

## 语义与原理

### 内存语义

| 操作 | 语义 |
| --- | --- |
| 写 volatile 变量 | 把工作内存中的值立即刷回主内存 |
| 读 volatile 变量 | 清空工作内存中的旧值，从主内存重新读取 |

用 happens-before 规则表述：**对一个 volatile 变量的写，happens-before 于后续对它的读**。因此写线程在写之前的所有操作（包括普通变量的修改），对读线程在读之后也都可见——可见性会「附带传递」。

### 底层实现：内存屏障

JVM 在 volatile 读写前后插入**内存屏障**（Memory Barrier）指令：

```
StoreStore 屏障
volatile 写
StoreLoad 屏障

LoadLoad 屏障
volatile 读
LoadStore 屏障
```

屏障的作用有两个：禁止屏障两侧的指令重排序；强制把写缓冲区的数据刷入主内存、使其他 CPU 的缓存失效（对应硬件层面的缓存一致性协议，如 MESI）。在 x86 架构上，volatile 写通常编译为带 `lock` 前缀的指令。

## 不保证原子性

这是 volatile 最常见的误用。`count++` 是「读 → 加 1 → 写回」三步复合操作，volatile 只保证每一步单独读写可见，**不保证三步整体不被打断**：

```java
class Counter {
    private volatile int count = 0;

    public void increment() {
        count++; // 依然不安全！两个线程可能同时读到旧值
    }
}
```

两个线程同时读到 `count = 0`，各自加 1 写回，两次自增只生效一次。需要原子性时，应改用：

```java
// 方案一：synchronized
public synchronized void increment() {
    count++;
}

// 方案二：原子类（推荐，无锁高性能）
private final AtomicInteger count = new AtomicInteger(0);
count.incrementAndGet();
```

::: warning 一句话记住
volatile 解决「**看不看得见**」，不解决「**会不会被打断**」。状态标志用 volatile，计数器用原子类或锁。
:::

## 适用场景

### 状态标志

一个线程写、多个线程读的标志位，是 volatile 最典型的用途：

```java
private volatile boolean running = true;

public void shutdown() {
    running = false;
}

public void work() {
    while (running) {
        // 处理任务...
    }
}
```

### 一次性安全发布

对象初始化完成后，通过 volatile 变量把引用发布给其他线程（如上面的 DCL 单例），保证读线程看到完整初始化的对象。

### 独立观察值

定期发布统计值供其他线程读取，如心跳时间戳、最新温度读数。读线程即使读到稍旧的值也无妨，但绝不能永远读不到新值。

### 不适用场景

| 场景 | 原因 | 替代方案 |
| --- | --- | --- |
| 计数器自增 | 复合操作，需要原子性 | `AtomicInteger` / `synchronized` |
| 先检查再行动 | 检查与行动之间可能被打断 | 加锁 / 原子类的 CAS 方法 |
| 多个变量间有约束 | volatile 只保证单个变量 | 加锁 / 不可变对象 |

## 与 synchronized 的对比

| 对比项 | volatile | synchronized |
| --- | --- | --- |
| 作用对象 | 变量 | 方法、代码块 |
| 原子性 | 不保证 | 保证 |
| 可见性 | 保证 | 保证 |
| 有序性 | 禁止重排序 | 临界区整体有序 |
| 阻塞 | 不会阻塞线程 | 竞争失败会阻塞 |
| 开销 | 小（内存屏障） | 较大（锁竞争时） |
| 适用 | 一写多读的标志位 | 复合操作、临界区 |

选择原则：**能用 volatile 解决的就不用锁**（更轻量、不阻塞）；涉及复合操作或多变量约束时必须用锁或原子类。

## 注意事项

1. volatile **不保证原子性**，`count++` 用它依然不安全；
2. volatile 只能修饰**变量**，不能修饰方法、类；
3. 对 volatile 变量的**单次读/写**是原子的，包括 `long` 和 `double`（这是相对普通变量的额外保证）；
4. 不要过度使用：每次读写都绕过缓存，频繁访问的热点变量加 volatile 反而降低性能；
5. 数组元素、对象字段**不会**因为数组引用/对象引用是 volatile 而获得 volatile 语义，需要 `AtomicIntegerArray` 等专用类。

## 参考

- [Java 语言规范：volatile 变量](https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.3.1.4)
- [JSR-133 FAQ：volatile 与内存模型](https://www.cs.umd.edu/~pugh/java/memoryModel/jsr-133-faq.html)