# 同步方法:synchronized

`synchronized` 是 Java 的内置锁关键字，由 JVM 直接支持，用于保证同一时刻只有一个线程执行被保护的代码，从而解决并发中的**原子性、可见性和有序性**问题。它不需要引入任何类库，加锁和释放锁都由 JVM 自动完成，是 Java 中最基础、最常用的同步手段。

```java
// 修复 count++ 的线程安全问题
class Counter {
    private int count = 0;

    public synchronized void increment() {
        count++; // 同一时刻只有一个线程能执行
    }
}
```

## 基本用法

`synchronized` 有三种用法，区别在于**锁对象**和**保护范围**：

| 用法 | 锁对象 | 保护范围 |
| --- | --- | --- |
| 同步实例方法 | 当前实例 `this` | 整个方法体 |
| 同步静态方法 | 当前类的 `Class` 对象 | 整个方法体 |
| 同步代码块 | 括号中指定的任意对象 | 代码块内的代码 |

### 同步实例方法

在实例方法的返回值类型前加 `synchronized`，锁对象是**当前实例 `this`**：

```java
class Counter {
    private int count = 0;

    // 等价于 public void increment() { synchronized(this) { count++; } }
    public synchronized void increment() {
        count++;
    }

    public synchronized int get() {
        return count;
    }
}
```

理解三个关键点：

1. **同一个对象**的所有同步实例方法共用一把锁（都是 `this`）。线程 A 执行 `increment()` 期间，线程 B 调用同一对象的 `get()` 也会被阻塞——即使两个方法操作的不是同一个字段；
2. **不同对象**的锁互不相同。两个线程分别操作 `c1` 和 `c2` 时完全不互斥，因为锁对象不同；
3. **非同步方法不受锁限制**。任何线程随时可以调用非同步方法，如果它读写了共享变量，依然可能产生线程安全问题。

```java
Counter c1 = new Counter();
Counter c2 = new Counter();
// 线程 A 调用 c1.increment()、线程 B 调用 c2.increment()：不互斥（锁对象不同）
// 线程 A、B 都调用 c1.increment()：互斥（竞争同一把 this 锁）
```

::: tip 读方法也要加锁
只读方法不加 `synchronized` 时，可能读到其他线程修改到一半的中间状态，也可能因缓存看不到最新值。**写方法加锁、读方法不加锁，锁就形同虚设**——读写必须竞争同一把锁。
:::

### 同步静态方法

在静态方法上加 `synchronized`，锁对象是**当前类的 Class 对象**（如 `Counter.class`），它由类加载器保证全局唯一：

```java
class IdGenerator {
    private static int id = 0;

    // 锁对象是 IdGenerator.class，所有实例、所有线程共享这一把锁
    public static synchronized int next() {
        return ++id;
    }
}
```

特点：

- 类的所有实例共享同一把锁，**跨实例也互斥**，适合保护静态变量；
- 静态同步方法锁的是 `类名.class`，实例同步方法锁的是 `this`，**两者是不同的锁，互不互斥**。

最后一点是常见陷阱：如果一个静态变量同时被「静态同步方法」和「实例同步方法」访问，两者并不互斥：

```java
class Unsafe {
    private static int count = 0;

    public static synchronized void incStatic() {
        count++; // 锁 Unsafe.class
    }

    public synchronized void incInstance() {
        count++; // 锁 this —— 与上面不互斥，count 依然不安全！
    }
}
```

修复方式：让实例方法也锁 `Unsafe.class`，即改用 `synchronized (Unsafe.class) { count++; }`。

### 同步代码块

`synchronized(锁对象) { ... }` 可以只锁住方法中的部分代码，并自由指定锁对象：

```java
class Counter {
    private int count = 0;
    private final Object lock = new Object(); // 专用锁对象

    public void increment() {
        // 耗时操作放在锁外，不阻塞其他线程
        String log = buildLog();

        // 只锁关键代码，缩小临界区
        synchronized (lock) {
            count++;
        }
    }

    private String buildLog() {
        return "increment at " + System.currentTimeMillis();
    }
}
```

相比同步方法，代码块有两个优势：

1. **临界区更小**：只锁真正需要同步的几行代码，其余部分仍可并发执行，锁竞争更少；
2. **锁对象可控**：不暴露 `this`，可以用私有锁对象避免外部代码干扰（见下文）。

### 锁对象的选择

| 写法 | 锁对象 | 说明 |
| --- | --- | --- |
| `synchronized(this)` | 当前实例 | 与同步实例方法等价，但锁暴露给外部 |
| `synchronized(Counter.class)` | Class 对象 | 与同步静态方法等价 |
| `synchronized(lock)` | 自定义对象 | **推荐**：私有 final 锁对象 |

推荐写法是**私有、final、专用**的锁对象：

```java
private final Object lock = new Object();
```

