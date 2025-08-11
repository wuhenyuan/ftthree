/* eslint-disable no-param-reassign */
import {
  Vector3,
  AnimationMixer,
  LoopRepeat,
  Group,
  InstancedMesh,
  Matrix4,
  InstancedBufferAttribute,
  BufferGeometry,
  BufferAttribute
} from 'three';
import { InstancedMesh2 } from '@three.ez/instanced-mesh';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils';
import BaseNode from './BaseNode';
import { AnimationType } from '../../enum';
import { ObjectUtils, BaseUtils } from '../../utils';
import { _transformEvent, _updateDraftPointsEvent } from '../../events';
import DomNode from './dom/DomNode';
import IdleTaskScheduler from '../../utils/IdleTaskScheduler';

const _v3 = new Vector3(1, 1, 1);
// const mtl = new MeshStandardMaterial({ wireframe: false, vertexColors: true });
export const materialCache = {};

// let instances = [];
// let _accuIndex = 0;

// // window.instances = instances;

// const _scheduler = new IdleTaskScheduler(500, 10, 1); // 帧调度器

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

    // this._scheduler = new IdleTaskScheduler(3000); // 帧调度器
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

  // getInstance2() {
  //   const { model } = this;
  //   if (this.instance) {
  //     return this.instance;
  //   }
  //   const instancedGroup = new Group();
  //   instancedGroup.isInstancedGroup = true;

  //   // const isJointAnimation = this.animationType === AnimationType.Joint;
  //   const isJointAnimation = false; // 引用模型都按飞动画处理

  //   const wMatrix = this.matrix.clone();
  //   new Matrix4().decompose(this.position, this.quaternion, this.scale);
  //   this.updateMatrixWorld(true);
  //   let g;

  //   model.updateMatrixWorld(true);

  //   const mergeObj = {};
  //   const mtlObj = {};
  //   model.traverse(el => {
  //     if (el.isMesh) {
  //       if (isJointAnimation) {
  //         if (!el.originGeometry) el.originGeometry = el.geometry.clone();
  //         g = el.originGeometry;
  //       } else g = el.geometry.clone().applyMatrix4(el.matrixWorld);
  //       g.computeBoundingBox();

  //       // 删除所有uv1
  //       g.deleteAttribute(`uv1`);
  //       g.deleteAttribute(`uv2`);

  //       if (!mergeObj[el.material.id]) mergeObj[el.material.id] = [];
  //       mergeObj[el.material.id].push(g);
  //       this.getInstance2Material(el.material);
  //       mtlObj[el.material.id] = el.material;
  //     }
  //   });

  //   const geometries = new Map();
  //   // 同材质先合并
  //   Object.keys(mergeObj).forEach(key => {
  //     let geo;
  //     if (mergeObj[key].length > 1) {
  //       geo = mergeGeometries(mergeObj[key]);
  //     } else {
  //       // eslint-disable-next-line prefer-destructuring
  //       geo = mergeObj[key][0];
  //     }

  //     const colorBuffer = ObjectUtils.utilsGetVertexColor(geo, mtlObj[key].color);
  //     if (colorBuffer) {
  //       geo.setAttribute(`color`, new BufferAttribute(colorBuffer, 3));
  //     }

  //     const material = this.getInstance2Material(mtlObj[key]);
  //     if (mtlObj[key]._hasMap()) {
  //       geometries.set(material, [geo]);
  //     } else if (geometries.has(material)) {
  //       geometries.get(material).push(geo);
  //     } else {
  //       geometries.set(material, [geo]);
  //     }

  //     // 没有贴图手动移除 避免合并失败
  //     if (!mtlObj[key]._hasMap()) {
  //       geo.deleteAttribute(`uv`);
  //     }

  //     // if (geo.hasAttribute('uv')) {
  //     //   geometries.push(geo);
  //     //   materials.push( this.getInstance2Material(mtlObj[key]) );
  //     // } else {
  //     //   geometries2.push(geo);
  //     //   materials2.push( this.getInstance2Material(mtlObj[key]) );
  //     // }

  //     // if (LodGenerator.enabled) {
  //     //   LodGenerator.init().then(() => {
  //     //     LodGenerator._createLod({ geometry: geo }, mtlObj[key].color.getStyle()).then(res => {
  //     //       currCount++;
  //     //       const { data } = res;
  //     //       this.createLodGeometry(data, geo);

  //     //       // end
  //     //       if (currCount === count) {
  //     //         if (geometries.instancedMesh) {
  //     //           this.addInstancedMesh2Lod(geometries.instancedMesh, geometries, materials);
  //     //         }

  //     //         if (geometries2.instancedMesh) {
  //     //           this.addInstancedMesh2Lod(geometries2.instancedMesh, geometries2, materials2);
  //     //         }

  //     //         // 释放内存
  //     //         mergeObj = null;
  //     //         mtlObj = null;
  //     //         materials = null;
  //     //         geometries = null;
  //     //         materials2 = null;
  //     //         geometries2 = null;
  //     //       }
  //     //     });
  //     //   });
  //     // }
  //   });

  //   geometries.forEach((geos, material) => {
  //     const mergeGeo = mergeGeometries(geos, false);
  //     material.vertexColors = true;
  //     material.color.set(0xffffff);

  //     const instancedMesh = new InstancedMesh2(mergeGeo, material, {
  //       capacity: 1,
  //       renderer: this.renderer
  //     });

  //     instancedMesh.castShadow = true;
  //     instancedMesh.receiveShadow = true;

  //     if (!instancedMesh.geometry.boundingBox) {
  //       instancedMesh.geometry.computeBoundingBox();
  //     }

  //     instancedMesh.geometry.boundingBox.getSize(_v3);
  //     const max = Math.max(_v3.x, _v3.y, _v3.z);
  //     instancedMesh.geometry._maxSize = max;
  //     if (max < 1.0) {
  //       const minMax = 0.1;
  //       const maxMax = 1.0;
  //       const minDist = 15;
  //       const maxDist = 60;
  //       const clampedMax = Math.max(minMax, Math.min(max, maxMax));
  //       const t = (clampedMax - minMax) / (maxMax - minMax);
  //       const distance = minDist + (maxDist - minDist) * t;
  //       instancedMesh.maxVisibleDistance = distance;
  //     }
  //     instancedGroup.add(instancedMesh);
  //   });

  //   wMatrix.decompose(this.position, this.quaternion, this.scale);

  //   this.instance = instancedGroup;
  //   instancedGroup.instancCount = 0;
  //   instancedGroup.instanceMatrix = [];

  //   return this.instance;
  // }

  // 设置最大显示距离
  set maxVisibleDistance(value) {
    if (!BaseUtils.isNumber(value)) return;
    this._maxVisibleDistance = value;
    this.instance.traverse(el => {
      if (el.isInstancedMesh2) {
        el.maxVisibleDistance = value;
      }
    });
  }

  get maxVisibleDistance() {
    return this._maxVisibleDistance || 0;
  }

  getInstance2() {
    const { model } = this;
    if (this.instance) {
      return this.instance;
    }
    const instancedGroup = new Group();
    instancedGroup.isInstancedGroup = true;

    const wMatrix = this.matrix.clone();
    new Matrix4().decompose(this.position, this.quaternion, this.scale);
    this.updateMatrixWorld(true);

    model.updateMatrixWorld(true);

    instancedGroup.originalScene = model.originalScene || model;

    let allDistance = 0;
    let i = 0;
    model.traverse(el => {
      if (el.isMesh) {
        // const g = el.geometry.clone().applyMatrix4(el.matrixWorld);
        const g = el.geometry;
        // g.computeBoundingBox();
        const instancedMesh = new InstancedMesh2(g, el.material, {
          capacity: 1,
          renderer: this.renderer
        });

        // el.matrixWorld.decompose(
        //   instancedMesh.position,
        //   instancedMesh.quaternion,
        //   instancedMesh.scale
        // );

        // instancedMesh.updateMatrixWorld(true);

        // if (instancedMesh.material.map) {
        //   instancedMesh.material.mapAsync = instancedMesh.map;
        //   instancedMesh.material.map = null;
        // }

        // instancedMesh.raycastOnlyFrustum = true;

        instancedMesh.castShadow = true;
        instancedMesh.receiveShadow = true;

        if (!instancedMesh.geometry.boundingBox) {
          instancedMesh.geometry.computeBoundingBox();
        }

        instancedMesh.geometry.boundingBox.getSize(_v3);
        const max = Math.max(_v3.x, _v3.y, _v3.z);
        instancedMesh.geometry._maxSize = max;
        if (max < 1.0) {
          const minMax = 0.1;
          const maxMax = 1.0;
          const minDist = 15;
          const maxDist = 60;
          const clampedMax = Math.max(minMax, Math.min(max, maxMax));
          const t = (clampedMax - minMax) / (maxMax - minMax);
          const distance = minDist + (maxDist - minDist) * t;
          instancedMesh.maxVisibleDistance = distance;

          allDistance += distance;
          i++;
        }
        instancedGroup.add(instancedMesh);
      }
    });

    if (allDistance) this._maxVisibleDistance = allDistance / i;
    else this._maxVisibleDistance = Infinity;
    wMatrix.decompose(this.position, this.quaternion, this.scale);

    this.instance = instancedGroup;
    instancedGroup.instancCount = 0;
    instancedGroup.instanceMatrix = [];

    this.instance.visible = false;
    // if (_accuIndex < 10) {
    //   _accuIndex += 1;
    //   this.instance._accuIndex = _accuIndex;
    //   if (_accuIndex) {
    //     // _accuIndex === 1
    //     _scheduler.addTask(() => {
    //       this.renderer.compileAsync(this.instance, this.camera, this.scene).then(() => {
    //         this.instance.visible = true;
    //       });
    //     });
    //   }
    // }

    // if (this._maxVisibleDistance < 16) {
    //   this.instance._accuIndex = 1;
    //   _scheduler.addTask(() => {
    //       this.renderer.compileAsync(this.instance, this.camera, this.scene).then(() => {
    //         // this.instance.visible = true;

    //         this.renderer = null;
    //         this.camera = null;
    //         this.scene = null;
    //       });
    //   });
    // } else {
      
      // setTimeout(() => {
      //   this.renderer.compileAsync(this.instance, this.camera, this.scene).then(() => {
      //     // this.instance.visible = true;

      //     this.renderer = null;
      //     this.camera = null;
      //     this.scene = null;
      //   });
      // }, 50);
    // }
    this.dispatchEvent({ type: 'createInstance2End'});

    return this.instance;
  }

  getInstance2Material(material) {
    if (material._hasMap()) {
      return material.clone();
    }
    const key = `${material.metalness.toFixed(1)} _ ${material.roughness.toFixed(1)} _ ${
      material.side
    } _ ${material.transparent} _ ${material.opacity.toFixed(1)}`;
    if (!materialCache[key]) {
      materialCache[key] = material.clone();
      return materialCache[key];
    }
    return materialCache[key];
  }

  createLodGeometry(lodData, originalGeometry) {
    if (!originalGeometry.lodGeometries) originalGeometry.lodGeometries = [];
    for (let i = 0; i < lodData.geometries.length; i++) {
      const geoData = lodData.geometries[i];
      const geometry = new BufferGeometry();
      if (geoData.position)
        geometry.setAttribute(
          `position`,
          new BufferAttribute(geoData.position.array, geoData.position.itemSize)
        );
      if (geoData.normal)
        geometry.setAttribute(
          `normal`,
          new BufferAttribute(geoData.normal.array, geoData.normal.itemSize)
        );
      if (geoData.uv)
        geometry.setAttribute(`uv`, new BufferAttribute(geoData.uv.array, geoData.uv.itemSize));

      if (geoData.color)
        geometry.setAttribute(
          `color`,
          new BufferAttribute(geoData.color.array, geoData.color.itemSize)
        );
      geometry.setIndex(new BufferAttribute(geoData.index.array, geoData.index.itemSize));
      geometry.addGroup(0, geoData.index.array.length, 0);
      originalGeometry.lodGeometries.push(geometry);
    }
  }

  // addInstancedMesh2Lod(instancedMesh2, geometries, materials) {
  //   const lodLevel = geometries[0].lodGeometries.length;

  //   let loddLeveGeometries = {};

  //   const levelDistance = 200; //
  //   for (let i = 0; i < lodLevel; i++) {
  //     loddLeveGeometries[i] = [];
  //     const cloneMaterials = [];
  //     for (let j = 0; j < geometries.length; j++) {
  //       const geometry = geometries[j].lodGeometries[i];
  //       loddLeveGeometries[i].push(geometry);
  //       geometries[j].lodGeometries[i] = null; // 释放内存
  //       cloneMaterials.push(materials[j]);
  //     }

  //     const mergeGeo = mergeGeometries(loddLeveGeometries[i], false);

  //     instancedMesh2.addLOD(mergeGeo, mtl.clone(), levelDistance * (i + 1));
  //   }

  //   this.updateInstance2();

  //   loddLeveGeometries = null; // 释放内存
  // }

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
    let instance;

    if (this.isIndustrialModelNode && this.industrialModelMergeEnabled) {
      instance = sourceNode.getInstance2();
    } else {
      instance = sourceNode.getInstance();
    }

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

    if (this.isIndustrialModelNode && this.industrialModelMergeEnabled) {
      this.updateInstance2(matrix);
    } else {
      this.updateInstance();
    }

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
      if (!el.isInstancedMesh || el.InstancedMesh2) return;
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

  updateInstance2(matrix) {
    const { instance } = this;
    if (!instance) return;
    if (!this.sceneInitialized) return;

    const validMatrixVisible = instance.instanceMatrix.filter(el => el._visible);
    const validMatrix = instance.instanceMatrix;
    const validLength = Math.min(1000, validMatrix.length);

    if (validMatrixVisible.length === 0) {
      instance.visible = false;
    } else {
      // instance.visible = true;
      // setTimeout(() => {
      //   this.renderer.compileAsync(instance, this.camera, this.scene).then(() => {
      //     this.instance.visible = true;
      //     this.renderer = null;
      //     this.camera = null;
      //     this.scene = null;
      //   });
      // }, 100);
    }

    // app.objects.intsanceLayer.visible = false;

    instance.traverse(el => {
      if (!el.isInstancedMesh2) return;

      if (matrix) {
        el.addInstances(1, (obj, index) => {
          const mat = matrix.proxyGroup ? matrix.proxyGroup.matrixWorld : matrix;
          mat.decompose(obj.position, obj.quaternion, obj.scale);
          if (instance.visible && validMatrixVisible.length > 0) {
            this.setInstance2Visibility(index, matrix._visible);
          }
        });
      } else {
        // 移除所有现有实例
        el.clearInstances();
        el.addInstances(validLength, (obj, index) => {
          const mat = validMatrix[index].proxyGroup
            ? validMatrix[index].proxyGroup.matrixWorld
            : validMatrix[index];

          mat.decompose(obj.position, obj.quaternion, obj.scale);
          if (instance.visible && validMatrixVisible.length > 0) {
            this.setInstance2Visibility(index, validMatrix[index]._visible);
          }
        });
      }

      setTimeout(() => {
        el.computeBVH();
        el.computeBoundingSphere();
        el.computeBoundingBox();
      });
    });
  }

  // 设置实例化2物体的可见性
  setInstance2Visibility(id, visible) {
    if (!this.sceneInitialized) return;
    const { instance } = this;
    if (!instance) return;

    if (!instance._signScheduled && visible && !instance.visible) {
      instance._signScheduled = true;
      // this._scheduler.addTask(() => {
        // setTimeout(() => {
          instance.visible = true;
          // instances.push(instance);
        // }, 100);
      // });

      // this._scheduler.setOnComplete(() => {
      //   // console.log(`Complete`);
      //   instances.forEach(el => {
      //     el._signScheduled = null;
      //   });
      //   instances = [];
      // });

      // this.renderer.compileAsync(instance, this.camera, this.scene).then(() => {
      //   instance.visible = true;

      //   this.renderer = null;
      //   this.camera = null;
      //   this.scene = null;
      // });
    }

    // instance.visible = true;
    // this.renderer.compileAsync(instance, this.camera, this.scene);

    instance.traverse(el => {
      if (!el.isInstancedMesh2) return;
      if (el.availabilityArray[id * 2] !== visible) {
        el.setVisibilityAt(id, visible);
      }
    });
  }

  // 设置实例化2物体的矩阵
  setInstance2Matrix(id, matrix) {
    if (!this.sceneInitialized) return;
    const { instance } = this;
    if (!instance) return;

    instance.traverse(el => {
      if (!el.isInstancedMesh2) return;
      el.setMatrixAt(id, matrix);
    });
  }

  // 移除instance2实例
  removeInstances2(id) {
    if (!this.sceneInitialized) return;
    const { instance } = this;
    if (!instance) return;
    instance.traverse(el => {
      if (!el.isInstancedMesh2) return;
      el.removeInstances(id);
    });
  }

  removeFromParent() {
    super.removeFromParent();
    // 实例移除
    if (this.instance && this.proxyGroup) {
      this.instance.instancCount--;
      ObjectUtils.utilsArrayRemoveNode(this.instance.instanceMatrix, this.proxyGroup.matrix);
      if (this.isIndustrialModelNode && this.industrialModelMergeEnabled) {
        // this.updateInstance2();
        this.removeInstances2(this.proxyGroup.instancId);
      } else {
        this.updateInstance();
      }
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
      if (this.isIndustrialModelNode && this.industrialModelMergeEnabled) {
        // this.updateInstance2();
        this.setInstance2Matrix(proxyGroup.instancId, proxyGroup.matrix);
      } else {
        this.updateInstance();
      }

      if (this.isIndustrialModelNode) {
        this.dispatchEvent(_updateDraftPointsEvent);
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

        if (needsUpdate) {
          if (scope.isIndustrialModelNode && scope.industrialModelMergeEnabled) {
            // scope.updateInstance2();
            scope.setInstance2Visibility(proxyGroup.instancId, this._visible);
          } else {
            scope.updateInstance();
          }
        }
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
