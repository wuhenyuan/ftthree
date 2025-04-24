import { TransformControls } from 'three/examples/jsm/controls/TransformControls';
import { Group, Vector3, Mesh, BoxGeometry } from 'three';
import BaseViewer from './BaseViewer';
import { BaseUtils, ObjectUtils } from '../../utils';

export const OriginType = {
  '-1': 'none',
  0: 'topCenter',
  1: 'bottomCenter',
  2: 'leftCenter',
  3: 'rightCenter',
  4: 'frontCenter',
  5: 'backCenter',
  6: 'custom'
};

// 遇到类型
export const MoveType = {
  0: 'LR', // 左右拖拽 默认
  1: 'LRFB', // 左右前后拖拽
  99: 'FREE' // 左右前后拖拽并且不受规则约束，例如 皮带线侧边桌这种没有吸附规则的模型
};

// 原点设置查看器
export default class OriginSettingViewer extends BaseViewer {
  constructor(owner, domElement) {
    super(owner, domElement);

    this.transformControls = new TransformControls(this.camera, this.domElement);

    this.transformControls.addEventListener('dragging-changed', event => {
      const isDragging = event.value;
      this.controls.enabled = !isDragging;
    });

    this.transformControls.addEventListener('objectChange', event => {
      const { object } = event.target;
      if (object) {
        this.update(object.position);
      }
    });
    this.transformControls.enabled = false;

    // this.transformControls.addEventListener('mouseUp', event => {
    //   const { object } = event.target;
    //   if (object) {
    //     this.flickerObject.material = this.flickerObject._originMaterial;
    //     this.flickerObject.material.emissive.set(0x000000);
    //     this.flickerObject = null;
    //   }
    // });

    this.tempGroup = new Group();
    this.scene.add(this.tempGroup, this.transformControls);

    this._originType = -1;
    this._moveType = 99;
    this.originPosition = new Vector3();
    this._position = [0, 0, 0];

    this.helperGeometry = new BoxGeometry();
  }

  /**
   * @description 设置/获取物体原点位置
   * @param {Array|Vector3} value - 原点坐标
   */
  set position(value) {
    if (value.isVector3) {
      this.tempGroup.position.copy(value);
    }
    if (Array.isArray(value) && value.length === 3) {
      this.tempGroup.position.set(value[0], value[1], value[2]);
    }

    this._position = this.tempGroup.position.toArray();
  }

  get position() {
    return this._position;
  }

  /**
   * @description 设置/获取物体旋转
   * @param {Array<number>} value - 设置物体相对旋转（角度）
   */
  set rotation(value) {
    super.rotation = value;
    this.showHelper();

    if (this._originType !== -1 && this._originType !== 6) {
      this.update(OriginType[this._originType]);
      this.tempGroup.position.copy(this.originPosition);
    } else {
      this.updateOriginSettingObject();
    }
  }

  // 避免暴露后被直接修改
  get rotation() {
    return super.rotation;
  }

  createHelper() {
    const helper = new Mesh(this.helperGeometry, this.helperMaterial);

    helper.renderOrder = 1111;
    helper.visible = false;

    ObjectUtils.utilsArrayAddNode(this.helpers, helper);
    helper._object = this.object;

    this.scene.add(helper);

    return helper;
  }

  // 重置状态 清除规则
  reset() {
    this.originType = -1;
    this.moveType = 0;
    this._position = [0, 0, 0];
    this.rotation = [0, 0, 0];
  }

  // 清除画布
  clear() {
    super.clear();
    this.originPosition = new Vector3();
    this.owner.adsorptionSettingViewer.clearAdsorptionObjects();
    this.transformControls.detach();
  }

  // 添加对象
  add(object) {
    super.add(object);
    if (!this.helper) this.createHelper();
    this.showHelper();
    this.transformControls.detach();
    this.transformControls.attach(this.tempGroup);

    this.update();
  }

  // 设置原点类型
  set originType(value) {
    if (!this.object) return;
    if (!OriginType[value] && this._originType === value) return;
    this._originType = value;
    this.transformControls.enabled = false;
    if (this._originType === -1) {
      this.originPosition = new Vector3();
      this.tempGroup.position.copy(this.originPosition);
      this.updateOriginSettingObject();
    } else if (this._originType === 6) {
      this.transformControls.enabled = true;
    } else {
      this.update(OriginType[value]);
      this.tempGroup.position.copy(this.originPosition);
    }
  }

  get originType() {
    return this._originType;
  }

  updateOriginSettingObject() {
    this.owner?.adsorptionSettingViewer.adsorptionObjects.forEach(el => {
      this.owner.adsorptionSettingViewer.updateOriginSettingObject(el);
    });
  }

  // 设置移动类型 0左右移动 1左右前后移动
  set moveType(value) {
    if (!BaseUtils.isNumber(value) || this._moveType === value || !MoveType[value]) return;
    this._moveType = value;
  }

  get moveType() {
    return this._moveType;
  }

  // 根据类型更新原点位置
  update(origin) {
    const point = ObjectUtils.utilsGetBoxOrigin(this.object.boxLocal, origin);
    if (point) {
      this.originPosition.copy(point);
      this.updateOriginSettingObject();
    }
  }
}
