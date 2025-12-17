/* eslint-disable no-else-return */
/* eslint-disable no-shadow */
/* eslint-disable import/no-cycle */
import {
  Group,
  PlaneGeometry,
  Mesh,
  MeshStandardMaterial,
  Color,
  RepeatWrapping,
  ClampToEdgeWrapping,
  MirroredRepeatWrapping,
  FrontSide,
  BackSide,
  DoubleSide,
  Vector2,
  Euler,
  TextureLoader
} from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter';
import registerProxy from '../object/proxy';
import registerNode from '../object/node';
// eslint-disable-next-line import/no-cycle
import registerStyle from '../object/style';
import { ProxyMappingType, NodeMappingType, layerMappingType } from '../enum';
import { BaseUtils, ObjectUtils } from '../utils';
import RegisterMaterialPlugin from '../materialPlugin/index';
import ParticleSystemGroup from '../object/group/ParticleSystemGroup';
import MeshReflectorMaterial from '../materials/MeshReflectorMaterial';
import MultiAlphaChannelMaterial from '../materials/MultiAlphaChannelMaterial';
import MeshGlossMaterial from '../materials/MeshGlossMaterial';
import LayerCss3dRegistry from './LayerCss3dRegistry';

/**
 * 对象管理
 */
export default class ObjectManager {
  constructor(app) {
    this.app = app;
    this._publishQuality = app.publishQuality; // 发布质量选择
    this._performance = app.performanceConfig; // 性能合并选项
    /**
     * @description 场景对象树
     * @type {Map}
     */
    this.objectTree = new Map();

    // 标记当前对象管理器支持昼夜可见特性，供 SkyManager 判断是否广播
    // 新增昼夜可见管理能力
    this.supportsNightVisibility = true;
    this.proxyTypes = new Map(); // 代理映射
    this.nodeTypes = new Map(); // 节点映射
    this.styleTypes = new Map(); // 样式映射
    // this.styleCache = new WeakMap(); // 样式缓存，兼容相同材质使用同一份style
    this.styleCache = {};
    this.materialCache = {}; //  材质球缓存
    this.styleCount = 0;
    // 分别记录需要在白天/夜晚/自定义时间窗口显示的代理对象
    this._visibilityRegistry = {
      day: new Set(),
      night: new Set(),
      custom: new Set()
    };
    // 记录需要随昼夜切换材质强度的样式
    this._nightStyleRegistry = new Set();
    registerProxy(this); // 代理注册
    registerNode(this); // 节点注册
    registerStyle(this); // 样式注册

    // css3d组
    this.css3dLayer = new Group(); // css3d容器
    this.css3dLayer.name = 'css3dLayer';
    this.css3dLayer._hasDom = true; // 标记子节点是否存在dom对象
    this.app.scene.add(this.css3dLayer);

    // 模型图层
    this.modelLayer = new Group(); // 3d容器
    this.modelLayer.name = 'modelLayer';
    this.modelLayer._hasDom = true;
    this.app.scene.add(this.modelLayer);

    // 3dTiles图层
    this.tileSetLayer = new Group();
    this.tileSetLayer.name = '3dtilesLayer';
    this.app.scene.add(this.tileSetLayer);

    this.pointCloudLayer = new Group();
    this.pointCloudLayer.name = 'pointCloudLayer';
    this.app.scene.add(this.pointCloudLayer);

    // 文字图层
    this.textLayer = new Group();
    this.textLayer.name = 'textLayer';
    this.app.scene.add(this.textLayer);

    // 灯光图层
    this.lightLayer = new Group();
    this.lightLayer.name = 'lightLayer';
    this.app.scene.add(this.lightLayer);

    // 实体类图层
    this.entityLayer = new Group();
    this.entityLayer.name = 'entityLayer';
    this.entityLayer._hasDom = true;
    this.app.scene.add(this.entityLayer);

    this.entityLayerCss3dRegistry = new LayerCss3dRegistry(this.entityLayer);

    // 空间特效图层
    this.spaceEffectLayer = new Group();
    this.spaceEffectLayer.name = 'spaceEffectLayer';
    this.app.scene.add(this.spaceEffectLayer);

    // 图标图层
    this.iconLayer = new Group();
    this.iconLayer.name = 'iconLayer';
    this.iconLayer._hasDom = true;
    this.css3dLayer.add(this.iconLayer);

    // 辅助工具图层
    this.helperLayer = new Group();
    this.helperLayer.name = 'helperLayer';
    this.app.scene.add(this.helperLayer);

    // 普通图层
    this.layer = new Group();
    this.layer.name = 'layer';
    this.app.scene.add(this.layer);

    this.layerCss3dRegistry = new LayerCss3dRegistry(this.layer);

    // 打组图层
    this.groupLayer = new Group();
    this.groupLayer.name = 'groupLayer';
    this.app.scene.add(this.groupLayer);

    this.intsanceLayer = new Group();
    this.app.scene.add(this.intsanceLayer);

    this.skyLayer = new Group();
    this.app.scene.add(this.skyLayer);

    // 灯光图标图层
    this.lightIconLayer = new Group();
    this.lightIconLayer.name = 'lightIconLayer';
    this.app.scene.add(this.lightIconLayer);

    this.projectLayer = new Group();
    this.projectLayer.name = 'projectLayer';
    this.app.scene.add(this.projectLayer);
    this.css3dLayer.add(this.lightIconLayer);

    // 高斯泼溅模型图层
    this.guassianLayer = new Group();
    this.guassianLayer.name = 'guassianLayer';
    this.app.scene.add(this.guassianLayer);

    this.gaussianSplattingLayerV2 = new Group();
    this.gaussianSplattingLayerV2.name = 'gaussianSplattingLayerV2';
    this.app.scene.add(this.gaussianSplattingLayerV2);
    // 孪生图标图层
    this.twinIconLayer = new Group();
    this.twinIconLayer.name = 'twinIconLayer';
    this.twinIconLayer._hasDom = true;
    this.css3dLayer.add(this.twinIconLayer);
    // 孪生面板图层
    this.twinPanelIconLayer = new Group();
    this.twinPanelIconLayer.name = 'twinPanelIconLayer';
    this.twinPanelIconLayer._hasDom = true;
    this.css3dLayer.add(this.twinPanelIconLayer);
    // 粒子系统图层
    this.particleSystemLayer = new ParticleSystemGroup();
    this.particleSystemLayer.name = 'particleSystemLayer';
    this.app.scene.add(this.particleSystemLayer);

    this.dxfModelLayer = new Group();
    this.dxfModelLayer.name = 'dxf';
    this.app.scene.add(this.dxfModelLayer);

    this.save2Tree('CameraController', this.app.camera);
  }

