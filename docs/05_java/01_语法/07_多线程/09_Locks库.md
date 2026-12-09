# 显式锁:Locks

`java.util.concurrent.locks` 包（简称 Locks 包）提供了比 `synchronized` 更灵活的**显式锁**工具，核心是三个锁实现：

| 锁 | 定位 | 典型场景 |
| --- | --- | --- |
| `ReentrantLock` | 可重入独占锁，synchronized 的增强版 | 需要 tryLock、公平锁、可中断等待 |
| `ReentrantReadWriteLock` | 读写锁，读共享、写独占 | 读多写少的缓存、配置 |
| `StampedLock` | 乐观读锁，JDK 8 引入 | 读极多写极少，追求极致性能 |

显式锁需要**手动加锁和释放**，这是它与 synchronized 最大的使用差异。

## ReentrantLock

### 基本用法

`lock()` 加锁、`unlock()` 释放，释放必须放在 `finally` 中，保证异常时也能解锁：

```java
import java.util.concurrent.locks.ReentrantLock;

class Counter {
    private int count = 0;
    private final ReentrantLock lock = new ReentrantLock();

    public void increment() {
        lock.lock();
        try {
            count++;
        } finally {
            lock.unlock(); // 无论是否异常，一定释放
        }
    }
}
```

::: warning 注意
`unlock()` 放错位置是显式锁最常见的事故：忘了写会导致其他线程永久阻塞；写在 try 内部则异常路径不解锁。**锁住代码，finally 解锁**是固定搭配。
:::

与 synchronized 一样，ReentrantLock 也是**可重入锁**：同一线程可以重复 `lock()`，每层都要对应一次 `unlock()`。

### 尝试加锁:tryLock()

拿不到锁不阻塞，立即返回 false；带超时的版本在时限内等待：

```java
if (lock.tryLock()) {          // 立即尝试，不阻塞
    try {
        // 拿到锁，执行业务
    } finally {
        lock.unlock();
    }
} else {
    // 没拿到，走降级逻辑
}
```

```java
// 最多等 100 毫秒，期间可被中断
try {
    if (lock.tryLock(100, java.util.concurrent.TimeUnit.MILLISECONDS)) {
        try {
            // 业务逻辑
        } finally {
            lock.unlock();
        }
    }
} catch (InterruptedException e) {
    Thread.currentThread().interrupt(); // 恢复中断标志
}
```

这是**避免死锁**的关键能力——synchronized 做不到超时放弃。

### 可中断等待:lockInterruptibly()

普通 `lock()` 等待期间不响应中断；`lockInterruptibly()` 在等待锁时可以被 `interrupt()` 打断，抛出 InterruptedException，适合需要取消任务的场景：

```java
try {
    lock.lockInterruptibly(); // 等待期间可被中断
    try {
        // 业务逻辑
    } finally {
        lock.unlock();
    }
} catch (InterruptedException e) {
    Thread.currentThread().interrupt(); // 被中断，放弃任务
}
```

### 公平锁

构造时传 `true` 开启公平模式，等待最久的线程优先获得锁：

```java
ReentrantLock fairLock = new ReentrantLock(true);
```

公平锁避免线程饥饿，但吞吐量明显低于非公平锁（默认），没有明确需求不要用。

## ReadWriteLock

### 读写锁规则

`ReadWriteLock` 维护一对锁：读锁共享、写锁独占：

| 当前持有 | 请求读锁 | 请求写锁 |
| --- | --- | --- |
| 无人持锁 | 允许 | 允许 |
| 读锁（可多个） | **允许**（读读共享） | 阻塞 |
| 写锁 | 阻塞 | 阻塞 |

读多写少的场景下，读操作不再互斥，并发度远高于独占锁。

### ReentrantReadWriteLock 示例

```java
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;

class Cache {
    private final Map<String, Object> map = new HashMap<>();
    private final ReadWriteLock rwLock = new ReentrantReadWriteLock();

    public Object get(String key) {
        rwLock.readLock().lock(); // 读锁：多个线程可同时读
        try {
            return map.get(key);
        } finally {
            rwLock.readLock().unlock();
        }
    }

    public void put(String key, Object value) {
        rwLock.writeLock().lock(); // 写锁：独占
        try {
            map.put(key, value);
        } finally {
            rwLock.writeLock().unlock();
        }
    }
}
```

### 锁降级

持有写锁时，可以**先获取读锁、再释放写锁**，把写锁降级为读锁，保证数据可见性的同时允许其他线程读：

```java
rwLock.writeLock().lock();
try {
    // 修改数据...
    rwLock.readLock().lock();   // 降级：先拿读锁
} finally {
    rwLock.writeLock().unlock(); // 再放写锁，此刻仍持有读锁
}
try {
    // 继续读取刚修改的数据，其他线程也可读
} finally {
    rwLock.readLock().unlock();
}
```

注意**不支持锁升级**：持有读锁时请求写锁会死锁（读锁不释放，写锁永远等不到）。

## StampedLock

### 乐观读

StampedLock（JDK 8）的核心卖点是**乐观读**：读之前不加锁，只拿一个「邮戳」（stamp），读完验证期间有没有写发生，没有就直接用数据：

```java
import java.util.concurrent.locks.StampedLock;

class Point {
    private double x, y;
    private final StampedLock sl = new StampedLock();

    public double distanceFromOrigin() {
        long stamp = sl.tryOptimisticRead(); // 乐观读，不加锁
        double cx = x, cy = y;               // 读取字段到局部变量
        if (!sl.validate(stamp)) {           // 验证期间是否有写
            stamp = sl.readLock();           // 有写，升级为悲观读锁
            try {
                cx = x;
                cy = y;
            } finally {
                sl.unlockRead(stamp);
            }
        }
        return Math.sqrt(cx * cx + cy * cy);
    }

    public void move(double dx, double dy) {
        long stamp = sl.writeLock(); // 写锁
        try {
            x += dx;
            y += dy;
        } finally {
            sl.unlockWrite(stamp);
        }
    }
}
```

无写竞争时乐观读几乎零开销，性能优于 ReadWriteLock。

### 使用限制

1. **不可重入**：同一线程重复获取会死锁，这是与 ReentrantLock 系列最大的区别；
2. **不支持 Condition**：需要等待/唤醒机制时用 ReentrantLock；
3. 读锁**不响应中断**（普通 readLock 路径），中断可能导致 CPU 飙升，需要用 `readLockInterruptibly()` 等可中断变体；
4. 基于邮戳的 API 容易写错，团队不熟悉时慎用。

## 如何选择

| 需求 | 推荐 |
| --- | --- |
| 简单互斥，不需要高级特性 | `synchronized`（自动释放，JVM 优化好） |
| tryLock / 公平锁 / 可中断 / 多 Condition | `ReentrantLock` |
| 读多写少 | `ReentrantReadWriteLock` |
| 读极多写极少、追求极致性能、能接受复杂度 | `StampedLock` |

## 参考

- [ReentrantLock API 文档](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html)
- [ReentrantReadWriteLock API 文档](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/locks/ReentrantReadWriteLock.html)
- [StampedLock API 文档](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/locks/StampedLock.html)