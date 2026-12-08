# Thread 类

## 什么是 Thread

`java.lang.Thread` 是 Java 中表示线程的类，每个 `Thread` 对象对应一个执行线程。JVM 启动时会自动创建主线程（`main`），其余线程通过 `Thread` 对象创建和管理。

```java
// 获取当前正在执行的线程
Thread current = Thread.currentThread();
System.out.println(current.getName()); // main
```

## 构造方法

`Thread` 提供了 8 个构造方法，核心参数有三个：**线程组**（`ThreadGroup`）、**任务**（`Runnable`）、**线程名**（`String`），其余参数（栈大小、访问控制上下文）日常很少使用。

### 创建默认线程:Thread()

```java
public Thread()
```

创建无任务、默认名称的线程。名称自动生成为 `Thread-N`（N 从 0 递增）。需要继承 `Thread` 并重写 `run()` 才有实际逻辑。

```java
Thread t = new Thread();
System.out.println(t.getName()); // Thread-0
```

### 指定线程名:Thread(String name)

```java
public Thread(String name)
```

创建指定名称的线程，便于日志排查和线程 dump 分析。

```java
Thread t = new Thread("order-worker");
System.out.println(t.getName()); // order-worker
```

### 指定任务:Thread(Runnable target)

```java
public Thread(Runnable target)
```

创建执行指定任务的线程，名称仍为默认的 `Thread-N`。**最常用的构造方法**。

```java
Thread t = new Thread(() -> System.out.println("执行任务"));
t.start();
```

### 指定任务和名称:Thread(Runnable target, String name)

```java
public Thread(Runnable target, String name)
```

同时指定任务和线程名，生产环境推荐写法。

```java
Thread t = new Thread(() -> download(), "download-worker");
t.start();
```

### 指定线程组:Thread(ThreadGroup group, Runnable target) / Thread(ThreadGroup group, Runnable target, String name)

```java
public Thread(ThreadGroup group, Runnable target)
public Thread(ThreadGroup group, Runnable target, String name)
```

指定线程所属的线程组。线程组用于批量管理线程（统一设置优先级、统一中断），现代开发中已很少使用，通常由线程池替代。

```java
ThreadGroup group = new ThreadGroup("workers");
Thread t = new Thread(group, () -> work(), "worker-1");
```

### 指定线程组和栈大小:Thread(ThreadGroup group, String name) / Thread(ThreadGroup group, Runnable target, String name, long stackSize)

```java
public Thread(ThreadGroup group, String name)
public Thread(ThreadGroup group, Runnable target, String name, long stackSize)
```

`stackSize` 指定线程栈大小（字节），`0` 表示使用平台默认值。该参数高度依赖平台，一般不建议手动设置。

## 实例方法

实例方法作用于调用它的 Thread 对象所代表的线程。

### 启动线程:start()

```java
public synchronized void start()
```

启动线程：JVM 创建新的操作系统线程，就绪后自动调用 `run()`。同一线程对象只能调用一次，重复调用抛出 `IllegalThreadStateException`。

```java
Thread t = new Thread(() -> System.out.println("新线程"));
t.start(); // 新线程执行
```

### 线程执行体:run()

```java
public void run()
```

线程的执行体。如果构造时传入了 `Runnable`，默认实现是调用 `target.run()`；继承 `Thread` 时需重写此方法。**直接调用 `run()` 不会创建新线程**。

```java
class MyThread extends Thread {
    @Override
    public void run() {
        System.out.println("线程逻辑");
    }
}
```

### 等待线程结束:join()

```java
public final void join() throws InterruptedException
public final void join(long millis) throws InterruptedException
```

让**当前线程**等待目标线程执行结束。常用于主线程等待子线程完成后再汇总结果。

> **必须处理异常**：`join()` 声明抛出受检异常 `InterruptedException`，调用时必须 try-catch 或向上抛出，否则编译不通过。等待期间当前线程被中断会立即抛出该异常，捕获后应恢复中断标志，不要吞掉信号。

```java
Thread t = new Thread(() -> compute());
t.start();
try {
    t.join(); // main 线程阻塞，直到 t 执行完毕
} catch (InterruptedException e) {
    Thread.currentThread().interrupt(); // 恢复中断标志
}
System.out.println("子线程已完成，继续汇总");
```

带超时版本最多等待指定毫秒，超时后不再等待继续执行。

### 中断线程:interrupt() / isInterrupted() / interrupted()

```java
public void interrupt()
public boolean isInterrupted()
public static boolean interrupted()
```

中断机制三件套：

- `interrupt()`：设置目标线程的中断标志；若目标线程处于 `sleep`/`wait`/`join` 阻塞中，会使其抛出 `InterruptedException`；
- `isInterrupted()`：实例方法，查询中断标志，**不清除**；
- `interrupted()`：静态方法，查询**当前线程**的中断标志并**清除**。

