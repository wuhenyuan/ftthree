import { Mesh, MeshStandardMaterial, Vector3, InstancedBufferAttribute, Matrix4 } from 'three';
import { BaseUtils, ObjectUtils } from '../utils';
import { _transformEvent } from '../events';

export const MovingRules = {
  LR: [2, 3, 5, 6, 7, 13],
  LRFB: [0, 9, 14]
};

/*
 * 工业规则
 */
export default class IndustrialRules {
  constructor(app) {
    this.app = app;
    this.rules = {
      // 皮带线侧边桌
      0: {
        // 吸附目标
        hits: [`pPlane1`],
        // 是否跟随旋转
        followRotation: false
      },
      // 刷枪
      2: {
        hits: [`3DGeom-31`, `3DGeom-29`],
        followRotation: true,
        highLights: [`3DGeom-31`, `3DGeom-29`]
      },
      // 典籍电脑
      3: {
        hits: [`3DGeom-31`, `3DGeom-29`],
        followRotation: true,
        highLights: [`3DGeom-31`, `3DGeom-29`],
        left: [],
        right: [7]
      },
      // 跨桥
      5: {
        hits: [`3DGeom-15`],
        highLights: [`3DGeom-15`]
      },
      // 垃圾盒
      6: {
        hits: [`3DGeom-47`, `3DGeom-84`],
        highLights: [`3DGeom-47`, `3DGeom-84`],
        followRotation: true,
      },
      // 离子风扇
      7: {
        hits: [`3DGeom-31`, `3DGeom-29`],
        followRotation: true,
        highLights: [`3DGeom-31`, `3DGeom-29`],
        left: [3],
        right: []
      },
       // 镊子
      9: {
        hits: [`3DGeom-62`],
        followRotation: true,
        highLights: [`3DGeom-62`],
      },
      // ME治具设备
      13: {
        hits: [`3DGeom-46`, `3DGeom-83`],
        highLights: [`3DGeom-46`, `3DGeom-83`],
        followRotation: true,
        // 是否正向
        forward: true
      },
      // NG螺丝盒
      14: {
        hits: [`3DGeom-58`],
        highLights: [`3DGeom-58`],
        followRotation: true
      }
    };

    this.currRule = {
      moveType: null, // 移动类型
      hits: null, // 检测对象
      highLights: null, // 高亮对象
      followRotation: null,
      left: null,
      right: null,
      // 是否正向
      forward: true
    };

    this.highLightMaterial = new MeshStandardMaterial({
      color: 0x00ff00,
      emissive: 0x00ff00,
      // depthTest: false
      transparent: true,
      depthWrite: false
    });

    this.maps = {};

    this.highLightMesh = null;
    
    this.highLightColor = '#00ff00';
  }

  checkPositionRules(positionType) {
    const { target } = this;
    const rule = this.rules[this.currRule.moveType];
    if (!target || !rule[positionType] || !rule[positionType].length) {
      return true;
    }

    if (positionType === 'left' && this.target.node.objData?.R?.object) {
      if (rule.left.includes(this.target.node.objData.R.object.moveType)) {
        return false;
      }
    }

    if (positionType === 'right' && this.target.node.objData?.L?.object) {
      if (rule.right.includes(this.target.node.objData.L.object.moveType)) {
        return false;
      }
    }

    return true;
  }

  addOnlyType(hitObject, targetObject, moveType, instanceId) {
    if (!hitObject) return;
    if (!this.maps[`${moveType}_${hitObject.id}`]) {
      this.maps[`${moveType}_${hitObject.id}`] = [];
    }
    ObjectUtils.utilsArrayAddNode(this.maps[`${moveType}_${hitObject.id}`], instanceId);
    
    // const key = BaseUtils.isValid(instanceId) ?  `onlyType_${moveType}`;
    // if (!hitObject[`onlyType_${moveType}`]) {
    //   // eslint-disable-next-line no-param-reassign
    //   hitObject[`onlyType_${moveType}`] = targetObject;
    // }

    // 碰撞对象集合
    if (!hitObject.collisionTargets) {
      // eslint-disable-next-line no-param-reassign
      hitObject.collisionTargets = [];
    }

    if (!BaseUtils.isValid(targetObject.hitInstanceId)) {
      // eslint-disable-next-line no-param-reassign
      targetObject.hitInstanceId = instanceId;
    }

    // 刷枪不处理碰撞
    if (targetObject.moveType !== 2) 
      ObjectUtils.utilsArrayAddNode(hitObject.collisionTargets, targetObject);

    this.updateTempInstancedMesh(hitObject);
  }

