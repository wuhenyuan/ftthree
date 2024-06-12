import EffectProxy from './EffectProxy';
import { StyleMappingType } from '../../enum';
// import StandardStyle from '../style/StandardStyle';
import { ObjectUtils } from '../../utils';

/**
 * @description 材质代理
 */
export default class MaterialProxy extends EffectProxy {
  static type = 'Material';

  constructor(app, params) {
    super(app, params);
    this.isMaterial = true;
    this._url = null; // 资源路径

    this._removed = false;
    this._useStyle = true; // 使用样式标识, 只有设置true, getStyle才有效
    this._styleType = StyleMappingType[this.constructor.type]; // 当前样式类型， 需设置useStyle为true

    this.name = null;
  }

  /**
   * 设置/获取模型资源路径
   */
  set url(value) {
    if (!value || !this.node) return;
    setTimeout(() => {
      this.load(value);
    });
  }

  get url() {
    return this._url;
  }

  /**
   * 加载资源
   *
   * @param {string} url - 资源路径
   * @param {boolean} useInstance - 是否创建实例化版本
   */
  async load(url) {
    this._url = url;

    const { scene } = await this.app.loader.load(url);
    console.log(scene);
    scene.traverse(children => {
      if (children.isMesh) {
        const { material } = children;
        console.log(material);
        const data = {
          color: material.color,
          map: ObjectUtils.utilsTexture2DataURL(material.map),
          roughness: material.roughness,
          metalness: material.metalness,
          metalnessMap: ObjectUtils.utilsTexture2DataURL(material.metalnessMap),
          roughnessMap: ObjectUtils.utilsTexture2DataURL(material.roughnessMap),
          envMap: ObjectUtils.utilsTexture2DataURL(material.envMap),
          bumpMap: ObjectUtils.utilsTexture2DataURL(material.bumpMap),
          bumpScale: material.bumpScale,
          normalMap: ObjectUtils.utilsTexture2DataURL(material.normalMap),
          emissiveMap:ObjectUtils.utilsTexture2DataURL(material.emissiveMap),
          aoMap: ObjectUtils.utilsTexture2DataURL(material.aoMap),
          aoMapIntensity: material.aoMapIntensity,
          alphaMap:ObjectUtils.utilsTexture2DataURL(material.alphaMap),
          envMapIntensity: material.envMapIntensity,
          normalXScale: material.normalXScale,
          normalYScale: material.normalYScale,
          emissive: material.emissive,
          emissiveIntensity: material.emissiveIntensity,
          side: material.side,
          fog: material.fog,
          polygonOffsetUnits: material.polygonOffsetUnits,
          polygonOffsetFactor: material.polygonOffsetFactor,
          depthTest: material.depthTest,
          depthWrite: material.depthWrite,
          mapWrapX: material.mapWrapX,
          mapWrapY: material.mapWrapY,
          mapRepeatX: material.mapRepeatX,
          mapRepeatY: material.mapRepeatY,
          mapOffsetX: material.mapOffsetX,
          mapOffsetY: material.mapOffsetY,
          mapRotation: material.mapRotation,
          mapFlipY: material.mapFlipY,
          xMapAnimationFactor: null,
          yMapAnimationFactor: null,
          alphaTest: material.alphaTest,
          wireframe: material.wireframe,
          wireframeColor: material.wireframeColor,
          wireframeOpacity: 1
        };
        this.style.reset(data);
      }
    });
  }

  shouldDeserialize() {
    // return !!entityJson.components.find((c) => c.name === this.componentName);
  }

  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 反序列化方法
   *
   * @param data
   * @param {boolean} data.useInstance - 是否使用实例化版
   * @param {Function} data.complete - 完成后触发回调事件
   */
  async deserialize(data) {
    if (data.url && (data.url !== this.url || !this.node)) {
      this.createNode(data);

      if (data.useStyle !== undefined) this.useStyle = data.useStyle; // 对象是否允许修改材质样式
      if (this.node) {
        await this.load(data.url);

        if (this.isReady) {
          this.deserializeAfterReady(data);
        }
      }
    }
  }

  /**
   * 模型准备就绪后反序列化
   *
   * @param data
   * @param {Function} data.complete - 完成后触发回调事件
   */
  deserializeAfterReady(data) {
    this.superDeserialize(data);
    if (data.complete) data.complete(this);
  }

  superDeserialize(data) {
    super.deserialize(data);
  }
}
