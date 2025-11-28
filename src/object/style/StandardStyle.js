/* eslint-disable jsdoc/require-description */
import { MathUtils, Euler, CanvasTexture } from 'three';
import { BaseUtils, MathTool, ObjectUtils } from '../../utils';
// eslint-disable-next-line import/no-cycle
import { WrapMapping } from '../../enum';
import MaterialStyle from './MaterialStyle';
import EdgesWireframe from '../../utils/EdgesWireframe';
import SpriteSheetTexture from '../texture/SpriteSheetTexture';
import { _skyTimeChangeEvent } from '../../events';
import createTween from '../../animation/TweenTool';

export const Maps = [
  'map',
  'metalnessMap',
  'bumpMap',
  'normalMap',
  'emissiveMap',
  'lightMap',
  'roughnessMap',
  'alphaMap',
  'aoMap'
  // 'envMap'
];
/**
 * 标准样式
 */

export default class StandardStyle extends MaterialStyle {
  static type = 'Standard'; // 样式类型

  constructor(object) {
    super(object);
    this.isStandard = true;
    this._metalness = null;
    this._metalnessMap = null;
    this._roughness = null;
    this._roughnessMap = null;
    this._envMap = null;
    this._envMapIntensity = null;
    this._envMapRotation = 0;
    this._bumpMap = null;
    this._bumpScale = null;
    this._normalMap = null;
    this._normalXScale = null;
    this._normalYScale = null;
    this._emissive = null;
    this._emissiveMap = null;
    this._emissiveIntensity = null;
    this._lightMap = null;
    this._aoMap = null;
    this._aoMapIntensity = null;
    this._lightMap = null;
    this._lightMapIntensity = null;
    this._alphaMap = null;
    this._fog = null;
    this._polygonOffsetUnits = null;
    this._polygonOffsetFactor = null;
    this._depthTest = null;
    this._depthWrite = null;
    this._mapWrapX = null;
    this._mapWrapY = null;
    this._mapRepeatX = null;
    this._mapRepeatY = null;
    this._mapOffsetX = null;
    this._mapOffsetY = null;
    this._mapRotation = null;
    this._mapFlipY = null;
    this._mapAnisotropy = null;
    this._xMapAnimationFactor = null;
    this._yMapAnimationFactor = null;
    this._mapRotationAnimationFactor = null; // 旋转动画因子
    this._mapUScaleAnimationFactor = null; // U方向缩放动画因子
    this._mapVScaleAnimationFactor = null; // V方向缩放动画因子
    this._mapUScaleTarget = 2; // U方向缩放目标值， 和面板保持一致
    this._mapVScaleTarget = 2; // V方向缩放目标值， 和面板保持一致
    this.xTotal = 0;
    this.yTotal = 0;
    this.rotationTotal = 0;
    this.uScaleTotal = 1;
    this.vScaleTotal = 1;
    this._alphaTest = null;

    // 动画中心设置
    this._mapAnimationCenterX = null;
    this._mapAnimationCenterY = null;

    // 每个贴图的动画开关
    this._mapAnimationEnabled = null;
    this._metalnessMapAnimationEnabled = null;
    this._bumpMapAnimationEnabled = null;
    this._normalMapAnimationEnabled = null;
    this._emissiveMapAnimationEnabled = null;
    this._roughnessMapAnimationEnabled = null;
    this._alphaMapAnimationEnabled = null;

    this._UVAnimationEnabled = null;
    // ========== 仅在夜晚显示相关属性 ==========
    // 自发光仅在夜晚显示开关，开启后会根据天气切换强度
    this._emissiveNightOnly = false;
    // 光照贴图仅在夜晚显示开关，开启后会根据天气切换强度
    this._lightMapNightOnly = false;
    this._lastNightState = null;

    this._defaultFlipY = null;

    this._faceCamera = false;

    // 补充
    this._color = null;
    this._map = null;

    this._wireframe = false; // 是否启用线框
    this._wireframeColor = '#ffffff'; // 线框颜色，需线框处于启用状态
    this._wireframeOpacity = 1.0; // 线框透明度，需线框处于启用状态
    this._wireframeEmissiveColor = '#ffffff'; // 线框发光颜色
    this._wireframeEmissiveIntensity = 1.0; // 线框发光强度

    this._globalUVEnabled = false;
    this.animationKey = `${this.constructor.type}_MapAnimation_${this.uuid.toLocaleUpperCase()}`;
    this.signRegistMapAnimation = false;
    this._nightIntensityTweens = new Map(); // 夜间显示强度过渡动画
    this._resettingNightVisibility = false;

    this.mapUvs = null;
    this.metalnessMapUvs = null;
    this.bumpMapUvs = null;
    this.normalMapUvs = null;
    this.emissiveMapUvs = null;
    this.roughnessMapUvs = null;
    this.alphaMapUvs = null;

    // 序列帧动画列表
    this.spriteSheetAnimations = {};

    this.traverse(el => {
      this.changeMaterial(el, material => {
        material._getOriginal();
        if (this.node?.isMesh) {
          this.saveDefaultMessage(material);
        }
      });
    });

    this.entering = false; // 切换的样式进出标识
  }

  saveDefaultMessage(material) {
    const _maps = Maps.concat(['aoMap', 'lightMap']);
    _maps.forEach(key => {
      if (material[key] && material[key].isTexture) {
        this[`_${key}`] = 'default'; // 材质默认贴图，未被更改过标识
        if (this._defaultFlipY === null) {
          // 记录默认的贴图翻转
          this._defaultFlipY = material[key].flipY;
        }
        // 保存原始repeat值用于缩放动画
        material[key]._originalRepeatX = material[key].repeat.x;
        material[key]._originalRepeatY = material[key].repeat.y;
      }
    });
  }

  reset(data) {
    super.reset(data);
    this.resetProperties(
      [
        'roughness',
        'metalness',
        'metalnessMap',
        'roughnessMap',
        'envMap',
        'bumpMap',
        'bumpScale',
        'normalMap',
        'emissiveMap',
        'aoMap',
        'aoMapIntensity',
        'lightMap',
        'lightMapIntensity',
        'alphaMap',
        'envMapIntensity',
        'envMapRotation',
        'bumpScale',
        'normalXScale',
        'normalYScale',
        'emissive',
        'emissiveIntensity',
        'fog',
        'polygonOffsetUnits',
        'polygonOffsetFactor',
        'depthTest',
        'depthWrite',
        'mapWrapX',
        'mapWrapY',
        'mapRepeatX',
        'mapRepeatY',
        'mapOffsetX',
        'mapOffsetY',
        'mapRotation',
        'mapFlipY',
        'mapAnisotropy',
        'mapAnimationEnabled',
        'metalnessMapAnimationEnabled',
        'bumpMapAnimationEnabled',
        'normalMapAnimationEnabled',
        'emissiveMapAnimationEnabled',
        'roughnessMapAnimationEnabled',
        'alphaMapAnimationEnabled',
        'xMapAnimationFactor',
        'yMapAnimationFactor',
        'mapRotationAnimationFactor',
        'mapUScaleAnimationFactor',
        'mapVScaleAnimationFactor',
        'mapUScaleTarget',
        'mapVScaleTarget',
        'mapAnimationCenterX',
        'mapAnimationCenterY',
        'alphaTest',
        'wireframe',
        'wireframeColor',
        'wireframeOpacity',
        'wireframeEmissiveColor',
        'wireframeEmissiveIntensity',
        'color',
        'map',
        'faceCamera',
        'globalUVEnabled',
        'UVAnimationEnabled'
      ],
      data
    );

    this.resetUv(data);
    this.resetSpriteSheetAnimation(data);
    this.resetNightVisibility(data);
    // 恢复同步时同步的物理属性材质
    this.resetPhysicalSyncProps(data);
  }

  /**
   * @description 重置所有夜间显示相关的属性（用于数据恢复）
   * @param {object} data - 包含属性值的数据对象
   */
  resetNightVisibility(data) {
    this._resettingNightVisibility = true;
    this.resetProperty('emissiveNightOnly', data);
    this.resetProperty('lightMapNightOnly', data);
    this._updateNightEventBinding();
    this._applyNightVisibility({ forceImmediate: true });
    this._resettingNightVisibility = false;
  }

  /**
   * @description 设置同步了场景其他模型的物理材质不一致时候，但是面板没有的属性
   * @param {object} data - 包含属性值的数据对象
   */
  resetPhysicalSyncProps(data) {
    if (!data || !data.physicalSyncProps || !this.node || !this.node.material) return;
    const { physicalSyncProps } = data;
    if (this.node.material.isMeshPhysicalMaterial && typeof physicalSyncProps === 'object') {
      const { material } = this.node;
      // 同步对应物理材质的属性
      Object.keys(physicalSyncProps).forEach(key => {
        // 颜色值应该是需要进行同步的,为了存储hdr颜色，需要使用数组来保存
        if (key.toLowerCase().includes('color')) {
          if (Array.isArray(physicalSyncProps[key])) material[key].set(...physicalSyncProps[key]);
          else {
            console.warn('不合规的颜色值', key);
          }
        } else {
          material[key] = physicalSyncProps[key];
        }
      });
    }
  }

  resetUv(data) {
    // 如果强制使用全局uv，那么就不需要恢复
    if (this.globalUVEnabled) return;
    Maps.forEach(mapName => {
      const uvObjName = `${mapName}Uvs`;
      const uvPropObj = data[uvObjName];
      if (uvPropObj) {
        // this.setMapUv(mapName, 'mapWrapX', uvPropObj.repeatType);
        // this.setMapUv(mapName, 'mapWrapY', uvPropObj.repeatType);
        [
          'mapWrapX',
          'mapWrapY',
          'mapRepeatX',
          'mapRepeatY',
          'mapRotation',
          'mapOffsetX',
          'mapOffsetY',
          'mapFlipY',
          'mapAnisotropy'
        ].forEach(propName => this.setMapUv(mapName, propName, uvPropObj[propName]));
      }
    });
  }