- `private`：外部代码拿不到这把锁，无法意外干扰；
- `final`：锁引用不可变。如果锁字段被重新赋值，不同线程可能锁住不同对象，同步彻底失效；
- 专用 `new Object()`：不复用业务对象，语义清晰。

::: warning 不要使用这些对象做锁
- **字符串常量**：`synchronized("lock")` 中的字符串来自常量池，全 JVM 共享，任何无关代码只要锁同一个字面量就会互相阻塞；
- **Integer 等包装类缓存对象**：`Integer.valueOf(1)` 在 -128~127 范围内返回缓存实例，看似不同的锁实际是同一个对象；
- **可变字段**：锁对象引用一旦被修改，前后线程锁的就不是同一把锁了。
:::

## 锁机制

### 锁住的是对象，不是代码

这是理解 `synchronized` 最重要的一句话。每个 Java 对象都关联一个**监视器（Monitor）**，`synchronized` 本质是获取对象的监视器锁：

```
线程 A ──获取 obj 的锁──► 临界区 ──释放锁──►
线程 B ──等待 obj 的锁──────────────► 获取锁 ──► 临界区 ...
```

由此推出两条规则：

1. **必须竞争同一把锁才能互斥**。两段代码即使都写了 `synchronized`，只要锁对象不同，就完全不互斥；
2. **同一把锁保护的代码都互斥**。哪怕两段代码毫无关联，只要锁同一个对象，也要排队执行。

典型错误——每次调用都创建新锁对象，等于没加锁：

```java
class Wrong {
    private int count = 0;

    public void increment() {
        // 错误：每个线程锁的都是自己 new 出来的对象，互不干扰
        synchronized (new Object()) {
            count++;
        }
    }
}
```

### 可重入性

`synchronized` 是**可重入锁**：同一线程已持有某把锁时，再次进入这把锁保护的代码不会阻塞，直接放行。

```java
class Service {
    public synchronized void methodA() {
        methodB(); // 已持有 this 锁，可直接进入，不会死锁
    }

    public synchronized void methodB() {
        // 同一线程重入
    }
}
```

可重入性在继承场景同样重要——子类同步方法调用父类同步方法：

```java
class Parent {
    public synchronized void doWork() { /* ... */ }
}

class Child extends Parent {
    @Override
    public synchronized void doWork() {
        super.doWork(); // 同一线程、同一把 this 锁，可重入
    }
}
```

如果锁不可重入，上面两种场景都会自己等自己，直接死锁。JVM 通过**锁计数器**实现可重入：

```
线程首次获取锁：计数器 = 1
同一线程重入：  计数器 + 1
每退出一层：    计数器 - 1
计数器归零：    真正释放锁，其他线程才有机会获取
```

### 可见性与有序性保证

`synchronized` 不只保证原子性，还附带可见性和有序性保证，这由 Java 内存模型的 **happens-before** 规则定义：

> 对一个锁的**解锁**，happens-before 于后续对同一个锁的**加锁**。

具体表现为：

- 线程**释放锁前**，会把临界区内对共享变量的修改刷新到主内存；
- 线程**获取锁后**，会清空工作内存中的旧值，从主内存重新读取。

因此「写线程解锁 → 读线程加锁」形成了一条可见性传递链，读线程一定能看到写线程在临界区内的全部修改。这也是为什么读写方法都要加同一把锁。

### 锁的释放时机

锁在以下时机释放：

1. 临界区代码**正常执行完毕**；
2. 临界区**抛出异常**，JVM 也会自动释放锁（不会因异常而死锁）；
3. 在临界区内调用锁对象的 `wait()`，线程**释放锁**并进入等待队列。

特别注意 `sleep()` 与 `wait()` 的区别：

```java
synchronized (lock) {
    try {
        Thread.sleep(1000); // 睡眠期间【不释放锁】，其他线程只能干等
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt(); // 恢复中断标志
    }
    // lock.wait();        // 若调用 wait() 则【释放锁】，其他线程可以进入
}
```

| 方法 | 是否释放锁 | 所属类 | 唤醒方式 |
| --- | --- | --- | --- |
| `Thread.sleep()` | 不释放 | Thread | 时间到自动恢复 |
| `Object.wait()` | 释放 | Object | `notify()` / `notifyAll()` |

## 底层原理

### 字节码层面

**同步代码块**编译后，在代码块前后插入 `monitorenter` 和 `monitorexit` 指令：

```
monitorenter        // 尝试获取锁对象的监视器，获取不到则阻塞
...临界区字节码...
monitorexit         // 正常路径释放锁
...
monitorexit         // 异常路径释放锁（编译器自动生成，保证锁一定释放）
```

注意编译器会生成**两个** `monitorexit`：一个对应正常退出，一个对应异常退出，这就是「抛异常也会自动释放锁」的实现来源。

**同步方法**不插入指令，而是在方法的访问标志中打上 `ACC_SYNCHRONIZED` 标记。JVM 调用方法时检查该标志，若存在则先获取锁、方法结束（含异常）后释放锁。可以用 `javap -v` 查看：

