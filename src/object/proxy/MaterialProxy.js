import EffectProxy from './EffectProxy';
import { StyleMappingType } from '../../enum';
// import StandardStyle from '../style/StandardStyle';
import { ObjectUtils } from '../../utils';
import { ClampToEdgeWrapping } from 'three';
import { Vector3 } from 'three';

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
        console.log(material);
        const data = {
          color: material.color,
          map: material.map || null,
          roughness: material.roughness,
          metalness: material.metalness,
          metalnessMap: material.metalnessMap || null,
          roughnessMap: material.roughnessMap || null,
          envMap: material.envMap || null,
          bumpMap: material.bumpMap || null,
          bumpScale: material.bumpScale,
          normalMap: material.normalMap || null,
          emissiveMap: material.emissiveMap || null,
          aoMap: material.aoMap || null,
          aoMapIntensity: material.aoMapIntensity || null,
          alphaMap: material.alphaMap || null,
          envMapIntensity: material.envMapIntensity,
          envMapRotation:
            // eslint-disable-next-line no-nested-ternary, no-restricted-globals
            typeof material.envMapRotation === 'number' && !isNaN(material.envMapRotation)
              ? material.envMapRotation
              : // eslint-disable-next-line no-restricted-globals
              isNaN(Number(material.envMapRotation))
              ? 0
              : Number(material.envMapRotation),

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
          mapWrapX: material.map ? material.map.WrapS : ClampToEdgeWrapping,
          mapWrapY: material.map ? material.map.wrap : ClampToEdgeWrapping,
          mapRepeatX: material.map ? material.map.repeat.x : 1,
          mapRepeatY: material.map ? material.map.repeat.y : 1,
          mapOffsetX: material.map ? material.map.offset.x : 0,
          mapOffsetY: material.map ? material.map.offset.y : 0,
          mapRotation: material.map ? material.map.rotation : new Vector3(0, 0, 0),
          mapFlipY: material.map ? material.map.flipY : false,
          xMapAnimationFactor: null,
          yMapAnimationFactor: null,
          alphaTest: material.alphaTest || 0,
          wireframe: material.wireframe || false,
          wireframeColor: material.wireframeColor || '0xffff00',
          wireframeOpacity: 1,
          opacity: material.opacity || 1,
          transparent: material.transparent || false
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