  /**
   * 记录对象树内容
   *
   * @param {string} id - 唯一标识
   * @param {object} object - proxy
   */
  save2Tree(id, object) {
    if (id !== undefined) {
      // 移除旧的依赖关系
      if (this.objectTree.has(id)) {
        const obj = this.objectTree.get(id);
        if (obj.useStyle) {
          delete this.styleCache[obj._styleType + obj.uuid];
        }
        this.objectTree.delete(id);
      }

      if (object) this.objectTree.set(id, object);
    }
  }

  /**
   * @description 根据名称获取对象
   * @param {string} name - 对象名称
   * @param {object} root - 根对象
   * @returns {Object3d}
   */
  getObject3dByName(name, root = this.app.scene) {
    const obj = root.getObjectByName(name);
    if (!obj || (obj && obj.isScene)) {
      // console.warn('未查询到对象！');
      return null;
    }
    return obj;
  }

  /**
   * @description 根据id获取对象
   * @param {string} name - 对象名称
   * @param {string|number} id - 查询的id
   * @returns {object}
   */
  getObjectById(id) {
    if (id !== undefined) {
      if (this.objectTree.has(id)) {
        return this.objectTree.get(id);
      }
    }
    return null;
  }

  /**
   * @description 根据类型获取对象
   * @param {string|Array<string>} type - 对象类型或者对象类型组
   * @returns {Array}
   */
  getObjectByType(type) {
    let _type = type;
    if (!BaseUtils.isArray(type)) _type = [type];

    const types = _type.map(el => ProxyMappingType[el]);
    const results = [];
    this.objectTree.forEach(value => {
      if (types.includes(value.constructor.type)) results.push(value);
    });

    return results;
  }

