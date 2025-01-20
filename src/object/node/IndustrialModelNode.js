import { Vector3, Matrix4, Ray } from 'three';
import ModelNode from './ModelNode';
import { ObjectUtils } from '../../utils';
import { IndustrialRays, IndustrialVals } from '../../manager/IndustrialModelInputManager';
import { _onChangeRulerEvent } from '../../events';
import { MovingRules } from '../../rules/IndustrialRules';

export default class IndustrialModelNode extends ModelNode {
  static type = 'IndustrialModel';

  constructor(...args) {
    super(...args);

    this.isIndustrialModelNode = true;
    this.objData = {
      size: {
        length: 0,
        width: 0,
        height: 0
      },
      distance: {},
      L: {},
      R: {},
      U: {},
      D: {},
      F: {},
      B: {}
    };

    // 子类型
    this.subType = '';

    this.isInstanced = true;

  }

  set model(value) {
    super.model = value;
    this.updateSize();
  }

  get model() {
    return this._model;
  }

  updateSize() {
    const box = ObjectUtils.utilsGetBoxEX(this.model, false, false, true);
    const size = box.getSize();
    this.objData.size.length = size.x;
    this.objData.size.width = size.z;
    this.objData.size.height = size.y;
  }

  getIntersectObjtcts() {
    const { moveType } = this;
    if (moveType === 0) {
      ObjectUtils.utilsGetObjects(this, );
    }
  }

  getRulerData() {
    const scope = this;
    const data = [];
    const rays = IndustrialRays;
    this.visible = false;
    if (this.instance)
      this.instance.visible = false;

    rays.forEach((rayName, i) => {
      const raycast = scope.proxyGroup[rayName];
      if (!raycast) return;
      if (MovingRules.LRFB.includes(scope.moveType) && (rayName === 'rayDown' || rayName === 'rayUp')) return;
      if ((MovingRules.LR.includes(scope.moveType)) && (rayName === 'rayDown' || rayName === 'rayUp' || rayName === 'rayFront' || rayName === 'rayBack')) return;
      scope.intersect(raycast, rayName, IndustrialVals[i], data);
    });

    this.visible = true;
    if (this.instance)
      this.instance.visible = true;
    return data;
  }

   /**
     * @param _raycast
     * @param attr
     * @param val
     * @param data
     */
  intersect(_raycast, attr, val, data) {
    const scope = this;
    const results = this.raycasterManager.intersectObjects({}, undefined, true, _raycast, true);
    if (results && results.length) {
      const result = results[0];
      const center = _raycast.ray.origin.clone().add(_raycast.ray.direction.clone().multiplyScalar(result.distance / 2));
      const dir = _raycast.ray.direction.clone();

      data.push({
        center,
        dir, //
        points: [_raycast.ray.origin.clone(), new Vector3().fromArray(result.position, 0)],
        attr,
        val,
        instanceMesh: result.instanceMesh,
        instanceId: result.instanceId,
        object: result.object,
        // 数值回调
        change (newValue, oldValue) {
          scope.dispatchEvent({
            ..._onChangeRulerEvent,
            newValue,
            oldValue,
            dir: _raycast.ray.direction
          });
        }
      });
    }
  }

  // intersectBoxs(objects) {
  //   if (!this.rulerObjects) return;
  //   const matrix = new Matrix4();
  //   const inverseMatrix = new Matrix4();
  //   const ray = new Ray();

  //   const result = {
  //     distance: Infinity,
  //     face: {},
  //     faceIndex: null,
  //     instanceId: -1,
  //     object: null,
  //     point: null
  //   }

  //   objects.forEach(el => {
  //     el.traverse(el2 => {
  //       if (el2.isInstancedMesh) {
  //         const instanceCount = el2.count;
  //         for (let i = 0; i < 1; i++) {
  //           el2.getMatrixAt(i, matrix);
  //           inverseMatrix.copy(matrix).invert();
  //           ray.copy(this.mainRaycaster.ray).applyMatrix4(inverseMatrix);
  //           // el2.geometry.computeBoundingBox();
  //           const box = el2.geometry.boundingBox;
  //           const hit = ray.intersectBox(box, new Vector3());
  //           if (hit) {
  //             const d = hit.distanceTo(ray.origin);
  //             if (d < result.distance) {
  //               result.distance = d;
  //               result.instanceId = i;
  //               result.object = el2;
  //               result.point = hit.applyMatrix4(matrix);
  //             }
  //           }
  //         }
  //       }
  //     });
  //   });


  //   if (result.instanceId !== -1) {
  //     return [result];
  //   }

  //   return [];
  // }


  intersectObjects() {
    // if ()
  }

}
