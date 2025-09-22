import { Group } from 'three';
// eslint-disable-next-line import/no-cycle
import registerProxy from '../object/proxy';
import registerNode from '../object/node';
// eslint-disable-next-line import/no-cycle
import registerStyle from '../object/style';
import { ProxyMappingType, NodeMappingType, layerMappingType } from '../enum';
import { BaseUtils, ObjectUtils } from '../utils';
import ParticleSystemGroup from '../object/group/ParticleSystemGroup';
import { _sceneInitializedEvent } from '../events';

/**
 * 对象管理
 */
export default class ObjectManager {
  constructor(app) {
    this.app = app;
    this._publishQuality = app.publishQuality; // 发布质量选择
    this._performance = app.performance; // 性能合并选项
    /**
     * @description 场景对象树
     * @type {Map}
     */
    this.objectTree = new Map();

    this.proxyTypes = new Map(); // 代理映射
    this.nodeTypes = new Map(); // 节点映射
    this.styleTypes = new Map(); // 样式映射
    // this.styleCache = new WeakMap(); // 样式缓存，兼容相同材质使用同一份style
    this.styleCache = {};
    this.materialCache = {}; //  材质球缓存
    this.styleCount = 0;
    registerProxy(this); // 代理注册
    registerNode(this); // 节点注册
    registerStyle(this); // 样式注册

    // css3d组
    this.css3dLayer = new Group(); // css3d容器
    this.css3dLayer.name = 'css3dLayer';
    this.css3dLayer._hasDom = true; // 标记子节点是否存在dom对象
    this.css3dLayer.isCss3dLayer = true;
    this.app.scene.add(this.css3dLayer);

    // 模型图层
    this.modelLayer = new Group(); // 3d容器
    this.modelLayer.name = 'modelLayer';
    this.modelLayer._hasDom = true;
    this.app.scene.add(this.modelLayer);

    // 工业模型图层
    this.industrialModelLayer = new Group();
    this.industrialModelLayer._skipUpdateMatrixWorld = true; // 跳过工业模型的矩阵自动更新改为手动更新
    this.industrialModelLayer._skipTraverse = true; // 跳过渲染遍历
    this.industrialModelLayer.name = 'industrialModelLayer';
    this.app.scene.add(this.industrialModelLayer);

    // 工业模型是否合并处理
    this.industrialModelMergeEnabled = false;

    // 3dTiles图层
    this.tileSetLayer = new Group();
    this.tileSetLayer.name = '3dtilesLayer';
    this.app.scene.add(this.tileSetLayer);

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
    this.app.scene.add(this.entityLayer);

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

    // 打组图层
    this.groupLayer = new Group();
    this.groupLayer.name = 'groupLayer';
    this.app.scene.add(this.groupLayer);

    // 工业组图层
    this.industrialUnitGroupLayer = new Group();
    this.industrialUnitGroupLayer._skipUpdateMatrixWorld = true; // 跳过工业模型的矩阵自动更新改为手动更新
    this.industrialUnitGroupLayer._skipTraverse = true; // 跳过渲染遍历
    this.app.scene.add(this.industrialUnitGroupLayer);

    this.intsanceLayer = new Group();
    this.app.scene.add(this.intsanceLayer);

    this.skyLayer = new Group();
    this.app.scene.add(this.skyLayer);

    // 灯光图标图层
    this.lightIconLayer = new Group();
    this.lightIconLayer.name = 'lightIconLayer';
    this.css3dLayer.add(this.lightIconLayer);

    this.projectLayer = new Group();
    this.projectLayer.name = 'projectLayer';
    this.app.scene.add(this.projectLayer);

    // 高斯泼溅模型图层
    this.guassianLayer = new Group();
    this.guassianLayer.name = 'guassianLayer';
    this.app.scene.add(this.guassianLayer);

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
    // 孪生流道图层
    this.twinRunnerLayer = new Group();
    this.twinRunnerLayer.name = 'twinRunnerLayer';
    this.app.scene.add(this.twinRunnerLayer);
    // 粒子系统图层
    this.particleSystemLayer = new ParticleSystemGroup();
    this.particleSystemLayer.name = 'particleSystemLayer';
    this.app.scene.add(this.particleSystemLayer);

    this.dxfModelLayer = new Group();
    this.dxfModelLayer.name = 'dxf';
    this.app.scene.add(this.dxfModelLayer);

    this.tempBoxLayer = new Group();
    this.tempBoxLayer.name = 'tempBoxLayer';
    this.app.scene.add(this.tempBoxLayer);

    this.humanModelLayer = new Group();
    this.humanModelLayer.name = 'humanModelLayer';
    this.app.scene.add(this.humanModelLayer);

    this.save2Tree('CameraController', this.app.camera);

    this.boundCameraChange = this.instance2UpdateVisibility.bind(this);
    this.app.camera.bindChangeEvent(this.boundCameraChange);

    // 场景初始化结束后再更新实例内容
    setTimeout(() => {
      this.app.one(_sceneInitializedEvent.type, () => {
        if (this.industrialModelMergeEnabled) {
          this.industrialModelLayer.children.forEach(el => {
            if (el.isIndustrialModelNode && !el.instance._signalUpdate) {
              el.updateInstance2();
              el.instance._signalUpdate = true; // 标记需要更新
            }
          });
        }
      });
    });
  }