  /**
   * @description 根据层类型获取对象
   * @param {string|Array<string>} layerType - 层类型或层类型组
   * @returns {Array} - 所有属于指定层类型的对象
   */
  getObjectByLayerType(layerType) {
    let _layerType = layerType;
    if (!Array.isArray(layerType)) _layerType = [layerType];

    const results = [];

    // 遍历对象树，动态判断是否属于指定的层
    this.objectTree.forEach(value => {
      _layerType.forEach(layerTypeKey => {
        const typeCheckProperty = layerMappingType[layerTypeKey];
        if (typeCheckProperty && value[typeCheckProperty]) {
          results.push(value);
        }
      });
    });

    return results;
  }

  // 注册代理
  registerProxy(proxyConstructor) {
    this.proxyTypes.set(proxyConstructor.type, proxyConstructor);
  }

  // 创建代理
  createProxy(type, ...args) {
    const ProxyClass = this.proxyTypes.get(ProxyMappingType[type]);
    if (ProxyClass) {
      return new ProxyClass(this.app, ...args);
    }
    return null;
  }

  // 节点注册
  registerNode(nodeConstructor) {
    this.nodeTypes.set(nodeConstructor.type, nodeConstructor);
  }

  // 创建节点
  createNode(type, ...args) {
    const NodeClass = this.nodeTypes.get(NodeMappingType[type]);
    if (NodeClass) {
      return new NodeClass(...args);
    }
    return null;
  }

  // 样式注册
  registerStyle(nodeConstructor) {
    this.styleTypes.set(nodeConstructor.type, nodeConstructor);
  }

  // 创建样式
  createStyle(object) {
    let key = object._styleType + object.uuid;
    if (object.node?.isMesh) {
      if (object.node._default) key = object._styleType + object.node._default.id;
      // 以原始的材质作为缓存目标
      else key = object._styleType + object.node.material.id;
    }
    if (this.styleCache[key]) {
      const style = this.styleCache[key];
      style.add(object); // 共享材质
      return style;
    }
    const NodeClass = this.styleTypes.get(object._styleType);
    if (NodeClass) {
      this.styleCount++;
      const style = new NodeClass(object);
      if (object.node?.isMesh) {
        style.name = object.node._default ? object.node._default.name : object.node.material.name;
      }
      if (key) {
        this.styleCache[key] = style;
      }
      return style;
    }
    return null;
  }

  /**
   * @description 所有对象的创建入口
   * @param  {object}params - 参数列表
   * @param {string} params.type -  参数
   * @param {number|string} params.id - 物体 ID，可通过 Utils.generateUUID() 生成唯一标识
   * @param {string} params.name -  名称
   * @param {string} params.url -  模型资源地址/图片资源地址/页面资源地址
   * @param {Array} params.position -  物体在世界坐标系下的位置
   * @param {Array} params.complete - 物体加载完成后的回调函数
   * @returns {ftthree.ProxyObjecy}
   */
  create(params) {
    const { complete, error } = params;
    params.complete = e => {
      if (complete) {
        complete(e);
      }
    };

    params.error = () => {
      if (error) {
        error(params);
      }
    };

    return this.createObject(params);
  }

  /**
   * @description 对象删除入口
   * @param  {object|string|number}params - 参数类型,支持ProxyObjecy和id来进行对象删除
   * @returns {boolean}
   */
  remove(params) {
    if (!params) return;
    let proxy;
    if (params.isProxy) {
      proxy = params;
    } else {
      proxy = this.getObjectById(params);
    }
    if (proxy) {
      if (proxy.remove) proxy.remove();
      this.removeObject(proxy);
      // 移出相关动画
      this.app.animationManager.unload(`${proxy.name}Update_${proxy.id}`);
    }
  }

  createObject(params) {
    const proxy = this.createProxy(params.type, params);

    if (!proxy) return null;

    proxy.deserialize(params);

    if (proxy.isReady) {
      params.complete(proxy);
    }

    this.addObject(proxy, params.parent); // 加入场景辨识，默认都添加

    return proxy;
  }

