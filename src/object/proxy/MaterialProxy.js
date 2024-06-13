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
    this._miniData = {}; // 材质库小场景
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
    scene.traverse(children => {
      if (children.isMesh) {
        const { material } = children;
        const data = {
          color: material.color,
          map: material.map,
          roughness: material.roughness,
          metalness: material.metalness,
          metalnessMap: material.metalnessMap,
          roughnessMap: material.roughnessMap,
          envMap: material.envMap,
          bumpMap: material.bumpMap,
          bumpScale: material.bumpScale,
          normalMap: material.normalMap,
          emissiveMap: material.emissiveMap,
          aoMap: material.aoMap,
          aoMapIntensity: material.aoMapIntensity,
          alphaMap: material.alphaMap,
          envMapIntensity: material.envMapIntensity,
          normalXScale: material.normalScale.x,
          normalYScale: material.normalScale.y,
          emissive: material.emissive,
          emissiveIntensity: material.emissiveIntensity,
          side: material.side,
          fog: material.fog,
          polygonOffsetUnits: material.polygonOffsetUnits,
          polygonOffsetFactor: material.polygonOffsetFactor,
          depthTest: material.depthTest,
          depthWrite: material.depthWrite,
          mapWrapX: material.map.WrapS,
          mapWrapY: material.map.wrapT,
          mapRepeatX: material.map.repeat.x,
          mapRepeatY: material.map.repeat.y,
          mapOffsetX: material.map.offset.x,
          mapOffsetY: material.map.offset.y,
          mapRotation: material.mapRotation,
          mapFlipY: material.map.FlipY,
          xMapAnimationFactor: null,
          yMapAnimationFactor: null,
          alphaTest: material.alphaTest,
          wireframe: material.wireframe,
          wireframeColor: material.wireframeColor,
          wireframeOpacity: 1,
          opacity:material.opacity,
          transparent:material.transparent
        };
        this._miniData = data;
        this.style.reset(data);
        console.log(this._miniData);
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
