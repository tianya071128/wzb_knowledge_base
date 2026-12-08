public class Main {
    public static void main(String[] args) throws InterruptedException {
        System.out.println("主线程开始执行");
        Thread thread = new Thread(() -> {
            System.out.println("子线程开始执行");
            System.out.println("子线程结束执行");
        });
        thread.start();
        System.out.println("主线程结束执行");

        // 线程的状态变化
        Thread t = new Thread(() -> {
            try {
                Thread.sleep(1000);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        });

        System.out.println(t.getState()); // NEW
        t.start();
        System.out.println(t.getState()); // RUNNABLE
        Thread.sleep(100); // 主要是等待线程进入TIMED_WAITING状态
        System.out.println(t.getState()); // TIMED_WAITING
    }
}