  createObjectFromNode(params, node) {
    const proxy = this.createProxy(params.type, params);
    if (node) {
      proxy.node = node;
    }

    proxy.deserialize(params);

    this.save2Tree(proxy.id, proxy);

    const parent = ObjectUtils.utilsFindParent(node, el => {
      return el._hasProxy() && el !== node;
    });

    if (parent) {
      const parentProxy = this.app.getObjectByNode(parent);
      if (parentProxy) parentProxy.add(proxy);
    }

    return proxy;
  }

  /**
   * @description 添加对象
   * @param parent
   * @param {object} object - proxyObject
   */
  addObject(object, parent = undefined) {
    if (!object || !object.node) return;
    if (!object) return;
    // 标记场景统计需要更新
    if (this.app.performance) this.app.performance.markSceneStatsDirty();
    if (parent && parent.add && object.node?.parent !== parent) {
      // 外部显式指定了父节点（例如 LayerProxy），先挂到指定父节点
      parent.add(object.node);
      const parentNode = parent.node || parent;
      // 若父节点是普通 layer、LayerNode 或 LayerProxy，自带 CSS3D 内容，需要同步登记
      if (parentNode === this.layer || parentNode.isLayerNode || parent.isLayer) {
        this.layerCss3dRegistry.trackTree(object.node);
      }
      return;
    } else if (object.isDxfModel) {
      this.dxfModelLayer.add(object.node);
    } else if (object.isModel) {
      this.modelLayer.add(object.node);
    } else if (object.node.isLightNode) {
      this.lightLayer.add(object.node);
    } else if (object.node.isEntityNode) {
      this.entityLayer.add(object.node);
      this.entityLayerCss3dRegistry.trackTree(object.node);
    } else if (object.node.isSpaceEffectNode) {
      this.spaceEffectLayer.add(object.node);
    } else if (object.isIcon) {
      this.iconLayer.add(object.node);
    } else if (object.isLightIcon) {
      this.lightIconLayer.add(object.node);
    } else if (object.isTwinIcon) {
      this.twinIconLayer.add(object.node);
    } else if (object.isTwinPanelIcon) {
      this.twinPanelIconLayer.add(object.node);
    } else if (object.isHelper) {
      this.helperLayer.add(object.node);
    } else if (object.node.isSkyGroup) {
      this.skyLayer.add(object.node);
    } else if (object.isGroup) {
      // object.node.objectManager = this;
      this.groupLayer.add(object.node);
    } else if (object.isLayer) {
      this.layer.add(object.node);
      // LayerNode 本身会继续管理子节点，将整棵树登记给 CSS3D 注册器
      this.layerCss3dRegistry.trackTree(object.node);
    } else if (object.is3dTiles) {
      this.tileSetLayer.add(object.node);
    } else if (object.isPointCloud) {
      this.pointCloudLayer.add(object.node);
    } else if (object.isText) {
      this.textLayer.add(object.node);
    } else if (object.isMaterial) {
      this.materialCache[`${object.id}`] = object.style;
    } else if (object.isProjectVideo) {
      this.projectLayer.add(object.node.parent);
    } else if (object.isGuassianSplat) {
      this.guassianLayer.add(object.node);
      this.guassianLayer.updateMatrixWorld(true);
    } else if (object.isParticleEmitter) {
      this.particleSystemLayer.add(object.node);
    } else if (object.isGaussianSplattingV2) {
      this.gaussianSplattingLayerV2.add(object.node);
    }

    // 仅在代理对象完成创建后，再参与昼夜可见控制的登记
    if (object?.isProxy) this.registerNightVisibility(object);
  }

