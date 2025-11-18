import { WorkerMessageType } from '../../worker/protocol';
import FakeVegetationWorker from '../../worker/FakeVegetationWorker';

function createDefaultWorker() {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') {
    return new FakeVegetationWorker();
  }
  try {
    const url = new URL('../../worker/VegetationWorker.js', import.meta.url);
    return new Worker(url, { type: 'module' });
  } catch (error) {
    console.warn('[VegetationTaskManager] 无法实例化 Worker，使用 FakeWorker。', error);
    return new FakeVegetationWorker();
  }
}

export default class VegetationTaskManager {
  constructor(options = {}) {
    const factory = options.workerFactory || createDefaultWorker;
    this.onResult = options.onResult || (() => {});
    this.onError = options.onError || (() => {});
    this.worker = factory();
    this.tasks = new Map();

    if (this.worker) {
      this.worker.onmessage = (event) => {
        const { type, payload } = event.data || {};
        if (type === WorkerMessageType.result) {
          if (payload?.done && payload.layerId) {
            this.tasks.delete(payload.layerId);
          }
          this.onResult(payload);
        } else if (type === WorkerMessageType.error) {
          if (payload?.layerId) {
            this.tasks.delete(payload.layerId);
          }
          this.onError(payload);
        }
      };
      if (typeof this.worker.addEventListener === 'function') {
        this.worker.addEventListener('error', event => {
          this.onError({ message: event.message, error: event });
        });
      }
    }
  }

  buildTransferList(payload) {
    const transfer = [];
    if (!payload?.targets?.length) {
      return transfer;
    }
    payload.targets.forEach(target => {
      if (target?.positions?.buffer) {
        transfer.push(target.positions.buffer);
      }
      if (target?.indices?.buffer) {
        transfer.push(target.indices.buffer);
      }
      if (target?.matrix?.buffer) {
        transfer.push(target.matrix.buffer);
      }
    });
    return transfer;
  }

  startTask(payload) {
    if (!payload?.layerId || !this.worker) return;
    this.tasks.set(payload.layerId, true);
    const message = {
      type: WorkerMessageType.start,
      payload
    };
    const transfer = this.buildTransferList(payload);
    if (transfer.length) {
      this.worker.postMessage(message, transfer);
    } else {
      this.worker.postMessage(message);
    }
  }

  cancelTask(layerId) {
    if (!this.tasks.has(layerId) || !this.worker) {
      return;
    }
    this.tasks.delete(layerId);
    this.worker.postMessage({
      type: WorkerMessageType.cancel,
      payload: { layerId }
    });
  }

  dispose() {
    this.tasks.clear();
    if (this.worker?.terminate) {
      this.worker.terminate();
    }
  }
}
