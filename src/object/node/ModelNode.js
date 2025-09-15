/* eslint-disable no-param-reassign */
import {
  Vector3,
  AnimationMixer,
  LoopRepeat,
  Group,
  InstancedMesh,
  Matrix4,
  InstancedBufferAttribute
} from 'three';
import BaseNode from './BaseNode';
import { AnimationType } from '../../enum';
import { ObjectUtils } from '../../utils';
import { _transformEvent } from '../../events';
import DomNode from './dom/DomNode';

export default class ModelNode extends BaseNode {
  static type = 'Model';

  static isReady = false; // 加载完成后设置true

  constructor(...args) {
    super(...args);
    this.isModelNode = true;
    this._model = null;
    this.currentActions = [];
    // 初始化批量构建标记：getInstance 批量创建 InstancedMesh 时不立即触发刷新，
    // 统一在创建完成后合并一次刷新，避免初始化阶段出现同步风暴
    this._buildingInstance = false;
    // 微任务级合并：同一事件循环内只执行一次 updateInstance，
    // 在交互实时性的前提下减少重复计算
    this._mtScheduled = false;
    // 分批更新控制参数：实例量巨大时按批写入 instanceMatrix，
    // 每批让出主线程，避免长任务阻塞页面
    this._batchInProgress = false;
    this._batchPending = false;
    this._batchChunkSize = 1024; // 可按需调大/调小
    // 调试：打开后会输出批处理与触发统计
    this.debugInstancing = false;
    this._debugDirtyVisibleCount = 0;
    this._debugDirtyTransformCount = 0;
    this.addEventListener('removed', () => {
      if (this.domNode) {
        // 移除css2d dom
        this.remove(this.domNode);
      }
    });
  }

  set renderer(value) {
    this._renderer = value;
  }

  get renderer() {
    return this._renderer;
  }

  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 反序列化方法
   *
   * @param data
   */
  deserialize(data) {
    super.deserialize(data);
  }

  onUpdate(dt) {
    if (this.animationMixer) {
      this.animationMixer.update(dt);
    }
  }

  // 在同一事件循环内将多次更新合并为一次，避免同步风暴
  _queueUpdateInstanceMicrotask() {
    if (this._mtScheduled) return;
    this._mtScheduled = true;
    // 调试：标记一次微任务刷新被排队（避免同一事件循环内重复刷新）
    if (this.debugInstancing)
      Promise.resolve().then(() => {
        this._mtScheduled = false;
        this.updateInstance();
      });
  }

  updateAnimationState() {
    if (this.model.animations.length === 0) {
      return;
    }
    // 假设animationMixer是你的动画混合器，animationClip是你要控制的动画剪辑
    // const action = this.animationMixer.clipAction(this.model.animations[0], this.model);
    this.model.animations.forEach(i => {
      const action = this.animationMixer.clipAction(i, this.model);
      action.enabled = true;
      action.setLoop(LoopRepeat, Infinity).play();
      // action.play();

      this.currentActions.push(action);
      this.currentActions.forEach(el => {
        el.stop();
      });
      // this.stopAllAnimation();
      // this.setAnimationState({ animation: false, isLoop: true });
    });
  }

  setAnimationType(target) {
    let type = AnimationType.Joint;
    target.traverse(el => {
      if (
        el.geometry &&
        el.geometry.morphAttributes &&
        Object.keys(el.geometry.morphAttributes).length
      ) {
        type = AnimationType.Morph;
        return;
      }

      if (el.isBone) {
        type = AnimationType.Skin;
      }
    });

    this.animationType = type;
  }

