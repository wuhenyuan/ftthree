import { Mesh, Vector3 } from 'three';
import { BaseUtils, ObjectUtils } from '../utils';
import { _transformEvent } from '../events';

export const MovingRules = {
  LR: [2, 3, 5, 7, 13]
}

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
        highLights: [`3DGeom-31`, `3DGeom-29`],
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
      // 离子风扇
      7: {
        hits: [`3DGeom-31`, `3DGeom-29`],
        followRotation: true,
        highLights: [`3DGeom-31`, `3DGeom-29`],
        left: [3],
        right: []
      },
      // ME治具设备
      13: {
        hits: [`3DGeom-46`, `3DGeom-83`],
        highLights: [`3DGeom-46`, `3DGeom-83`],
        followRotation: true,
        // 是否正向
        forward: true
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
    if (!hitObject[`onlyType_${moveType}`]) {
      // eslint-disable-next-line no-param-reassign
      hitObject[`onlyType_${moveType}`] = targetObject;
    }

    // 碰撞对象集合
    if (!hitObject.collisionTargets) {
      // eslint-disable-next-line no-param-reassign
      hitObject.collisionTargets = [];
    }

    if (!BaseUtils.isValid(targetObject.hitInstanceId)) {
      // eslint-disable-next-line no-param-reassign
      targetObject.hitInstanceId = instanceId;
    }

    ObjectUtils.utilsArrayAddNode(hitObject.collisionTargets, targetObject);
  }

  removeOnlyType(hitObject, targetObject, moveType) {
    if (!hitObject) return;
    // eslint-disable-next-line no-param-reassign
    hitObject[`onlyType_${moveType}`] = null;

    // eslint-disable-next-line no-param-reassign
    targetObject.hitInstanceId = null;

    ObjectUtils.utilsArrayRemoveNode(hitObject.collisionTargets, targetObject);
  }

  checkRules() {
    const flag1 = this.checkPositionRules('left');
    const flag2 = this.checkPositionRules('right');
    let flag3 = true;
    if (MovingRules.LR.includes(this.target.moveType)) {
      flag3 = this.target.node.objData.distance.L !== -1 && this.target.node.objData.distance.R !== -1;
    }
    return flag1 && flag2 && flag3;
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
        const obj = this.app.scene.getObjectByName(hit);

        if (obj) {
          if (obj[`onlyType_${this.currRule.moveType}`]) return;
          this.app.raycaster.addInclude(obj);
        }
        ObjectUtils.utilsArrayAddNode(hitsObj, obj);
      });

      this.currRule.hits = hitsObj;
    }

    this.getRulerRayCastInclude();
  }

  getRuleHits(moveType) {
    const hits = this.rules[moveType]?.hits || [];
    const hitsObj = [];
    hits.forEach(hit => {
      const obj = this.app.scene.getObjectByName(hit);
      if (obj) {
        this.app.raycaster.addInclude(obj);
      }
      ObjectUtils.utilsArrayAddNode(hitsObj, obj);
    });
  }

  addHighLights() {
    // if (this.currRule.highLights) return;
    this.resetHighLights();
    if (this.target && this.target.onlyFit) {
      this.currRule.highLights = [this.target.onlyFit];
      this.currRule.highLights.forEach(obj => {
        this.setHighLights(obj);
      });
    } else {
      const highLights = this.rules[this.currRule.moveType]?.highLights || [];

      if (highLights.length) {
        const highLightObjs = [];
        highLights.forEach(el => {
          const obj = this.app.scene.getObjectByName(el);
          if (obj) {
            if (obj[`onlyType_${this.currRule.moveType}`]) return;
            ObjectUtils.utilsArrayAddNode(highLightObjs, obj);
            this.setHighLights(obj);
          }
        });

        this.currRule.highLights = highLightObjs;
      }
    }
  }

  setHighLights(obj) {
    if (obj.material) {
      if (!obj._originalMaterial) {
        obj._originalMaterial = obj.material;
      }
      if (!obj.material._tempIndustrialMaterial) {
        obj.material._tempIndustrialMaterial = obj.material.clone();
        obj.material._tempIndustrialMaterial.emissive.set(this.highLightColor);
        obj.material._tempIndustrialMaterial.color.set(this.highLightColor);
      }
      obj.material = obj.material._tempIndustrialMaterial;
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

    if (this.target && objs.length) {
      this.target.rulerObjects = objs;
    }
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
      MovingRules.LR.includes(this.currRule.moveType)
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
    const cen = object.node.proxyGroup.boxLocal.clone().applyMatrix4(object.node.proxyGroup.matrixWorld).getCenter();
    if (position[2] < cen.z) this.target.isForward = false;
    else this.target.isForward = true;
    // }
  }

  followRotation(target, normal) {
    if (this.currRule.followRotation) {
      let _normal = normal;
      if (this.target.moveType === 13) {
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
    this.currRule.moveType = moveType;
    this.currRule.followRotation = this.rules[moveType].followRotation;
    if (addRayCast) this.addRayCastInclude();
    if (addHighLight) this.addHighLights();
  }

  resetHighLights() {
    if (this.currRule && this.currRule.highLights) {
      this.currRule.highLights.forEach(el => {
        if (el.material && el._originalMaterial) {
          el.material = el._originalMaterial;
        }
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
