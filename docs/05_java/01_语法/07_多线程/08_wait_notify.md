# 线程通信:wait/notify

`wait()` / `notify()` / `notifyAll()` 是 `Object` 类提供的方法，用于**线程之间的协作通信**：一个线程在条件不满足时主动等待（并释放锁），另一个线程在条件满足后把它唤醒。它们是生产者消费者模型等经典并发模式的基础。

```java
synchronized (lock) {
    while (条件不满足) {
        lock.wait();    // 等待，并释放 lock 锁
    }
    // 条件满足，继续执行
}
```

## 基本用法

### 三个方法的作用

| 方法 | 作用 |
| --- | --- |
| `wait()` | 当前线程释放锁，进入该对象的等待队列，直到被唤醒或中断 |
| `wait(long timeout)` | 同上，但最多等待指定毫秒后自动醒来 |
| `notify()` | 随机唤醒该对象等待队列中的**一个**线程 |
| `notifyAll()` | 唤醒该对象等待队列中的**所有**线程 |

::: warning 前提条件
三个方法都**必须在 synchronized 块/方法中调用**，且锁对象必须是调用方法的那个对象，否则抛出 `IllegalMonitorStateException`。
:::

```java
// 错误：没有持有 lock 的锁就调用 wait
lock.wait(); // 抛出 IllegalMonitorStateException

// 正确：先获取同一把锁
synchronized (lock) {
    lock.wait();
}
```

为什么有这个限制？因为「检查条件 → 进入等待」必须是原子的，否则检查和等待之间条件可能被其他线程改变，导致永远等不到唤醒（丢失唤醒问题）。持有锁才能保证这段逻辑不被打断。

### wait 的执行过程

```
1. 释放当前持有的锁            ← 与 sleep 的本质区别
2. 进入该对象的等待队列，线程挂起
3. 被 notify/notifyAll/中断/超时 唤醒
4. 重新竞争锁，拿到锁后从 wait() 处继续执行
```

注意第 4 步：**被唤醒不等于立刻执行**。`notify()` 的线程还在临界区内时，被唤醒的线程拿不到锁，必须等对方退出 synchronized 块后才能继续。

### 必须用 while 检查条件

等待的条件检查必须用 `while` 而不是 `if`，原因有二：

1. **虚假唤醒（Spurious Wakeup）**：JVM 规范允许线程在没有被 notify 的情况下醒来，这是操作系统层面的已知现象；
2. **条件可能再次失效**：`notifyAll()` 唤醒多个线程，第一个拿到锁的线程消费了资源，后面的线程醒来时条件又不满足了。

```java
// 错误：if 只检查一次，醒来后不再验证
synchronized (lock) {
    if (queue.isEmpty()) {
        lock.wait();
    }
    queue.remove(); // 可能队列为空，抛异常
}

// 正确：while 每次醒来都重新检查
synchronized (lock) {
    while (queue.isEmpty()) {
        lock.wait();
    }
    queue.remove();
}
```

## 完整示例：生产者消费者

一个有界缓冲区，生产者放数据、消费者取数据：

```java
import java.util.LinkedList;
import java.util.Queue;

class Buffer {
    private final Queue<Integer> queue = new LinkedList<>();
    private final int capacity = 5;
    private final Object lock = new Object();

    // 生产者：满了就等
    public void put(int value) {
        synchronized (lock) {
            while (queue.size() == capacity) {
                try {
                    lock.wait(); // 释放锁，等消费者腾出空间
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    return;
                }
            }
            queue.add(value);
            lock.notifyAll(); // 唤醒等待的消费者
        }
    }

    // 消费者：空了就等
    public int take() {
        synchronized (lock) {
            while (queue.isEmpty()) {
                try {
                    lock.wait(); // 释放锁，等生产者放入数据
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    return -1;
                }
            }
            int value = queue.remove();
            lock.notifyAll(); // 唤醒等待的生产者
            return value;
        }
    }
}
```

要点：

- 生产者和消费者锁**同一个对象**，等待和唤醒都通过它；
- 条件检查用 `while`；
- 状态改变后调用 `notifyAll()` 通知对方。

## 使用要点

### notify 还是 notifyAll

| 对比 | notify() | notifyAll() |
| --- | --- | --- |
| 唤醒数量 | 随机一个 | 全部 |
| 性能 | 略好 | 唤醒多个线程竞争锁，开销稍大 |
| 风险 | 可能唤醒了「不该醒」的线程，真正该醒的永远等下去 | 无此风险 |

**推荐默认使用 `notifyAll()`**。例如缓冲区同时有生产者和消费者在等待，`notify()` 可能唤醒的是另一个生产者，而消费者永远等不到通知。只有能确定「所有等待线程等同一个条件、唤醒任意一个都正确」时，才用 `notify()` 优化。

### wait 与 sleep 的区别

| 对比项 | wait() | Thread.sleep() |
| --- | --- | --- |
| 所属类 | Object | Thread |
| 是否释放锁 | **释放** | **不释放** |
| 调用前提 | 必须持有该对象的锁 | 无要求 |
| 醒来方式 | notify/notifyAll/中断/超时 | 时间到/中断 |
| 用途 | 线程协作 | 单纯暂停 |

### 注意事项

1. wait/notify 必须在**同一把锁**的 synchronized 中调用，否则抛 `IllegalMonitorStateException`；
2. 条件检查用 **while**，防虚假唤醒和条件失效；
3. `wait()` 会抛受检异常 `InterruptedException`，必须显式处理；
4. 优先用 `notifyAll()`，除非能证明 `notify()` 安全；
5. 新代码更推荐 `Lock` + `Condition`（`await()` / `signal()`），支持多个等待队列、可中断、可超时，语义更清晰；高层场景直接用 `BlockingQueue` 等并发容器，无需手写 wait/notify。

## 参考

- [Java 官方教程：Guarded Blocks](https://docs.oracle.com/javase/tutorial/essential/concurrency/guardmeth.html)
- [Object.wait() API 文档](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Object.html#wait())