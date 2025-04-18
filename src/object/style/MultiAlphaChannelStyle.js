import MultiAlphaChannelMaterial from '../../materials/MultiAlphaChannelMaterial';
import { BaseUtils, MathTool } from '../../utils';
import MaterialStyle from './MaterialStyle';
import { WrapMapping } from '../../enum';
const Maps = ['alphaMap', 'alphaMap1'];

export default class MultiAlphaChannelStyle extends MaterialStyle {
  static type = 'MultiAlphaChannel'; // 样式类型

  constructor(object) {
    super(object);

    // this.content = [];

    this._color = null; // 颜色
    this._alphaMap = `default`; // 透明通道1
    this._alphaMap1 = `default`; // 透明通道2
    this._intensity = null; // 整体强度
    this._rotationSpeed = null; // 旋转速度
    this._offsetXSpeed = null; // x偏移速度
    this._offsetYSpeed = null; // y偏移速度
    this._density = null; // 通道1的密度
    this._density1 = null; // 通道2的密度

    this.alphaMapUvs = null;
    this.alphaMap1Uvs = null;

    this.signRegistUpdate = false;
    this.animationKey = `${this.constructor.type}_Update_${this.uuid.toLocaleUpperCase()}`;
    this.applyUpate();

    this.traverse(el => {
      this.changeMaterial(el, material => {
        material._getOriginal();
        if (this.node?.isMesh) {
          this.saveDefaultMessage(material);
        }
      });
    });
    this.entering = false;
  }

  reset(data) {
    // super.reset(data);
    this.resetProperties(
      [
        'color',
        'alphaMap',
        'alphaMap1',
        'intensity',
        'rotationSpeed',
        'offsetXSpeed',
        'offsetYSpeed',
        'density',
        'density1',
        'side'
      ],
      data
    );
    this.resetUv(data);
  }

  resetUv(data) {
    Maps.forEach(mapName => {
      const uvObjName = `${mapName}Uvs`;
      const uvPropObj = data[uvObjName];
      if (uvPropObj) {
        // this.setMapUv(mapName, 'mapWrapX', uvPropObj.repeatType);
        // this.setMapUv(mapName, 'mapWrapY', uvPropObj.repeatType);
        [
          'mapWrapX',
          'mapWrapY',
          // 'mapRepeatX',
          // 'mapRepeatY',
          // 'mapRotation',
          'mapOffsetX',
          'mapOffsetY',
          'mapFlipY',
          'mapAnisotropy'
        ].forEach(propName => this.setMapUv(mapName, propName, uvPropObj[propName]));
      }
    });
  }

  saveDefaultMessage(material) {
    // const _maps = Maps.concat(['aoMap', 'lightMap']);
    const _maps = Maps;
    _maps.forEach(key => {
      if (material[key] && material[key].isTexture) {
        this[`_${key}`] = 'default'; // 材质默认贴图，未被更改过标识
        if (this[`${key}Uvs`] === null) {
          // 记录默认的贴图翻转
          this[`${key}Uvs`] = {};
        }
        this[`${key}Uvs`].flipY = material[key].flipY;
      }
    });
  }

  enter() {
    if (this.entering) return;
    this.traverse(el => {
      if (el.isMesh) {
        this.materialConvert(el);
      }
    });

    this.entering = true;
  }

  // 材质转换
  materialConvert(target) {
    const _multiAlpha = target._multiAlpha || this.node._multiAlpha;
    if (!_multiAlpha) {
      target._multiAlpha = { material: new MultiAlphaChannelMaterial() };
    }
    if (!target._multiAlpha) target._multiAlpha = _multiAlpha;

    target._multiAlpha.material.visible = true;
    target.material = target._multiAlpha.material;
  }

  // 材质被切换后处理
  exit() {
    this.traverse(el => {
      if (el._multiAlpha) el._multiAlpha.material.visible = false;
    });

    this.entering = false;
  }

  /**
   * @description 设置/获取通道1灰度贴图（透明度贴图）资源路径, 黑色：完全透明；白色：完全不透明, 取消贴图设置null
   * @param {string|null} value - url
   */
  set alphaMap(value) {
    if ((value === this._alphaMap && value !== null) || value === 'default') return;
    this._alphaMap = value;
    super.handleMapProperty('alphaMap', value);
  }

  get alphaMap() {
    return this._alphaMap;
  }

  /**
   * @description 设置/获取通道2灰度贴图（透明度贴图）资源路径, 黑色：完全透明；白色：完全不透明, 取消贴图设置null
   * @param {string|null} value - url
   */
  set alphaMap1(value) {
    if ((value === this._alphaMap1 && value !== null) || value === 'default') return;
    this._alphaMap1 = value;
    super.handleMapProperty('alphaMap1', value);
  }

