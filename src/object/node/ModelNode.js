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
        // el.updateWorldMatrix(true, false);

        // if (isJointAnimation) {
        //   if (!el.originGeometry) el.originGeometry = el.geometry.clone();
        //   g = el.originGeometry;
        // } else g = el.geometry.clone().applyMatrix4(el.matrixWorld);
        
        if (isJointAnimation) {
          if (!el.originGeometry) el.originGeometry = el.geometry.clone();
          g = el.originGeometry;
        } else {
            g = el.geometry.clone();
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
            scope.updateInstance();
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

    return this.instance;
  }

  _proxyInstancedChildTransforms(sourceEl) {
    const scope = this;

 
    function updateTransform() {
      if (sourceEl.matrix) {
        // sourceEl.updateMatrix();

        // 检查矩阵是否真正发生了变化
        const currentMatrix = sourceEl.matrix.clone();
        if (!sourceEl._lastMatrix || !currentMatrix.equals(sourceEl._lastMatrix)) {
          // eslint-disable-next-line no-param-reassign
          sourceEl._lastMatrix = currentMatrix;

          // 同步到所有 proxyGroup 的 matrix
          if (sourceEl.instance && sourceEl.instance.parent?.isInstancedGroup) {
            scope.updateInstance();
          }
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
      this.updateInstance();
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

    this.updateInstance();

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

    // if (validLength === instance._length) return;

    // instance._length = validLength;
    const tmpModelInv = new Matrix4();
    const tmpLocalRel = new Matrix4();
    const tmpFinal = new Matrix4();

    instance.traverse(el => {
      if (!el.isInstancedMesh) return;

      const meshVisible =
        el.target && el.target.visible !== undefined
          ? el.target.visible
          : el.userData?.baseVisible ?? true;

      el.visible = meshVisible;

      if (!meshVisible) return;

      el.instanceMatrix = new InstancedBufferAttribute(new Float32Array(validLength * 16), 16);
      el.count = validLength;

      if (el.target) el.target.updateWorldMatrix(true, false);


      const modelRoot = el.target && el.target.userData && el.target.userData.__modelRoot
      ? el.target.userData.__modelRoot
      : null;

      if (modelRoot) modelRoot.updateWorldMatrix(true, false); 

      for (let i = 0; i < validLength; i++) {
        const inst = validMatrix[i];
        inst._instanceId = i;

        if (inst.proxyGroup) inst.proxyGroup.updateMatrixWorld(true);

        const proxyWorld = inst.proxyGroup ? inst.proxyGroup.matrixWorld : inst;

        if (el.userData?.bakedFromWorld) {
          // 这分支仅为兼容旧逻辑，如果全部不烘焙可以删掉）
          const baseInv = el.target.userData.__baseWorldInv;
          tmpLocalRel.copy(el.target.matrixWorld).multiply(baseInv); // delta = curWorld * inv(baseWorld)
          tmpFinal.copy(proxyWorld).multiply(tmpLocalRel);
        } else {
          if (modelRoot) {
            // 计算相对于模型根节点的局部变换
            tmpModelInv.copy(modelRoot.matrixWorld).invert();
            tmpLocalRel.copy(tmpModelInv).multiply(el.target.matrixWorld);
          } else {
            // 如果没有模型根节点，直接使用目标的局部变换
            tmpLocalRel.copy(el.target.matrix);
          }
          // 将局部变换应用到代理世界矩阵
          tmpFinal.copy(proxyWorld).multiply(tmpLocalRel);
        }

        el.setMatrixAt(i, tmpFinal);
      }

      // 更新bounding
      // el.computeBoundingBox();
      el.boundingSphere = null;
      // el.computeBoundingSphere();
    });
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
      this.updateInstance();
    });
    proxyGroup.userData = this.userData;

    const scope = this;
    Object.defineProperty(proxyGroup, 'visible', {
      set(value) {
        this._visible = value;
        this.matrix._visible = value;
        scope.updateInstance();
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