```
public synchronized void increment();
    descriptor: ()V
    flags: (0x0021) ACC_PUBLIC, ACC_SYNCHRONIZED
```

两种实现方式不同，但语义完全一致，锁都是对象的监视器。

### 对象头与 Mark Word

HotSpot 中每个对象的对象头包含一块 **Mark Word**，锁的状态信息就记录在这里：

```
|-------------------------------------------------------|
|  Mark Word（64 位虚拟机为 64 bit）                      |
|-------------------------------------------------------|
|  锁标志位 | 偏向线程 ID / 指向锁记录的指针 / 重量级锁指针  |
|-------------------------------------------------------|
```

不同锁状态下，Mark Word 存储的内容不同：无锁时存哈希码和分代年龄，偏向锁时存偏向线程 ID，轻量级锁时存指向栈中锁记录的指针，重量级锁时存指向监视器的指针。锁升级的过程，本质就是 Mark Word 内容不断变化的过程。

### 锁升级

JDK 6 之后对锁做了大量优化，锁按竞争程度**逐步升级、不可降级**：

```
无锁 → 偏向锁 → 轻量级锁（自旋） → 重量级锁（操作系统互斥量）
```

| 锁状态 | 适用场景 | 实现方式 | 开销 |
| --- | --- | --- | --- |
| 偏向锁 | 始终只有一个线程访问 | Mark Word 记录线程 ID，该线程再进入只需比对 ID | 几乎无开销 |
| 轻量级锁 | 多线程交替访问，竞争不激烈 | CAS 修改 Mark Word，失败则自旋重试 | 自旋消耗 CPU，但不阻塞 |
| 重量级锁 | 多线程同时竞争激烈 | 依赖操作系统互斥量，未获取锁的线程挂起 | 用户态/内核态切换，开销大 |

设计思路是**乐观地假设竞争很少**：大多数锁在整个生命周期中只被一个线程持有，偏向锁让这种场景接近零成本；只有竞争真正发生时才逐步付出更大的代价。

::: tip 版本说明
偏向锁在 JDK 15 中被标记废弃（JEP 374）、JDK 18 起默认禁用——现代应用的锁竞争模式已变化，维护偏向锁的成本超过了收益。面试中常考的「锁升级」流程依然成立，只是新版本的起点变成了轻量级锁。
:::

## 使用要点

### 与 Lock 的对比

| 对比项 | synchronized | Lock（ReentrantLock） |
| --- | --- | --- |
| 使用方式 | 关键字，自动加锁/释放 | API，需手动 `lock()` / `unlock()` |
| 释放锁 | 代码结束或异常自动释放 | 必须在 `finally` 中 `unlock()` |
| 尝试加锁 | 不支持 | `tryLock()` 支持超时放弃 |
| 公平锁 | 不支持（非公平） | 可选公平/非公平 |
| 等待中断 | 不支持 | `lockInterruptibly()` 可响应中断 |
| 多条件变量 | 单一 wait/notify 队列 | 多个 `Condition`，精确唤醒 |
| 锁状态查询 | 不支持 | `isLocked()`、`getQueueLength()` 等 |

选择原则：**简单场景优先 `synchronized`**——不会忘记释放锁、JVM 持续优化、代码更简洁；需要尝试加锁、公平性、可中断等待、多条件变量等高级特性时，再用 `Lock`。

### 常见错误

1. **锁对象不共享**：方法内 `new Object()` 做锁、每个实例各锁各的却想保护静态变量；
2. **锁了会被缓存复用的对象**：字符串常量、`Integer.valueOf()` 的小数值；
3. **锁字段被重新赋值**：锁引用不是 `final`，中途被换掉；
4. **只锁写不锁读**：读方法绕过锁，可见性和原子性都无法保证；
5. **静态同步与实例同步混用保护同一静态变量**：两把不同的锁，不互斥；
6. **临界区过大**：把 IO、网络请求、`sleep()` 等耗时操作锁进去，并发度骤降。

### 最佳实践

1. 优先使用**私有 final 专用锁对象**，锁的归属清晰、不受外部干扰；
2. **临界区尽量小**：只锁必须互斥的代码，耗时操作移到锁外；
3. 单个变量的原子操作，优先考虑 `AtomicInteger` 等原子类或并发容器（`ConcurrentHashMap`），比加锁更轻量；
4. 多把锁时**固定加锁顺序**，避免死锁；
5. 能用不可变对象就不共享可变状态——不共享就不需要同步。

## 参考

- [Java 官方教程：Synchronized Methods](https://docs.oracle.com/javase/tutorial/essential/concurrency/syncmeth.html)
- [Java 官方教程：Synchronized Statements](https://docs.oracle.com/javase/tutorial/essential/concurrency/locksync.html)
- [JEP 374: Disable and Deprecate Biased Locking](https://openjdk.org/jeps/374)