/*
 * @Description:
 * @Autor: xjh
 * @Date: 2023-02-27 17:20:16
 * @LastEditors: xjh
 * @LastEditTime: 2023-05-12 11:37:21
 */
import { AnimationMixer, Clock } from 'three';
import { bloom } from '../Postprocessing/bloom';
import Ocean from '../Entity/Plane/ocean';
import RoadNet from '../Entity/Other/roadNet';
import ReceiveMaterial from './recoverMaterial';
import { utilsFloatEqual, utilsDegToRad } from '../Util/threeObject';

class ReceiveModel {
  constructor(opts) {
    this.opts = { ...opts };
    this.viewer = this.opts.viewer;
    this.scene = this.viewer.scene;
    this.renderer = this.viewer.renderer;
    this.receiveMaterial = new ReceiveMaterial({ viewer: this.viewer });
  }

  loadModelConfig(target, jsonData) {
    const arrJsonData = this.treeToArr(jsonData.children);
    this.setMeshProperty(target, jsonData);
    this.saveBIData(target, jsonData);
    target.traverse(childNode => {
      const child = childNode;
      const childJsonData = arrJsonData.find(item => item.name === child.name);
      if (!childJsonData) return;
      this.setMeshProperty(child, childJsonData);
      if (child.material) {
        const materialConfig = jsonData.material[child.material.name];
        switch (materialConfig.materialType) {
          case 'Water': {
            const {
              waterColor,
              sunColor,
              alpha,
              flowSpeed,
              highly,
              direction,
              distortionScale,
              size
            } = materialConfig;
            const ocean = new Ocean(this.viewer, {
              texture: 1024, // 反射分辨率
              alpha, // 透明度
              sunColor: this.convertColorForm(sunColor), // 太阳光颜色
              waterColor: this.convertColorForm(waterColor), // 水面颜色
              distortionScale, // 波浪深度
              size, // 波浪密度
              encoding: true, // 是否开启RGB模式（如开启gamma，则需true。否则false。开启后期通道需设置为false）
              highly, // 水面高度
              flowSpeed, // 水流速度
              direction,
              sunDirection: [0.5, 0.8, 0.5]
            });
            const oceanMesh = ocean.mesh;
            oceanMesh.rotation.x = 0;
            oceanMesh.updateMatrixWorld(true);
            oceanMesh.geometry.dispose();
            child.material = ocean.material;
            break;
          }
          case 'RoadNet': {
            const ml = new RoadNet(materialConfig);
            child.material = ml;
            break;
          }

          default:
            this.receiveMaterial.loadMaterial(child.material, materialConfig, target);
            break;
        }
      }
    });
  }

  saveBIData(target, BIData) {
    if (BIData) {
      target.BIData = BIData;
      this.bindBIIndex(target, BIData.index);
    } else console.warn('缺失BIData');
  }

  bindAnimation(model, animations, animationManager) {
    const temp = model;
    const clock = new Clock();
    temp.animations = animations;
    if (animations.length <= 0) return;
    const mixer = new AnimationMixer(temp);
    const actions = [];
    animations.forEach(aniam => {
      const action = mixer.clipAction(aniam);
      action.startAt(0);
      action.play();
      actions.push(action);
    });
    animationManager.regist(`${temp.name}_animation`, () => {
      const t = clock.getDelta();
      mixer.update(t);
    });
  }

  bindBIIndex(entity, BIIndex) {
    if (BIIndex) entity.BIIndex = BIIndex;
  }

  convertColorForm(color) {
    if (color.startsWith('#') || color.startsWith('rgba')) {
      return color;
    }
    return `#${color}`;
  }

  treeToArr(treeData, result = [], { childrenName = 'children' } = {}) {
    treeData.forEach(treeItem => {
      result.push(treeItem);
      if (treeItem[childrenName]) {
        this.treeToArr(treeItem[childrenName], result);
        // eslint-disable-next-line no-param-reassign
        delete treeItem[childrenName];
      }
    });
    return result;
  }

  setMeshProperty(target, jsonData) {
    Object.keys(jsonData).map(propObj => {
      const temp = {
        prop: propObj,
        value: jsonData[propObj]
      };
      this.setNodeProperty(target, temp);
    });
  }

  // BI监听单独的数据修改
  setNodeProperty(target, jsonData) {
    const { prop, value } = jsonData;
    switch (prop) {
      case 'castShadow':
      case 'receiveShadow':
        target[prop] = value;
        break;
      case 'position':
      case 'scale':
        this.setTransform(target, prop, value);
        break;
      case 'rotation':
        this.setRotation(target, prop, value);
        break;
      case 'isBloom':
        if (value) bloom(this.scene, target.name);
        // this.editor.setBloom(target, value);
        break;
      case 'renderOrder':
        target.renderOrder = value;
        break;
      default:
        break;
    }
  }

  setTransform(object, type, val) {
    if (this.judgeFloatEqual(object[type], val)) return;
    object[type].set(...val);
    object.updateMatrixWorld(true);
  }

  judgeFloatEqual(object, array) {
    if (
      utilsFloatEqual(object.x, array[0]) &&
      utilsFloatEqual(object.y, array[1]) &&
      utilsFloatEqual(object.z, array[2])
    )
      return true;

    return false;
  }

  setRotation(obj, type, val) {
    this.setTransform(obj, type, [
      utilsDegToRad(val[0]),
      utilsDegToRad(val[1]),
      utilsDegToRad(val[2])
    ]);
  }
}

export default ReceiveModel;