```java
Thread t = new Thread(() -> {
    // 为什么用 Thread.currentThread() 而不是 t.isInterrupted()：
    // 1. Lambda 在新线程中执行，currentThread() 拿到的就是正在执行这段代码的线程本身，
    //    不依赖外部变量，任务复用到任何线程都能正确检查自己的中断标志；
    // 2. 外部变量 t 在 Lambda 创建时可能尚未完成赋值，直接引用会有初始化时序问题；
    // 3. isInterrupted() 只查询不清除标志，适合在循环条件中反复检查。
    while (!Thread.currentThread().isInterrupted()) {
        // 工作循环
    }
});
t.start();
t.interrupt(); // 请求停止
```

### 设置和获取线程名:setName() / getName()

```java
public final void setName(String name)
public final String getName()
```

设置 / 获取线程名称。线程名随时可改，建议在启动前设置有业务含义的名称。

```java
Thread t = new Thread(task);
t.setName("payment-worker");
System.out.println(t.getName()); // payment-worker
```

### 设置和获取优先级:setPriority() / getPriority()

```java
public final void setPriority(int newPriority)
public final int getPriority()
```

设置 / 获取线程优先级，范围 `1 ~ 10`，默认 `5`。常量：

- `Thread.MIN_PRIORITY` = 1
- `Thread.NORM_PRIORITY` = 5
- `Thread.MAX_PRIORITY` = 10

优先级只是给调度器的**建议**，不同操作系统实现差异大，**不能依赖优先级保证执行顺序**。

```java
t.setPriority(Thread.MAX_PRIORITY);
```

### 设置和判断守护线程:setDaemon() / isDaemon()

```java
public final void setDaemon(boolean on)
public final boolean isDaemon()
```

设置 / 判断守护线程。必须在 `start()` 之前调用，否则抛出 `IllegalThreadStateException`。所有用户线程结束后 JVM 直接退出，不等待守护线程。

```java
Thread t = new Thread(() -> heartbeat());
t.setDaemon(true);
t.start();
```

### 获取线程状态:getState()

```java
public Thread.State getState()
```

返回线程当前状态（`NEW`、`RUNNABLE`、`BLOCKED`、`WAITING`、`TIMED_WAITING`、`TERMINATED`）。

```java
System.out.println(t.getState()); // RUNNABLE
```

### 判断线程是否存活:isAlive()

```java
public final boolean isAlive()
```

判断线程是否已启动且尚未终止。

```java
t.start();
System.out.println(t.isAlive()); // true
```

### 设置未捕获异常处理器:setUncaughtExceptionHandler()

```java
public void setUncaughtExceptionHandler(UncaughtExceptionHandler eh)
```

设置线程未捕获异常的处理器。线程 `run()` 中抛出的未捕获异常默认只打印堆栈，通过该处理器可以统一记录日志或告警。

```java
t.setUncaughtExceptionHandler((thread, ex) ->
    System.err.println(thread.getName() + " 异常：" + ex.getMessage()));
```

## 静态方法

静态方法作用于**当前正在执行的线程**，而不是某个 Thread 对象。

### 获取当前线程:currentThread()

```java
public static Thread currentThread()
```

返回当前正在执行代码的线程对象，常用于获取线程名、判断中断状态。

```java
String name = Thread.currentThread().getName();
```

### 暂停当前线程:sleep()

```java
public static void sleep(long millis) throws InterruptedException
public static void sleep(long millis, int nanos) throws InterruptedException
```

让**当前线程**暂停指定时间，进入 `TIMED_WAITING` 状态。注意：

- 作用于当前线程，而不是调用它的线程对象；
- **不会释放已持有的锁**；
- 睡眠期间被中断会抛出 `InterruptedException` 并清除中断标志。

```java
try {
    Thread.sleep(1000); // 当前线程暂停 1 秒
} catch (InterruptedException e) {
    Thread.currentThread().interrupt();
}
```

### 让出 CPU:yield()

```java
public static void yield()
```

提示调度器当前线程愿意让出 CPU，从运行态回到就绪态，但调度器**可以忽略**这个提示，也可能立刻再次调度该线程。实际开发中很少使用。

```java
Thread.yield(); // 只是提示，不保证让出
```

## 已废弃的方法

以下方法因安全问题已废弃，**不要使用**：

| 方法 | 废弃原因 | 替代方案 |
| --- | --- | --- |
| `stop()` | 强制终止线程，立即释放所有锁，可能导致对象状态不一致 | 中断机制 + 任务逻辑检查 |
| `suspend()` / `resume()` | 挂起时不释放锁，极易造成死锁 | `wait()`/`notify()` 或 `LockSupport` |
| `destroy()` | 从未实现，调用直接抛异常 | 无 |

## 注意事项

1. `start()` 才是启动线程，`run()` 只是普通方法调用；
2. `sleep()`、`yield()`、`currentThread()`、`interrupted()` 都是**静态方法**，作用于当前线程；
3. `sleep()` 不释放锁，`wait()` 才释放锁；
4. `join()`、`sleep()` 都抛出受检异常 `InterruptedException`，必须处理且捕获后应恢复中断标志；
5. 优先级和 `yield()` 都只是调度建议，不能用来控制执行顺序；
6. 线程名、守护标记建议在 `start()` 前设置完毕。
