import { WorkerMessageType } from './protocol';

export default class FakeVegetationWorker {
  constructor() {
    this.onmessage = null;
    this.pending = new Map();
  }

  postMessage(message) {
    const { type, payload } = message;
    if (type === WorkerMessageType.start) {
      this.handleStart(payload);
    } else if (type === WorkerMessageType.cancel) {
      this.pending.delete(payload.layerId);
    }
  }

  handleStart(payload) {
    const taskId = payload.layerId;
    if (this.pending.has(taskId)) {
      this.pending.delete(taskId);
    }
    const timer = setTimeout(() => {
      this.pending.delete(taskId);
      if (typeof this.onmessage === 'function') {
        this.onmessage({
          data: {
            type: WorkerMessageType.result,
            payload: {
              layerId: taskId,
              batch: null,
              done: true
            }
          }
        });
      }
    }, 0);
    this.pending.set(taskId, timer);
  }

  terminate() {
    this.pending.forEach(timer => clearTimeout(timer));
    this.pending.clear();
  }
}
