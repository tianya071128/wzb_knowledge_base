# 异步编排:CompletableFuture

`CompletableFuture` 是 JDK 8 引入的异步编程核心类，同时实现 `Future` 和 `CompletionStage` 两个接口：既保留了 Future「取结果、查状态、取消」的能力，又补齐了**回调、链式转换、多任务组合、异常处理**——异步任务可以像流水线一样编排，而不必阻塞等待。

```java
CompletableFuture.supplyAsync(() -> queryUser(id))   // 异步查用户
    .thenApply(user -> user.getName())               // 转换结果
    .thenAccept(name -> System.out.println(name))    // 消费结果
    .exceptionally(e -> { e.printStackTrace(); return null; }); // 兜底
```

## 创建异步任务

### 无返回值异步:runAsync()

```java
static CompletableFuture<Void> runAsync(Runnable runnable)
static CompletableFuture<Void> runAsync(Runnable runnable, Executor executor)
```

```java
CompletableFuture<Void> f = CompletableFuture.runAsync(() -> {
    System.out.println("异步执行，无结果");
});
```

### 有返回值异步:supplyAsync()

```java
static <U> CompletableFuture<U> supplyAsync(Supplier<U> supplier)
static <U> CompletableFuture<U> supplyAsync(Supplier<U> supplier, Executor executor)
```

```java
CompletableFuture<Integer> f = CompletableFuture.supplyAsync(() -> {
    return 42; // 计算结果
});
```

### 直接包装已有结果:completedFuture()

```java
static <U> CompletableFuture<U> completedFuture(U value)
```

把一个现成的值包装成「已完成」的 CompletableFuture，常用于缓存命中、默认值分支，让后续链路写法统一。

::: warning 默认线程池
不传 Executor 时，任务跑在 `ForkJoinPool.commonPool()` 上——它是**全 JVM 共享**的池，线程数约为 CPU 核数减 1。IO 密集型任务会把它占满，拖累其他使用者（如并行 Stream）。**生产环境务必传入自定义线程池**。
:::

### 传入自定义线程池

创建方法和所有 `xxxAsync` 变体都有带 `Executor` 参数的重载，把线程池作为最后一个参数传入即可。

**创建任务时传第二参**：

```java
// 先建自定义池（显式参数 + 命名线程）
ExecutorService bizPool = new ThreadPoolExecutor(
    4, 8, 60, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(100),
    r -> new Thread(r, "biz-async"),
    new ThreadPoolExecutor.CallerRunsPolicy()
);

CompletableFuture<Integer> f = CompletableFuture.supplyAsync(() -> queryPrice(), bizPool);
CompletableFuture<Void> g = CompletableFuture.runAsync(() -> sendLog(), bizPool);
```

**链式回调时用 Async 变体传末参**。每个编排方法都有三个版本，以 thenApply 为例：

```java
f.thenApply(fn);               // ① 同步执行：在完成上一步的那个线程里直接跑
f.thenApplyAsync(fn);          // ② 异步执行：提交到 commonPool
f.thenApplyAsync(fn, bizPool); // ③ 异步执行：提交到【自定义池】
```

完整链路示例：

```java
CompletableFuture<String> page = CompletableFuture
    .supplyAsync(() -> queryUser(id), bizPool)         // 查用户 → bizPool
    .thenApplyAsync(user -> queryOrder(user), bizPool) // 查订单 → bizPool
    .thenApplyAsync(order -> render(order), bizPool)   // 渲染 → bizPool
    .exceptionally(e -> "降级页面");
```

thenAcceptAsync、thenRunAsync、thenComposeAsync、thenCombineAsync、handleAsync、whenCompleteAsync 等全部同理。

两个注意点：

1. **只有 Async 变体能传池**：非 Async 版本没有 Executor 重载，执行线程取决于上一步在哪个线程完成，行为不确定；耗时回调想明确控制线程，用 `xxxAsync(fn, pool)`；
2. 参数类型是 `Executor`，ExecutorService、ThreadPoolExecutor 等都能直接传；池的生命周期自己管理，应用关闭时记得 shutdown。

一句话记忆：**创建传第二参，回调用 Async 传末参**。

## 获取结果

### 阻塞获取:join()

```java
T join()
```

与 `Future.get()` 类似，但抛的是**非受检**的 `CompletionException`，不需要 try-catch 受检异常，Lambda 里用起来更顺手：

```java
Integer result = CompletableFuture.supplyAsync(() -> 42).join();
```

### 手动完成:complete()

```java
boolean complete(T value)
```

从外部直接塞入结果，任务立即视为完成（还没跑完的任务结果会被丢弃）。适合「回调转 Future」场景，如把 MQ 消息、HTTP 回调适配成 CompletableFuture。

## 链式编排

以下方法都接收函数式参数，返回**新的 CompletableFuture**，可以一直点下去。每个方法都有 `xxxAsync` 变体（可另传线程池），表示回调在异步线程执行。