  get alphaMap1() {
    return this._alphaMap1;
  }

  /**
   * @description 设置/获取整体的贴图强度
   * @param {number} value - 贴图强度
   */
  set intensity(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._intensity === value) return;
    this._intensity = value;

    this.handleCommonProperty('intensity', _value);
  }

  get intensity() {
    return this._intensity || this.object.node?.material?.intensity;
  }

  /**
   * @description 设置/获取动画旋转速度
   * @param {number} value - 速度
   */
  set rotationSpeed(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._rotationSpeed === value) return;
    this._rotationSpeed = value;

    this.handleCommonProperty('rotationSpeed', _value);
  }

  get rotationSpeed() {
    return this._rotationSpeed || this.object.node?.material?.rotationSpeed;
  }

  /**
   * @description 设置/获取动画x偏移速度
   * @param {number} value - 速度
   */
  set offsetXSpeed(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._offsetXSpeed === value) return;
    this._offsetXSpeed = value;

    this.handleCommonProperty('offsetXSpeed', _value);
  }

  get offsetXSpeed() {
    return this._offsetXSpeed || this.object.node?.material?.offsetXSpeed;
  }

  /**
   * @description 设置/获取动画y偏移速度
   * @param {number} value - 速度
   */
  set offsetYSpeed(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._offsetYSpeed === value) return;
    this._offsetYSpeed = value;

    this.handleCommonProperty('offsetYSpeed', _value);
  }

  get offsetYSpeed() {
    return this._offsetYSpeed || this.object.node?.material?.offsetYSpeed;
  }

  /**
   * @description 设置/获取通道1密度
   * @param {number} value - 通道1密度
   */
  set density(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._density === value) return;
    this._density = value;

    this.handleCommonProperty('density', _value);
  }

  get density() {
    return this._density || this.object.node?.material?.density;
  }

  /**
   * @description 设置/获取通道2密度
   * @param {number} value - 通道2密度
   */
  set density1(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._density1 === value) return;
    this._density1 = value;

    this.handleCommonProperty('density1', _value);
  }

  get density1() {
    return this._density1 || this.object.node?.material?.density1;
  }

  // 给对应的map设置对应的uv
  setMapUv(map, prop, value) {
    if (!this[map]) return;
    // 路网不需要配置此属性
    if (['mapRepeatX', 'mapRepeatY', 'mapRotation'].includes(prop)) return;
    let _value = value;
    switch (prop) {
      case 'mapWrapX':
      case 'mapWrapY':
        _value = WrapMapping[value];
        break;
      case 'mapRotation':
        _value = MathTool.angleToRadian(value);
        break;
      default:
        break;
    }
    const uvObjName = `${map}Uvs`;
    if (!this[uvObjName]) {
      this[uvObjName] = {};
    }
    this[uvObjName][prop] = value;

    // if (prop === 'mapWrapX' || prop === 'mapWrapY') {
    //   // eslint-disable-next-line no-param-reassign
    //   value = WrapMapping[value];
    // }
    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          if (material.isMultiAlphaChannelMaterial) {
            this.applyMapTransformUv(material, prop, _value, [map]);
          }
        });
      }
    });
  }

  applyMapTransformUv(material, property, value, handleMaps = Maps) {
    material._saveMapTransformUvData(property, value);
    handleMaps.forEach(key => {
      if (material[key] && material[key].isTexture) {
        switch (property) {
          case 'mapWrapX':
            material[key].wrapS = value;
            material[key].needsUpdate = true;
            break;
          case 'mapWrapY':
            material[key].wrapT = value;
            material[key].needsUpdate = true;
            break;
          // case 'mapRepeatX':
          //   material[key].repeat.x = value;
          //   break;
          // case 'mapRepeatY':
          //   material[key].repeat.y = value;
          //   break;
          case 'mapOffsetX':
            material[key].offset.x = value;
            break;
          case 'mapOffsetY':
            material[key].offset.y = value;
            break;
          // case 'mapRotation':
          //   material[key].rotation = value;
          //   material[key].needsUpdate = true;
          //   break;
          case 'mapFlipY':
            material[key].flipY = value;
            material[key].needsUpdate = true;
            break;
          case 'mapAnisotropy':
            material[key].anisotropy = value;
            material[key].needsUpdate = true;
            break;
          default:
            break;
        }
      }
    });
  }

  applyCommonProperty(material, property, value) {
    material[property] = value;
  }

  applyUpate() {
    if (!this.signRegistMapAnimation) {
      // 注册动画
      this.signRegistMapAnimation = true;
      this.object.app.animationManager.regist(this.animationKey, () => {
        if (this.object.node.material && this.object.node.material._onBeforeRender)
          this.object.node.material._onBeforeRender();
      });
    }
  }
}