  instance2UpdateVisibility() {
    this.intsanceLayer.children.forEach(el => {
      el.children.forEach(el2 => {
        if (el2.maxVisibleDistance < 1e7 && el2.boundingBox) {
          el2.visible = true;
          const d = el2.boundingBox.distanceToPoint(this.app.camera.object.position);
          if (d > el2.maxVisibleDistance * 4) {
            el2.visible = false;
          }
        }
      });
    });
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
    if (parent && parent.add && object.node?.parent !== parent) {
      parent.add(object.node);
    } else if (object.isDxfModel) {
      this.dxfModelLayer.add(object.node);
    } else if (object.isHumanModel) {
      this.humanModelLayer.add(object.node);
    } else if (object.isModel) {
      if (object.isIndustrialModel) {
        this.industrialModelLayer.add(object.node);
      } else {
        this.modelLayer.add(object.node);
      }
    } else if (object.node.isLightNode) {
      this.lightLayer.add(object.node);
    } else if (object.node.isEntityNode) {
      this.entityLayer.add(object.node);
    } else if (object.node.isSpaceEffectNode) {
      this.spaceEffectLayer.add(object.node);
    } else if (object.isIcon) {
      this.iconLayer.add(object.node);
    } else if (object.isLightIcon) {
      this.lightIconLayer.add(object.node);
    } else if (object.isVisualBox) {
      this.tempBoxLayer.add(object.node);
    } else if (object.isTwinIcon) {
      this.twinIconLayer.add(object.node);
    } else if (object.isTwinRunner) {
      this.twinRunnerLayer.add(object.node);
    } else if (object.isTwinPanelIcon) {
      this.twinPanelIconLayer.add(object.node);
    } else if (object.isHelper) {
      this.helperLayer.add(object.node);
    } else if (object.node.isSkyGroup) {
      this.skyLayer.add(object.node);
    } else if (object.isGroup) {
      // object.node.objectManager = this;
      if (object.isIndustrialUnit) {
        this.industrialUnitGroupLayer.add(object.node);
      } else {
        this.groupLayer.add(object.node);
      }
    } else if (object.isLayer) {
      this.layer.add(object.node);
    } else if (object.is3dTiles) {
      this.tileSetLayer.add(object.node);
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
    }
  }

  /**
   * @description 移除对象
   * @param  {object} object - proxyObject
   */
  removeObject(object) {
    if (object && object.isProxy) {
      object.removeFromParent();
      this.app.transform.clear(object);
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
      const _cloneObject = object.clone(params);
      if (params.newId) _cloneObject.bindId(params.newId);
      this.addObject(_cloneObject);

      return _cloneObject;
    }

    return null;
  }

  // 释放缓存
  dispose() {
    Object.keys(this.styleCache).forEach(el => {
      if (this.styleCache[el].dispose) this.styleCache[el].dispose();
    });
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
}
