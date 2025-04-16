import { Matrix4, Plane, Vector3 } from 'three';
import BaseReveal, { AxisMapping } from './BaseReveal';
import ObjectUtils from '../ObjectUtils';
import { DirectX, DirectY, DirectZ, ContraryX, ContraryY, ContraryZ } from '../../constants';


const _v3 = new Vector3();
const _size = new Vector3();
const _scale = new Vector3();
const _n = new Vector3();
const _center = new Vector3();

const _tempMatrix4 = new Matrix4();

// 裁剪效果
export default class ClipEffect extends BaseReveal {
  constructor(object, app) {
    super(object);

    this.renderer = app.renderer;
    this.renderer.localClippingEnabled = true;

    this.registers = [`left`, `right`, `top`, `bottom`];

    this.animationKey = `ClipEffect_Update${this._IDCounter}`;

    this.boundOnBeforeRenderHandler = this.onBeforeRender.bind(this);
    if (!this.object.isIconNode) {
      this.registers.push(`front`, `back`);

      this.object.traverse(el => {
        if (el.material) {
          el.material.clipShadows = true;
          el._isRevealEffectObject = true;
          ObjectUtils.utilsMaterialOnBeforeRender2(el.material, this.boundOnBeforeRenderHandler);
        }
      });
    }

    this.planes = [];
    this._preprocessor();

    app.animationManager.regist(this.animationKey, () => {
      this._update();
    });
  }

  _preprocessor() {
    // eslint-disable-next-line no-sparse-arrays
    const dirs = [DirectX, ContraryX, ContraryY, DirectY, ContraryZ, DirectZ];
    this.object.updateMatrixWorld(true);
    this.registers.forEach((el, i) => {
      this[`_${el}`] = 0;
      const dir = dirs[i];
      this[`_${el}Direct`] = dir.clone();
      this[`_${el}Plane`] = new Plane();
    });
  }

  onBeforeRender(events) {
    const material = events.target;
    if (!this.enabled) {
      material.clippingPlanes = null;
      return;
    }
    const target = events[4];
    if (target._isRevealEffectObject && this.object.isDeepestRevealEffect && this.planes.length) {
      material.clippingPlanes = this.planes;
      target.renderOrder = 1;
    } else {
      material.clippingPlanes = null;
    }

    // material.needsUpdate = true;
  }

  // 更新图标和模型的裁剪
  _update() {
    if (!this.object || !this.enabled) return;
    if (
      !this.forceUpdate &&
      this.__temp_matrix &&
      this.object.matrixWorld.equals(this.__temp_matrix)
    )
      return;
    this.__temp_matrix = _tempMatrix4.copy(this.object.matrixWorld);

    if (!this.object.isIconNode) {
      this.registers.forEach(el => {
        this._updateClippingPlanes(el);
      });
    } else {
      this._updateClippingPlanes2Icon();
    }

    this.forceUpdate = false;
  }

  _updateClippingPlanes(orientation) {
    if (!orientation) return;
    const normal = this[`_${orientation}Direct`];
    const plane = this[`_${orientation}Plane`];
    if (this[`_${orientation}`] > 0) {
      // const box = ObjectUtils.utilsGetBox(this.object);
      const size = this.object.boxLocal.getSize(_size);
      const scale = _scale.setFromMatrixScale(this.object.matrixWorld);
      size.multiply(scale);
      // const _normal = ObjectUtils.utilsDirLocalToWorld(normal.clone(), this.object);
      const _normal = ObjectUtils.utilsDirLocalToWorld(_n.copy(normal), this.object);
      const source = this.getSourcePoint(orientation, this.object.boxLocal);
      let ratio = this[`_${orientation}`];
      if (ObjectUtils.utilsFloatEqual(ratio, 1.0)) ratio = 1.01;
      else if (ObjectUtils.utilsFloatEqual(ratio, 0.0)) ratio = -0.01;
      source.add(_v3.copy(_normal).multiplyScalar(size[AxisMapping[orientation]] * ratio));
      plane.setFromNormalAndCoplanarPoint(_normal, source);

      if (ratio === 1.01) {
        this.object.visible = false;
      } else {
        this.object.visible = true;
      }

      ObjectUtils.utilsArrayAddNode(this.planes, plane);
    } else {
      this.object.visible = true;
      ObjectUtils.utilsArrayRemoveNode(this.planes, plane);
    }
  }

  _updateClippingPlanes2Icon() {
    if (!this.object.css3d) return;
    const iconContainer = this.object.css3d.element.querySelector('.icon-container');
    if (iconContainer.style.clipPath) iconContainer.style.clipPath = `inset(0% 0% 0% 0%)`;
    const _clipPath = `inset(${this.top * 100}% ${this.right * 100}% ${this.bottom * 100}% ${
      this.left * 100
    }%)`;
    if (_clipPath !== iconContainer.style.clipPath) {
      iconContainer.style.clipPath = _clipPath;
    }
  }

  getSourcePoint(orientation, box) {
    const source = box.getCenter(_center);
    // eslint-disable-next-line default-case
    switch (orientation) {
      case 'left':
        source.x = box.min.x;
        break;
      case 'right':
        source.x = box.max.x;
        break;
      case 'top':
        source.y = box.max.y;
        break;
      case 'bottom':
        source.y = box.min.y;
        break;
      case 'front':
        source.z = box.max.z;
        break;
      case 'back':
        source.z = box.min.z;
        break;
    }

    source.applyMatrix4(this.object.matrixWorld);

    return source;
  }
}
