# 核心实现:ThreadPoolExecutor

`ThreadPoolExecutor` 是 Java 线程池的**标准实现类**，`Executors` 工厂创建的各种线程池底层都是它（或其子类）。掌握它的参数、流程和状态，就能完全掌控线程池的行为。本篇是 [线程复用:线程池](/java/thread/thread-pool) 的深入篇。

```java
ThreadPoolExecutor pool = new ThreadPoolExecutor(
    2, 4, 60, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(10),
    Executors.defaultThreadFactory(),
    new ThreadPoolExecutor.AbortPolicy()
);
```

## 构造参数详解

最全的构造器有七个参数：

```java
public ThreadPoolExecutor(
    int corePoolSize,                 // 核心线程数
    int maximumPoolSize,              // 最大线程数
    long keepAliveTime,               // 空闲存活时间
    TimeUnit unit,                    // 时间单位
    BlockingQueue<Runnable> workQueue,// 任务队列
    ThreadFactory threadFactory,      // 线程工厂
    RejectedExecutionHandler handler  // 拒绝策略
)
```

### 核心线程数:corePoolSize

池中常驻的线程数量（默认不回收，即使空闲）。提交任务时，只要当前线程数小于核心数，就**新建线程**执行——哪怕有空闲线程也一样，这是为了尽快把核心线程「填满」。

调用 `prestartAllCoreThreads()` 可以提前创建全部核心线程，避免首批任务的创建开销。

### 最大线程数:maximumPoolSize

池允许的线程总数上限 = 核心线程 + 临时线程。只有**队列满了**才会创建超出核心数的临时线程，所以搭配无界队列时此参数失效。

### 空闲存活时间:keepAliveTime / unit

临时线程空闲超过该时间后被回收。调用 `allowCoreThreadTimeOut(true)` 后对核心线程也生效（此时 keepAliveTime 必须大于 0）。

### 任务队列:workQueue

核心线程都忙时，新任务入队等待。常见选择：

| 队列 | 特点 | 影响 |
| --- | --- | --- |
| `ArrayBlockingQueue(n)` | 数组实现，**有界** | 推荐：队列满才扩容，满了触发拒绝策略 |
| `LinkedBlockingQueue()` | 链表实现，默认无界 | maximumPoolSize 失效，可能堆积 OOM |
| `SynchronousQueue` | 不存储元素，直接交接 | 每个任务必须有线程接手，否则立刻扩容（Cached 池用它） |
| `PriorityBlockingQueue` | 按优先级出队，无界 | 任务需实现 Comparable，注意堆积风险 |
| `DelayedWorkQueue` | 延迟出队，无界 | ScheduledThreadPoolExecutor 专用 |

### 线程工厂:threadFactory

负责创建线程，默认工厂生成的线程名是 `pool-1-thread-1` 这种无业务含义的名字。**强烈建议自定义**，出问题时线程栈一眼定位：

```java
ThreadFactory factory = new ThreadFactory() {
    private final AtomicInteger seq = new AtomicInteger(1);

    @Override
    public Thread newThread(Runnable r) {
        Thread t = new Thread(r, "order-pool-" + seq.getAndIncrement());
        t.setDaemon(false);
        return t;
    }
};
```

### 拒绝策略:handler

队列满且线程数达到上限时，新任务的处置方式，见下文专节。

## 任务执行流程

`execute()` 的完整决策链：

```
提交任务
  │
  ├─ 线程数 < corePoolSize？ ──是──► 新建核心线程执行
  │        否
  ├─ 队列未满？ ──────────────是──► 入队等待
  │        否
  ├─ 线程数 < maximumPoolSize？ ─是──► 新建临时线程执行
  │        否
  └─ 执行拒绝策略
```

对应源码的三段逻辑（简化）：

```java
public void execute(Runnable command) {
    int c = ctl.get();
    // 第一步：线程数不足核心数，直接加核心线程
    if (workerCountOf(c) < corePoolSize) {
        if (addWorker(command, true)) return;
        c = ctl.get();
    }
    // 第二步：池在运行且入队成功
    if (isRunning(c) && workQueue.offer(command)) {
        int recheck = ctl.get();
        if (!isRunning(recheck) && remove(command))
            reject(command);           // 入队后发现池关了，移除并拒绝
        else if (workerCountOf(recheck) == 0)
            addWorker(null, false);    // 保证至少有一个线程消费队列
    }
    // 第三步：入队失败（队列满），尝试加临时线程；失败则拒绝
    else if (!addWorker(command, false))
        reject(command);
}
```

