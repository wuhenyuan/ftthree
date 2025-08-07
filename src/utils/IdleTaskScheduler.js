// 空闲任务调度器：在浏览器主线程空闲时，批量执行任务队列
export default class IdleTaskScheduler {
  constructor(timeout = 300, retryCount = 16, timeRemaining = 3) {
    this.queue = []; // 待执行任务队列
    this.timeout = timeout; // 每个任务最大等待时间（ms）
    this.running = false; // 是否正在运行调度器
    this.onComplete = null; // 所有任务完成后的回调
    this.currentCallback = null; // 当前 requestIdleCallback 的句柄 ID（用于取消）
    this.retryCount = retryCount; // 最大重试次数
    this.timeRemaining = timeRemaining; // 每次执行任务时剩余的时间阈值（ms）
  }

  addTask(taskOrTasks) {
    const tasks = Array.isArray(taskOrTasks) ? taskOrTasks : [taskOrTasks];
    this.queue.push(...tasks);
    if (!this.running) {
      this.running = true;
      this.runNext();
    }
  }

  clear() {
    this.queue = [];
    this.running = false;

    // ❗取消正在等待执行的 idleCallback
    if (this.currentCallback !== null) {
      cancelIdleCallback(this.currentCallback);
      this.currentCallback = null;
    }
  }

  setOnComplete(callback) {
    this.onComplete = callback;
  }

  runNext(retryCount = 0) {
    if (this.queue.length === 0) {
      this.running = false;
      if (this.onComplete) this.onComplete();
      return;
    }

    const task = this.queue.shift();

    this.currentCallback = requestIdleCallback(
      deadline => {
        this.currentCallback = null; // 执行后清空 ID

        const { didTimeout } = deadline;
        const enoughTime = didTimeout || deadline.timeRemaining() > this.timeRemaining;

        if (enoughTime || retryCount >= this.retryCount) {
          task();
          this.runNext(0);
        } else {
          this.queue.unshift(task);
          this.runNext(retryCount + 1);
        }
      },
      { timeout: this.timeout }
    );
  }
}