  getInstance() {
    const { model } = this;
    if (this.instance) return this.instance;
    this._buildingInstance = true;
    const instancedGroup = new Group();
    instancedGroup.isInstancedGroup = true;

    // const isJointAnimation = this.animationType === AnimationType.Joint;
    const isJointAnimation = false; // 引用模型都按飞动画处理

    const wMatrix = this.matrix.clone();
    new Matrix4().decompose(this.position, this.quaternion, this.scale);
    this.updateMatrixWorld(true);
    let g;
    model.traverse(el => {
      if (el.isMesh && !el.isWater) {
        el.updateWorldMatrix(true, false);

        if (isJointAnimation) {
          if (!el.originGeometry) el.originGeometry = el.geometry; // 共享几何
          g = el.originGeometry;
        } else {
          g = el.geometry;
        }
        const instancedMesh = new InstancedMesh(g, el.material, 0);
        if (isJointAnimation) instancedMesh.from = el;

        instancedMesh.castShadow = true;
        instancedMesh.receiveShadow = true;

        instancedMesh.visible = el.visible;
        instancedMesh.userData.baseVisible = el.visible;

        // 给原始子节点的 visible 做代理
        const scope = this;
        let _v = el.visible;
        Object.defineProperty(el, 'visible', {
          get() {
            return _v;
          },
          set(v) {
            _v = v;
            // 改变时同步到 instancedMesh
            instancedMesh.userData.baseVisible = v;
            instancedMesh.visible = v;
            // 触发重新更新实例
            if (scope.debugInstancing) scope._debugDirtyVisibleCount++;
            if (!scope._buildingInstance) scope._queueUpdateInstanceMicrotask();
          }
        });

        // 代理 transform 属性
        this._proxyInstancedChildTransforms(el);

        instancedMesh.name = el.name;
        el.instance = instancedMesh;
        instancedMesh.target = el;

        // 记录源子节点所属的 model root，后面用于计算相对于 model 的局部矩阵
        el.userData.__modelRoot = model;

        // 标记几何不是 baked（可以用来兼容老逻辑）
        instancedMesh.userData.bakedFromWorld = false;

        instancedGroup.add(instancedMesh);
      }
    });

    wMatrix.decompose(this.position, this.quaternion, this.scale);

    this.instance = instancedGroup;
    instancedGroup.instancCount = 0;
    instancedGroup.instanceMatrix = [];

    // 初始化完成：合并触发一次更新，避免在创建过程中多次重算
    this._buildingInstance = false;
    if (this.debugInstancing) this._queueUpdateInstanceMicrotask();

    return this.instance;
  }

  _proxyInstancedChildTransforms(sourceEl) {
    const scope = this;

    /**
     *
     */
    function updateTransform() {
      if (scope._buildingInstance) return; // 初始化阶段不触发
      if (sourceEl.matrix) {
        sourceEl.updateMatrix();
        // 同步到所有 proxyGroup 的 matrix
        if (sourceEl.instance && sourceEl.instance.parent?.isInstancedGroup) {
          if (scope.debugInstancing) scope._debugDirtyTransformCount++;
          scope._queueUpdateInstanceMicrotask();
        }
      }
    }

    // 代理 position/rotation/scale
    ['position', 'rotation', 'scale'].forEach(prop => {
      const obj = sourceEl[prop];
      if (!obj) return;

      // 给 vector/euler 的 set 方法加 hook
      ['x', 'y', 'z'].forEach(axis => {
        let _v = obj[axis];
        Object.defineProperty(obj, axis, {
          get() {
            return _v;
          },
          set(v) {
            _v = v;
            updateTransform();
          }
        });
      });
    });
  }

  removeFromParent() {
    super.removeFromParent();
    // 实例移除
    if (this.instance && this.proxyGroup) {
      this.instance.instancCount--;
      ObjectUtils.utilsArrayRemoveNode(this.instance.instanceMatrix, this.proxyGroup.matrix);
      this._queueUpdateInstanceMicrotask();
    }
  }

  /**
   * 添加实例
   *
   * @param sourceNode
   * @param data
   * @param instanceParent
   */
  addInstance(sourceNode, data, instanceParent) {
    if (!sourceNode || !data) return;
    const instance = sourceNode.getInstance();
    this.instance = instance;
    instance.instancCount++;
    const matrix = ObjectUtils.utilsGetMatrix4ByTransform(data.position, data.rotation, data.scale);
    ObjectUtils.utilsArrayAddNode(instance.instanceMatrix, matrix);
    this.proxyGroup = this.createProxyGroup(matrix);
    // matrix.proxyGroup = this.proxyGroup;

    this.proxyGroup.boxLocal = sourceNode.model.boxLocal;
    this.boxLocal = sourceNode.boxLocal;

    if (this.model) this.model.removeFromParent(); // 删除非实例化内容
    this.model = this.proxyGroup;

    this._queueUpdateInstanceMicrotask();

    if (instanceParent) instanceParent.add(instance);
  }

