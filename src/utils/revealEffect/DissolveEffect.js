import { Color, LinearSRGBColorSpace, Matrix4 } from 'three';
import BaseUtils from '../BaseUtils';

// eslint-disable-next-line import/no-cycle
import RegisterMaterialPlugin from '../../materialPlugin';
import BaseReveal from './BaseReveal';
import ObjectUtils from '../ObjectUtils';

const _tempMatrix4 = new Matrix4();

export default class DissolveEffect extends BaseReveal {
  constructor(object, app) {
    super(object);
    if (!this.object || this.object.isIconNode) return this;

    this.registers = [`left`, `right`, `top`, `bottom`, `front`, `back`];

    this.app = app;

    this.boundOnBeforeRenderHandler = this.onBeforeRender.bind(this);
    this.object.traverse(el => {
      if (el.material && (el.material.isMeshStandardMaterial)) {
        if (!el.material.defines) { el.material.defines = {} }
        el._isRevealEffectObject = true;
        const plugin = el.material.getPlugin(`DissolvePlugin`);
        if (!plugin) {
          RegisterMaterialPlugin.register(el.material, ['Dissolve'], app, this.object);
          el.material.__dissolve = el.material.getPlugin(`DissolvePlugin`);
          ObjectUtils.utilsMaterialOnBeforeRender2(el.material, this.boundOnBeforeRenderHandler);
        }
      }
    });

    this.animationKey = `DissolveEffect_Update${this._IDCounter}`;

    app.animationManager.regist(this.animationKey, () => {
      this._update();
    });

    // 不包含旋转的和平移的boxlocal
    this._boxWorld = null;

    // 提高可修改属性
    this._color = new Color(1, 0, 0);
    this._density = 1.0;
    this._size = 0.28;
  }

  set color(value) {
    if (BaseUtils.isColorString(value)) {
      this._color.set(BaseUtils.parseColor(value, LinearSRGBColorSpace));
      this._updateOthers();
    }
  }

  get color() {
    return this._color;
  }

  set density(value) {
    if (BaseUtils.isNumber(value) || (BaseUtils.isNumberString(value) && this._density !== value)) {
      this._density = value;
      this._updateOthers();
    }
  }

  get density() {
    return this._density;
  }

  set size(value) {
    if (BaseUtils.isNumber(value) || (BaseUtils.isNumberString(value) && this._size !== value)) {
      this._size = value;
      this._updateOthers();
    }
  }

  get size() {
    return this._size;
  }

  _updateOthers() {
    this.traverseObject(plugin => {
      plugin.noiseDensity = this._density;
      plugin.noiseColor = this._color;
      plugin.noiseSize = this._size;
    });
  }

  onBeforeRender(events) {
    const material = events.target;
    if (!material.__dissolve) return;
    if (!this.enabled) {
      material.__dissolve.isEnabled = false;
      return;
    }
    const target = events[4];
    if (target._isRevealEffectObject && this.object.isDeepestRevealEffect) {
      material.defines.DISSOLVE = true;
      target.renderOrder = 1;
    } else {
      material.defines.DISSOLVE = false;
      // material.__dissolve.isEnabled = false;
    }
  }

  // 更新模型的溶解
  _update() {
    if (!this.object || !this.enabled) return;

    if (
      !this.forceUpdate &&
      this.__temp_matrix &&
      this.object.matrixWorld.equals(this.__temp_matrix)
    )
      return;
    this.__temp_matrix = _tempMatrix4.copy(this.object.matrixWorld);

    if (!this.forceUpdate || !this._boxWorld) {
      const box = ObjectUtils.utilsGetBoxEX(this.object, true, false, true);
      this._boxWorld = box;

      this.traverseObject(plugin => {
        plugin.updateUniformsBox(this._boxWorld);
      });
    }

    if (this.forceUpdate) {
      this.traverseObject(plugin => {
        plugin.left = this.left;
        plugin.right = this.right;
        plugin.top = this.top;
        plugin.bottom = this.bottom;
        plugin.front = this.front;
        plugin.back = this.back;
      });
    }

    this.registers.forEach(el => {
      this._updateDissolve(el);
    });

    this.forceUpdate = false;
  }

  _updateDissolve(orientation) {
    if (!orientation) return;
    if (this[`_${orientation}`] > 0) {
      if (ObjectUtils.utilsFloatEqual(this[`_${orientation}`], 1.0)) {
        this.object.visible = false;
      }
    } else {
      this.object.visible = true;
    }
  }

  traverseObject(cb) {
    if (!this.object) return;
    this.object.traverse(el => {
      if (el.material) {
        const plugin = el.material.getPlugin(`DissolvePlugin`);
        if (plugin) {
          cb(plugin);
        }
      }
    });
  }
}