  // 恢复序列帧动画状态
  resetSpriteSheetAnimation(data) {
    [`map`, `emissiveMap`, `alphaMap`].forEach(mapName => {
      const params = data[`${mapName}SpriteSheetAnimation`];
      if (params && params.enabled) {
        this.setSpriteSheetAnimation(mapName, params);
      }
    });
  }

  // resetUv(data) {
  //   const newProp = {
  //     UScale: 'mapRepeatX',
  //     VScale: 'mapRepeatY',
  //     UOffset: 'mapOffsetX',
  //     VOffset: 'mapOffsetY',
  //     uvRotate: 'mapRotation',
  //     wrapS: 'xMapAnimationFactor',
  //     wrapT: 'yMapAnimationFactor',
  //     VFlip: 'mapFlipY',
  //     anisotropy: 'mapAnisotropy'
  //   };
  //   const repeatType = {
  //     ClampToEdgeWrapping: 'clamp',
  //     RepeatWrapping: 'repeat',
  //     MirroredRepeatWrapping: 'mirror'
  //   };
  //   // 单独处理UVs数据
  //   Maps.forEach(mapName => {
  //     // 存在对应map的uv数据, 没有则使用全局的数据
  //     if (this[mapName] && data[`${mapName}repeatType`]) {
  //       this.setMapUv(mapName, 'mapWrapX', repeatType[data[`${mapName}repeatType`]]);
  //       this.setMapUv(mapName, 'mapWrapY', repeatType[data[`${mapName}repeatType`]]);
  //       // this.mapWrapX = repeatType[data[`${mapName}repeatType`]];
  //       // this.mapWrapY = repeatType[data[`${mapName}repeatType`]];
  //       ['UScale', 'VScale', 'uvRotate', 'UOffset', 'VOffset', 'VFlip', 'anisotropy'].forEach(
  //         propName => {
  //           this.setMapUv(mapName, newProp[propName], data[`${mapName}${propName}`]);
  //         }
  //       );
  //     }
  //   });
  // }

  enter() {
    if (this.entering) return;

    this.objects.forEach(object => {
      ObjectUtils.utilsTraverseData(object, el => {
        if (
          el._styleType === this.constructor.type &&
          el.node &&
          el.node.isMesh &&
          el.node._default &&
          !el.node.ignoreTraverse
        ) {
          el.node.material = el.node._default;
          el.node.material.visible = true;
        }
      });
    });
    this.entering = true;

    this._updateNightEventBinding();
    this._applyNightVisibility({ forceImmediate: true });
    if (this._emissiveNightOnly || this._lightMapNightOnly) {
      this.object?.app?.objects?.registerNightStyle?.(this);
    } else {
      const materials = this.getAllMaterial();
      materials.forEach(material => {
        if (!material.isMeshStandardMaterial) return;
        const saved = material.userData?.__savedEmissiveIntensity;
        if (BaseUtils.isValid(saved)) {
          material.emissiveIntensity = saved;
          material.needsUpdate = true;
        }
        if (material.userData) delete material.userData.__savedEmissiveIntensity;
      });
      this.object?.app?.objects?.unregisterNightStyle?.(this);
      this._lastNightState = null;
    }
  }

  // 材质被切换后处理
  exit() {
    this.traverse(el => {
      if (el._default) el._default.visible = false;
    });
    this.entering = false;

    this._disposeNightEvent();
    this.object?.app?.objects?.unregisterNightStyle?.(this);
  }

  /**
   * @description 设置/获取金属度
   * @param {number} value - 金属强度[0, 1]
   */
  set metalness(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._metalness === value) return;
    this._metalness = value;