  /**
   *  更新实例内容
   */
  updateInstance() {
    const { instance } = this;
    if (!instance) return;
    const validMatrix = instance.instanceMatrix.filter(el => {
      return el._visible;
    });
    const validLength = validMatrix.length;

    const tmpFinal = new Matrix4();

    const meshes = [];
    instance.traverse(el => {
      if (!el.isInstancedMesh) return;

      const meshVisible =
        el.target && el.target.visible !== undefined
          ? el.target.visible
          : el.userData?.baseVisible ?? true;

      el.visible = meshVisible;

      if (!meshVisible) return;

      // 仅在需要时重新分配缓冲：尽量复用 GPU 缓冲，减少大场景频繁分配
      if (!el.instanceMatrix || el.instanceMatrix.array.length < validLength * 16) {
        el.instanceMatrix = new InstancedBufferAttribute(new Float32Array(validLength * 16), 16);
      } else {
        el.instanceMatrix.count = validLength;
      }
      el.count = validLength;

      if (el.target) el.target.updateWorldMatrix(true, false);

      const modelRoot =
        el.target && el.target.userData && el.target.userData.__modelRoot
          ? el.target.userData.__modelRoot
          : null;

      if (modelRoot) modelRoot.updateWorldMatrix(true, false);

      // 预计算对该 mesh 恒定的局部变换（相对 modelRoot 或世界），
      // 写入实例时就只需做一次 proxyWorld * preLocal
      if (el.userData?.bakedFromWorld) {
        const baseInv = el.target.userData.__baseWorldInv;
        el._preLocal = new Matrix4().copy(el.target.matrixWorld).multiply(baseInv);
      } else if (modelRoot) {
        el._preLocal = new Matrix4()
          .copy(modelRoot.matrixWorld)
          .invert()
          .multiply(el.target.matrixWorld);
      } else {
        el._preLocal = new Matrix4().copy(el.target.matrixWorld);
      }

      meshes.push(el);
    });

    // 大数量时启用分批写入，避免长任务阻塞主线程（按 chunk 逐批推进）
    const threshold = this._batchChunkSize * 2;
    if (validLength > threshold) {
      if (this._batchInProgress) {
        this._batchPending = true;
        return;
      }
      this._startBatchedUpdate(meshes, validMatrix, validLength);
      return;
    }

    // 小数量：一次性写入
    for (let i = 0; i < validLength; i++) {
      const inst = validMatrix[i];
      inst._instanceId = i;
      if (inst.proxyGroup) inst.proxyGroup.updateMatrixWorld(true);
      const proxyWorld = inst.proxyGroup ? inst.proxyGroup.matrixWorld : inst;
      for (let k = 0; k < meshes.length; k++) {
        const el = meshes[k];
        tmpFinal.copy(proxyWorld).multiply(el._preLocal);
        el.setMatrixAt(i, tmpFinal);
        el.instanceMatrix.needsUpdate = true;
      }
    }

    // 轻量刷新包围体
    for (let k = 0; k < meshes.length; k++) {
      meshes[k].boundingSphere = null;
    }
  }

  /**
   * 分批更新实例
   * @param {*} meshes
   * @param {*} validMatrix
   * @param {*} validLength
   */
  _startBatchedUpdate(meshes, validMatrix, validLength) {
    this._batchInProgress = true;
    this._batchPending = false;
    const chunk = this._batchChunkSize;
    let start = 0;
    const tmpFinal = new Matrix4();
    const schedule =
      typeof requestAnimationFrame === 'function' ? requestAnimationFrame : fn => setTimeout(fn, 0);

    const step = () => {
      const end = Math.min(start + chunk, validLength);
      for (let i = start; i < end; i++) {
        const inst = validMatrix[i];
        inst._instanceId = i;
        if (inst.proxyGroup) inst.proxyGroup.updateMatrixWorld(true);
        const proxyWorld = inst.proxyGroup ? inst.proxyGroup.matrixWorld : inst;
        for (let k = 0; k < meshes.length; k++) {
          const el = meshes[k];
          tmpFinal.copy(proxyWorld).multiply(el._preLocal);
          el.setMatrixAt(i, tmpFinal);
          el.instanceMatrix.needsUpdate = true;
        }
      }
      start = end;
      if (start < validLength) {
        schedule(step);
      } else {
        for (let k = 0; k < meshes.length; k++) {
          meshes[k].boundingSphere = null;
        }
        this._batchInProgress = false;
        if (this._batchPending) {
          this._batchPending = false;
          this.updateInstance();
        }
      }
    };

    schedule(step);
  }