  attachMaterialPlugin(node) {
    const { weatherType } = this.app.skyManager.weatherGlobalConfig.weather;
    const pluginMap = {
      rain: ['RainCover'],
      snow: ['SnowCover']
    };

    if (node.isMaterial) {
      if (
        !node ||
        node.isShaderMaterial ||
        node instanceof MeshReflectorMaterial ||
        node instanceof MultiAlphaChannelMaterial ||
        node instanceof MeshGlossMaterial ||
        node.name === 'GPUComputationShader' ||
        node.isSpriteMaterial
      ) {
        return;
      }

      const pluginManager = node._pluginManager;
      const weatherPlugins = pluginMap[weatherType];

      if (!pluginManager || !pluginManager.pluginInstalled('FogsPlugin')) {
        RegisterMaterialPlugin.register(node, 'Fogs', this.app);
      }

      if (weatherType === 'snow' || weatherType === 'rain') {
        const conflictingPlugin = weatherType === 'snow' ? 'RainCover' : 'SnowCover';
        const requiredPlugin = weatherPlugins[0];

        if (pluginManager?.pluginInstalled(`${conflictingPlugin}Plugin`)) {
          const plugin = pluginManager.getPluginByName(conflictingPlugin);
          if (plugin) plugin.isEnabled = false;
        }

        if (!pluginManager || !pluginManager.pluginInstalled(`${requiredPlugin}Plugin`)) {
          RegisterMaterialPlugin.register(node, weatherPlugins, this.app);
        }
      }
    } else {
      node.traverse(el => {
        if (!el.isMesh) return;

        const { material } = el;
        if (
          !material ||
          // (material.isShaderMaterial && material.name !== 'MirrorShader') ||
          material instanceof MeshReflectorMaterial ||
          material instanceof MultiAlphaChannelMaterial ||
          material.name === 'GPUComputationShader' ||
          material instanceof MeshGlossMaterial ||
          material.isSpriteMaterial
        ) {
          return;
        }

        const pluginManager = material._pluginManager;
        const weatherPlugins = pluginMap[weatherType];

        if (!pluginManager || !pluginManager.pluginInstalled('FogsPlugin')) {
          RegisterMaterialPlugin.register(material, 'Fogs', this.app);
        }

        if (weatherType === 'snow' || weatherType === 'rain') {
          const conflictingPlugin = weatherType === 'snow' ? 'RainCover' : 'SnowCover';
          const requiredPlugin = weatherPlugins[0];

          if (pluginManager?.pluginInstalled(`${conflictingPlugin}Plugin`)) {
            const plugin = pluginManager.getPluginByName(conflictingPlugin);
            if (plugin) plugin.isEnabled = false;
          }

          if (!pluginManager || !pluginManager.pluginInstalled(`${requiredPlugin}Plugin`)) {
            RegisterMaterialPlugin.register(material, weatherPlugins, this.app);
          }
        }
      });
    }
  }

  removeWeatherMaterialPlugin(node) {
    node.traverse(el => {
      if (!el.isMesh) return;

      const { material } = el;
      if (
        !material ||
        material.isShaderMaterial ||
        material.name === 'GPUComputationShader' ||
        material.isSpriteMaterial
      ) {
        return;
      }

      const pluginManager = material._pluginManager;
      if (pluginManager.pluginInstalled('FogsPlugin'))
        pluginManager.getPluginByName('FogsPlugin').isEnabled = false;
      if (pluginManager.pluginInstalled('RainCoverPlugin'))
        pluginManager.getPluginByName('RainCoverPlugin').isEnabled = false;
      if (pluginManager.pluginInstalled('SnowCoverPlugin'))
        pluginManager.getPluginByName('SnowCoverPlugin').isEnabled = false;
    });
  }

  /**
   * @description 移除对象
   * @param  {object} object - proxyObject
   */
  removeObject(object) {
    // 标记场景统计需要更新
    if (this.app.performance) this.app.performance.markSceneStatsDirty();
    if (object && object.isProxy) {
      // Layer 内的节点删除时，需要同步从 CSS3D 注册表中移除
      this.layerCss3dRegistry.untrackTree(object.node);
      this.entityLayerCss3dRegistry.untrackTree(object.node);
      this.unregisterNightVisibility(object);
      object.removeFromParent();
      this.app.transform.clear(object);
      this.save2Tree(object.id);
    }
  }

