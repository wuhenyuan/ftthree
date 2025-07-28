import { Box3 } from 'three';
import BaseNode from './BaseNode';

export default class GaussianSplattingNodeV2 extends BaseNode {
  static type = 'GaussianSplattingV2';

  static isReady = false; // 加载完成后设置true

  constructor() {
    super();
    this.GaussianSplattingNodeV2 = true;
    this._model = null;
    this.boxLocal = new Box3(); // 包围盒
    // ObjectUtils.utilsGetBoxLocal(this);
  }

  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 反序列化方法
   *
   * @param data
   */
  deserialize(data) {
    super.deserialize(data);
  }

  set model(value) {
    this._model = value;
    const model = value;

    if (model) {
      this.add(model);
      // 默认模型都投射阴影和接受阴影
      this.castShadow = true;
      this.receiveShadow = true;
      this._isReady = true;
      
      // ObjectUtils.utilsSetBoxLocal(this);
    }
  }
 

  get model() {
    return this._model;
  }

  set boxLocal(value) {
    this._boxLocal = value;
  }

  get boxLocal() {
    return this._boxLocal;
  }

  // computeBoundingBox(applySceneTransforms = false, sceneIndex) {
  //     const splatMesh = this.model;
  //     const splatCount = splatMesh.getSplatCount();

  //     const floatCenters = new Float32Array(splatCount * 3);
  //     this.fillSplatDataArrays(null, null, null, floatCenters, null, null, applySceneTransforms,
  //                             undefined, undefined, undefined, undefined, sceneIndex);

  //     const min = new Vector3();
  //     const max = new Vector3();
  //     for (let i = 0; i < splatCount; i++) {
  //         const offset = i * 3;
  //         const x = floatCenters[offset];
  //         const y = floatCenters[offset + 1];
  //         const z = floatCenters[offset + 2];
  //         if (i === 0 || x < min.x) min.x = x;
  //         if (i === 0 || y < min.y) min.y = y;
  //         if (i === 0 || z < min.z) min.z = z;
  //         if (i === 0 || x > max.x) max.x = x;
  //         if (i === 0 || y > max.y) max.y = y;
  //         if (i === 0 || z > max.z) max.z = z;
  //     }

  //     return new Box3(min, max);
  // }

  removeFromParent() {
    super.removeFromParent();
    this._model = null;
  }
}