  removeOnlyType(hitObject, targetObject, moveType, instanceId) {
    if (!hitObject) return;
    // eslint-disable-next-line no-param-reassign
    ObjectUtils.utilsArrayRemoveNode(this.maps[`${moveType}_${hitObject.id}`], instanceId);
    // this.maps[`${moveType}_${hitObject.id}_${instanceId}`] = null;
    // hitObject[`onlyType_${moveType}`] = null;

    // eslint-disable-next-line no-param-reassign
    targetObject.hitInstanceId = null;

    ObjectUtils.utilsArrayRemoveNode(hitObject.collisionTargets, targetObject);
  }

  checkRules(instanceMesh, instanceId) {
    const flag1 = this.checkPositionRules('left');
    const flag2 = this.checkPositionRules('right');
    let flag3 = true;
    let flag4 = true;
    if (MovingRules.LR.includes(this.target.moveType)) {
      flag3 =
        this.target.node.objData.distance.L !== -1 && this.target.node.objData.distance.R !== -1;
    }

    if (MovingRules.LRFB.includes(this.target.moveType)) {
      flag4 =
        this.target.node.objData.distance.L !== -1 &&
        this.target.node.objData.distance.R !== -1 &&
        this.target.node.objData.distance.F !== -1 &&
        this.target.node.objData.distance.B !== -1;
    }

    let flag5 = true;
    if (instanceMesh && this.maps[`${this.currRule.moveType}_${instanceMesh.id}`]) {
      if(this.maps[`${this.currRule.moveType}_${instanceMesh.id}`].includes(instanceId)) flag5 = false;
    }

    return flag1 && flag2 && flag3 && flag4 && flag5;
  }

  addRayCastInclude() {
    if (this.target && this.target.onlyFit) {
      this.currRule.hits = [this.target.onlyFit];
      this.currRule.hits.forEach(el => {
        this.app.raycaster.addInclude(el);
      });
    } else {
      const hits = this.rules[this.currRule.moveType]?.hits || [];
      const hitsObj = [];
      hits.forEach(hit => {
        // const obj = this.app.scene.getObjectByName(hit);
        const objs = ObjectUtils.utilsGetObjects(this.app.scene, o => o.name === hit);

        objs.forEach(obj => {
          if (obj) {
            // if (obj[`onlyType_${this.currRule.moveType}`]) return;
            if (!obj.isTempInstancedMesh) {
              this.app.raycaster.addInclude(obj);

              ObjectUtils.utilsArrayAddNode(hitsObj, obj);
            }
            
          }
        });
      });

      this.currRule.hits = hitsObj;
    }

    this.getRulerRayCastInclude();
  }

  addHighLights() {
    // if (this.currRule.highLights) return;
    this.resetHighLights();
    if (this.target && this.target.onlyFit) {
      this.currRule.highLights = [this.target.onlyFit];
      this.currRule.highLights.forEach(obj => {
        // const obj2 = this.getTempInstancedMesh(obj);
        this.setHighLights(obj);
      });
    } else {
      const highLights = this.rules[this.currRule.moveType]?.highLights || [];

      if (highLights.length) {
        const highLightObjs = [];
        highLights.forEach(el => {
          // const obj = this.app.scene.getObjectByName(el);
          const objs = ObjectUtils.utilsGetObjects(this.app.scene, o => o.name === el);

          objs.forEach(obj => {
            if (obj) {
              // const obj2 = this.getTempInstancedMesh(obj);
              // if (this.maps[`${this.currRule.moveType}_${obj.id}_${instanceId}`])
              // if (obj[`onlyType_${this.currRule.moveType}`]) return;
              ObjectUtils.utilsArrayAddNode(highLightObjs, obj);
              this.setHighLights(obj);
            }
          });
        });

        this.currRule.highLights = highLightObjs;
      }
    }
  }

  getTempInstancedMesh(obj) {
    if (!obj.isInstancedMesh) return obj;
    if (!obj.tempInstancedMesh) {
      obj.tempInstancedMesh = obj.clone();
      obj.tempInstancedMesh.isTempInstancedMesh = true;
      obj.tempInstancedMesh.renderOrder = 999999999;
    }

    obj.tempInstancedMesh.instanceMatrix = obj.instanceMatrix.clone();

    this.app.scene.add(obj.tempInstancedMesh);

    return obj.tempInstancedMesh;
  }

  updateTempInstancedMesh(obj) {
    if (!this.currRule.moveType) return;
    if (obj.tempInstancedMesh) {
      const values = this.maps[`${this.currRule.moveType}_${obj.id}`];
      if (values && values.length) {
        // obj.tempInstancedMesh.instanceMatrix = obj.instanceMatrix
        this.filterInstanceMatrix(obj, values);
      }
    }
  }