  /**
   * @description 克隆对象
   * @param params
   * @param {number|string} params.id - 要被克隆的物体id
   * @param {number|string} params.newId - 克隆后物体的id
   */
  cloneObject(params) {
    const object = this.getObjectById(params.id);
    if (object) {
      const _cloneObject = object.clone();
      _cloneObject.bindId(params.newId);
      this.addObject(_cloneObject);
    }
  }

  // 释放缓存
  dispose() {
    Object.keys(this.styleCache).forEach(el => {
      if (this.styleCache[el].dispose) this.styleCache[el].dispose();
    });
    Object.values(this._visibilityRegistry).forEach(set => set.clear());
    Object.keys(this.objectTree).forEach(el => {
      el.app = null;
      el.industrialParent = null;
      el.activeCamera = null;
      el._url = null;
      el._position = null;
      el._scale = null;
      el.parent = null;
      el.cameraController = null;
      el._draft = null;
      el.privateI = null;
    });
    this.objectTree.clear();
    this.proxyTypes.clear();
    this.nodeTypes.clear();
    this.styleTypes.clear();
    this.styleCache = undefined;
    this.materialCache = undefined;
  }

  /**
   * 将材质导出为 GLB 文件
   * @param {object} materialParams - 材质参数
   * @param {object} options - 导出选项
   * @param {number} options.width - 平面宽度，默认1
   * @param {number} options.height - 平面高度，默认1
   * @returns {Promise<ArrayBuffer>} GLB 文件的二进制数据
   */
  exportMaterialToGLB(materialParams, options = {}) {
    return new Promise((resolve, reject) => {
      try {
        if (materialParams.materialType === 'MeshStandardMaterial') {
          // 创建标准材质
          const material = new MeshStandardMaterial();
          const textureLoader = new TextureLoader();
          const texturePromises = [];

          // 基础属性
          material.name = materialParams.name || '自定义材质';
          material.transparent = materialParams.transparent || false;
          material.opacity = materialParams.opacity || 1;
          material.alphaTest = materialParams.alphaTest || 0;
          material.side = this._getSide(materialParams.side);
          material.fog = materialParams.fog !== false;
          material.forceSinglePass = materialParams.forceSinglePass || false;

          // 深度相关
          material.depthWrite = materialParams.depthWrite !== false;
          material.depthTest = materialParams.depthTest !== false;

          // 多边形偏移
          material.polygonOffset = !!(
            materialParams.polygonOffsetFactor || materialParams.polygonOffsetUnits
          );
          material.polygonOffsetFactor = materialParams.polygonOffsetFactor || 0;
          material.polygonOffsetUnits = materialParams.polygonOffsetUnits || 0;

          // PBR属性
          material.metalness = materialParams.metalness || 0;
          material.roughness = materialParams.roughness || 0.5;
          material.envMapIntensity = materialParams.envMapIntensity || 1;
          material.aoMapIntensity = materialParams.aoMapIntensity || 1;

          // 颜色和发光
          if (materialParams.color) {
            material.color = new Color(materialParams.color);
          }
          if (materialParams.emissive) {
            material.emissive = new Color(materialParams.emissive);
            material.emissiveIntensity = materialParams.emissiveIntensity || 1;
          }

          // 法线贴图缩放
          if (
            materialParams.normalXScale !== undefined ||
            materialParams.normalYScale !== undefined
          ) {
            material.normalScale = new Vector2(
              materialParams.normalXScale || 1,
              materialParams.normalYScale || 1
            );
          }
          material.normalMapScale = materialParams.normalMapScale || 1;

          // 环境贴图旋转
          if (materialParams.envMapRotation) {
            material.envMapRotation = new Euler(
              materialParams.envMapRotation.x || 0,
              materialParams.envMapRotation.y || 0,
              materialParams.envMapRotation.z || 0
            );
          }
          material.envMapIntensity = materialParams.envMapIntensity;

          const loadTexture = (url, type) => {
            if (!url || url === 'default' || url === '') return null;

            // const fullUrl = this.app.publicPath + url;
            const isAbsoluteUrl = /^https?:\/\//i.test(url) || /^data:image\//i.test(url);
            const fullUrl = isAbsoluteUrl ? url : this.app.publicPath + url;
            // const fullUrl = url;

            // eslint-disable-next-line no-shadow
            return new Promise(resolve => {
              textureLoader.load(
                fullUrl,
                texture => {
                  const prefix = type;

                  if (prefix === 'envMap' && texture) {
                    material.envMap = texture;
                  } else if (prefix === 'aoMap' && texture) {
                    material.aoMap = texture;
                  } else {
                    const repeatX = materialParams[`${prefix}UScale`] ?? 1;
                    const repeatY = materialParams[`${prefix}VScale`] ?? 1;
                    const offsetX = materialParams[`${prefix}UOffset`] ?? 0;
                    const offsetY = materialParams[`${prefix}VOffset`] ?? 0;
                    const rotation = materialParams[`${prefix}uvRotate`] ?? 0;
                    const flipY = materialParams[`${prefix}VFlip`] ?? false;
                    const anisotropy = materialParams[`${prefix}anisotropy`] ?? 1;
                    const wrapS = this._getWrapping(
                      materialParams[`${prefix}WrapS`] ?? materialParams.wrapS
                    );
                    const wrapT = this._getWrapping(
                      materialParams[`${prefix}WrapT`] ?? materialParams.wrapT
                    );

                    texture.wrapS = wrapS;
                    texture.wrapT = wrapT;
                    texture.repeat.set(repeatX, repeatY);
                    texture.offset.set(offsetX, offsetY);
                    texture.rotation = rotation;
                    texture.flipY = flipY;
                    texture.anisotropy = anisotropy;

                    material[type] = texture;
                  }

                  resolve();
                },
                undefined,
                () => resolve()
              );
            });
          };

          // 加载所有贴图
          if (materialParams.map) texturePromises.push(loadTexture(materialParams.map, 'map'));
          if (materialParams.normalMap)
            texturePromises.push(loadTexture(materialParams.normalMap, 'normalMap'));
          if (materialParams.bumpMap)
            texturePromises.push(loadTexture(materialParams.bumpMap, 'bumpMap'));
          if (materialParams.roughnessMap)
            texturePromises.push(loadTexture(materialParams.roughnessMap, 'roughnessMap'));
          if (materialParams.metalnessMap)
            texturePromises.push(loadTexture(materialParams.metalnessMap, 'metalnessMap'));
          if (materialParams.aoMap)
            texturePromises.push(loadTexture(materialParams.aoMap, 'aoMap'));
          if (materialParams.emissiveMap)
            texturePromises.push(loadTexture(materialParams.emissiveMap, 'emissiveMap'));
          if (materialParams.lightMap)
            texturePromises.push(loadTexture(materialParams.lightMap, 'lightMap'));
          if (materialParams.alphaMap)
            texturePromises.push(loadTexture(materialParams.alphaMap, 'alphaMap'));
          // if (materialParams.envMap && materialParams.envMap[0] && materialParams.envMap[0].url)
          //   texturePromises.push(loadTexture(materialParams.envMap[0].url, 'envMap'));

          // 线框
          material.wireframe = materialParams.wireframe || false;
          if (materialParams.wireframeColor) {
            material.wireframeColor = new Color(materialParams.wireframeColor);
          }

          // 等待所有贴图加载完成
          Promise.all(texturePromises).then(() => {
            const width = options.width || 1;
            const height = options.height || 1;

            // 创建平面几何体
            const geometry = new PlaneGeometry(width, height);
            const mesh = new Mesh(geometry, material);

            // 创建导出器
            const exporter = new GLTFExporter();

            // 导出为 GLB 文件
            exporter.parse(
              mesh,
              result => {
                if (result) {
                  const blob = new Blob([result], {
                    type: 'model/gltf-binary'
                  });

                  // 创建File对象
                  const file = new File([blob], 'material_mesh.glb', {
                    type: 'model/gltf-binary',
                    lastModified: Date.now()
                  });

                  // 测试 用直接导出glb查看
                  // const link = document.createElement('a');
                  // link.href = URL.createObjectURL(blob);
                  // link.download = 'material_mesh.glb';
                  // link.click();
                  // URL.revokeObjectURL(link.href);

                  // 清理资源
                  geometry.dispose();
                  material.dispose();
                  Object.values(material).forEach(value => {
                    if (value && value.isTexture) {
                      value.dispose();
                    }
                  });

                  resolve(file);
                } else {
                  reject(new Error('导出失败：未生成有效的GLB数据'));
                }
              },
              error => {
                console.error('导出错误:', error);
              },
              {
                binary: true,
                embedImages: true,
                forceIndices: true,
                includeCustomExtensions: true,
                onlyVisible: false
              }
            );
          });
        }
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * 获取材质面渲染方式
   * @private
   * @param {number} side - 面渲染参数
   * @returns {number} Three.js 面渲染枚举值
   */
  _getSide(side) {
    switch (side) {
      case 1:
        return BackSide;
      case 2:
        return DoubleSide;
      default:
        return FrontSide;
    }
  }

  /**
   * 获取纹理重复方式
   * @private
   * @param {string} repeatType - 重复类型
   * @returns {number} Three.js 纹理重复枚举值
   */
  _getWrapping(repeatType) {
    switch (repeatType) {
      case 'ClampToEdgeWrapping':
        return ClampToEdgeWrapping;
      case 'MirroredRepeatWrapping':
        return MirroredRepeatWrapping;
      default:
        return RepeatWrapping;
    }
  }

  /**
   * @description 注册夜间可见
   * @param {object} proxy - proxyObject
   */
  registerNightVisibility(proxy) {
    if (!proxy || !proxy.isProxy || !this._visibilityRegistry) return;
    const { day, night, custom } = this._visibilityRegistry;
    // 先从所有集合移除，再交给 proxy 自己写入正确集合
    day.delete(proxy);
    night.delete(proxy);
    custom.delete(proxy);
    proxy._registerVisiblePeriod();
  }

  /**
   * @description 移除夜间可见
   * @param {object} proxy - proxyObject
   */
  unregisterNightVisibility(proxy) {
    if (!proxy || !proxy.isProxy || !this._visibilityRegistry) return;
    const { day, night, custom } = this._visibilityRegistry;
    // 从三个集合中挨个移除，回收引用
    day.delete(proxy);
    night.delete(proxy);
    custom.delete(proxy);
  }

  /**
   * @description 注册需要随昼夜切换的材质样式
   * @param {StandardStyle} style
   */
  registerNightStyle(style) {
    if (!style || !this._nightStyleRegistry) return;
    this._nightStyleRegistry.add(style);
  }

  /**
   * @description 注销昼夜切换材质样式
   * @param {StandardStyle} style
   */
  unregisterNightStyle(style) {
    if (!style || !this._nightStyleRegistry) return;
    this._nightStyleRegistry.delete(style);
  }

  /**
   * @description 更新可见性 by 天空 修改时间时触发
   * @param {object} proxy - proxyObject
   * @param {number} time - 时间
   * @param {string} phase - 阶段
   */
  updateVisibilityBySky({ time, phase }) {
    if (!this._visibilityRegistry) return;
    const { day, night, custom } = this._visibilityRegistry;
    // 日夜集合数量通常远小于对象总量，按阶段分批遍历即可
    if (phase === 'day') {
      night.forEach(obj => obj.updateVisibilityBySky(time, phase));
      day.forEach(obj => obj.updateVisibilityBySky(time, phase));
    } else if (phase === 'night') {
      day.forEach(obj => obj.updateVisibilityBySky(time, phase));
      night.forEach(obj => obj.updateVisibilityBySky(time, phase));
    } else {
      day.forEach(obj => obj.updateVisibilityBySky(time, phase));
      night.forEach(obj => obj.updateVisibilityBySky(time, phase));
    }
    // 自定义窗口无法仅靠 phase 判断，始终按当前时间更新
    custom.forEach(obj => obj.updateVisibilityBySky(time, phase));

    // 对所有注册了昼夜材质控制的样式进行强度更新，确保材质与当前天空状态同步
    if (this._nightStyleRegistry && this._nightStyleRegistry.size) {
      this._nightStyleRegistry.forEach(style => {
        style?.handleSkyUpdate?.({ time, phase });
      });
    }
  }
}