::: tip 两个易错点
1. 顺序是「核心线程 → 队列 → 临时线程」，**队列优先于扩容**；
2. 核心线程未满时，即使有空闲线程也会新建线程，直到达到核心数。
:::

## 拒绝策略

### 四种内置策略

| 策略 | 行为 | 适用 |
| --- | --- | --- |
| `AbortPolicy`（默认） | 抛 `RejectedExecutionException` | 需要感知失败并处理 |
| `CallerRunsPolicy` | 提交任务的线程自己执行 | 不丢任务，天然反压限速 |
| `DiscardPolicy` | 静默丢弃 | 可丢弃的统计类任务 |
| `DiscardOldestPolicy` | 丢队首最老任务，重试提交 | 只关心最新数据的场景 |

### 自定义拒绝策略

实现 `RejectedExecutionHandler`，常见做法是记录日志、落库或转入备用队列：

```java
RejectedExecutionHandler handler = (task, executor) -> {
    // 记录被拒绝的任务，后续补偿处理
    System.err.println("任务被拒绝: " + task + "，池状态: " + executor.isShutdown());
    // 也可以：阻塞式入队，实现「永不拒绝」（注意会拖慢提交方）
    // executor.getQueue().put(task); // put 抛 InterruptedException，需处理
};
```

## 池状态与生命周期

### 五种状态

```
RUNNING ──shutdown()──► SHUTDOWN ──┐
   │                               ├──► TIDYING ──► TERMINATED
   └──shutdownNow()──► STOP ───────┘
```

| 状态 | 含义 |
| --- | --- |
| RUNNING | 接收新任务，处理队列任务 |
| SHUTDOWN | 不收新任务，但处理完队列中已有任务 |
| STOP | 不收新任务，不处理队列，中断正在执行的任务 |
| TIDYING | 所有任务终止，工作线程数为 0，过渡状态 |
| TERMINATED | terminated() 钩子执行完毕，彻底结束 |

状态和线程数被打包在一个 AtomicInteger（`ctl`）中：**高 3 位存状态，低 29 位存线程数**，一次 CAS 同时更新两者，避免加锁。

### 关闭方法对比

| 方法 | 新任务 | 队列任务 | 执行中任务 |
| --- | --- | --- | --- |
| `shutdown()` | 拒绝 | 继续执行完 | 不打断 |
| `shutdownNow()` | 拒绝 | 丢弃并返回 | 发送中断 |

优雅关闭的标准写法：

```java
pool.shutdown();
try {
    if (!pool.awaitTermination(60, TimeUnit.SECONDS)) { // 限时等待
        pool.shutdownNow(); // 超时强制关闭
    }
} catch (InterruptedException e) {
    pool.shutdownNow();
    Thread.currentThread().interrupt();
}
```

## 动态配置与监控

### 运行时调参

参数不是创建后就定死的，支持运行时修改（美团动态线程池方案的底层依据）：

```java
pool.setCorePoolSize(8);      // 调大核心数：立即补线程；调小：多余线程空闲后回收
pool.setMaximumPoolSize(16);
pool.setKeepAliveTime(30, TimeUnit.SECONDS);
```

### 监控指标

| 方法 | 含义 |
| --- | --- |
| `getPoolSize()` | 当前线程总数 |
| `getActiveCount()` | 正在执行任务的线程数（近似值） |
| `getQueue().size()` | 队列积压任务数 |
| `getCompletedTaskCount()` | 已完成任务总数 |
| `getLargestPoolSize()` | 历史峰值线程数 |

定期采集这些指标，可以在队列积压、线程打满时提前告警，而不是等 OOM。

## 使用要点

1. **显式指定七个参数**，不要用 Executors 快捷方法（无界队列/无上限线程的隐患）；
2. 队列容量、线程上限按业务压测确定：CPU 密集型约 `核数 + 1`，IO 密集型约 `核数 × 2` 起步；
3. 自定义 ThreadFactory 给线程命名，拒绝策略默认 Abort 并捕获处理，或按业务选 CallerRuns；
4. `submit` 提交的任务异常被封装进 Future，不调用 `get()` 就永远看不到——Runnable 任务建议内部 try-catch 兜底；
5. 应用退出前优雅关闭（shutdown + awaitTermination + shutdownNow 兜底）；
6. 不同业务隔离用池，避免相互拖累；关键池接入监控告警。

## 参考

- [ThreadPoolExecutor API 文档](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html)
- [Java 官方教程：Thread Pools](https://docs.oracle.com/javase/tutorial/essential/concurrency/pools.html)