  /**
   * 创建实例化物体的代理组
   *
   * @param matrix
   */
  createProxyGroup(matrix) {
    if (!matrix) return null;
    const proxyGroup = new Group();
    proxyGroup.isProxyGroup = true;
    proxyGroup.matrix = matrix;
    // eslint-disable-next-line no-param-reassign
    matrix.proxyGroup = proxyGroup;
    proxyGroup.matrix._visible = true;
    matrix.decompose(proxyGroup.position, proxyGroup.quaternion, proxyGroup.scale);
    // this.bindEvent(proxyGroup);

    // event
    proxyGroup.addEventListener(_transformEvent.type, () => {
      // 交互时允许微任务合并，避免一帧内多次重算
      this._queueUpdateInstanceMicrotask();
    });
    proxyGroup.userData = this.userData;

    const scope = this;
    Object.defineProperty(proxyGroup, 'visible', {
      set(value) {
        this._visible = value;
        this.matrix._visible = value;
        scope._queueUpdateInstanceMicrotask();
      },
      get() {
        return this._visible;
      }
    });

    proxyGroup.visible = true;

    return proxyGroup;
  }

  set model(value) {
    this._model = value;
    const model = value;
    if (model) {
      this.add(model);
      // 默认模型都投射阴影和接受阴影
      this.castShadow = true;
      this.receiveShadow = true;
      this._isReady = true;
      this.waterDirection = null; // 水流动方向

      if (model.animations && model.animations.length > 0) {
        this.setAnimationType(model);
        this.animationMixer = new AnimationMixer(model);
        this.updateAnimationState();

        if (this.animationType === AnimationType.Skin) { 
          model.traverse(el => {
            if (el.isSkinnedMesh) {
               el.computeBoundingBox();
               el.computeBoundingSphere(); 
               el.boundingBox.expandByScalar(el.boundingSphere.radius / 2);
               el.boundingSphere.radius *= 2;
            }
          })
        }
      }

      ObjectUtils.utilsSetBoxLocal(this);
    }
  }

  get model() {
    return this._model;
  }

  /**
   *  设置/获取对象是否投射阴影
   */
  get castShadow() {
    return this._castShadow;
  }

  set castShadow(value) {
    this._castShadow = value;

    if (this.model) {
      this.model.traverse(el => {
        el.castShadow = value;
        // 兼容csm
        // if (value) el.layers.enable(Layers.csm);
        // else el.layers.disable(Layers.csm);
      });
    }
  }

  /**
   *  设置/获取对象是否接受阴影
   */
  get receiveShadow() {
    return this._receiveShadow;
  }

  set receiveShadow(value) {
    this._receiveShadow = value;

    if (this.model) {
      this.model.traverse(el => {
        el.receiveShadow = value;
      });
    }
  }

  get boxLocalSize() {
    const size = new Vector3();
    this.boxLocal.getSize(size);
    return size;
  }

  set referenceLength(value) {
    this._referenceLength = value;
  }

  get referenceLength() {
    return this._referenceLength;
  }

  // 更新移动参照长度
  updateReferenceLength() {
    const size = this.boxLocalSize;
    const scale = Math.max(size.x, size.y, size.z) < 165 ? Math.max(size.x, size.y, size.z) : 165;
    this.referenceLength = scale / 1.65;
  }

  /**
   * @param {HTMLElement} options.element - dom
   * @param {HTMLElement} options.boxOffsetX - x坐标偏移
   * @param {HTMLElement} options.boxOffsetY - y坐标偏移
   * @param options
   */
  mountDom(options) {
    let domNode;
    if (this.domNode) {
      domNode = this.domNode;
    } else {
      domNode = new DomNode(options.element, this.renderer.domElement.parentNode.parentNode);
    }
    // eslint-disable-next-line no-unused-expressions
    domNode.parent !== this && this.add(domNode);
    domNode.updateMatrixWorld(true);
    domNode.visible = true;
    this.domNode = domNode;
    this.updateDom(options);
  }

  // 解除绑定
  unMountDom() {
    if (!this.domNode) return;
    this.domNode.visible = false;
  }

  updateDom(options) {
    if (!this.referenceLength) {
      this.updateReferenceLength();
    }
    const scale = this.referenceLength; // 遵循图标文字的尺寸参照
    this.domNode.update({
      element: options.element,
      domElement: this.renderer.domElement.parentNode.parentNode,
      offsetX: scale * options.boxOffsetX,
      offsetY: scale * options.boxOffsetY
    });
  }
}
