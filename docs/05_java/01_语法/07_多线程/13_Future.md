# 异步结果:Future

`Future` 是 JDK 5 引入的接口，表示**一个异步计算的未来结果**：任务提交给线程池后立刻返回一个 Future 凭证，结果还没算出来，但你可以稍后凭它取结果、查状态、取消任务。

```java
Future<Integer> future = pool.submit(() -> 1 + 1); // 立刻返回，不等计算
// ...干别的事...
Integer result = future.get(); // 需要结果时再取
```

## Callable 接口

`Callable<V>` 是「有返回值的任务」接口，与 Runnable 同为线程池可执行的任务类型，是 Future 结果的来源：

```java
@FunctionalInterface
public interface Callable<V> {
    V call() throws Exception; // 执行任务，返回结果，允许抛受检异常
}
```

### 与 Runnable 的对比

| 对比项 | Runnable | `Callable<V>` |
| --- | --- | --- |
| 方法 | `void run()` | `V call()` |
| 返回值 | 无 | 有，类型由泛型 V 指定 |
| 受检异常 | 不能抛，只能内部消化 | **可以直接抛**，由 Future 包装传递 |
| 引入版本 | JDK 1.0 | JDK 5 |
| 使用方式 | execute / submit / new Thread | submit / invokeAll / invokeAny |

```java
Runnable task1 = () -> System.out.println("无结果");

Callable<Integer> task2 = () -> {
    // 可以直接抛受检异常，不必 try-catch
    return Integer.parseInt("42");
};
```

### 与 Future 的关系

Callable 负责「算」，Future 负责「取」：`submit(callable)` 把任务交给线程池，立刻返回 Future 凭证；任务中抛出的异常不会打印，而是被封装进 Future，调用 `get()` 时以 `ExecutionException` 的形式抛出。

```
Callable.call() ──提交──► 线程池执行 ──结果/异常──► Future.get() 取出
```

两者由 `FutureTask` 衔接——它同时实现 Runnable 和 Future，既可以直接交给 Thread 执行，也可以提交给线程池：

```java
FutureTask<Integer> task = new FutureTask<>(() -> 42);
new Thread(task).start(); // 当作 Runnable 用
try {
    Integer result = task.get(); // 当作 Future 用
} catch (InterruptedException e) {
    Thread.currentThread().interrupt();
} catch (ExecutionException e) {
    e.getCause().printStackTrace();
}
```

::: tip 补充
`Executors.callable(runnable)` 可以把 Runnable 适配成 Callable（结果恒为 null），便于统一走 submit 流程。
:::

## 如何获得 Future

Future 是接口，没有公开构造器，主要通过 `ExecutorService.submit()` 获得：

```java
import java.util.concurrent.*;

class FutureDemo {
    public static void main(String[] args) {
        ExecutorService pool = Executors.newFixedThreadPool(2);

        // 提交 Callable，返回带结果的 Future
        Future<Integer> future = pool.submit(() -> {
            Thread.sleep(500); // 模拟耗时计算
            return 42;
        });

        try {
            Integer result = future.get(); // 阻塞直到算完
            System.out.println(result);    // 42
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } catch (ExecutionException e) {
            // 任务内部抛出的异常被包装在这里
            Throwable cause = e.getCause();
            cause.printStackTrace();
        } finally {
            pool.shutdown();
        }
    }
}
```

`submit(Runnable)` 也返回 Future，但结果恒为 null（可传一个预设结果对象）。

## 核心方法

### 阻塞获取结果:get()

```java
V get() throws InterruptedException, ExecutionException
```

一直阻塞到任务完成，返回结果。任务中抛出的异常被包装为 `ExecutionException`，通过 `getCause()` 取原始异常。**两个受检异常都必须显式处理**。

### 限时获取结果:get(long timeout, TimeUnit unit)

```java
V get(long timeout, TimeUnit unit)
    throws InterruptedException, ExecutionException, TimeoutException
```

最多等待指定时间，超时抛 `TimeoutException`（任务仍在后台继续跑）。生产环境推荐用它，避免永久阻塞：

```java
try {
    Integer result = future.get(1, TimeUnit.SECONDS);
} catch (TimeoutException e) {
    future.cancel(true); // 超时后取消任务
} catch (InterruptedException e) {
    Thread.currentThread().interrupt();
} catch (ExecutionException e) {
    e.getCause().printStackTrace();
}
```

### 取消任务:cancel(boolean mayInterruptIfRunning)

```java
boolean cancel(boolean mayInterruptIfRunning)
```

- 任务还没开始：从队列移除，不再执行；
- 任务正在执行：参数为 true 时向执行线程发**中断**（任务需响应中断才会停），false 则任其跑完；
- 任务已完成/已取消：返回 false。

取消成功后，`get()` 会抛 `CancellationException`。

### 判断是否完成:isDone()

```java
boolean isDone()
```

正常完成、异常结束、被取消，都返回 true——「完成」不等于「成功」。

### 判断是否取消:isCancelled()

```java
boolean isCancelled()
```

任务在完成前被取消则返回 true。

## Future 的局限

Future 只解决了「拿到异步结果的凭证」，用起来仍有明显痛点：

1. **get() 阻塞**：取结果必须阻塞等待，或者轮询 isDone() 浪费 CPU；
2. **无法链式处理**：「算完 A 再算 B」只能 get 到 A 的结果后手动提交 B；
3. **无法组合**：多个任务「全部完成」「任一完成」需要自己写循环协调；
4. **无法手动完成**：不能从外部直接塞一个结果进去；
5. **没有回调**：任务完成时不能自动触发后续动作。

这些痛点由 JDK 8 的 [异步编排:CompletableFuture](/java/thread/completable-future) 解决——它实现了 Future 接口，并补齐了回调、链式、组合能力。

## 注意事项

1. `get()` 的两个受检异常必须处理；任务异常不会自动打印，**不调 get 就永远看不到**；
2. 尽量用带超时的 get，防止下游故障拖死调用线程；
3. `cancel(true)` 只是发中断，任务代码不检查中断标志就不会停；
4. `isDone() == true` 不代表成功，异常和取消也算 done；
5. 新代码涉及异步编排时，优先 CompletableFuture。

## 参考

- [Future API 文档](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/Future.html)
- [Java 官方教程：Executor Interfaces](https://docs.oracle.com/javase/tutorial/essential/concurrency/exinter.html)