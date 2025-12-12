import { Vector3, LoopRepeat, LoopOnce } from 'three';
// eslint-disable-next-line import/no-cycle
import EffectProxy from './EffectProxy';
import { StyleMappingType, ProxyMappingType, Layers } from '../../enum';
import { ObjectUtils } from '../../utils';
import cloneObject3D from '../../utils/cloneObject3D';
import MergeHelper from '../../simplify/MergeHelper';
import InstantiateHelper from '../../simplify/InstantiateHelper';
import { _loadingError } from '../../events';

export default class ModelProxy extends EffectProxy {
  static type = 'Model';

  constructor(app, params) {
    super(app, params);
    this.activeCamera = app.activeCamera;
    this.cameraController = app.camera;

    this.isModel = true;
    this._url = null; // 资源路径
    this._isLoop = null; // 动画循环状态
    this._animation = null;

    this.isInstanced = false; // 是否实例化版本

    this._performance = app.performance; // 性能合并选项

    this.saveParent = null;

    this._removed = false;
    this._useStyle = true; // 使用样式标识, 只有设置true, getStyle才有效
    this._styleType = StyleMappingType[this.constructor.type]; // 当前样式类型， 需设置useStyle为true

    this.signRegistUpdate = false;
    this.animationKey = `${this.constructor.type}_Update_${this.uuid.toLocaleUpperCase()}`;
    // 描边相关参数(hover)
    this.hoverShow = params.hoverShow || false;
    this.outlineShow = params.hoverMode?.outlineShow || false;
    this.outlineIntensity = params.hoverMode?.outlineIntensity || 10;
    this.outlineColor = params.hoverMode?.outlineColor || '#3b70f6';
    this.applyUpate();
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
   * 设置动画
   */
  set animation(value) {
    this._animation = value;
    // this.node.setAnimationState({
    //   animation: value,
    //   isLoop: this.isLoop
    // });
  }

  get animation() {
    return this._animation;
  }

  set isLoop(value) {
    this._isLoop = value;
    // this.node.setAnimationState({
    //   animation: this.animation,
    //   isLoop: value
    // });
  }

  get isLoop() {
    return this._isLoop;
  }

  set renderer(value) {
    this.node.renderer = value;
  }

  get renderer() {
    return this.node.renderer;
  }

  /**
   * 设置扫光
   */
  set flow(value) {
    this._flow = value;
  }

  get flow() {
    return this._flow;
  }

  /**
   * 设置模型原点
   */
  set centerType(value) {
    this._centerType = value;
    this.setModelCenterType(value);
  }

  get centerType() {
    return this._centerType;
  }

  /**
   * 加载资源
   *
   * @param {string} url - 资源路径
   * @param {boolean} useInstance - 是否创建实例化版本
   */
  async load(url) {
    if (this._url === url && url !== '') return;

    this._url = url;

    try {
      // this.app.on(_loadingError.type, this._logLoadingError);
      let workerUrl = '';
      if (this.app.isSceneEditing() && (this.app.sceneSwitcher?.running && !this.app.sceneSwitcher.isParkScene || this.isIndustrialModel)) {
      // if (this.app.isSceneEditing() && this.isIndustrialModel) {
        // 场景编辑环境下工业模型拼接辨识
        // eslint-disable-next-line no-param-reassign
        workerUrl = `${url  }|useWorker=true`;
        if (!this.isIndustrialModel) {
          // eslint-disable-next-line no-param-reassign
          workerUrl += '|isModel';
        }
      }

      // index存储
      const { accessibleUrl, size } = await this.app.indexdb.resolveMedia(url, this.name, workerUrl);
      if (size === 0) {
        console.error('Model Size: 0');
        // this.app.events.dispatchEvent(_loadingError.type, null, { url });
        this.removeFromParent();
        return;
      }

      const { scene, animations } = await this.app.loader.load(
        accessibleUrl,
        url,
        workerUrl,
        size,
        this.app.objects.industrialModelMergeEnabled && this.isIndustrialModel
      );

      // const { scene, animations } = await this.app.loader.load(
      //   url,
      //   url,
      //   Math.random() * 1000 * 1000,
      //   this.app.objects.industrialModelMergeEnabled && this.isIndustrialModel
      // );

      // scene._createUniqueName();

      if (this._removed) {
        // 已被移除
        console.log('_removed');
        return;
      }

      if (this.node.model) {
        ObjectUtils.utilsDisposeMesh(this.node.model);
      }

      this.attachModel(scene, animations);
    } catch (e) {
      console.log(e);
    } finally {
      // this.app.off(_loadingError.type, this._logLoadingError);
      // delete this._logLoadingError;
      this._logLoadingError = null;
    }
  }

  attachModel(model, animations) {
    if (!this.isIndustrialModel)
      this.specificationCheck(model);
    if (this.useStyle) {
      // 可修改材质
      model.animations = [];
      const clonedScene = cloneObject3D(model);
      clonedScene.animations = animations;
      this.node.model = clonedScene;
    } else {
      // 不可修改材质
      // eslint-disable-next-line no-lonely-if
      if (this.isDxfModel) {
        this.node.model = model.clone();
      } else {
        this.node.model = model.clone(true, false);
      }
      
    }
    this.app.volumeLightRenderer.registerObject3d(this.node.model);

    if (this.id !== '清水间') {
      this.app.memoryManager.onUpload(this.node);
    }

    this.unloadUpdate();
  }

  // 没有动画的model取消动画更新 加快性能
  unloadUpdate() {
    if (this.signRegistUpdate && !this.node.animationMixer) {
      this.app.animationManager.unload(this.animationKey);
      this.signRegistUpdate = false;
    }
  }

  specificationCheck(model) {
    if (model) {
      model.traverse(el => {
        if (el.isMesh && (el.material.aoMap || el.material.lightMap)) {
          if (el.material.aoMap && !el.geometry.hasAttribute(`uv${el.material.aoMap.channel}`)) {
            if (el.material.aoMap.channel === 1 && !el.geometry.hasAttribute('uv1') && el.geometry.hasAttribute('uv2')) {
              el.material.aoMap.channel = 2;
            } else if (el.material.aoMap.channel === 2 && !el.geometry.hasAttribute('uv2') && el.geometry.hasAttribute('uv1')) {
              el.material.aoMap.channel = 1;
            } else if (el.geometry.hasAttribute(`uv`) && el.material.aoMap.channel !== 0) {
                el.geometry.setAttribute(
                  `uv${el.material.aoMap.channel}`,
                  el.geometry.getAttribute(`uv`)
                );
                  console.warn(`${el}AO贴图uv异常`);
              }
          }

          if (
            el.material.lightMap &&
            !el.geometry.hasAttribute(`uv${el.material.lightMap.channel}`)
          ) {
            if (el.material.lightMap.channel === 1 && !el.geometry.hasAttribute('uv1') && el.geometry.hasAttribute('uv2')) {
              el.material.lightMap.channel = 2;
            } else if (el.material.lightMap.channel === 2 && !el.geometry.hasAttribute('uv2') && el.geometry.hasAttribute('uv1')) {
              el.material.lightMap.channel = 1;
            } else if (el.geometry.hasAttribute(`uv`) && el.material.lightMap.channel !== 0) {
              el.geometry.setAttribute(
                `uv${el.material.lightMap.channel}`,
                el.geometry.getAttribute(`uv`)
              );
              console.warn(`${el}lightMap贴图uv异常`);
            }
          }
        }
      });
    }
  }

  // 设置模型原点
  setModelCenterType(type) {
    if (!this.node || !this.node.model) return;
    const { model } = this.node;
    if ((!model.boxLocal || model.boxLocal.isEmpty()) && !model.isProxyGroup)
      // 引用模型没有实体不需重新计算
      this.app.helpers.setBoxLocal(model);

    const box3 = model.boxLocal;
    const origin = new Vector3();
    const size = new Vector3();
    const center = new Vector3();
    box3.getCenter(center);
    box3.getSize(size);
    origin.copy(center);

    switch (type) {
      case 'center':
        break;
      case 'top':
        origin.y += size.y / 2;
        break;
      case 'bottom':
        origin.y -= size.y / 2;
        break;
      default:
        origin.set(0, 0, 0);
    }
    origin.multiplyScalar(-1);
    model.position.copy(origin);
    // this.position = origin.toArray();
    // this.app.helpers.updateBoxHelper(model);
  }

  loadModel() {}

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
      if (data.parent?.isProxy) this.parent = data.parent;
      if (this.node) {
        // this._logLoadingError = res => {
        //   if (res.url === data.url) {
        //     data.error?.();
        //     this.app.off(_loadingError.type, this._logLoadingError, this);
        //   }
        // };
        await this.load(data.url);

        if (this.isReady) {
          this.deserializeAfterReady(data);
        }
      }
    } else {
      data.error?.(this);
    }
  }

  /**
   * 模型准备就绪后反序列化
   *
   * @param data
   * @param {boolean} data.useInstance - 是否使用实例化版
   * @param {Function} data.complete - 完成后触发回调事件
   * @param {boolean} force - 是否强制创建children代理
   */
  deserializeAfterReady(data, force) {
    if (data.useInstance) {
      // 实例化不兼容子节点修改
      data.children = [];
      this.modelType = data.modelType;
      this.createInstance(this);
      this.superDeserialize(data);
    } else {
      // parent
      this.superDeserialize(data);
      this.animation = data.animation;
      this.isLoop = data.isLoop;
      // children
      this.deserializeChildren(data, force);
    }

    if (data.complete) {
      this.doMerge(this.node);
      data.complete(this);
    }
  }

  superDeserialize(data) {
    super.deserialize(data);
  }

  /**
   * 反序列化子对象
   *
   * @param children - 子节点数据，无数据会根据模型的子节点初始化数据
   * @param data
   * @param force - 是否强制更新子代理，复制的对象强制更新userdata数据
   */
  deserializeChildren(data, force) {
    const { node } = this;
    let target;
    const _children = data.children;
    console.log(data.children);
    if (!_children || !_children.length) {
      // 根据node的层级关系创建数据
      ObjectUtils.utilsTraverseData(node.model.children, el => {
        if (el.ignoreTraverse) return;
        target = el;
        if (!target._hasProxy() || force) {
          const params = {
            name: el.name,
            type: 'common'
          };

          this.objects.createObjectFromNode(params, target);
        }
      });
    } else {
      ObjectUtils.utilsTraverseData(
        _children,
        el => {
          target = this.objects.getObject3dByName(el.name, node.model); // 子节点初始化时通过名称查询
          if (!target && el.parent) {
            console.log('reset name');
            const pName = el.parent.name || 'TEMP';
            const uint8 = new TextEncoder().encode(pName);
            el.name = `${el.name}_$|$${uint8.join('')}`;
            target = this.objects.getObject3dByName(el.name, node.model); // 兼容旧场景已经存在重命名的模型
          }
          if (!target) {
            console.log(`存在丢失节点，请检查: `, el);
            return;
          }
          if (!target._hasProxy() || force) {
            let params;
            if (!el.type || !ProxyMappingType[el.type]) {
              params = {
                ...el,
                type: 'common'
              };
            } else {
              params = el;
            }
            this.objects.createObjectFromNode(params, target);
          }
        },
        true
      );
    }
  }

  doMerge(model) {
    if (this.isIndustrialModel) return;
    // 有动画的不做合并以及实例化
    if (this._performance && model.animations.length === 0) {
      if (this._performance.type === 'merge') {
        new MergeHelper(model, this._performance.num).merge();
      } else if (this._performance.type === 'instance') {
        new InstantiateHelper(model).instantiate();
      }
    }
  }

  removeFromParent() {
    super.removeFromParent(this);
    ObjectUtils.utilsTraverseData(this, object => {
      if (object !== this) object.removeFromParent(); // remove child
    });
  }

  /**
   * @description 克隆对象
   * @param {object} source - 源对象
   * @param {object} params - 参数
   */
  copy(source, params) {
    super.copy(source);
    if (source.isProxy && source.node.isInstanced) {
      // eslint-disable-next-line no-param-reassign
      source.useInstance = true;
      this.useInstance = true;
    }
    this._url = source._url; // 资源路径
    this.createNode(source);
    if (source.useStyle !== undefined) this.useStyle = source.useStyle; // 对象是否允许修改材质样式
    if (source.node.parent) this.objects.addObject(this); // 同步加入场景中

    this.attachModel(source.node.model, source.node.model.animations);
    this.deserializeAfterReady(source, true);

    // 同步加入同一父级代理下
    if (source.parent) source.parent.add(this);

    return this;
  }

  /**
   * @description 编辑模型
   */
  displayOnly() {
    const {
      modelLayer,
      entityLayer,
      iconLayer,
      layer,
      tileSetLayer,
      textLayer,
      guassianLayer,
      intsanceLayer,
      twinIconLayer,
      twinRunnerLayer,
      twinPanelIconLayer
    } = this.app.objects;
    const allChildren = [
      modelLayer,
      entityLayer,
      iconLayer,
      layer,
      tileSetLayer,
      textLayer,
      guassianLayer,
      intsanceLayer,
      twinIconLayer,
      twinRunnerLayer,
      twinPanelIconLayer
    ]
      .map(layers => layers.children)
      .flat();
    allChildren.forEach(el => {
      if (el.isNode && this.node.id !== el.id) {
        ObjectUtils.utilsLayerSwitching(el, Layers.hidden);
        if (el.instance) ObjectUtils.utilsLayerSwitching(el.instance, Layers.hidden);
      } else if (el.isInstancedGroup) ObjectUtils.utilsLayerSwitching(el, Layers.hidden);
    });
  }

  /**
   * @description 播放模型内置动画
   * @param {string} action - 动画
   * @param {boolean} isLoop - 是否循环
   * @param direaction
   * @param {boolean} saveLastFrame - 是否停止动画播放到最后一帧
   */
  playAnimation({ action, isLoop = true, saveLastFrame = false, direaction = 1, isReset = true }) {
    const loopMode = isLoop ? LoopRepeat : LoopOnce;
    const loopNum = isLoop ? Infinity : 1;

    if (isReset) action.reset();
    // eslint-disable-next-line no-param-reassign
    action.timeScale = direaction;
    action.setLoop(loopMode, loopNum).play();
    // eslint-disable-next-line no-param-reassign
    if (!isLoop && saveLastFrame) action.clampWhenFinished = Boolean(saveLastFrame);
  }

  /**
   * 设置模型动画状态
   *
   * @param jsonData
   */
  setAnimationState(jsonData) {
    const { index, name, state, isAll, isLoop, saveLastFrame, direaction, isReset } = jsonData;
    const list = this.node.currentActions;
    const fun = (action, isPlay) => {
      if (!action) return;
      if (isPlay) this.playAnimation({ action, isLoop, saveLastFrame, direaction, isReset });
      else action.stop();
    };
    if (isAll)
      list.forEach(i => {
        fun(i, state);
      });
    else fun(index !== undefined ? list[index] : list.find(i => i._clip.name === name), state);
  }

  /**
   * 设置动画速度
   *
   * @param {*} speed
   */
  setAnimationSpeed(speed) {
    this.node.currentActions.forEach(el => {
      el.setEffectiveTimeScale(speed);
    });
  }

  /**
   * @description 创建实例对象
   * @param id
   * @param {object} object - 代理对象，如果不传会新建一个
   * @returns instance
   */
  createInstance(object, id) {
    const source = this;
    const obj = object || new this.constructor(source.app, { id });
    obj.name = source.name;
    obj.type = source.type;
    if (!object) {
      obj.createNode(source);
      obj._url = source.url;
    }
    let nodeInstance = this.node;

    const cacheNode = this.app.sceneSwitcher.getCacheNode(obj._url);
    if (cacheNode[obj._url] && !source.isRefMaterial) {
      nodeInstance = cacheNode[obj._url];
    } else {
      cacheNode[obj._url] = this.node;
    }

    if (source.node.parent && !source.parent && !source.isIndustrialModel) source.objects.addObject(obj); // add scene
    obj.isInstanced = true;

    obj.unloadUpdate();

    // 被销毁几何体属性需要在实例后恢复
    // if (nodeInstance._signDisposeAttribute) {
    //   this.app.memoryManager.resetAttributes(nodeInstance, true);
    // }

    obj.node.addInstance(
      nodeInstance,
      {
        position: source.node.position,
        scale: source.node.scale,
        rotation: source.node.rotation
      },
      this.app.objects.intsanceLayer
    );

    this.app.memoryManager.onUpload(obj.node.instance);

    obj.superDeserialize(source);

    return obj;
  }

  applyUpate() {
    if (this.isInstanced) return; // 实例化版本不注册更新

    if (!this.signRegistUpdate) {
      // 注册动画
      this.signRegistUpdate = true;
      this.app.animationManager.regist(this.animationKey, (delta, time) => {
        if (!this.node || !this.node.parent || !this.node.visible) return;
        this.node.onUpdate(delta, time);
      });
    }
  }

  // 根据模型的包围盒来调整相机和模型(资产预览功能)
  adjustCameraByBoundingBox() {
    const size = this.node.boxLocalSize;
    const scale = Math.max(size.x, size.y, size.z);
    this.node.scale.multiplyScalar(100 / scale);
    const data = ObjectUtils.utilsGetFocusDataByObject(this.node, this.activeCamera);
    this.activeCamera.position.copy(data.position);
    this.cameraController.controls.target.copy(data.center);
    this.cameraController.phiAngleLimitRange = [0, 90];
    this.cameraController.update(true);
  }

  /**
   * @description 设置弹窗面板
   * @param {boolean} data.visible - 弹窗显隐
   * @param {number} data.boxOffsetX - 横向偏移
   * @param {number} data.boxOffsetY - 纵向偏移
   * @param data
   * @param {HTMLElement} data.element - 弹窗内容
   */
  setDomState(data) {
    if (!this.renderer) {
      this.renderer = this.app.renderer;
    }
    if (!data.visible) {
      this.node.unMountDom();
    } else {
      this.node.mountDom(data);
    }
  }

  /**
   * @description 查询模型是否已经存在该节点名称
   * @param {string} name - 名称
   */
  hasName(name) {
    return !!this.node?.model?._hasName(name);
  }
}
