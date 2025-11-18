import ScatterGenerator from '../src/core/ScatterGenerator';
import SimpleSurfaceSampler from '../src/surface/SimpleSurfaceSampler';
import { WorkerMessageType } from './protocol';

const activeTasks = new Map();

self.onmessage = (event) => {
  const { type, payload } = event.data || {};
  if (type === WorkerMessageType.start) {
    startTask(payload);
    return;
  }
  if (type === WorkerMessageType.cancel) {
    cancelTask(payload?.layerId);
  }
};

function startTask(payload) {
  if (!payload?.layerId) {
    return;
  }
  cancelTask(payload.layerId);
  const task = {
    layerId: payload.layerId,
    scatter: payload.scatter ?? {},
    surface: payload.surface ?? null,
    targets: Array.isArray(payload.targets) ? payload.targets : [],
    batchSize: Math.max(1, payload.batchSize || 128),
    cancelled: false
  };
  activeTasks.set(task.layerId, task);
  runTask(task);
}

async function runTask(task) {
  try {
    const generator = new ScatterGenerator(task.scatter);
    const instances = generator.generate();
    const sampler = task.surface?.enabled
      ? new SimpleSurfaceSampler({ targets: task.targets })
      : null;
    const surfaceOptions = sampler
      ? {
          direction: task.surface.direction ?? 'down',
          offset: task.surface.offset ?? 0,
          maxDistance: task.surface.maxDistance ?? 5000,
          fallback: task.surface.fallback ?? 'keep',
          alignToNormal: task.surface.alignToNormal ?? false
        }
      : null;
    const includeNormal = Boolean(surfaceOptions?.alignToNormal);

    let batchItems = [];
    for (let i = 0; i < instances.length; i += 1) {
      if (task.cancelled) {
        return;
      }
      const original = instances[i];
      let processed = {
        id: original.id,
        preset: original.preset,
        position: { ...original.position },
        rotation: original.rotation ? { ...original.rotation } : {},
        scale: { ...original.scale }
      };

      if (sampler) {
        const sample = sampler.sample(processed.position, surfaceOptions);
        if (!sample) {
          continue;
        }
        processed = {
          ...processed,
          position: sample.point,
          normal: sample.normal ?? null
        };
      }

      batchItems.push(processed);
      if (batchItems.length >= task.batchSize) {
        emitBatch(task.layerId, batchItems, includeNormal);
        batchItems = [];
        await yieldThread();
      }
    }

    if (batchItems.length) {
      emitBatch(task.layerId, batchItems, includeNormal);
    }
    sendDone(task.layerId);
  } catch (error) {
    sendError(task.layerId, error);
  } finally {
    activeTasks.delete(task.layerId);
  }
}

function emitBatch(layerId, items, includeNormal) {
  if (!items.length) {
    return;
  }
  const packed = packBatch(items, includeNormal);
  self.postMessage(
    {
      type: WorkerMessageType.result,
      payload: {
        layerId,
        batch: packed.batch,
        done: false
      }
    },
    packed.transfer
  );
}

function packBatch(items, includeNormal) {
  const count = items.length;
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count * 3);
  const rotationY = new Float32Array(count);
  const normals = includeNormal ? new Float32Array(count * 3) : null;
  const ids = new Array(count);
  const presets = new Array(count);

  for (let i = 0; i < count; i += 1) {
    const item = items[i];
    const posIndex = i * 3;
    positions[posIndex] = item.position.x ?? 0;
    positions[posIndex + 1] = item.position.y ?? 0;
    positions[posIndex + 2] = item.position.z ?? 0;

    scales[posIndex] = item.scale.x ?? 1;
    scales[posIndex + 1] = item.scale.y ?? 1;
    scales[posIndex + 2] = item.scale.z ?? 1;

    rotationY[i] = item.rotation?.y ?? 0;

    if (includeNormal && normals) {
      const normal = item.normal ?? { x: 0, y: 1, z: 0 };
      normals[posIndex] = normal.x;
      normals[posIndex + 1] = normal.y;
      normals[posIndex + 2] = normal.z;
    }

    ids[i] = item.id;
    presets[i] = item.preset;
  }

  const transfer = [positions.buffer, scales.buffer, rotationY.buffer];
  if (normals) {
    transfer.push(normals.buffer);
  }
  return {
    batch: {
      count,
      ids,
      presets,
      positions,
      scales,
      rotationY,
      normals
    },
    transfer
  };
}

function sendDone(layerId) {
  self.postMessage({
    type: WorkerMessageType.result,
    payload: {
      layerId,
      batch: null,
      done: true
    }
  });
}

function sendError(layerId, error) {
  self.postMessage({
    type: WorkerMessageType.error,
    payload: {
      layerId,
      message: error?.message || 'Unknown worker error'
    }
  });
}

function cancelTask(layerId) {
  const task = activeTasks.get(layerId);
  if (task) {
    task.cancelled = true;
    activeTasks.delete(layerId);
    self.postMessage({
      type: WorkerMessageType.result,
      payload: {
        layerId,
        batch: null,
        done: true,
        cancelled: true
      }
    });
  }
}

function yieldThread() {
  return new Promise(resolve => setTimeout(resolve, 0));
}