  filterInstanceMatrix(instanceMesh, values) {
    // const newInstanceMatrix = new InstancedBufferAttribute(new Float32Array(instanceMesh.count * 16), 16);
    let newIndex = 0;
    const matrix4s = []; 
    const targetInstanceMesh = instanceMesh.tempInstancedMesh;
  
    for (let i = 0; i < instanceMesh.count; i++) {
      if (!values.includes(i) || this.target && this.target.hitInstanceId === i) {
        const matrix = new Matrix4();
        instanceMesh.getMatrixAt(i, matrix);
        matrix4s.push(matrix);
        // matrix.toArray(newInstanceMatrix.array, newIndex * 16);
        newIndex++;
      }
    }

    const newInstanceMatrix = new InstancedBufferAttribute(new Float32Array(newIndex * 16), 16);
    newInstanceMatrix.count = newIndex;
    targetInstanceMesh.instanceMatrix = newInstanceMatrix;
    for (let i = 0; i < newIndex; i++) {
      targetInstanceMesh.setMatrixAt(i, matrix4s[i]);
    }
  }

  setHighLights(obj) {
    if (obj.material) {
      // if (!obj._originalMaterial) {
      //   obj._originalMaterial = obj.material;
      // }
      // if (!obj.material._tempIndustrialMaterial) {
      //   obj.material._tempIndustrialMaterial = obj.material.clone();
      //   obj.material._tempIndustrialMaterial.emissive.set(this.highLightColor);
      //   obj.material._tempIndustrialMaterial.color.set(this.highLightColor);
      // }
      // obj.material = obj.material._tempIndustrialMaterial;
      const tempInstancedMesh = this.getTempInstancedMesh(obj);
      tempInstancedMesh.material = this.highLightMaterial;

      this.updateTempInstancedMesh(obj);
      // obj.material.opacity = 0.95;
      // obj.material.transparent = true;
      // obj.material.needsUpdate = true;
    }
  }

  // 添加标注射线目标
  getRulerRayCastInclude() {
    const objs = [];
    this.app.objectManger.modelLayer.children.forEach(o => {
      if (this.getRulerTest(o)) {
        objs.push(o);
      }
    });
    objs.forEach(obj => {
      this.app.raycaster.addInclude(obj);
    });
  }

  get target() {
    return this.app.industrialModelInputManager.target;
  }

  getRulerTest(o) {
    if (this.currRule.moveType === 0) {
      return (
        o.isIndustrialModelNode && o.moveType === this.currRule.moveType && o !== this.target.node
      );
    }
    if (
      MovingRules.LR.includes(this.currRule.moveType) ||
      MovingRules.LRFB.includes(this.currRule.moveType)
    ) {
      return (
        o.isIndustrialModelNode && o.moveType !== this.currRule.moveType && o !== this.target.node
      );
    }
    return false;
  }

  updateForward(position, object) {
    if (!object.node.proxyGroup) return;
    // 处理朝向问题
    // if (this.target.moveType === 13) {
    if (object.moveType !== 0) {
      this.target.isForward = object.isForward;
    } else {
      const cen = object.node.proxyGroup.boxLocal
      .clone()
      .applyMatrix4(object.node.proxyGroup.matrixWorld)
      .getCenter();
    if (position[2] < cen.z) this.target.isForward = false;
    else this.target.isForward = true;
    }
    
    // }
  }

  followRotation(target, normal) {
    if (this.currRule.followRotation) {
      let _normal = normal;
      if (this.target.moveType === 13 || this.target.moveType === 14 || this.target.moveType === 9 || this.target.moveType === 6) {
        if (this.target.isForward) {
          _normal = [0, 0, 1];
        } else {
          _normal = [0, 0, -1];
        }
      }
      target.node.proxyGroup.lookAt(
        target.node.proxyGroup.position.clone().addScaledVector(new Vector3().fromArray(_normal), 1)
      );
      target.node.proxyGroup.updateMatrixWorld(true);
      target.node.proxyGroup.dispatchEvent(_transformEvent);
    }
  }

  execute(moveType, addRayCast = true, addHighLight = true) {
    if (!this.rules[moveType]) {
      console.warn(`无效类型！`);
      return;
    }
    this.currRule.moveType = Number(moveType);
    this.currRule.followRotation = this.rules[moveType].followRotation;
    if (addRayCast) this.addRayCastInclude();
    if (addHighLight) this.addHighLights();
  }

  resetHighLights() {
    if (this.currRule && this.currRule.highLights) {
      this.currRule.highLights.forEach(el => {
        // if (el.material && el._originalMaterial) {
        //   el.material = el._originalMaterial;
        // }
        if (el.tempInstancedMesh) {
          el.tempInstancedMesh.material.dispose();
          el.tempInstancedMesh.geometry.dispose();
          el.tempInstancedMesh.removeFromParent();
        }

        // el.material.transparent = false;
        // el.material.needsUpdate = true;
      });
    }
  }

  reset() {
    this.resetHighLights();
    this.currRule.highLights = null;
    this.currRule.hits = null;
    this.currRule.moveType = null;

    this.tempMeshs = [];
  }
}
