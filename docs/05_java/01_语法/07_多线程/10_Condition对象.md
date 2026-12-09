# 精确唤醒:Condition

`Condition` 是 Locks 包中与显式锁配套的**等待/唤醒机制**，作用相当于 `Object` 的 wait/notify，但能力更强：一把锁可以创建**多个 Condition**，每个 Condition 是独立的等待队列，可以**只唤醒真正需要的那一类线程**，而不是像 `notifyAll()` 那样全部叫醒。

```java
ReentrantLock lock = new ReentrantLock();
Condition notEmpty = lock.newCondition(); // 队列1：等「非空」的消费者
Condition notFull  = lock.newCondition(); // 队列2：等「非满」的生产者
```

## 基本用法

### 创建与使用

Condition 由 `lock.newCondition()` 创建，`await()` / `signal()` / `signalAll()` 必须在持有该锁时调用：

```java
import java.util.concurrent.locks.Condition;
import java.util.concurrent.locks.ReentrantLock;

class Demo {
    private final ReentrantLock lock = new ReentrantLock();
    private final Condition condition = lock.newCondition();
    private boolean ready = false;

    // 等待方
    public void waitForReady() {
        lock.lock();
        try {
            while (!ready) {
                try {
                    condition.await(); // 释放锁并等待
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    return;
                }
            }
            // 条件满足，继续执行
        } finally {
            lock.unlock();
        }
    }

    // 通知方
    public void setReady() {
        lock.lock();
        try {
            ready = true;
            condition.signalAll(); // 唤醒等待队列中的线程
        } finally {
            lock.unlock();
        }
    }
}
```

规则与 wait/notify 完全一致：

- `await()` 释放锁、挂起线程，被唤醒后重新竞争锁；
- 条件检查必须用 **while**，防虚假唤醒；
- 不持锁调用 await/signal 会抛 `IllegalMonitorStateException`。

### 与 wait/notify 的对比

| 对比项 | wait/notify | Condition |
| --- | --- | --- |
| 配套锁 | synchronized | Lock（显式锁） |
| 等待队列数量 | 每个对象 1 个 | 每把锁可创建**多个** |
| 唤醒精度 | notify 随机 / notifyAll 全部 | 按队列精确唤醒 |
| 超时等待 | `wait(timeout)` | `await(timeout, unit)`、`awaitUntil(date)` |
| 不可中断等待 | 不支持 | `awaitUninterruptibly()` |
| 方法名 | wait / notify / notifyAll | await / signal / signalAll |

## 完整示例：生产者消费者（精确唤醒）

wait/notify 版本中，生产者放完数据只能 `notifyAll()`，可能叫醒其他生产者做无用功。用两个 Condition 可以**只唤醒对方阵营**：

```java
import java.util.LinkedList;
import java.util.Queue;
import java.util.concurrent.locks.Condition;
import java.util.concurrent.locks.ReentrantLock;

class Buffer {
    private final Queue<Integer> queue = new LinkedList<>();
    private final int capacity = 5;
    private final ReentrantLock lock = new ReentrantLock();
    private final Condition notFull = lock.newCondition();  // 生产者等这里
    private final Condition notEmpty = lock.newCondition(); // 消费者等这里

    public void put(int value) {
        lock.lock();
        try {
            while (queue.size() == capacity) {
                try {
                    notFull.await(); // 满了，生产者等待
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    return;
                }
            }
            queue.add(value);
            notEmpty.signal(); // 只唤醒一个消费者，不会误伤生产者
        } finally {
            lock.unlock();
        }
    }

    public int take() {
        lock.lock();
        try {
            while (queue.isEmpty()) {
                try {
                    notEmpty.await(); // 空了，消费者等待
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    return -1;
                }
            }
            int value = queue.remove();
            notFull.signal(); // 只唤醒一个生产者
            return value;
        } finally {
            lock.unlock();
        }
    }
}
```

对比 wait/notify 版本的收益：

- 放数据后 `notEmpty.signal()` **只叫醒消费者**，等待的生产者不会被无谓唤醒；
- 取数据后 `notFull.signal()` 只叫醒生产者；
- 每个队列里的线程等的都是同一个条件，因此可以放心用 `signal()` 而非 `signalAll()`，减少锁竞争。

## 使用要点

1. Condition 必须与创建它的锁**配套使用**，await/signal 前必须持有该锁；
2. 条件检查用 **while**，与 wait 一样要防虚假唤醒；
3. `await()` 抛受检异常 `InterruptedException`，必须显式处理；不想响应中断可用 `awaitUninterruptibly()`；
4. 多 Condition 的价值在于**按条件分队列**：同类条件一个队列，唤醒时互不干扰；
5. `signal()` 只在该队列所有线程等待同一条件时才安全，否则用 `signalAll()`；
6. 更高层的场景优先考虑 `BlockingQueue`（内部已用双 Condition 实现），无需手写。

## 参考

- [Condition API 文档](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/locks/Condition.html)
- [Java 官方教程：Lock Objects](https://docs.oracle.com/javase/tutorial/essential/concurrency/newlocks.html)