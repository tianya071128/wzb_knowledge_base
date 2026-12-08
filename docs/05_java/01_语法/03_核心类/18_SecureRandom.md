# SecureRandom：密码学安全随机数

`java.security.SecureRandom` 是密码学安全的随机数生成器，用于生成不可预测的随机数。

## 特点

- **密码学安全**：生成的随机数不可预测
- **真随机**：使用系统熵源（如硬件噪声）作为种子
- **性能较低**：比 `Random` 和 `ThreadLocalRandom` 慢
- **适用于安全场景**：生成密钥、令牌、盐值等

## 构造器

### 默认算法:`SecureRandom()`

```java
public SecureRandom()
```

使用系统默认的最高优先级算法。

```java
SecureRandom random = new SecureRandom();
```

### 指定种子:`SecureRandom(byte[] seed)`

```java
public SecureRandom(byte[] seed)
```

```java
SecureRandom random = new SecureRandom(seedBytes);
```

## 实例方法

### 填充随机字节:`nextBytes(byte[] bytes)`

```java
public void nextBytes(byte[] bytes)
```

**最常用**，生成密码学安全的随机字节。

```java
SecureRandom random = new SecureRandom();
byte[] bytes = new byte[32];
random.nextBytes(bytes);
```

### 生成整数:`nextInt()` / `nextInt(int bound)`

```java
public int nextInt()
public int nextInt(int bound)
```

```java
random.nextInt(100); // [0, 100)
```

### 生成长整数:`nextLong()`

```java
public long nextLong()
```

### 生成布尔值:`nextBoolean()`

```java
public boolean nextBoolean()
```

### 设置种子:`setSeed(byte[] seed)` / `setSeed(long seed)`

```java
public void setSeed(byte[] seed)
public void setSeed(long seed)
```

补充熵源，增强随机性。

```java
random.setSeed(System.currentTimeMillis());
```

## 静态方法

### 指定算法获取实例:`getInstance(String algorithm)`

```java
public static SecureRandom getInstance(String algorithm) throws NoSuchAlgorithmException
```

抛出受检异常 `NoSuchAlgorithmException`，必须处理。

```java
try {
    SecureRandom random = SecureRandom.getInstance("SHA1PRNG");
} catch (NoSuchAlgorithmException e) {
    e.printStackTrace();
}
```

### 生成种子:`getSeed(int numBytes)`

```java
public static byte[] getSeed(int numBytes)
```

```java
byte[] seed = SecureRandom.getSeed(20);
```

## 实际应用示例

```java
// 生成安全令牌
public static String generateToken(int length) {
    SecureRandom random = new SecureRandom();
    byte[] bytes = new byte[length];
    random.nextBytes(bytes);
    return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
}

// 生成密码盐值
public static byte[] generateSalt() {
    byte[] salt = new byte[16];
    new SecureRandom().nextBytes(salt);
    return salt;
}
```

## 常用算法

```java
// 查看可用算法
for (String algorithm : Security.getAlgorithms("SecureRandom")) {
    System.out.println(algorithm);
}
// SHA1PRNG：基于 SHA-1
// NativePRNG：操作系统原生熵源（/dev/urandom）
// Windows-PRNG：Windows CryptoAPI
```

## SecureRandom vs Random vs ThreadLocalRandom

| 特性     | SecureRandom | Random   | ThreadLocalRandom |
| -------- | ------------ | -------- | ----------------- |
| 安全性   | 密码学安全   | 伪随机   | 伪随机            |
| 可预测性 | 不可预测     | 可预测   | 可预测            |
| 性能     | 慢           | 快       | 最快（多线程）    |
| 适用场景 | 安全敏感     | 一般场景 | 多线程            |

> 密钥、令牌、盐值等安全场景用 `SecureRandom`；一般随机数用 `ThreadLocalRandom`（多线程）或 `Random`（单线程）。

## 参考

- [Java 官方文档 - SecureRandom](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/security/SecureRandom.html)