### 转换结果:thenApply()

```java
<U> CompletableFuture<U> thenApply(Function<? super T, ? extends U> fn)
```

上一步的结果 → 函数转换 → 新结果，相当于 Stream 的 map：

```java
CompletableFuture<String> f = CompletableFuture
    .supplyAsync(() -> 42)
    .thenApply(n -> "结果:" + n); // Integer → String
```

### 消费结果:thenAccept()

```java
CompletableFuture<Void> thenAccept(Consumer<? super T> action)
```

消费结果，不再产出新值（返回 `CompletableFuture<Void>`）：

```java
f.thenAccept(System.out::println);
```

### 继续执行:thenRun()

```java
CompletableFuture<Void> thenRun(Runnable action)
```

不关心上一步结果，只是「做完之后接着做」：

```java
f.thenRun(() -> System.out.println("收尾清理"));
```

### 串行依赖:thenCompose()

```java
<U> CompletableFuture<U> thenCompose(Function<? super T, ? extends CompletionStage<U>> fn)
```

第二步**本身也是异步任务**时用它衔接，避免嵌套 `CompletableFuture<CompletableFuture<U>>`，相当于 flatMap：

```java
CompletableFuture<String> f = queryUserAsync(id)          // 异步查用户
    .thenCompose(user -> queryOrderAsync(user.getId()));  // 再异步查订单
```

### 合并两任务:thenCombine()

```java
<U, V> CompletableFuture<V> thenCombine(CompletionStage<? extends U> other,
                                        BiFunction<? super T, ? super U, ? extends V> fn)
```

两个**互不依赖**的任务并行执行，都完成后合并结果：

```java
CompletableFuture<Integer> price = CompletableFuture.supplyAsync(() -> queryPrice());
CompletableFuture<Integer> stock = CompletableFuture.supplyAsync(() -> queryStock());

CompletableFuture<String> page = price.thenCombine(stock,
    (p, s) -> "价格:" + p + " 库存:" + s); // 并行查询，汇总展示
```

### 全部完成:allOf()

```java
static CompletableFuture<Void> allOf(CompletableFuture<?>... cfs)
```

等所有任务完成。注意返回 `Void`，**不汇总结果**，需要自己从各 future 取：

```java
CompletableFuture<Integer> a = CompletableFuture.supplyAsync(() -> 1);
CompletableFuture<Integer> b = CompletableFuture.supplyAsync(() -> 2);

CompletableFuture.allOf(a, b).join(); // 等两个都完成
int sum = a.join() + b.join();        // 此时 join 不阻塞
```

### 任一完成:anyOf()

```java
static CompletableFuture<Object> anyOf(CompletableFuture<?>... cfs)
```

任意一个完成就返回，结果是 Object，适合「多路竞速取最快」的场景。

## 异常处理

### 异常兜底:exceptionally()

```java
CompletableFuture<T> exceptionally(Function<Throwable, ? extends T> fn)
```

链路上任何一步抛异常都会跳到这里，返回一个替代值，相当于 catch：

```java
CompletableFuture<Integer> f = CompletableFuture
    .supplyAsync(() -> 10 / 0)
    .exceptionally(e -> 0); // 出错给默认值 0
```

### 成功失败都处理:handle()

```java
<U> CompletableFuture<U> handle(BiFunction<? super T, Throwable, ? extends U> fn)
```

无论成功失败都执行：成功时第二个参数为 null，失败时第一个参数为 null：

```java
f.handle((result, e) -> e != null ? "失败:" + e.getMessage() : "成功:" + result);
```

### 完成回调:whenComplete()

```java
CompletableFuture<T> whenComplete(BiConsumer<? super T, ? super Throwable> action)
```

与 handle 类似，但**不改变结果**（原值/原异常继续向下传），适合记日志、打点：

```java
f.whenComplete((result, e) -> {
    if (e != null) log.error("任务失败", e);
});
```

## 使用要点

1. **传自定义线程池**：默认 commonPool 全 JVM 共享，IO 任务会拖垮它；不同业务用不同池隔离；
2. 区分 thenApply（同步回调，可能在上一步的线程执行）与 thenApplyAsync（提交到池执行），对耗时回调显式选 Async 变体；
3. `join()` 抛非受检 CompletionException，`get()` 抛受检异常——链路末端统一处理异常，别漏了 exceptionally/handle；
4. allOf 不汇总结果；anyOf 返回 Object 需要强转；
5. 回调里再抛异常会沿链路传播，最终在 join/get 处爆出，务必设置兜底；
6. 超时控制：JDK 9+ 可用 `orTimeout()` / `completeOnTimeout()`，JDK 8 需自行配合调度线程池实现。

## 参考

- [CompletableFuture API 文档](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/CompletableFuture.html)
- [CompletionStage API 文档](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/CompletionStage.html)