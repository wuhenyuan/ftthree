import { Vector3 } from 'three';
import ModelNode from './ModelNode';
import { ObjectUtils } from '../../utils';
import { IndustrialRays, IndustrialVals } from '../../manager/IndustrialModelInputManager';
import { _onChangeRulerEvent } from '../../events';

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
      }
    };

    // 子类型
    this.subType = '';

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

  getRayCastObjects() {
    // if (this._tempIncludes) return;
    // const objs = ObjectUtils.utilsGetObjects(this.parent, o => {
    //   return o.isIndustrialModelNode && o.moveType === this.moveType && o !== this.target;
    // });

    const objs = [];
    this.parent.children.forEach(o => {
      if (o.isIndustrialModelNode && o.moveType === this.moveType && o !== this) {
        objs.push(o);
      }
    });

    // objs.forEach(obj => {
    //   this.raycasterManager.addInclude(obj);
    // })

    // this._tempIncludes = objs;

    return objs;
  }



  getRulerData() {
    const scope = this;
    const data = [];
    const rays = IndustrialRays;
    this.visible = false;


    rays.forEach((rayName, i) => {
      const raycast = scope.proxyGroup[rayName];
      if (!raycast) return;
      if (scope.moveType === 0 && (rayName === 'rayDown')) return;
      scope.intersect(raycast, rayName, IndustrialVals[i], data);
    });

    this.visible = true;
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
    const results = this.raycasterManager.intersectObjects({}, undefined, true, _raycast);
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

}
