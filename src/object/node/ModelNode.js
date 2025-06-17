/* eslint-disable no-param-reassign */
import {
  Vector3,
  AnimationMixer,
  LoopRepeat,
  Group,
  InstancedMesh,
  Matrix4,
  InstancedBufferAttribute,
  BoxGeometry
} from 'three';
// import { InstancedMesh2, createRadixSort  , createInstancedMesh2From } from '@three.ez/instanced-mesh';
// import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import BaseNode from './BaseNode';
import { AnimationType } from '../../enum';
import { ObjectUtils } from '../../utils';
import { _transformEvent, _updateDraftPointsEvent } from '../../events';
import DomNode from './dom/DomNode';


// window.InstancedMesh2 = InstancedMesh2; 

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

  getInstance2() {
    const { model } = this;
    if (this.instance) {
      return this.instance;
    }
    const instancedGroup = new Group();
    instancedGroup.isInstancedGroup = true;

    // const isJointAnimation = this.animationType === AnimationType.Joint;
    const isJointAnimation = false; // 引用模型都按飞动画处理

    const wMatrix = this.matrix.clone();
    new Matrix4().decompose(this.position, this.quaternion, this.scale);
    this.updateMatrixWorld(true);
    let g;


    model.traverse(el => {
      if (el.isMesh) {
        if (el.isMesh) {
          if (isJointAnimation) {
            if (!el.originGeometry) el.originGeometry = el.geometry.clone();
            g = el.originGeometry;
          } else g = el.geometry.clone().applyMatrix4(el.matrixWorld);
          g.computeBoundingBox();
          const instancedMesh = new InstancedMesh(g, el.material, 0);
          // const instancedMesh = new InstancedMesh2(new BoxGeometry(), el.material, { capacity: 1 , renderer: this.renderer });
          // instancedMesh.sortObjects = true;
          // instancedMesh.customSort = createRadixSort(instancedMesh);
          // instancedMesh.computeBVH({ getBBoxFromBSphere: true });
          if (isJointAnimation) instancedMesh.from = el;
          instancedMesh.castShadow = true;
          instancedMesh.receiveShadow = true;
          instancedGroup.add(instancedMesh);

          instancedMesh.name = el.name;
          el.instance = instancedMesh;
          instancedMesh.target = el;
        }
      }
    });


    wMatrix.decompose(this.position, this.quaternion, this.scale);

    this.instance = instancedGroup;
    instancedGroup.instancCount = 0;
    // instancedGroup.instancCount
    instancedGroup.instanceMatrix = [];

    return this.instance;
  }

  getInstance() {
    const { model } = this;
    if (this.instance) {
      return this.instance;
    }
    const instancedGroup = new Group();
    instancedGroup.isInstancedGroup = true;

    // const isJointAnimation = this.animationType === AnimationType.Joint;
    const isJointAnimation = false; // 引用模型都按飞动画处理

    const wMatrix = this.matrix.clone();
    new Matrix4().decompose(this.position, this.quaternion, this.scale);
    this.updateMatrixWorld(true);
    let g;


    model.traverse(el => {
      if (el.isMesh) {
        if (el.isMesh) {
          if (isJointAnimation) {
            if (!el.originGeometry) el.originGeometry = el.geometry.clone();
            g = el.originGeometry;
          } else g = el.geometry.clone().applyMatrix4(el.matrixWorld);
          g.computeBoundingBox();
          const instancedMesh = new InstancedMesh(g, el.material, 0);
          if (isJointAnimation) instancedMesh.from = el;
          instancedMesh.castShadow = true;
          instancedMesh.receiveShadow = true;
          instancedGroup.add(instancedMesh);

          instancedMesh.name = el.name;
          el.instance = instancedMesh;
          instancedMesh.target = el;
        }
      }
    });


    wMatrix.decompose(this.position, this.quaternion, this.scale);

    this.instance = instancedGroup;
    instancedGroup.instancCount = 0;
    // instancedGroup.instancCount
    instancedGroup.instanceMatrix = [];

    return this.instance;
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
    // const instance = sourceNode.getInstance2();
    const instance = sourceNode.getInstance();
    this.instance = instance;

    const matrix = ObjectUtils.utilsGetMatrix4ByTransform(data.position, data.rotation, data.scale);
    ObjectUtils.utilsArrayAddNode(instance.instanceMatrix, matrix);
    this.proxyGroup = this.createProxyGroup(matrix);
    // matrix.proxyGroup = this.proxyGroup;

    this.proxyGroup.boxLocal = sourceNode.model.boxLocal;
    this.boxLocal = sourceNode.boxLocal;

    if (this.model) this.model.removeFromParent(); // 删除非实例化内容
    this.model = this.proxyGroup;
    this.proxyGroup.instancId = instance.instancCount;

    instance.instancCount++;

    // this.updateInstance2();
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

    if (validMatrix.length === 0) {
      instance.visible = false;
      return;
    } 
    instance.visible = true;

    instance.traverse(el => {
      if (!el.isInstancedMesh) return;
      el.instanceMatrix = new InstancedBufferAttribute(new Float32Array(validLength * 16), 16);
      el.count = validLength;
      for (let i = 0; i < validLength; i++) {
        validMatrix[i]._instanceId = i;
        if (validMatrix[i].proxyGroup) {
          el.setMatrixAt(i, validMatrix[i].proxyGroup.matrixWorld);
        } else {
          el.setMatrixAt(i, validMatrix[i]);
        }
      }

      // 更新bounding
      // el.computeBoundingBox();
      el.boundingSphere = null;
      // el.computeBoundingSphere();
    });
  }

  updateInstance2() {
      const { instance } = this;
      if (!instance) return;
      if (!this.completed) return;
    
      const validMatrix = instance.instanceMatrix.filter(el => el._visible);
      const validLength = Math.min(1000, validMatrix.length);
    
      instance.traverse(el => {
        if (!el.isInstancedMesh2) return;
    
        // el = new InstancedMesh2(geometry, material, { capacity: count }); 
        // 移除所有现有实例
        el.clearInstances();

        // el._capacity = validLength; // 更新容量
        // el.availabilityArray = new Array(validLength * 2);
        // el.initIndexAttribute();
        // el.initMatricesTexture();
    
        // 重新添加有效实例
        // for (let i = 0; i < validLength; i++) {
        //   const mat = validMatrix[i].proxyGroup
        //     ? validMatrix[i].proxyGroup.matrixWorld
        //     : validMatrix[i];
    
        //   el.addInstance(i, (obj, index) => {
        //     mat.decompose(obj.position, obj.quaternion, obj.scale);
        //   });
        //   // inst.matrix.copy(mat);
        // }

        el.addInstances(validLength, (obj, index) => {
          const mat = validMatrix[index].proxyGroup
            ? validMatrix[index].proxyGroup.matrixWorld
            : validMatrix[index];

            mat.decompose(obj.position, obj.quaternion, obj.scale);

          // obj.position.randomDirection().multiplyScalar((Math.random() * 2 -1) * 200);
          // obj.scale.random().multiplyScalar(Math.random() * 10 + 5);
          // obj.quaternion.random();
        });

        el.computeBVH();
      });
    
  }

  removeFromParent() {
    super.removeFromParent();
    // 实例移除
    if (this.instance && this.proxyGroup) {
      this.instance.instancCount--;
      ObjectUtils.utilsArrayRemoveNode(this.instance.instanceMatrix, this.proxyGroup.matrix);
      // this.updateInstance2();
      this.updateInstance();
    }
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
    matrix.proxyGroup = proxyGroup;
    proxyGroup.matrix._visible = true;
    matrix.decompose(proxyGroup.position, proxyGroup.quaternion, proxyGroup.scale);
    // this.bindEvent(proxyGroup);

    // event
    proxyGroup.addEventListener(_transformEvent.type, () => {
      // this.updateInstance2();
      this.updateInstance();

      if (this.isIndustrialModelNode) {
        this.dispatchEvent(_updateDraftPointsEvent)
      }
    });
    proxyGroup.userData = this.userData;

    const scope = this;
    Object.defineProperty(proxyGroup, 'visible', {
      set(value) {
        let needsUpdate = true;
        if (this._visible === undefined || this._visible === value) {
          needsUpdate = false;
        }
        this._visible = value;
        this.matrix._visible = value;

        if (needsUpdate)
          // scope.updateInstance2();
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
      }

      // if (this.isIndustrialModelNode && !this.instance && this.moveType !== 9) {
      //   if (this.moveType !== 7) {
      //     if (this.moveType !== 10 && this.moveType !== 8 && this.moveType !== 4)
      //       this.model.rotation.y = -Math.PI / 2;
      //     else 
      //       this.model.rotation.y = Math.PI / 2;
      //     this.model.updateMatrixWorld(true);
      //   } else {
      //     this.model.rotation.y = Math.PI / 2;
      //     this.model.rotation.x = Math.PI / 2;
      //     this.model.updateMatrixWorld(true);
      //   }
      // }

      // // ME治具碰撞需要
      // if (this.isIndustrialModelNode && this.moveType === 13 && !this.instance) {
      //   this.collisionBox = ObjectUtils.utilsGetBoxLocalEX(this, false, false, o => o.name === `3DGeom-119`);
      // }

      // ObjectUtils.utilsSetBoxLocal(this);

      // if (this.isIndustrialModelNode) {
      //   this.model.boxLocal = this.boxLocal;
      // }
      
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