    this.handleCommonProperty('metalness', _value);
  }

  get metalness() {
    return this._metalness || this.object.node?.material?.metalness;
  }

  /**
   * @description 设置/获取金属贴图资源路径, 取消贴图设置null
   * @param {string|null} value - url
   */
  set metalnessMap(value) {
    if (value === this._metalnessMap && value !== null) return;
    let _value = null;
    if (value?.isTexture) {
      _value = ObjectUtils.utilsTexture2DataURL(value);
    } else {
      _value = value;
    }
    this._metalnessMap = _value;
    super.handleMapProperty('metalnessMap', _value);
  }

  get metalnessMap() {
    return this._metalnessMap;
  }

  /**
   * @description 设置/获取粗糙度
   * @param {number} value - 粗糙强度[0, 1]
   */
  set roughness(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._roughness === value) return;
    this._roughness = value;

    this.handleCommonProperty('roughness', _value);
  }

  get roughness() {
    return this._roughness || this.object.node?.material?.roughness;
  }

  /**
   * @description 设置/获取粗糙度贴图资源路径, 取消贴图设置null
   * @param {string|null} value - url
   */
  set roughnessMap(value) {
    if (value === this._roughnessMap && value !== null) return;
    let _value = null;
    if (value?.isTexture) {
      _value = ObjectUtils.utilsTexture2DataURL(value);
    } else {
      _value = value;
    }
    this._roughnessMap = _value;
    super.handleMapProperty('roughnessMap', _value);
  }

  get roughnessMap() {
    return this._roughnessMap;
  }

  /**
   * @description 设置/获取环境贴图资源路径, 取消贴图设置null
   * @param {string|Array<string>|null} value - url
   */
  set envMap(value) {
    if (
      ((BaseUtils.isString(value) && value === this._envMap) ||
        (BaseUtils.isArray(value) &&
          BaseUtils.isArray(this._envMap) &&
          value.join('`') === this._envMap.join('`'))) &&
      value !== null
    ) {
      return;
    }
    let _value = value;
    // 传入空数组手动置空清除纹理
    if (BaseUtils.isArray(value) && value.length === 0) {
      _value = null;
    }
    this._envMap = _value;
    super.handleMapProperty('envMap', _value);
  }

  get envMap() {
    return this._envMap;
  }

  /**
   * @description 设置/获取环境贴图强度
   * @param {number} value - 强度
   */
  set envMapIntensity(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._envMapIntensity === value) return;
    this._envMapIntensity = value;

    this.handleCommonProperty('envMapIntensity', _value);
  }

  get envMapIntensity() {
    return this._envMapIntensity || this.object.node?.material?.envMapIntensity;
  }

  /**
   * @description
   * @param {number} value
   */
  set envMapRotation(value) {
    const _value = BaseUtils.parseFloat(value);
    this._envMapRotation = _value;
    this.handleCommonProperty('envMapRotation', new Euler(0, MathUtils.degToRad(_value), 0));
  }

  get envMapRotation() {
    return this._envMapRotation || MathUtils.radToDeg(this.object.node?.material?.envMapRotation.y);
  }

  /**
   * @description 设置/获取凹凸贴图资源路径, 取消贴图设置null
   * @param {string|null} value - url
   */
  set bumpMap(value) {
    if (value === this._bumpMap && value !== null) return;
    let _value = null;
    if (value?.isTexture) {
      _value = ObjectUtils.utilsTexture2DataURL(value);
    } else {
      _value = value;
    }
    this._bumpMap = _value;
    super.handleMapProperty('bumpMap', _value);
  }

  get bumpMap() {
    return this._bumpMap;
  }

  /**
   * @description 设置/获取凹凸贴图效果程度
   * @param {number} value - 凹凸贴图会产生多大影响
   */
  set bumpScale(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._bumpScale === value) return;
    this._bumpScale = value;

    this.handleCommonProperty('bumpScale', _value);
  }

  get bumpScale() {
    return this._bumpScale || this.object.node?.material?.bumpScale;
  }

  /**
   * @description 设置/获取法线贴图资源路径, 取消贴图设置null
   * @param {string|null} value - url
   */
  set normalMap(value) {
    if (value === this._normalMap && value !== null) return;
    let _value = null;
    if (value?.isTexture) {
      _value = ObjectUtils.utilsTexture2DataURL(value);
    } else {
      _value = value;
    }
    this._normalMap = _value;
    super.handleMapProperty('normalMap', _value);
  }

  get normalMap() {
    return this._normalMap;
  }

  /**
   * @description 设置/获取法线贴图x方向影响程度
   * @param {number} value
   */
  set normalXScale(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._normalXScale === value) return;
    this._normalXScale = value;
    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          if (material.isMeshStandardMaterial)
            material.normalScale.x = BaseUtils.isValid(_value)
              ? _value
              : material._getOriginal().normalScale.x;
        });
      }
    });
  }

  get normalXScale() {
    return this._normalXScale || this.object.node?.material?.normalScale.x;
  }

  /**
   * @description 设置/获取法线贴图y方向影响程度
   * @param {number} value
   */
  set normalYScale(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._normalYScale === value) return;
    this._normalYScale = value;
    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          if (material.isMeshStandardMaterial)
            material.normalScale.y = BaseUtils.isValid(_value)
              ? _value
              : material._getOriginal().normalScale.y;
        });
      }
    });
  }

  get normalYScale() {
    return this._normalYScale || this.object.node?.material?.normalScale.y;
  }

  /**
   * @description 设置/获取放射光颜色
   * @param {string|number|Color} value - 放射光颜色
   */
  set emissive(value) {
    if (value === this._emissive) return;
    // eslint-disable-next-line no-param-reassign
    if (value.isColor) value = `#${value.getHexString()}`;
    const c = BaseUtils.parseColor(value, this.object.app.renderer.outputColorSpace);
    this._emissive = value;
    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          if (material.isMeshStandardMaterial)
            material.emissive.copy(material._getPropertyValidValue('emissive', c));
        });
      }
    });
  }

  get emissive() {
    if (!BaseUtils.isValid(this._emissive) && this.object.node?.material?.emissive?.getHexString) {
      this._emissive = `#${this.object.node.material.emissive.getHexString(
        this.object?.app.renderer.outputColorSpace
      )}`;
    }
    return this._emissive;
  }

  /**
   * @description 设置/获取放射光贴图资源路径, 取消贴图设置null
   * @param {string|null} value - url
   */
  set emissiveMap(value) {
    if (value === this._emissiveMap && value !== null) return;
    let _value = null;
    if (value?.isTexture) {
      _value = ObjectUtils.utilsTexture2DataURL(value);
    } else {
      _value = value;
    }
    this._emissiveMap = _value;
    super.handleMapProperty('emissiveMap', _value);
  }

  get emissiveMap() {
    return this._emissiveMap;
  }

  /**
   * @description 设置/获取放射光强度
   * @param {number} value - 强度
   */
  set emissiveIntensity(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._emissiveIntensity === value) return;
    this._emissiveIntensity = value;

    // 如果开启了仅夜晚显示，需要更新保存的值并重新应用夜晚显示逻辑
    if (this._emissiveNightOnly) {
      const materials = this.getAllMaterial();
      materials.forEach(material => {
        if (!material.isMeshStandardMaterial) return;
        const validValue = material._getPropertyValidValue('emissiveIntensity', _value);
        // 更新保存的原始强度值
        if (!material.userData) material.userData = {};
        material.userData.__savedEmissiveIntensity = validValue;
      });
      // 重新应用夜晚显示逻辑（白天为0，夜晚为新值）
      this._applyNightVisibility({ forceImmediate: true });
    } else {
      this.handleCommonProperty('emissiveIntensity', _value);
    }
  }

  get emissiveIntensity() {
    return this._emissiveIntensity || this.object.node?.material?.emissiveIntensity;
  }

  set lightMapIntensity(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._lightMapIntensity === value) return;
    this._lightMapIntensity = value;

    // 如果开启了仅夜晚显示，需要更新保存的值并重新应用夜晚显示逻辑
    if (this._lightMapNightOnly) {
      const materials = this.getAllMaterial();
      materials.forEach(material => {
        if (!material.isMeshStandardMaterial) return;
        const validValue = material._getPropertyValidValue('lightMapIntensity', _value);
        // 更新保存的原始强度值
        if (!material.userData) material.userData = {};
        material.userData.__savedLightMapIntensity = validValue;
      });
      // 重新应用夜晚显示逻辑（白天为0，夜晚为新值）
      this._applyNightVisibility({ forceImmediate: true });
    } else {
      this.handleCommonProperty('lightMapIntensity', _value);
    }
  }

  get lightMapIntensity() {
    return this._lightMapIntensity || this.object.node?.material?.lightMapIntensity;
  }

  /**
   * @description 设置/获取环境遮挡贴图资源路径, 取消贴图设置null
   * @param {string|null} value - url
   */
  set aoMap(value) {
    if (value === this._aoMap && value !== null) return;
    let _value = null;
    if (value?.isTexture) {
      _value = ObjectUtils.utilsTexture2DataURL(value);
    } else {
      _value = value;
    }
    this._aoMap = _value;
    super.handleMapProperty('aoMap', _value);
  }

  get aoMap() {
    return this._aoMap;
  }

  /**
   * @description 设置/获取环境遮挡强度
   * @param {number} value - 强度
   */
  set aoMapIntensity(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._aoMapIntensity === value) return;
    this._aoMapIntensity = value;

    this.handleCommonProperty('aoMapIntensity', _value);
  }

  get aoMapIntensity() {
    return this._aoMapIntensity || this.object.node?.material?.aoMapIntensity;
  }

  /**
   * @description 设置/获取灯光贴图资源路径, 取消贴图设置null
   * @param {string|null} value - url
   */
  set lightMap(value) {
    if (value === this._lightMap && value !== null) return;
    let _value = null;
    if (value?.isTexture) {
      _value = ObjectUtils.utilsTexture2DataURL(value);
    } else {
      _value = value;
    }
    this._lightMap = _value;
    super.handleMapProperty('lightMap', _value);
  }

  get lightMap() {
    return this._lightMap;
  }

  /**
   * @description 设置/获取灰度贴图（透明度贴图）资源路径, 黑色：完全透明；白色：完全不透明, 取消贴图设置null
   * @param {string|null} value - url
   */
  set alphaMap(value) {
    if (value === this._alphaMap && value !== null) return;
    let _value = null;
    if (value?.isTexture) {
      _value = ObjectUtils.utilsTexture2DataURL(value);
    } else {
      _value = value;
    }

    if (!!_value !== !!this._alphaMap) {
      this.emitMaterialUpdateEvent();
    }

    this._alphaMap = _value;
    super.handleMapProperty('alphaMap', _value);
  }

  get alphaMap() {
    return this._alphaMap;
  }

  /**
   * @description 设置/获取透明通道使用的最小值，如果不透明度低于此值，则不会渲染
   * @param {number} value - 透明通道使用的最小值, 范围[0, 1]
   */
  set alphaTest(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._alphaTest === value) return;
    this._alphaTest = value;

    this.handleCommonProperty('alphaTest', MathTool.clamp(_value, 0, 1));
  }

  get alphaTest() {
    return this._alphaTest || this.object.node?.material?.alphaTest;
  }

  /**
   * @description 设置/获取是否受材质影响
   * @param {boolean} value -
   */
  set fog(value) {
    const _value = BaseUtils.parseBoolean(value);
    if (this._fog === value) return;
    this._fog = value;

    this.handleCommonProperty('fog', _value);
  }

  get fog() {
    return this._fog || this.object.node?.material?.fog;
  }

  applyCommonProperty(material, property, value) {
    const _value = material._getPropertyValidValue(property, value);
    if (material.isMeshStandardMaterial) {
      material[property] = _value;
      if (property === 'polygonOffsetUnits' || property === 'polygonOffsetFactor') {
        // 多边形偏移
        if (material.polygonOffsetUnits !== 0 || material.polygonOffsetFactor !== 0) {
          material.polygonOffset = true;
        } else {
          material.polygonOffset = false;
        }
      }
    }
    material.needsUpdate = true;
  }

  /**
   * @description 设置/获取多边形偏移单位。默认值为0。
   * @param {number} value - 偏移单位
   */
  set polygonOffsetUnits(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._polygonOffsetUnits === value) return;
    this._polygonOffsetUnits = value;

    this.handleCommonProperty('polygonOffsetUnits', _value);
  }

  get polygonOffsetUnits() {
    return this._polygonOffsetUnits || this.object.node?.material?.polygonOffsetUnits;
  }

  /**
   * @description 设置/获取多边形偏移系数。默认值为0。
   * @param {number} value - 偏移系数
   */
  set polygonOffsetFactor(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._polygonOffsetFactor === value) return;
    this._polygonOffsetFactor = value;

    this.handleCommonProperty('polygonOffsetFactor', _value);
  }

  get polygonOffsetFactor() {
    return this._polygonOffsetFactor || this.object.node?.material?.polygonOffsetFactor;
  }

  /**
   * @description 设置/获取是否开启深度测试
   * @param {boolean} value - 是否开启深度测试
   */
  set depthTest(value) {
    const _value = BaseUtils.parseBoolean(value);
    if (this._depthTest === value) return;
    this._depthTest = value;

    this.handleCommonProperty('depthTest', _value);
  }

  get depthTest() {
    return this._depthTest || this.object.node?.material?.depthTest;
  }

  /**
   * @description 设置/获取是否开启深度写入
   * @param {boolean} value - 是否开启深度写入
   */
  set depthWrite(value) {
    const _value = BaseUtils.parseBoolean(value);
    if (this._depthWrite === value) return;
    this._depthWrite = value;

    this.handleCommonProperty('depthWrite', _value);
  }

  get depthWrite() {
    return this._depthWrite || this.object.node?.material?.depthWrite;
  }

  /**
   * @description 设置/获取纹理映射在X方向的包裹方式
   * @param {string} value - clamp: 纹理在0..1之外不重复uv  repeat: 纹理在0..1之外重复uv  mirror: 纹理是重复和镜像
   */
  set mapWrapX(value) {
    const _value = WrapMapping[value];
    if (!BaseUtils.isValid(_value) || this._mapWrapX === value) return;
    this._mapWrapX = value;

    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          if (material.isMeshStandardMaterial) {
            this.applyMapTransformUv(material, 'mapWrapX', _value);
          }
        });
      }
    });
  }

  get mapWrapX() {
    return this._mapWrapX;
  }

  /**
   * @description 设置/获取纹理映射在Y方向的包裹方式
   * @param {string} value - clamp: 纹理在0..1之外不重复uv  repeat: 纹理在0..1之外重复uv  mirror: 纹理是重复和镜像
   */
  set mapWrapY(value) {
    const _value = WrapMapping[value];
    if (!BaseUtils.isValid(_value) || this._mapWrapY === value) return;
    this._mapWrapY = value;

    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          if (material.isMeshStandardMaterial) {
            this.applyMapTransformUv(material, 'mapWrapY', _value);
          }
        });
      }
    });
  }

  get mapWrapY() {
    return this._mapWrapY;
  }

  /**
   * @description 设置/获取纹理在X方向的重复数量，mapWrapX需要设置为repeat或者mirror
   * @param {number} value - X方向的重复数量
   */
  set mapRepeatX(value) {
    const _value = BaseUtils.parseFloat(value);
    if (!BaseUtils.isValid(_value) || this._mapRepeatX === value) return;
    this._mapRepeatX = value;

    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          if (material.isMeshStandardMaterial) {
            this.applyMapTransformUv(material, 'mapRepeatX', _value);
          }
        });
      }
    });
  }

  get mapRepeatX() {
    return this._mapRepeatX;
  }

  /**
   * @description 设置/获取纹理在Y方向的重复数量，mapWrapY需要设置为repeat或者mirror
   * @param {number} value - Y方向的重复数量
   */
  set mapRepeatY(value) {
    const _value = BaseUtils.parseFloat(value);
    if (!BaseUtils.isValid(_value) || this._mapRepeatY === value) return;
    this._mapRepeatY = value;

    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          if (material.isMeshStandardMaterial) {
            this.applyMapTransformUv(material, 'mapRepeatY', _value);
          }
        });
      }
    });
  }

  get mapRepeatY() {
    return this._mapRepeatY;
  }

  /**
   * @description 设置/获取纹理在X方向单次重复中的起始偏移量
   * @param {number} value - X方向的单次重复中的起始偏移量
   */
  set mapOffsetX(value) {
    const _value = BaseUtils.parseFloat(value);
    if (!BaseUtils.isValid(_value) || this._mapOffsetX === value) return;
    this._mapOffsetX = value;

    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          if (material.isMeshStandardMaterial) {
            this.applyMapTransformUv(material, 'mapOffsetX', _value);
          }
        });
      }
    });
  }

  get mapOffsetX() {
    return this._mapOffsetX;
  }

  /**
   * @description 设置/获取纹理在Y方向单次重复中的起始偏移量
   * @param {number} value - Y方向的单次重复中的起始偏移量
   */
  set mapOffsetY(value) {
    const _value = BaseUtils.parseFloat(value);
    if (!BaseUtils.isValid(_value) || this._mapOffsetY === value) return;
    this._mapOffsetY = value;

    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          if (material.isMeshStandardMaterial) {
            this.applyMapTransformUv(material, 'mapOffsetY', _value);
          }
        });
      }
    });
  }

  get mapOffsetY() {
    return this._mapOffsetY;
  }

  /**
   * @description 设置/获取纹理绕中心旋转多少度（角度），正逆时针， 负顺时针
   * @param {number} value - 角度
   */
  set mapRotation(value) {
    const _value = MathTool.angleToRadian(value);
    if (this._mapRotation === value) return;
    this._mapRotation = value;

    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          if (material.isMeshStandardMaterial) {
            this.applyMapTransformUv(material, 'mapRotation', _value);
          }
        });
      }
    });
  }

  get mapRotation() {
    return this._mapRotation;
  }

  /**
   * @description 设置/获取纹理是否上下翻转
   * @param {boolean|number} value - true或者1: 翻转， false或者0：不翻转
   */
  set mapFlipY(value) {
    const _value = BaseUtils.parseBoolean(value);
    if (!BaseUtils.isValid(_value) && this._mapFlipY === value) return;
    this._mapFlipY = value;

    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          if (material.isMeshStandardMaterial) {
            this.applyMapTransformUv(material, 'mapFlipY', _value);
          }
        });
      }
    });
  }

  get mapFlipY() {
    return this._mapFlipY;
  }

  set globalUVEnabled(value) {
    const enabled = BaseUtils.parseBoolean(value);
    if (this._globalUVEnabled === enabled) return;

    this._globalUVEnabled = enabled;

    if (enabled) {
      this.resetUvAnimationAccumulations();
      this.resetAllMaterialMapOffet('xMapAnimationFactor');
      this.resetAllMaterialMapOffet('yMapAnimationFactor');
      this.resetAllMaterialMapRotation('mapRotationAnimationFactor');
      this.resetAllMaterialMapScale('mapUScaleAnimationFactor');
      this.resetAllMaterialMapScale('mapVScaleAnimationFactor');
      this.syncUvAnimationState(this._UVAnimationEnabled);
    } else {
      this.syncUvAnimationState(false);
    }
  }

  get globalUVEnabled() {
    return this._globalUVEnabled;
  }

  set UVAnimationEnabled(value) {
    const parsed = BaseUtils.isValid(value) ? BaseUtils.parseBoolean(value) : true;
    if (this._UVAnimationEnabled === parsed) return;
    this._UVAnimationEnabled = parsed;

    if (!this.globalUVEnabled) return;

    this.syncUvAnimationState(parsed);
  }

  get UVAnimationEnabled() {
    if (!this.globalUVEnabled) return false;
    return this._UVAnimationEnabled ?? true;
  }

  resetUvAnimationAccumulations() {
    this.xTotal = 0;
    this.yTotal = 0;
    this.rotationTotal = 0;
    this.uScaleTotal = 1;
    this.vScaleTotal = 1;
  }

  syncUvAnimationState(enabled) {
    const parsed = BaseUtils.parseBoolean(enabled);
    if (this.globalUVEnabled) {
      this._UVAnimationEnabled = parsed;
      if (!parsed) {
        this.resetUvAnimationAccumulations();
      }
    }
    this.applyMapAnimation();
  }

  set mapAnisotropy(value) {
    const parsed = BaseUtils.parseFloat(value);
    const renderer = this.object?.app?.renderer;
    const maxAnisotropy = renderer?.capabilities?.getMaxAnisotropy?.();
    const clampAnisotropy = target => {
      let resolved = BaseUtils.parseFloat(target);
      if (!BaseUtils.isValid(resolved) && resolved !== 0) {
        resolved = 1;
      }
      resolved = Math.max(resolved, 0);
      if (BaseUtils.isValid(maxAnisotropy)) {
        resolved = Math.min(resolved, maxAnisotropy);
      }
      return resolved;
    };

    if (!BaseUtils.isValid(parsed) && parsed !== 0) {
      if (this._mapAnisotropy === null) return;
      this._mapAnisotropy = null;
      this.traverse(el => {
        if (!el.userData?.skipStyle) {
          this.changeMaterial(el, material => {
            if (material.isMeshStandardMaterial) {
              const original = material._getOriginal();

              Maps.forEach(mapName => {
                if (!material[mapName] || !material[mapName].isTexture) return;

                let targetAnisotropy = original[mapName]?.anisotropy;
                if (!BaseUtils.isValid(targetAnisotropy) && targetAnisotropy !== 0) {
                  targetAnisotropy = material[mapName].anisotropy;
                }
                if (!BaseUtils.isValid(targetAnisotropy) && targetAnisotropy !== 0) {
                  targetAnisotropy = 1;
                }

                const finalValue = clampAnisotropy(targetAnisotropy);

                this.applyMapTransformUv(material, 'mapAnisotropy', finalValue, [mapName]);
              });
            }
          });
        }
      });
      return;
    }

    const clampedValue = clampAnisotropy(parsed);
    if (this._mapAnisotropy === clampedValue) return;
    this._mapAnisotropy = clampedValue;

    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          if (material.isMeshStandardMaterial) {
            this.applyMapTransformUv(material, 'mapAnisotropy', clampedValue);
          }
        });
      }
    });
  }

  get mapAnisotropy() {
    return this._mapAnisotropy || 0;
  }

  /**
   * @description 设置序列帧贴图动画
   * @param {string} map - map | emissiveMap | alphaMap
   * @param {Object} params - 参数对象
   * @param {boolean} params.enabled - 是否启用
   * @param {boolean} params.tilesHoriz - 序列帧水平帧数
   * @param {boolean} params.tilesVert - 序列帧垂直帧数
   * @param {boolean} params.speed - 播放速度，默认1，数值越大播放越快 [1, 10]
   */
  setSpriteSheetAnimation(
    map,
    params = {
      enabled: true,
      tilesHoriz: 1,
      tilesVert: 1,
      speed: 1
    }
  ) {
    if ([`map`, `emissiveMap`, `alphaMap`].includes(map)) {
      if (params.enabled) {
        // 开启序列帧动画时，需要先切换回原始贴图（如果当前是Canvas贴图）
        this.switchToOriginalTextureForSpriteSheet(map);

        if (!this.spriteSheetAnimations[map]) {
          this.spriteSheetAnimations[map] = new SpriteSheetTexture(
            map,
            this.object.node.material[map],
            params.tilesHoriz,
            params.tilesVert,
            params.speed
          );
        }
        this.spriteSheetAnimations[map].update(params);
        this.spriteSheetAnimations[map].enabled = true;
      } else if (this.spriteSheetAnimations[map]) {
        this.spriteSheetAnimations[map].enabled = false;
        if (this.spriteSheetAnimations[map].texture) {
          let uvs = null;
          if (map === 'map' && this.mapUvs) {
            uvs = this.mapUvs;
          } else if (map === 'emissiveMap' && this.emissiveMapUvs) {
            uvs = this.emissiveMapUvs;
          } else if (map === 'alphaMap' && this.alphaMapUvs) {
            uvs = this.alphaMapUvs;
          }

          this.spriteSheetAnimations[map].texture.offset.set(uvs.mapOffsetX, uvs.mapOffsetY);
          this.spriteSheetAnimations[map].texture.repeat.set(uvs.mapRepeatX, uvs.mapRepeatY);
        }
        // 关闭序列帧动画后，检查是否需要切换到Canvas贴图应用材质动画
        this.checkAndSwitchToCanvasAfterSpriteSheetDisabled(map);
      }
    }
  }

  updateSpriteSheetAnimationTexture(map, texture) {
    if ([`map`, `emissiveMap`, `alphaMap`].includes(map) && this.spriteSheetAnimations[map]) {
      this.spriteSheetAnimations[map].texture = texture;
      this.spriteSheetAnimations[map].action.repeatTexture();
    }
  }

  /**
   * @description 为序列帧动画切换回原始贴图（如果当前是Canvas贴图）
   * @param {string} mapName - 贴图名称
   */
  switchToOriginalTextureForSpriteSheet(mapName) {
    // uv缩放都是0的话不会启用缩放贴图
    if (!this._mapUScaleAnimationFactor && !this._mapVScaleAnimationFactor) return;
    if (!this.getMapAnimationEnabled(mapName)) return;
    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          if (
            material.isMeshStandardMaterial &&
            material[mapName] &&
            material[mapName]._originalTexture
          ) {
            // 恢复原始贴图
            const originalTexture = material[mapName]._originalTexture;
            material[mapName] = originalTexture;
            // 清理引用
            delete material[mapName]._originalTexture;
          }
        });
      }
    });
  }

  /**
   * @description 关闭序列帧动画后检查是否需要切换到Canvas贴图
   * @param {string} mapName - 贴图名称
   */
  checkAndSwitchToCanvasAfterSpriteSheetDisabled(mapName) {
    // 检查是否有缩放动画因子且该贴图启用了材质动画
    const hasScaleAnimation =
      (this._mapUScaleAnimationFactor && this._mapUScaleAnimationFactor !== 0) ||
      (this._mapVScaleAnimationFactor && this._mapVScaleAnimationFactor !== 0);

    if (hasScaleAnimation && this.getMapAnimationEnabled(mapName)) {
      this.traverse(el => {
        if (!el.userData?.skipStyle) {
          this.changeMaterial(el, material => {
            if (
              material.isMeshStandardMaterial &&
              material[mapName] &&
              material[mapName].isTexture
            ) {
              // 如果还没有Canvas贴图，则创建并切换
              if (!material[mapName]._originalTexture) {
                const originalTexture = material[mapName];
                const canvasTexture = this.createScaledCanvasTexture(originalTexture, mapName);
                material[mapName] = canvasTexture;
                material[mapName]._originalTexture = originalTexture;
              }
            }
          });
        }
      });

      // 重新应用材质动画
      this.applyMapAnimation();
    }
  }

  // 给对应的map设置对应的uv
  setMapUv(map, prop, value) {
    if (!this[map]) return;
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
          if (material.isMeshStandardMaterial) {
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
        // 检查是否有序列帧动画激活，如果有则不允许修改UV属性
        if (
          this.spriteSheetAnimations &&
          this.spriteSheetAnimations[key] &&
          this.spriteSheetAnimations[key].enabled
        ) {
          // 序列帧动画激活时，UV属性完全由序列帧动画控制，不允许手动修改,面板也同时屏蔽相关属性
          return;
        }

        switch (property) {
          case 'mapWrapX':
            material[key].wrapS = value;
            material[key].needsUpdate = true;
            break;
          case 'mapWrapY':
            material[key].wrapT = value;
            material[key].needsUpdate = true;
            break;
          case 'mapRepeatX':
            material[key].repeat.x = value;
            if (material[key]._originalTexture) {
              // 材质缩放动画需要记录原始重复值
              material[key]._originalRepeatX = value * 0.5;
            }
            break;
          case 'mapRepeatY':
            material[key].repeat.y = value;
            if (material[key]._originalTexture) {
              // 材质缩放动画需要记录原始重复值
              material[key]._originalRepeatY = value * 0.5;
            }
            break;
          case 'mapOffsetX':
            material[key].offset.x = value;
            break;
          case 'mapOffsetY':
            material[key].offset.y = value;
            break;
          case 'mapRotation':
            material[key].rotation = value;
            break;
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

  computeTextureOffset(texture, worldOffsetX, worldOffsetY, rotationOverride = null) {
    const offsetX = BaseUtils.isValid(worldOffsetX) ? worldOffsetX : 0;
    const offsetY = BaseUtils.isValid(worldOffsetY) ? worldOffsetY : 0;

    if ((!offsetX && !offsetY) || !texture) {
      return { x: offsetX, y: offsetY };
    }

    const rotation = BaseUtils.isValid(rotationOverride) ? rotationOverride : texture.rotation || 0;

    if (!rotation || Math.abs(rotation) <= Number.EPSILON) {
      return { x: offsetX, y: offsetY };
    }

    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);

    return {
      x: offsetX * cos + offsetY * sin,
      y: -offsetX * sin + offsetY * cos
    };
  }

  /**
   * @description 设置/获取模型贴图X方向动画偏移系数
   * @param {number} value - 偏移系数
   */
  set xMapAnimationFactor(value) {
    const _value = BaseUtils.parseFloat(value);
    if (_value === this._xMapAnimationFactor) return;
    this._xMapAnimationFactor = _value;
    this.applyMapAnimation();

    this.resetAllMaterialMapOffet('xMapAnimationFactor');
  }

  get xMapAnimationFactor() {
    return this._xMapAnimationFactor;
  }

  /**
   * @description 设置/获取模型贴图Y方向动画偏移系数
   * @param {number} value - 偏移系数
   */
  set yMapAnimationFactor(value) {
    const _value = BaseUtils.parseFloat(value);
    if (_value === this._yMapAnimationFactor) return;
    this._yMapAnimationFactor = _value;
    this.applyMapAnimation();

    this.resetAllMaterialMapOffet('yMapAnimationFactor');
  }

  get yMapAnimationFactor() {
    return this._yMapAnimationFactor;
  }

  /**
   * @description 设置/获取模型贴图旋转动画因子
   * @param {number} value - 旋转因子（弧度/帧）
   */
  set mapRotationAnimationFactor(value) {
    const _value = BaseUtils.parseFloat(value);
    if (_value === this._mapRotationAnimationFactor) return;
    this._mapRotationAnimationFactor = _value;
    this.applyMapAnimation();
    this.resetAllMaterialMapRotation('mapRotationAnimationFactor');
  }

  get mapRotationAnimationFactor() {
    return this._mapRotationAnimationFactor;
  }

  /**
   * @description 设置/获取模型贴图U方向缩放动画因子
   * @param {number} value - U方向缩放因子（每帧的缩放倍数）
   */
  set mapUScaleAnimationFactor(value) {
    const _value = BaseUtils.parseFloat(value);
    if (_value === this._mapUScaleAnimationFactor) return;

    this._mapUScaleAnimationFactor = _value;

    // 重置两个方向的缩放值以保持一致性
    this.uScaleTotal = 1;
    this.vScaleTotal = 1;

    this.applyMapAnimation();
    this.resetAllMaterialMapScale('mapUScaleAnimationFactor');
  }

  get mapUScaleAnimationFactor() {
    return this._mapUScaleAnimationFactor;
  }

  /**
   * @description 设置/获取模型贴图V方向缩放动画因子
   * @param {number} value - V方向缩放因子（每帧的缩放倍数）
   */
  set mapVScaleAnimationFactor(value) {
    const _value = BaseUtils.parseFloat(value);
    if (_value === this._mapVScaleAnimationFactor) return;

    this._mapVScaleAnimationFactor = _value;

    // 重置两个方向的缩放值以保持一致性
    this.uScaleTotal = 1;
    this.vScaleTotal = 1;

    this.applyMapAnimation();
    this.resetAllMaterialMapScale('mapVScaleAnimationFactor');
  }

  get mapVScaleAnimationFactor() {
    return this._mapVScaleAnimationFactor;
  }

  /**
   * @description 设置/获取模型贴图U方向缩放目标值
   * @param {number} value - U方向缩放目标值
   */
  set mapUScaleTarget(value) {
    const _value = BaseUtils.parseFloat(value);
    if (_value === this._mapUScaleTarget) return;
    this._mapUScaleTarget = _value;

    // 重置两个方向的缩放值以保持一致性
    this.uScaleTotal = 1;
    this.vScaleTotal = 1;
  }

  get mapUScaleTarget() {
    return this._mapUScaleTarget;
  }

  /**
   * @description 设置/获取模型贴图V方向缩放目标值
   * @param {number} value - V方向缩放目标值
   */
  set mapVScaleTarget(value) {
    const _value = BaseUtils.parseFloat(value);
    if (_value === this._mapVScaleTarget) return;
    this._mapVScaleTarget = _value;
    // 重置两个方向的缩放值以保持一致性
    this.uScaleTotal = 1;
    this.vScaleTotal = 1;
  }

  get mapVScaleTarget() {
    return this._mapVScaleTarget;
  }

  /**
   * @description 设置/获取动画中心X坐标（支持偏移、旋转、缩放动画）
   * @param {number} value - X坐标 [0, 1]
   */
  set mapAnimationCenterX(value) {
    const _value = BaseUtils.parseFloat(value);
    if (_value === this._mapAnimationCenterX) return;
    this._mapAnimationCenterX = MathTool.clamp(_value, 0, 1);
    this.applyMapAnimation();
  }

  get mapAnimationCenterX() {
    return this._mapAnimationCenterX;
  }

  /**
   * @description 设置/获取动画中心Y坐标（支持偏移、旋转、缩放动画）
   * @param {number} value - Y坐标 [0, 1]
   */
  set mapAnimationCenterY(value) {
    const _value = BaseUtils.parseFloat(value);
    if (_value === this._mapAnimationCenterY) return;
    this._mapAnimationCenterY = MathTool.clamp(_value, 0, 1);
    this.applyMapAnimation();
  }

  get mapAnimationCenterY() {
    return this._mapAnimationCenterY;
  }

  get hasMapAnimation() {
    if (
      !this._xMapAnimationFactor &&
      !this._yMapAnimationFactor &&
      !this._mapRotationAnimationFactor &&
      (!this._mapUScaleAnimationFactor || this._mapUScaleAnimationFactor === 0) &&
      (!this._mapVScaleAnimationFactor || this._mapVScaleAnimationFactor === 0)
    )
      return false;

    // 检查是否有任何贴图启用了动画
    const animationEnabledMaps = [
      this._mapAnimationEnabled,
      this._metalnessMapAnimationEnabled,
      this._bumpMapAnimationEnabled,
      this._normalMapAnimationEnabled,
      this._emissiveMapAnimationEnabled,
      this._roughnessMapAnimationEnabled,
      this._alphaMapAnimationEnabled
    ];

    return animationEnabledMaps.some(enabled => enabled === true);
  }

  applyMapAnimation() {
    // 同步当前动画状态与贴图（逐材质逐贴图调用）
    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          if (!material.isMeshStandardMaterial) return;
          Maps.forEach(key => {
            const tex = material[key];
            this.syncMapAnimationTexture(material, key, tex);
          });
        });
      }
    });
    if (this.hasMapAnimation && !this.signRegistMapAnimation) {
      // 注册动画
      this.signRegistMapAnimation = true;
      const that = this;
      this.object.app.animationManager.regist(this.animationKey, () => {
        const materials = that.getAllMaterial();
        materials.forEach(material => {
          let _sign = false;
          Maps.forEach(key => {
            // 序列帧动画直接无效忽略
            if (!material[key] || material[key].isSpriteSheetTexture) return;
            // 检查该贴图是否启用了动画
            const animationEnabled = that.getMapAnimationEnabled(key);
            if (material[key].isTexture && animationEnabled) {
              if (!_sign) {
                _sign = true;
                // 更新各种动画累计值
                if (that._xMapAnimationFactor) {
                  that.xTotal += that._xMapAnimationFactor;
                }
                if (that._yMapAnimationFactor) {
                  that.yTotal += that._yMapAnimationFactor;
                }
                if (that._mapRotationAnimationFactor) {
                  that.rotationTotal += that._mapRotationAnimationFactor;
                }
                // 更新U方向缩放
                if (that._mapUScaleAnimationFactor && that._mapUScaleAnimationFactor !== 0) {
                  if (BaseUtils.isValid(that._mapUScaleTarget)) {
                    const isIncreasing = that._mapUScaleTarget > that.uScaleTotal;
                    if (isIncreasing) {
                      that.uScaleTotal += that._mapUScaleAnimationFactor;
                      if (that.uScaleTotal >= that._mapUScaleTarget) {
                        that.uScaleTotal = 1;
                      }
                    } else {
                      that.uScaleTotal -= that._mapUScaleAnimationFactor;
                      if (that.uScaleTotal <= that._mapUScaleTarget) {
                        that.uScaleTotal = 1;
                      }
                    }
                  } else {
                    that.uScaleTotal += that._mapUScaleAnimationFactor;
                    if (that.uScaleTotal <= 1e-6) that.uScaleTotal = 1e-6;
                  }
                }

                // 更新V方向缩放
                if (that._mapVScaleAnimationFactor && that._mapVScaleAnimationFactor !== 0) {
                  if (BaseUtils.isValid(that._mapVScaleTarget)) {
                    const isIncreasing = that._mapVScaleTarget > that.vScaleTotal;
                    if (isIncreasing) {
                      that.vScaleTotal += that._mapVScaleAnimationFactor;
                      if (that.vScaleTotal >= that._mapVScaleTarget) {
                        that.vScaleTotal = 1;
                      }
                    } else {
                      that.vScaleTotal -= that._mapVScaleAnimationFactor;
                      if (that.vScaleTotal <= that._mapVScaleTarget) {
                        that.vScaleTotal = 1;
                      }
                    }
                  } else {
                    that.vScaleTotal += that._mapVScaleAnimationFactor;
                    if (that.vScaleTotal <= 1e-6) that.vScaleTotal = 1e-6;
                  }
                }
              }

              // 应用动画中心点（所有动画类型都支持）
              if (that._mapAnimationCenterX !== null || that._mapAnimationCenterY !== null) {
                const centerX =
                  that._mapAnimationCenterX !== null ? that._mapAnimationCenterX : 0.5;
                const centerY =
                  that._mapAnimationCenterY !== null ? that._mapAnimationCenterY : 0.5;
                material[key].center.set(centerX, centerY);
              }

              // 应用偏移动画
              if (that._xMapAnimationFactor || that._yMapAnimationFactor) {
                const rotation =
                  that._mapRotationAnimationFactor && BaseUtils.isValid(that.rotationTotal)
                    ? that.rotationTotal
                    : material[key].rotation || 0;
                const { x: offsetX, y: offsetY } = that.computeTextureOffset(
                  material[key],
                  that.xTotal,
                  that.yTotal,
                  rotation
                );
                material[key].offset.set(offsetX, offsetY);
              }

              // 应用旋转动画
              if (that._mapRotationAnimationFactor) {
                material[key].rotation = that.rotationTotal;
              }

              // 应用缩放动画
              if (
                (that._mapUScaleAnimationFactor && that._mapUScaleAnimationFactor !== 0) ||
                (that._mapVScaleAnimationFactor && that._mapVScaleAnimationFactor !== 0)
              ) {
                // 计算缩放后的repeat值
                const originalRepeatX = material[key]._originalRepeatX || 1;
                const originalRepeatY = material[key]._originalRepeatY || 1;

                // U和V方向分别计算缩放
                const newRepeatX =
                  that._mapUScaleAnimationFactor && that._mapUScaleAnimationFactor !== 0
                    ? originalRepeatX / that.uScaleTotal
                    : originalRepeatX;
                const newRepeatY =
                  that._mapVScaleAnimationFactor && that._mapVScaleAnimationFactor !== 0
                    ? originalRepeatY / that.vScaleTotal
                    : originalRepeatY;

                // 应用缩放
                material[key].repeat.set(newRepeatX, newRepeatY);
              }
            }
          });
        });
      });
    }
    if (!this.hasMapAnimation && this.signRegistMapAnimation) {
      // 移除动画
      this.object.app.animationManager.unload(this.animationKey);
      this.signRegistMapAnimation = false;
      // 关闭动画时，切回原始贴图
      this.switchBackToOriginalTexture();
    }
  }

  getAllMaterial() {
    const map = this.properties.get(this.animationKey);
    if (!map.content) {
      map.content = [];
      this.traverse(el => {
        this.changeMaterial(el, material => {
          if (material.isMeshStandardMaterial) {
            ObjectUtils.utilsArrayAddNode(map.content, material);
          }
        });
      });
    }
    return map.content;
  }

  /**
   * @description 获取指定贴图的动画开关状态
   * @param {string} mapName - 贴图名称
   * @returns {boolean} 是否启用动画
   */
  getMapAnimationEnabled(mapName) {
    // 如果存在序列帧动画且启用，则不能应用材质动画
    if (this.spriteSheetAnimations[mapName] && this.spriteSheetAnimations[mapName].enabled) {
      return false;
    }

    let enabledByMap = false;
    switch (mapName) {
      case 'map':
        enabledByMap = this._mapAnimationEnabled !== false;
        break;
      case 'metalnessMap':
        enabledByMap = this._metalnessMapAnimationEnabled !== false;
        break;
      case 'bumpMap':
        enabledByMap = this._bumpMapAnimationEnabled !== false;
        break;
      case 'normalMap':
        enabledByMap = this._normalMapAnimationEnabled !== false;
        break;
      case 'emissiveMap':
        enabledByMap = this._emissiveMapAnimationEnabled !== false;
        break;
      case 'roughnessMap':
        enabledByMap = this._roughnessMapAnimationEnabled !== false;
        break;
      case 'alphaMap':
        enabledByMap = this._alphaMapAnimationEnabled !== false;
        break;
      default:
        enabledByMap = false;
        break;
    }

    if (this.globalUVEnabled) {
      return this._UVAnimationEnabled !== false;
    }
    return enabledByMap;
  }

  /**
   * @description 为缩放动画创建放大的Canvas贴图
   * @param {Texture} originalTexture - 原始贴图
   * @param {string} mapType - 贴图类型 (map, emissiveMap, alphaMap等)
   * @returns {Texture} 放大后的贴图
   */
  createScaledCanvasTexture(originalTexture, mapType = 'map') {
    if (!originalTexture || !originalTexture.image) return originalTexture;

    const canvas = document.createElement('canvas');
    // 如果是透明贴图，需要支持alpha通道
    const isAlphaMap = mapType === 'alphaMap';
    const hasAlphaSource = originalTexture.format === 1023;
    const needsAlpha = isAlphaMap || hasAlphaSource;
    const ctx = canvas.getContext('2d', { alpha: true });

    // 设置Canvas大小为原贴图的2倍
    canvas.width = originalTexture.image.width * 2;
    canvas.height = originalTexture.image.height * 2;

    // 清空Canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 根据贴图类型设置不同的背景颜色
    let backgroundColor;
    let needsBackground = true;

    switch (mapType) {
      case 'map':
        // map是乘法混合，使用不透明白色背景
        backgroundColor = '#ffffff';
        break;
      case 'emissiveMap':
        // 自发光是加法混合，使用不透明黑色背景
        backgroundColor = '#000000';
        break;
      case 'alphaMap':
        // 透明贴图不需要背景色，保持透明
        needsBackground = false;
        break;
      default:
        // 其他贴图默认使用不透明白色
        backgroundColor = '#ffffff';
        break;
    }

    // 填充背景色（透明贴图除外）
    if (needsBackground) {
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // 将原贴图居中绘制到Canvas上
    const offsetX = originalTexture.image.width / 2;
    const offsetY = originalTexture.image.height / 2;

    // 对于透明贴图，使用globalCompositeOperation来保持alpha通道
    if (needsAlpha) {
      ctx.globalCompositeOperation = 'source-over';
    }

    ctx.drawImage(
      originalTexture.image,
      offsetX,
      offsetY,
      originalTexture.image.width,
      originalTexture.image.height
    );

    // 创建新的贴图
    const scaledTexture = new CanvasTexture(canvas);

    // 设置wrap模式为clampToEdge
    scaledTexture.wrapS = 1001; // ClampToEdgeWrapping
    scaledTexture.wrapT = 1001; // ClampToEdgeWrapping

    // 设置默认缩放，因为Canvas是2倍大小，所以repeat设为0.5
    scaledTexture.repeat.set(0.5, 0.5);

    // 保存原始repeat值用于缩放动画
    scaledTexture._originalRepeatX = 0.5 * originalTexture.repeat.x;
    scaledTexture._originalRepeatY = 0.5 * originalTexture.repeat.y;

    // 复制原始贴图的其他属性
    scaledTexture.flipY = originalTexture.flipY;
    scaledTexture.rotation = originalTexture.rotation;
    scaledTexture.center.copy(originalTexture.center);

    // 对于透明贴图，确保格式正确
    scaledTexture.format = originalTexture.format;
    scaledTexture.premultiplyAlpha = !!originalTexture.premultiplyAlpha;
    scaledTexture.colorSpace = originalTexture.colorSpace;
    scaledTexture.needsUpdate = true;

    return scaledTexture;
  }

  /**
   * @description 在贴图设置或动画参数变化后，按当前动画类型对单个贴图执行切换/克隆/还原
   * @param {Material} material - 材质对象
   * @param {string} property - 贴图属性名
   * @param {Texture} texture - 贴图对象
   */
  syncMapAnimationTexture(material, property, texture) {
    if (!material || !material.isMeshStandardMaterial) return;

    const hasScaleAnimation =
      (this._mapUScaleAnimationFactor && this._mapUScaleAnimationFactor !== 0) ||
      (this._mapVScaleAnimationFactor && this._mapVScaleAnimationFactor !== 0);
    const hasNonScaleAnimation =
      !!this._xMapAnimationFactor ||
      !!this._yMapAnimationFactor ||
      !!this._mapRotationAnimationFactor;

    const cur = material[property];
    const enabled = this.getMapAnimationEnabled(property);

    // 有缩放动画：切到 CanvasTexture
    if (hasScaleAnimation && texture && enabled) {
      if (!cur || cur.isSpriteSheetTexture) return;
      const base = cur._originalTexture || cur._clonedFromTexture || cur;
      const isAlreadyCanvas = cur instanceof CanvasTexture;
      if (!isAlreadyCanvas || !cur._originalTexture) {
        const canvasTexture = this.createScaledCanvasTexture(base, property);
        material[property] = canvasTexture;
        material[property]._originalTexture = base;
        if (this.spriteSheetAnimations[property] && this.spriteSheetAnimations[property].enabled) {
          this.spriteSheetAnimations[property].texture = canvasTexture;
          this.spriteSheetAnimations[property].action.repeatTexture();
        }
      }
      return;
    }

    // 仅非缩放动画：克隆普通贴图
    if (!hasScaleAnimation && hasNonScaleAnimation && texture && enabled) {
      if (cur && cur.isTexture && !cur.isSpriteSheetTexture) {
        if (!cur._isClonedForAnimation || cur._originalTexture) {
          const base = cur._originalTexture || cur._clonedFromTexture || cur;
          const cloned = base.clone();
          cloned.needsUpdate = true;
          cloned._clonedFromTexture = base;
          cloned._isClonedForAnimation = true;
          material[property] = cloned;
        }
      }
      return;
    }

    // 无相关动画：还原（Canvas 或 非缩放克隆）
    if (cur && cur._originalTexture) {
      const originalTexture = cur._originalTexture;
      material[property] = originalTexture;
      if (this.spriteSheetAnimations[property] && this.spriteSheetAnimations[property].enabled) {
        this.spriteSheetAnimations[property].texture = originalTexture;
        this.spriteSheetAnimations[property].action.repeatTexture();
      }
      return;
    }
    if (cur && cur._isClonedForAnimation) {
      const src = cur._clonedFromTexture || cur;
      const original = src._originalTexture || src;
      if (original !== cur) material[property] = original;
      delete material[property]._clonedFromTexture;
      delete material[property]._isClonedForAnimation;
    }
  }

  /**
   * @description 切回原始贴图
   */
  switchBackToOriginalTexture() {
    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          if (material.isMeshStandardMaterial) {
            Maps.forEach(key => {
              if (material[key] && material[key]._originalTexture) {
                // 恢复原始贴图
                const originalTexture = material[key]._originalTexture;
                material[key] = originalTexture;

                // 如果存在序列帧动画，需要更新序列帧动画的贴图引用
                if (this.spriteSheetAnimations[key] && this.spriteSheetAnimations[key].enabled) {
                  this.spriteSheetAnimations[key].texture = originalTexture;
                  this.spriteSheetAnimations[key].action.repeatTexture();
                }

                // 清理引用
                delete material[key]._originalTexture;
              } else if (material[key] && material[key]._isClonedForAnimation) {
                const cur = material[key];
                const src = cur._clonedFromTexture || cur;
                const original = src._originalTexture || src;
                if (original !== cur) material[key] = original;
                delete material[key]._clonedFromTexture;
                delete material[key]._isClonedForAnimation;
              }
            });
          }
        });
      }
    });
  }

  // 重置贴图原始偏移
  resetAllMaterialMapOffet(property) {
    if (!this[property]) {
      const materials = this.getAllMaterial();
      let m = 'mapOffsetX';
      let n = 'x';
      if (property === 'yMapAnimationFactor') {
        m = 'mapOffsetY';
        n = 'y';
      }
      materials.forEach(material => {
        Maps.forEach(key => {
          if (material[key] && material[key].isTexture) {
            const original = material._getOriginal();
            let uvs;
            if (this.isWater2) uvs = original.water2Uvs;
            else uvs = original.uvs;
            material[key].offset[n] = uvs && uvs[m] ? uvs[m] : 0;
          }
        });
      });
    }
  }

  // 重置贴图原始旋转
  resetAllMaterialMapRotation(property) {
    if (!this[property]) {
      const materials = this.getAllMaterial();
      materials.forEach(material => {
        Maps.forEach(key => {
          if (material[key] && material[key].isTexture) {
            const original = material._getOriginal();
            let uvs;
            if (this.isWater2) uvs = original.water2Uvs;
            else uvs = original.uvs;
            material[key].rotation = uvs && uvs.mapRotation ? uvs.mapRotation : 0;
          }
        });
      });
    }
  }

  // 重置贴图原始缩放
  resetAllMaterialMapScale(property) {
    if (!this[property]) {
      const materials = this.getAllMaterial();
      materials.forEach(material => {
        Maps.forEach(key => {
          if (material[key] && material[key].isTexture) {
            const original = material._getOriginal();
            let uvs;
            if (this.isWater2) uvs = original.water2Uvs;
            else uvs = original.uvs;
            material[key].repeat.set(
              uvs && uvs.mapRepeatX ? uvs.mapRepeatX : 1,
              uvs && uvs.mapRepeatY ? uvs.mapRepeatY : 1
            );
          }
        });
      });
    }
  }

  /**
   * @description 设置/获取物体开启/关闭线框模式
   * @param {boolean|number} value - true开启/false关闭、0关闭/1开启
   */
  set wireframe(value) {
    // if (!BaseUtils.isBoolean(value)) return;
    if (value === this._wireframe) return;

    // if (value) {
    this._wireframe = value;
    this.createWireframe();
    // }
  }

  createWireframe() {
    // if (!this.wireframe) return;
    this.traverse(el => {
      EdgesWireframe.create(el, {
        visible: this.wireframe,
        color: BaseUtils.parseColor(this.wireframeColor, this.object.app.renderer.outputColorSpace),
        opacity: this.wireframeOpacity,
        emissive: BaseUtils.parseColor(
          this.wireframeEmissiveColor,
          this.object.app.renderer.outputColorSpace
        ),
        emissiveIntensity: this.wireframeEmissiveIntensity
      });
    });
  }

  get wireframe() {
    return this._wireframe;
  }

  /**
   * @description 设置/获取物体线框颜色
   * @param {string|number|Color} value - 线框颜色
   */
  set wireframeColor(value) {
    if (value === this._wireframeColor) return;
    const c = BaseUtils.parseColor(value, this.object.app.renderer.outputColorSpace);
    this._wireframeColor = value;
    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        EdgesWireframe.update(el, {
          color: c,
          visible: !!this.wireframe
        });
      }
    });
  }

  get wireframeColor() {
    return this._wireframeColor;
  }

  /**
   * @description 设置/获取物体线框不透明度，0 为全透明，1为不透明
   * @param {number} value - 线框不透明度
   */
  set wireframeOpacity(value) {
    if (this._wireframeOpacity === value) return;
    const _value = BaseUtils.parseFloat(value);
    this._wireframeOpacity = value;
    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        EdgesWireframe.update(el, {
          opacity: _value,
          visible: !!this.wireframe
        });
      }
    });
  }

  get wireframeOpacity() {
    return this._wireframeOpacity;
  }

  /**
   * @description 设置/获取物体线框发光颜色
   * @param {string|number|Color} value - 线框发光颜色
   */
  set wireframeEmissiveColor(value) {
    if (value === this._wireframeEmissiveColor) return;
    const c = BaseUtils.parseColor(value, this.object.app.renderer.outputColorSpace);
    this._wireframeEmissiveColor = value;
    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        EdgesWireframe.update(el, {
          emissive: c,
          visible: !!this.wireframe
        });
      }
    });
  }

  get wireframeEmissiveColor() {
    return this._wireframeEmissiveColor;
  }

  /**
   * @description 设置/获取物体线框发光强度
   * @param {number} value - 线框发光强度
   */
  set wireframeEmissiveIntensity(value) {
    if (this._wireframeEmissiveIntensity === value) return;
    const _value = BaseUtils.parseFloat(value);
    this._wireframeEmissiveIntensity = value;
    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        EdgesWireframe.update(el, {
          emissiveIntensity: _value,
          visible: !!this.wireframe
        });
      }
    });
  }

  get wireframeEmissiveIntensity() {
    return this._wireframeEmissiveIntensity;
  }

  /**
   * @description 设置/获取主贴图动画开关
   * @param {boolean} value - 是否启用动画
   */
  set mapAnimationEnabled(value) {
    if (this._mapAnimationEnabled === value) return;
    this._mapAnimationEnabled = BaseUtils.parseBoolean(value);
    this.applyMapAnimation();
  }

  get mapAnimationEnabled() {
    return this._mapAnimationEnabled;
  }

  /**
   * @description 设置/获取金属度贴图动画开关
   * @param {boolean} value - 是否启用动画
   */
  set metalnessMapAnimationEnabled(value) {
    if (this._metalnessMapAnimationEnabled === value) return;
    this._metalnessMapAnimationEnabled = BaseUtils.parseBoolean(value);
    this.applyMapAnimation();
  }

  get metalnessMapAnimationEnabled() {
    return this._metalnessMapAnimationEnabled;
  }

  /**
   * @description 设置/获取凹凸贴图动画开关
   * @param {boolean} value - 是否启用动画
   */
  set bumpMapAnimationEnabled(value) {
    if (this._bumpMapAnimationEnabled === value) return;
    this._bumpMapAnimationEnabled = BaseUtils.parseBoolean(value);
    this.applyMapAnimation();
  }

  get bumpMapAnimationEnabled() {
    return this._bumpMapAnimationEnabled;
  }

  /**
   * @description 设置/获取法线贴图动画开关
   * @param {boolean} value - 是否启用动画
   */
  set normalMapAnimationEnabled(value) {
    if (this._normalMapAnimationEnabled === value) return;
    this._normalMapAnimationEnabled = BaseUtils.parseBoolean(value);
    this.applyMapAnimation();
  }

  get normalMapAnimationEnabled() {
    return this._normalMapAnimationEnabled;
  }

  /**
   * @description 设置/获取放射光贴图动画开关
   * @param {boolean} value - 是否启用动画
   */
  set emissiveMapAnimationEnabled(value) {
    if (this._emissiveMapAnimationEnabled === value) return;
    this._emissiveMapAnimationEnabled = BaseUtils.parseBoolean(value);
    this.applyMapAnimation();
  }

  get emissiveMapAnimationEnabled() {
    return this._emissiveMapAnimationEnabled;
  }

  /**
   * @description 设置/获取粗糙度贴图动画开关
   * @param {boolean} value - 是否启用动画
   */
  set roughnessMapAnimationEnabled(value) {
    if (this._roughnessMapAnimationEnabled === value) return;
    this._roughnessMapAnimationEnabled = BaseUtils.parseBoolean(value);
    this.applyMapAnimation();
  }

  get roughnessMapAnimationEnabled() {
    return this._roughnessMapAnimationEnabled;
  }

  /**
   * @description 设置/获取透明度贴图动画开关
   * @param {boolean} value - 是否启用动画
   */
  set alphaMapAnimationEnabled(value) {
    if (this._alphaMapAnimationEnabled === value) return;
    this._alphaMapAnimationEnabled = BaseUtils.parseBoolean(value);
    this.applyMapAnimation();
  }

  get alphaMapAnimationEnabled() {
    return this._alphaMapAnimationEnabled;
  }

  /**
   * @description 设置/获取材质是否朝向相机，共享材质的物体开启后会朝向相机
   * @param {boolean} value- - 是否朝向相机
   */
  set faceCamera(value) {
    if (!this.object.node.material) return;
    const _value = BaseUtils.parseBoolean(value);
    if (_value === this._faceCamera) return;
    this._faceCamera = _value;
    this.object.node.material.defines = {
      ...this.object.node.material.defines,
      FACECAMERA: _value
    };
    this.object.node.material.needsUpdate = true;
  }

  get faceCamera() {
    return this._faceCamera;
  }

  /**
   * @description 设置/获取自发光是否仅在夜晚显示
   * @param {boolean} value - true表示仅夜晚显示（强度设为0），false表示恢复原强度
   *
   * 工作原理：
   * - 开启时：保存当前强度并将材质自发光强度设为0
   * - 关闭时：恢复之前保存的自发光强度
   */
  set emissiveNightOnly(value) {
    const boolValue = BaseUtils.parseBoolean(value);
    if (this._emissiveNightOnly === boolValue) return;

    this._emissiveNightOnly = boolValue;

    this._updateNightEventBinding();
    this._applyNightVisibility({ forceImmediate: this._resettingNightVisibility });
    if (this._emissiveNightOnly || this._lightMapNightOnly) {
      this.object?.app?.objects?.registerNightStyle?.(this);
    } else {
      const materials = this.getAllMaterial();
      materials.forEach(material => {
        if (!material.isMeshStandardMaterial) return;
        const saved = material.userData?.__savedEmissiveIntensity;
        if (!BaseUtils.isValid(saved)) return;
        const duration = this._getNightTransitionDuration(this._resettingNightVisibility);
        this._applyIntensityWithTransition(material, 'emissiveIntensity', saved, duration, () => {
          if (!this._emissiveNightOnly && material.userData) {
            delete material.userData.__savedEmissiveIntensity;
          }
        });
      });
      this.object?.app?.objects?.unregisterNightStyle?.(this);
    }
  }

  get emissiveNightOnly() {
    return this._emissiveNightOnly;
  }

  /**
   * @description 设置/获取光照贴图是否仅在夜晚显示
   * @param {boolean} value - true表示仅夜晚显示（强度设为0），false表示恢复原强度
   *
   * 工作原理：
   * - 开启时：保存当前强度并将材质光照贴图强度设为0
   * - 关闭时：恢复之前保存的光照贴图强度
   */
  set lightMapNightOnly(value) {
    const boolValue = BaseUtils.parseBoolean(value);
    if (this._lightMapNightOnly === boolValue) return;

    this._lightMapNightOnly = boolValue;

    this._updateNightEventBinding();
    this._applyNightVisibility({ forceImmediate: this._resettingNightVisibility });
    if (this._emissiveNightOnly || this._lightMapNightOnly) {
      this.object?.app?.objects?.registerNightStyle?.(this);
    } else if (!this._emissiveNightOnly) {
      const materials = this.getAllMaterial();
      materials.forEach(material => {
        if (!material.isMeshStandardMaterial) return;
        const saved = material.userData?.__savedLightMapIntensity;
        if (!BaseUtils.isValid(saved)) return;
        const duration = this._getNightTransitionDuration(this._resettingNightVisibility);
        this._applyIntensityWithTransition(material, 'lightMapIntensity', saved, duration, () => {
          if (!this._lightMapNightOnly && material.userData) {
            delete material.userData.__savedLightMapIntensity;
          }
        });
      });
      this.object?.app?.objects?.unregisterNightStyle?.(this);
    }
  }

  get lightMapNightOnly() {
    return this._lightMapNightOnly;
  }

  handleSkyUpdate({ time, phase }) {
    this._currentSkyPhase = phase;
    this._currentSkyTime = time;
    this._applyNightVisibility();
  }

  _updateNightEventBinding() {
    if (this._emissiveNightOnly || this._lightMapNightOnly) {
      this._ensureNightEvent();
    } else {
      this._disposeNightEvent();
      this._jitterTick = 0;
    }
  }

  _ensureNightEvent() {
    if (!this.object?.app?.events) return;
    if (!this._nightVisibilityHandler) {
      this._nightVisibilityHandler = ({ time, phase } = {}) => {
        console.log('触发时间更新事件', time, phase);
        this._currentSkyPhase = phase;
        this._currentSkyTime = time;
        this._applyNightVisibility();
      };
      this.object.app.events.addEventListener(
        _skyTimeChangeEvent.type,
        this._nightVisibilityHandler,
        this
      );
    }
  }

  _disposeNightEvent() {
    if (!this.object?.app?.events || !this._nightVisibilityHandler) return;
    this.object.app.events.removeEventListener(
      _skyTimeChangeEvent.type,
      this._nightVisibilityHandler,
      this
    );
    this._nightVisibilityHandler = null;
  }

  _resolveDayPhase(time) {
    if (!BaseUtils.isNumber(time)) return 'unknown';
    const normalized = ((time % 24) + 24) % 24;
    if (normalized >= 6 && normalized < 18) return 'day';
    return 'night';
  }

  _getNightTransitionDuration(forceImmediate = false) {
    if (forceImmediate) return 0;
    return this.object?.app?.intensityTransitionMs || 0;
  }

  _ensureNightIntensitySaved(material, saveKey, property) {
    const saved = material.userData?.[saveKey];
    if (BaseUtils.isValid(saved)) return saved;

    const current = material[property];
    const original = material._getOriginal?.()?.[property];
    const resolved = BaseUtils.isValid(current) ? current : original;
    if (!BaseUtils.isValid(resolved)) return null;

    material.userData = material.userData || {};
    material.userData[saveKey] = resolved;
    return resolved;
  }

  _getNightIntensityTweenKey(material, property) {
    return `${material.uuid || material.id || Math.random()}:${property}`;
  }

  _stopNightIntensityTween(material, property) {
    const key = this._getNightIntensityTweenKey(material, property);
    const tween = this._nightIntensityTweens.get(key);
    if (tween?.stop) tween.stop();
    this._nightIntensityTweens.delete(key);
  }

  _applyIntensityWithTransition(material, property, target, duration, onComplete) {
    const key = this._getNightIntensityTweenKey(material, property);
    const current = Number.isFinite(material[property]) ? material[property] : 0;
    const finish = () => {
      material[property] = target;
      material.needsUpdate = true;
      this._nightIntensityTweens.delete(key);
      if (onComplete) onComplete();
    };

    if (!duration || Math.abs(current - target) < 1e-4) {
      this._stopNightIntensityTween(material, property);
      finish();
      return;
    }

    this._stopNightIntensityTween(material, property);
    const tween = createTween({ value: current }, { value: target }, duration, 0)
      .onUpdate(obj => {
        material[property] = obj.value;
        material.needsUpdate = true;
      })
      .onComplete(finish)
      .start();
    this._nightIntensityTweens.set(key, tween);
  }

  _applyNightVisibility({ forceImmediate = false } = {}) {
    if (!this._emissiveNightOnly && !this._lightMapNightOnly) return;

    const isNight = (() => {
      if (BaseUtils.isValid(this._currentSkyPhase)) {
        return this._currentSkyPhase === 'night';
      }
      if (BaseUtils.isValid(this._currentSkyTime)) {
        return this._resolveDayPhase(this._currentSkyTime) === 'night';
      }
      if (this.object?.app?.skyManager) {
        const { time } = this.object.app.skyManager;
        if (BaseUtils.isNumber(time)) {
          return this._resolveDayPhase(time) === 'night';
        }
      }
      return false;
    })();
    this._lastNightState = isNight;
    const duration = this._getNightTransitionDuration(forceImmediate);

    const materials = this.getAllMaterial();
    materials.forEach(material => {
      if (!material.isMeshStandardMaterial) return;

      if (this._emissiveNightOnly) {
        const saved = this._ensureNightIntensitySaved(
          material,
          '__savedEmissiveIntensity',
          'emissiveIntensity'
        );
        if (BaseUtils.isValid(saved)) {
          const target = isNight ? saved : 0;
          this._applyIntensityWithTransition(material, 'emissiveIntensity', target, duration);
        }
      }

      if (this._lightMapNightOnly) {
        const saved = this._ensureNightIntensitySaved(
          material,
          '__savedLightMapIntensity',
          'lightMapIntensity'
        );
        if (BaseUtils.isValid(saved)) {
          const target = isNight ? saved : 0;
          this._applyIntensityWithTransition(material, 'lightMapIntensity', target, duration);
        }
      }
    });
  }

  dispose() {
    this.object?.app?.objects?.unregisterNightStyle?.(this);
    this._disposeNightEvent();
    this._nightIntensityTweens.forEach(tween => tween?.stop?.());
    this._nightIntensityTweens.clear();
    super.dispose?.();
  }
}
