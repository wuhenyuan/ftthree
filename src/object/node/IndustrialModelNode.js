import { Vector3, Matrix4 } from 'three';
import ModelNode from './ModelNode';
import { ObjectUtils } from '../../utils';
import { IndustrialRays, IndustrialVals } from '../../manager/IndustrialModelInputManager';
import { _onChangeRulerEvent, _transformEvent } from '../../events';
import { MoveType } from '../../rules/viewer/OriginSettingViewer';


const _matrix = new Matrix4();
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

    this.__localMatrix = null;
  }

  set model(value) {
    super.model = value;
    this.updateSize();
  }

  get model() {
    return this._model;
  }

  updateSize() {
    if (this.isSceneEditing()) return;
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

    const objs = scope.parent.children.filter(el => { return el !== scope });

    rays.forEach((rayName, i) => {
      const raycast = scope.proxyGroup[rayName];
      if (!raycast) return;
      if ((MoveType[scope.moveType] === 'LRFB' || MoveType[scope.moveType] === 'FREE') && (rayName === 'rayDown' || rayName === 'rayUp')) return;
      if ((MoveType[scope.moveType] === 'LR') && (rayName === 'rayDown' || rayName === 'rayUp' || rayName === 'rayFront' || rayName === 'rayBack')) return;
      scope.intersect(raycast, rayName, IndustrialVals[i], data, objs);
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
  intersect(_raycast, attr, val, data, objs) {
    const scope = this;
    // const results = this.raycasterManager.intersectObjects({}, undefined, true, _raycast, true);
    const results = this.raycasterManager.intersectBoxs(objs, _raycast);
    if (results && results.length) {
      const result = results[0];
      const center = _raycast.ray.origin.clone().add(_raycast.ray.direction.clone().multiplyScalar(result.distance / 2));
      const dir = _raycast.ray.direction.clone();

      data.push({
        center,
        dir, //
        points: [_raycast.ray.origin.clone(), result.point],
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

  updateLocalMatrix(parent) {
    if (!parent) return;
    this.updateMatrix();
    this.__localMatrix = this.proxyGroup.matrix.clone().premultiply(_matrix.copy(parent.matrix).invert());
  }

  change(parent) {
    if (this.__localMatrix && this.proxyGroup) {
      this.proxyGroup.updateMatrixWorld(true);
      _matrix.copy(this.__localMatrix);
      _matrix.decompose(this.proxyGroup.position, this.proxyGroup.quaternion, this.proxyGroup.scale);
      parent.updateMatrixWorld(true);
      this.proxyGroup.applyMatrix4(parent.matrix);
      this.proxyGroup.updateMatrixWorld(true);
      this.updateInstance();

      this.dispatchEvent({ type: 'change' });
    } 
  }

}
