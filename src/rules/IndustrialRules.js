/* eslint-disable default-case */
/* eslint-disable no-undef */
import { MeshStandardMaterial, Vector3, InstancedBufferAttribute, Matrix4 } from 'three';
import { BaseUtils, ObjectUtils, MathTool } from '../utils';
import { _transformEvent } from '../events';
import { MoveType } from './viewer/OriginSettingViewer';
import { DirectY, ContraryY } from '../constants';
import { AdsorptionDir } from './viewer/AdsorptionSetting';

export const MovingRules = {
  LR: [2, 3, 4, 5, 6, 7, 13, 15],
  LRFB: [0, 1, 8, 9, 10, 11, 14]
};

/*
 * 工业规则
 */
export default class IndustrialRules {
  constructor(app) {
    this.app = app;
    // this.rules = {
    //   // 皮带线侧边桌
    //   0: {
    //     // 吸附目标
    //     hits: [`pPlane1`],
    //     // 是否跟随旋转
    //     followRotation: false
    //   },
    //   // 棉签
    //   1: {
    //     hits: [`3DGeom-46`, `3DGeom-83`],
    //     highLights: [`3DGeom-46`, `3DGeom-83`],
    //     followRotation: true,
    //     left: [],
    //     right: [13]
    //   },
    //   // 刷枪
    //   2: {
    //     hits: [`3DGeom-31`, `3DGeom-29`],
    //     followRotation: true,
    //     highLights: [`3DGeom-31`, `3DGeom-29`]
    //   },
    //   // 典籍电脑
    //   3: {
    //     hits: [`3DGeom-31`, `3DGeom-29`],
    //     followRotation: true,
    //     highLights: [`3DGeom-31`, `3DGeom-29`],
    //     left: [],
    //     right: [7]
    //   },
    //   // 电动起
    //   4: {
    //     hits: [`3DGeom-47`, `3DGeom-84`],
    //     followRotation: true,
    //     highLights: [`3DGeom-47`, `3DGeom-84`],
    //     left: [6],
    //     right: []
    //   },
    //   // 跨桥
    //   5: {
    //     hits: [`3DGeom-15`],
    //     highLights: [`3DGeom-15`]
    //   },
    //   // 垃圾盒
    //   6: {
    //     hits: [`3DGeom-47`, `3DGeom-84`],
    //     highLights: [`3DGeom-47`, `3DGeom-84`],
    //     followRotation: true,
    //     left: [],
    //     right: [4]
    //   },
    //   // 离子风扇
    //   7: {
    //     hits: [`3DGeom-31`, `3DGeom-29`],
    //     followRotation: true,
    //     highLights: [`3DGeom-31`, `3DGeom-29`],
    //     left: [3],
    //     right: []
    //   },
    //   // 螺丝盒
    //   8: {
    //     hits: [`3DGeom-119`],
    //     followRotation: true,
    //     highLights: [`3DGeom-119`]
    //   },
    //   // 镊子
    //   9: {
    //     hits: [`3DGeom-62`],
    //     followRotation: true,
    //     highLights: [`3DGeom-62`]
    //   },
    //   // 物料放置区
    //   10: {
    //     hits: [`3DGeom-46`, `3DGeom-83`],
    //     highLights: [`3DGeom-46`, `3DGeom-83`],
    //     followRotation: true,
    //     left: [11],
    //     right: []
    //   },
    //   // 小物料盒
    //   11: {
    //     hits: [`3DGeom-46`, `3DGeom-83`],
    //     highLights: [`3DGeom-46`, `3DGeom-83`],
    //     followRotation: true,
    //     left: [13],
    //     right: [10]
    //   },
    //   // ME治具设备
    //   13: {
    //     hits: [`3DGeom-46`, `3DGeom-83`],
    //     highLights: [`3DGeom-46`, `3DGeom-83`],
    //     followRotation: true,
    //     left: [1],
    //     right: [11]
    //   },
    //   // NG螺丝盒
    //   14: {
    //     hits: [`3DGeom-58`],
    //     highLights: [`3DGeom-58`],
    //     followRotation: true
    //   },
    //   // wip放置区
    //   15: {
    //     hits: [`3DGeom-33`],
    //     highLights: [`3DGeom-33`],
    //     multiple: true
    //   }
    // };

    this.updareRules();

    this.currRule = {
      object: null, // 对象
      moveType: null, // 移动类型
      hits: null, // 检测对象
      highLights: null, // 高亮对象
      adsorptionRule: null // 吸附规则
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

  updareRules(
    json = [
      {
        url: `public/models/glb/离子风扇.glb`,
        rotation: [90, 90, 0],
        originRule: {
          // 原点规则
          type: 5,
          position: [0.1291954108156618, 0.17977075352855093, 0.09800000052309703]
        },
        adsorptionRule: [
          // 吸附规则
          {
            name: '3DGeom-29',
            type: 4,
            offset: [0, 0, 0],
            orientation: 4,
            url: '/models/glb/皮带线侧边桌.glb'
          },
          {
            name: '3DGeom-31',
            type: 5,
            offset: [0, 0, 0],
            orientation: 5,
            url: '/models/glb/皮带线侧边桌.glb'
          }
        ],
        moveType: 0
      },
      {
        url: `/models/glb/皮带线侧边桌.glb`,
        rotation: [0, -90, 0],
        originRule: undefined,
        adsorptionRule: undefined,
        moveType: 99
      }
    ]
  ) {
    this.rules = {};
    json.forEach(el => {
      if (!this.rules[el.url]) this.rules[el.url] = {};
      this.rules[el.url] = el;
    });
  }

  // 获取吸附规则
  getAdsorptionData(adsorptionRule, url, name) {
    if (!url || !name) return null;
    const adsorption = adsorptionRule.find(el => el.name === url && el.name === name);

    return adsorption;
  }

  fitToPoint(object, intersectResult) {
    // if (this.rules[object.url]) {
    const { position } = intersectResult;
    // 先处理吸附
    const { adsorptionRule } = this.currRule;
    if (adsorptionRule) {
      const adsorption = this.getAdsorptionData(
        adsorptionRule,
        intersectResult.object?.url,
        intersectResult.instanceMesh?.name
      );
      if (adsorption && this.rules[object.url]) {
        const _axisZ = AdsorptionDir[adsorption.orientation];

        // 设置朝向
        object.node.proxyGroup.lookAt(
          object.node.proxyGroup.position.clone().addScaledVector(_axisZ, 1)
        );
        object.node.proxyGroup.updateMatrixWorld(true);
        object.node.proxyGroup.dispatchEvent(_transformEvent);

        // 设置吸附点
        if (intersectResult.instanceMesh && this.currRule.moveType !== MoveType[`99`]) {
          const boxLocal = intersectResult.instanceMesh.geometry.boundingBox
            .clone()
            .applyMatrix4(intersectResult.object.node.proxyGroup.matrixWorld);
          switch (adsorption.type) {
            case 0:
            case 1:
              position[2] = (boxLocal.min.z + boxLocal.max.z) / 2;
              break;
            case 2:
            case 3:
            case 4:
            case 5:
              position[1] = (boxLocal.min.y + boxLocal.max.y) / 2;
              break;
          }
        }
        if (adsorption.offset) {
          position[0] += adsorption.offset[0];
          position[1] += adsorption.offset[1];
          position[2] += adsorption.offset[2];
        }
      }

      // let origin;
      // if (this.rules[object.url].originRule?.position)
      //   origin = new Vector3().fromArray(this.rules[object.url].originRule.position);
      object.fitToPoint(position, new Vector3());
    } else {
      object.fitToPoint(position);
    }
    // }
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

  addOnlyType(hitMesh, hitObject, targetObject, moveType, instanceId) {
    if (!hitMesh) return;

    if (!this.currRule.multiple) {
      if (!this.maps[`${moveType}_${hitMesh.id}`]) {
        this.maps[`${moveType}_${hitMesh.id}`] = [];
      }
      ObjectUtils.utilsArrayAddNode(this.maps[`${moveType}_${hitMesh.id}`], instanceId);
    }

    // 碰撞对象集合
    if (!hitMesh.collisionTargets) {
      // eslint-disable-next-line no-param-reassign
      hitMesh.collisionTargets = [];
    }

    if (!BaseUtils.isValid(targetObject.hitInstanceId)) {
      // eslint-disable-next-line no-param-reassign
      targetObject.hitInstanceId = instanceId;
    }

    // 刷枪不处理碰撞
    if (targetObject.moveType !== 2)
      ObjectUtils.utilsArrayAddNode(hitMesh.collisionTargets, targetObject);

    this.updateTempInstancedMesh(hitMesh);

    if (hitObject.isIndustrialModel) {
      hitObject.addAttachment(targetObject, hitMesh);
    }

    // eslint-disable-next-line no-param-reassign
    targetObject.hitMesh = hitMesh;
  }

  removeOnlyType(hitMesh, hitObject, targetObject, moveType, instanceId) {
    if (!hitMesh) return;

    if (!this.currRule.multiple) {
      ObjectUtils.utilsArrayRemoveNode(this.maps[`${moveType}_${hitMesh.id}`], instanceId);
    }

    // eslint-disable-next-line no-param-reassign
    targetObject.hitInstanceId = null;

    ObjectUtils.utilsArrayRemoveNode(hitMesh.collisionTargets, targetObject);
  }

  checkRules() {
    // const flag1 = this.checkPositionRules('left');
    // const flag2 = this.checkPositionRules('right');
    let flag3 = true;
    let flag4 = true;
    // 左右边界检测
    if (MoveType[this.target.moveType] === 'LR') {
      flag3 =
        this.target.node.objData.distance.L !== -1 && this.target.node.objData.distance.R !== -1;
    }

    // 左右前后边界检测
    if (MoveType[this.target.moveType] === 'LRFB') {
      flag4 =
        this.target.node.objData.distance.L !== -1 &&
        this.target.node.objData.distance.R !== -1 &&
        this.target.node.objData.distance.F !== -1 &&
        this.target.node.objData.distance.B !== -1;
    }

    return flag3 && flag4;
  }

  addRayCastInclude() {
    if (this.target && this.target.onlyFit) {
      this.currRule.hits = [this.target.onlyFit];
      this.currRule.hits.forEach(el => {
        this.app.raycaster.addInclude(el);
      });

      // 无规则检测所有
      if (!this.rules[this.target.url] || !this.rules[this.target.url].adsorptionRule) {
        this.app.raycaster.removeAllInclude();
      }
    } else {
      const hits = this.currRule.adsorptionRule || [];
      const hitsObj = [];
      hits.forEach(hit => {
        const targetModel = app.objectManger.modelLayer.children.find(
          o => o.userData?.url === hit.url
        );
        if (targetModel) {
          const objs = ObjectUtils.utilsGetObjects(targetModel.instance || targetModel, o => o.name === hit.name);

          objs.forEach(obj => {
            if (obj) {
              if (!obj.isTempInstancedMesh) {
                this.app.raycaster.addInclude(obj);
                ObjectUtils.utilsArrayAddNode(hitsObj, obj);
              }
            }
          });
        }
      });

      this.currRule.hits = hitsObj;
    }
    this.getRulerRayCastInclude();
  }

  addHighLights() {
    this.resetHighLights();

    if (this.target && this.target.onlyFit) {
      // 移动治具只高亮治具对应吸附对象
      this.currRule.highLights = [this.target.onlyFit];
      this.currRule.highLights.forEach(obj => {
        this.setHighLights(obj);
      });
    } else {
      const highLights = this.currRule.adsorptionRule || [];

      if (highLights.length) {
        const highLightObjs = [];
        highLights.forEach(el => {
          const targetModel = app.objectManger.modelLayer.children.find(
            o => o.userData?.url === el.url
          );
          if (targetModel) {
            const objs = ObjectUtils.utilsGetObjects(targetModel.instance || targetModel, o => o.name === el.name);

            objs.forEach(obj => {
              if (obj) {
                ObjectUtils.utilsArrayAddNode(highLightObjs, obj);
                this.setHighLights(obj);
              }
            });
          }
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
    if (this.currRule.moveType === undefined) return;
    if (obj.tempInstancedMesh) {
      const values = this.maps[`${this.currRule.moveType}_${obj.id}`];
      if (values && values.length) {
        this.filterInstanceMatrix(obj, values);
      }
    }
  }

  filterInstanceMatrix(instanceMesh, values) {
    let newIndex = 0;
    const matrix4s = [];
    const targetInstanceMesh = instanceMesh.tempInstancedMesh;

    for (let i = 0; i < instanceMesh.count; i++) {
      if (!values.includes(i) || (this.target && this.target.hitInstanceId === i)) {
        const matrix = new Matrix4();
        instanceMesh.getMatrixAt(i, matrix);
        matrix4s.push(matrix);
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

  // 设置高亮节点
  setHighLights(obj) {
    if (obj.material) {
      const tempInstancedMesh = this.getTempInstancedMesh(obj);
      tempInstancedMesh.material = this.highLightMaterial;
      // this.updateTempInstancedMesh(obj);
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
    // if (MoveType[o.moveType] === MoveType['99']) return null;
    // if (MoveType[o.moveType] === MoveType['99'])
    //   return (
    //     o.isIndustrialModelNode && o.moveType === this.currRule.moveType && o !== this.target.node
    //   );
    if (!this.target.moveType || MoveType[this.target.moveType] === 'FREE') {
      return (
        (MoveType[o.moveType] === 'FREE' || o.moveType === undefined) && o !== this.target.node
      );
    }

    return o.isIndustrialModelNode && o !== this.target.node;
  }

  updateForward(position, object) {
    if (!object.node.proxyGroup) return;
    // 处理朝向问题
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
  }

  followRotation(target, normal) {
    if (this.currRule.followRotation) {
      let _normal = normal;
      if (
        this.target.moveType === 13 ||
        this.target.moveType === 14 ||
        this.target.moveType === 9 ||
        this.target.moveType === 4 ||
        this.target.moveType === 6 ||
        this.target.moveType === 11 ||
        this.target.moveType === 10 ||
        this.target.moveType === 1 ||
        this.target.moveType === 8
      ) {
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

  prepare(object) {
    // 设置旋转
    if (this.rules[object.url]) {
      object.node.model.rotation.set(
        ...MathTool.anglesToRadians(this.rules[object.url].rotation.slice(0, 3))
      );
      object.moveType =
        this.rules[object.url].moveType === undefined ? 99 : this.rules[object.url].moveType;
      object.node.moveType = object.moveType;

      //  // ME治具碰撞需要
      //  if (object.node.isIndustrialModelNode && object.node.moveType === 13 && !object.node.instance) {
      //   this.collisionBox = ObjectUtils.utilsGetBoxLocalEX(this, false, false, o => o.name === `3DGeom-119`);
      // }

      // 重置原点
      if (this.rules[object.url].originRule?.position) {
        const origin = new Vector3().fromArray(this.rules[object.url].originRule.position);
        object.node._resetOriginal(origin);

        // object.node.model.position.set(...this.rules[object.url].originRule.position);
      }
    }

    ObjectUtils.utilsSetBoxLocal(object.node, undefined, undefined, true);

    if (object.node.isIndustrialModelNode) {
      object.node.model.boxLocal = object.node.boxLocal;
    }
  }

  execute(object, addRayCast = true, addHighLight = true) {
    if (!this.rules[object.url]) {
      console.warn(`无效类型！`);
      if (addRayCast) this.addRayCastInclude();
      return;
    }
    this.currRule.object = object;
    this.currRule.moveType = Number(this.rules[object.url].moveType);

    this.currRule.adsorptionRule = this.rules[object.url].adsorptionRule;

    if (addRayCast) this.addRayCastInclude();
    if (addHighLight) this.addHighLights();
  }

  resetHighLights() {
    if (this.currRule && this.currRule.highLights) {
      this.currRule.highLights.forEach(el => {
        if (el.tempInstancedMesh) {
          el.tempInstancedMesh.material.dispose();
          el.tempInstancedMesh.geometry.dispose();
          el.tempInstancedMesh.removeFromParent();
        }
      });
    }
  }

  reset() {
    this.resetHighLights();
    this.currRule.highLights = null;
    this.currRule.hits = null;
    this.currRule.moveType = null;
    this.currRule.followRotation = null;
    this.currRule.multiple = null;

    this.tempMeshs = [];
  }
}
