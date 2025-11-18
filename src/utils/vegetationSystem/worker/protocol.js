// eslint-disable-next-line import/prefer-default-export
export const WorkerMessageType = {
  start: 'VEGETATION_TASK_START',
  cancel: 'VEGETATION_TASK_CANCEL',
  result: 'VEGETATION_TASK_RESULT',
  error: 'VEGETATION_TASK_ERROR'
};

/**
 * @typedef {Object} WorkerStartPayload
 * @property {string} layerId - Unique layer identifier
 * @property {Object} scatter - Plain scatter configuration
 * @property {Object} surface - Plain surface configuration
 * @property {Array<Object>} targets - Serialized mesh data
 * @property {number} batchSize - Desired batch size for results
 */

/**
 * @typedef {Object} WorkerCancelPayload
 * @property {string} layerId
 */

/**
 * @typedef {Object} WorkerResultBatch
 * @property {number} count
 * @property {Array<string>} ids
 * @property {Array<string>} presets
 * @property {Float32Array} positions - length = count * 3
 * @property {Float32Array} scales - length = count * 3
 * @property {Float32Array} rotationY - yaw in radians, length = count
 * @property {Float32Array|null} normals - optional, length = count * 3
 */

/**
 * @typedef {Object} WorkerResultPayload
 * @property {string} layerId
 * @property {WorkerResultBatch|null} batch
 * @property {boolean} done
 * @property {boolean} [cancelled]
 */
