import { MathUtils, Euler } from 'three';
import { BaseUtils, MathTool, ObjectUtils } from '../../utils';
// eslint-disable-next-line import/no-cycle
import { WrapMapping } from '../../enum';
import MaterialStyle from './MaterialStyle';
import EdgesWireframe from '../../utils/EdgesWireframe';
import SpriteSheetTexture from '../texture/SpriteSheetTexture';

export const Maps = [
  'map',
  'metalnessMap',
  'bumpMap',
  'normalMap',
  'emissiveMap',
  'roughnessMap',
  'alphaMap'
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
    this._xMapAnimationFactor = null;
    this._yMapAnimationFactor = null;
    this.xTotal = 0;
    this.yTotal = 0;
    this._alphaTest = null;

    this._defaultFlipY = null;

    // 补充
    this._color = null;
    this._map = null;

    this._wireframe = false; // 是否启用线框
    this._wireframeColor = '#ffffff'; // 线框颜色，需线框处于启用状态
    this._wireframeOpacity = 1.0; // 线框透明度，需线框处于启用状态

    this.animationKey = `${this.constructor.type}_MapAnimation_${this.uuid.toLocaleUpperCase()}`;
    this.signRegistMapAnimation = false;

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
        'xMapAnimationFactor',
        'yMapAnimationFactor',
        'alphaTest',
        'wireframe',
        'wireframeColor',
        'wireframeOpacity',
        'color',
        'map'
      ],
      data
    );
    this.resetUv(data);
    this.resetSpriteSheetAnimation(data);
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
  }

  // 材质被切换后处理
  exit() {
    this.traverse(el => {
      if (el._default) el._default.visible = false;
    });
    this.entering = false;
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

    this.handleCommonProperty('emissiveIntensity', _value);
  }

  get emissiveIntensity() {
    return this._emissiveIntensity || this.object.node?.material?.emissiveIntensity;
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
   * @description 设置/获取灯光贴图强度
   * @param {number} value - 强度
   */
  set lightMapIntensity(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._lightMapIntensity === value) return;
    this._lightMapIntensity = value;

    this.handleCommonProperty('lightMapIntensity', _value);
  }

  get lightMapIntensity() {
    return this._lightMapIntensity || this.object.node?.material?.lightMapIntensity;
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
      }
    }
  }

  updateSpriteSheetAnimationTexture(map, texture) {
    if ([`map`, `emissiveMap`, `alphaMap`].includes(map) && this.spriteSheetAnimations[map]) {
      this.spriteSheetAnimations[map].texture = texture;
      this.spriteSheetAnimations[map].action.repeatTexture();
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
            break;
          case 'mapRepeatY':
            material[key].repeat.y = value;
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

  get hasMapAnimation() {
    return this._xMapAnimationFactor || this._yMapAnimationFactor;
  }

  applyMapAnimation() {
    if (this.hasMapAnimation && !this.signRegistMapAnimation) {
      // 注册动画
      this.signRegistMapAnimation = true;
      this.object.app.animationManager.regist(this.animationKey, () => {
        const materials = this.getAllMaterial();
        materials.forEach(material => {
          let _sign = false;
          Maps.forEach(key => {
            if (material[key] && material[key].isTexture) {
              if (!_sign) {
                _sign = true;
                this.xTotal += this._xMapAnimationFactor;
                this.yTotal += this._yMapAnimationFactor;
              }
              material[key].offset.set(this.xTotal, this.yTotal);
            }
          });
        });
      });
    }
    if (!this.hasMapAnimation && this.signRegistMapAnimation) {
      // 移除动画
      this.object.app.animationManager.unload(this.animationKey);
      this.signRegistMapAnimation = false;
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
        color: this.wireframeColor,
        opacity: this.wireframeOpacity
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
   * @param {number} value- - 线框不透明度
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
}
