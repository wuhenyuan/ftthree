import { Mesh, Vector3 } from 'three';
import { ObjectUtils } from '../utils';
import { _transformEvent } from '../events';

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
      // 典籍电脑
      3: {
        hits: [`3DGeom-31`, `3DGeom-29`],
        followRotation: true,
        highLights: [`3DGeom-31`, `3DGeom-29`]
      }
    };

    this.currRule = {
      moveType: null,  // 移动类型
      hits: null,  // 检测对象
      highLights: null,  // 高亮对象
      followRotation: null
    };

    this.highLightColor = '#00ff00';
    // this.tempMeshs = [];
  }

  addRayCastInclude() {
    // if (this.currRule.hits) return;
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
    if (this.currRule.highLights) return;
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
  }

  get target() {
    return this.app.industrialModelInputManager.target;
  }

  getRulerTest(o) {
    if (this.currRule.moveType === 0) {
      return o.isIndustrialModelNode && o.moveType === this.currRule.moveType && o !== this.target;
    }
    if (this.currRule.moveType === 3) {
      return o.isIndustrialModelNode && o.moveType !== this.currRule.moveType && o !== this.target;
    }
    return false;
  }

  followRotation(target, normal) {
    if (this.currRule.followRotation) {
      target.node.proxyGroup.lookAt(target.node.proxyGroup.position.clone().addScaledVector(new Vector3().fromArray(normal), 1));
      target.node.proxyGroup.updateMatrixWorld(true);
      target.node.proxyGroup.dispatchEvent(_transformEvent);
    }
  }

  execute(moveType, addRayCast = true, addHighLight = true) {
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
