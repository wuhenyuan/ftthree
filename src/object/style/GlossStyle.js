import MeshGlossMaterial from '../../materials/MeshGlossMaterial';
import StandardStyle from './StandardStyle';
import { BaseUtils } from '../../utils';

export default class GlossStyle extends StandardStyle {
  static type = 'Gloss'; // 样式类型

  constructor(object) {
    super(object);
    this.isGloss = true;
    this._glossColor = null; // 高光颜色
    this._glossPower = null; // 高光锐利程度 光泽度
    this.entering = false;
  }

  reset(data) {
    super.reset(data);
    this.resetProperties(['glossColor', 'glossPower'], data);
  }

  enter() {
    if (this.entering && this.objects.length > 1) {
      // 共享材质
      const obj = this.objects[0];
      for (let i = 1; i < this.objects.length; i++) {
        this.objects[i].node._gloss = obj.node._gloss;
      }

      this.traverse(el => {
        if (el.isMesh) {
          this.materialConvert(el);
        }
      });
    } else {
      this.traverse(el => {
        if (el.isMesh) {
          this.materialConvert(el);
        }
      });
    }
    this.entering = true;
  }

  // 材质转换
  materialConvert(target) {
    if (!target._default) return;
    const _gloss = target._gloss || this.node._gloss;
    if (!_gloss) {
      target._gloss = {
        material: new MeshGlossMaterial(this.getValues(target._default))
      };

      target._gloss.material._original = target._default?._getOriginal();

      this.object.app.volumeLightRenderer.registerMaterial(target._gloss.material);
    }
    if (!target) return;
    if (!target._gloss) target._gloss = _gloss;

    target._gloss.material.visible = true;
    target.material = target._gloss.material;
    // this.object.app.objectManger.attachMaterialPlugin(target.material);
  }

  /**
   * @description 设置/获取金属度
   * @param {number} value - 金属强度[0, 1]
   */
  set metalness(value) {
    this.handleCommonProperty('metalness', 0);
  }

  get metalness() {
    return 0;
  }

  getValues(
    target,
    props = [
      'map',
      // 'metalnessMap',
      'envMap',
      'bumpMap',
      'normalMap',
      'emissiveMap',
      'lightMap',
      'roughnessMap',
      'aoMap',
      'alphaMap',
      'mapIntensity',
      'lightMapIntensity',
      // 'metalness',
      'side',
      'envMapIntensity',
      'envMapRotation',
      'transparent',
      'opacity',
      'emissiveIntensity',
      'aoMapIntensity',
      'fog',
      'roughness',
      'color',
      'emissive',
      'bumpScale',
      'normalScale',
      'depthTest',
      'depthWrite',
      'name'
    ]
  ) {
    if (!target) return null;
    let _target = target;
    if (BaseUtils.isArray(target)) [_target] = target;
    const values = {};
    props.forEach(el => {
      values[el] = _target[el];
    });

    return values;
  }

  // 材质被切换后处理
  exit() {
    this.objects.forEach(object => {
      object.node.traverse(el => {
        if (el._gloss) el._gloss.material.visible = false;
      });
    });

    this.entering = false;
  }

  /**
   * @description 设置/获取高光的颜色
   * @param {string|number|Color} value - 高光颜色
   */
  set glossColor(value) {
    if (value === this._glossColor) return;
    const c = BaseUtils.parseColor(value, this.object.app.renderer.outputColorSpace);
    this._glossColor = value;
    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          if (material.isMeshGlossMaterial)
            material.glossColor.copy(material._getPropertyValidValue('emissive', c));
        });
      }
    });
  }

  get glossColor() {
    if (
      !BaseUtils.isValid(this._glossColor) &&
      this.object.node?.material?.glossColor?.getHexString
    ) {
      this._glossColor = `#${this.object.node.material.glossColor.getHexString()}`;
    }
    return this._glossColor;
  }

  /**
   * @description 设置/获取高光的锐利程度。值越大越锐利，给结果带来更有光泽的感觉。相反，越小的值模糊给结果更粗糙的感觉
   * @param {number} value - 高光的锐利程度
   */
  set glossPower(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._glossPower === value) return;
    this._glossPower = value;

    this.handleCommonProperty('glossPower', _value);
  }

  get glossPower() {
    return this._glossPower || this.object.node?.material?.glossPower;
  }

  applyUpate() {}
}
