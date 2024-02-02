/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-05-27 15:47:10
 * @LastEditors: cy
 * @LastEditTime: 2023-11-21 10:18:12
 */
import {
  Group,
  CubeTextureLoader,
  LinearFilter,
  AnimationMixer,
  Clock,
  RGBAFormat,
  Sprite,
  Cache,
  sRGBEncoding,
  LoopRepeat,
  LoopOnce
} from 'three';
import ReceiveModel from '../RecoverBIConfig/recoverModel';
import GlbLayer from '../LoadService/glbLayer';
import FbxLayer from '../LoadService/fbxLayer';
import { bloom } from '../Postprocessing/bloom';

class LoadModels {
  constructor(viewer) {
    const { scene, animationManager, renderer, animationId } = viewer;
    this.renderer = renderer;
    this.glbLayer = new GlbLayer(this.renderer);
    this.fbxLayer = new FbxLayer(this.renderer);
    this.modelGroupsObj = {};
    this.scene = scene;
    this.animationManager = animationManager;
    this.animationId = animationId;
    this.receiveModel = new ReceiveModel({ viewer });
  }

  addModelGroup(name) {
    const modelGroup = new Group();
    modelGroup.name = name;
    this.scene.add(modelGroup);
    this.modelGroupsObj[name] = modelGroup;
  }

  addGltfModel(url, key, config, themeName, callbackFn, type) {
    const { envmapUrl } = config;
    // eslint-disable-next-line no-param-reassign
    let cubeTexture;
    if (envmapUrl && envmapUrl.length > 0) cubeTexture = new CubeTextureLoader().load(envmapUrl);
    this.glbLayer.addGltfModel(url, key, null, (model, animation) => {
      const child = model;
      child.userData.config = config;
      this.modelGroupsObj[themeName].add(child);
      if (type === 'BI') {
        this.receiveModel.loadModelConfig(child, config);
        this.receiveModel.bindAnimation(child, animation, this.animationManager);
        if (callbackFn instanceof Function) {
          callbackFn(child, animation);
        }
        return;
      }
      this.modelAnimation(child, animation);
      this.addModelConfig(child, cubeTexture);
      this.uvMapAnimation(child);
      if (callbackFn instanceof Function) {
        callbackFn(child, animation);
      }
    });
  }

  addFbxModel(url, key, config, themeName, callbackFn) {
    const { envmapUrl } = config;
    // eslint-disable-next-line no-param-reassign
    let cubeTexture;
    if (envmapUrl && envmapUrl.length > 0) cubeTexture = new CubeTextureLoader().load(envmapUrl);
    this.fbxLayer.addFBXModel(url, key, null, (model, animation) => {
      const child = model;
      child.userData.config = config;
      this.modelGroupsObj[themeName].add(child);
      // if (type === 'BI') {
      //   this.receiveModel.loadModelConfig(child, config);
      //   this.receiveModel.bindAnimation(child, animation, this.animationManager);
      //   if (callbackFn instanceof Function) {
      //     callbackFn(child, animation);
      //   }
      //   return;
      // }
      this.modelAnimation(child, animation);
      this.addModelConfig(child, cubeTexture);
      this.uvMapAnimation(child);
      if (callbackFn instanceof Function) {
        callbackFn(child);
      }
    });
  }

  addModelConfig(model, cubeTexture) {
    const { position, rotate, scale, isBloom, bloomList, visible = true } = model.userData.config;
    const pos = position || [0, 0, 0];
    model.position.set(...pos);
    // eslint-disable-next-line no-param-reassign
    model.userData.oldPos = model.position.clone(); //  模型动画（例如楼层拆分等）
    if (rotate) {
      model.rotateX(rotate[0]);
      model.rotateY(rotate[1]);
      model.rotateZ(rotate[2]);
    }
    const curscale = scale || [1, 1, 1];
    model.scale.set(...curscale);
    // eslint-disable-next-line no-param-reassign
    model.visible = visible;
    if (isBloom) {
      if (bloomList.length > 0) {
        for (let i = 0; i < bloomList.length; i++) {
          bloom(this.scene, bloomList[i]);
        }
      } else {
        bloom(this.scene, model.name);
      }
    }
    // this.setDeptAndShadow(model.userData.config, model, cubeTexture);
    const { config } = model.userData; // 减少查询
    model.traverse(child => {
      if (child.isMesh) {
        // eslint-disable-next-line no-param-reassign
        child.userData.config = config;
        this.setDeptAndShadow(config, child, cubeTexture);
      }
    });
  }

  // 设置阴影，不受isChange参数的影响
  setDeptAndShadow(config, mesh, cubeTexture) {
    const {
      opacity = 1,
      transparent = false,
      castShadow = false,
      receiveShadow = false,
      depthTestState = true,
      depthWrite = true,
      alphaTest = 0,
      envMapIntensity = 1,
      renderOrder = 0,
      isChange = false
    } = config;
    const currMesh = mesh;
    if (isChange) {
      currMesh.material.format = RGBAFormat;
      currMesh.material.encoding = sRGBEncoding;
      currMesh.userData.config = config;
      currMesh.userData.oldPos = currMesh.position.clone(); //  模型动画（例如楼层拆分等）
      currMesh.material.opacity = opacity || 1.0;
      currMesh.material.transparent = transparent || false;
      currMesh.renderOrder = renderOrder || 0;
      currMesh.material.depthWrite = depthWrite || true;
      currMesh.material.depthTest = depthTestState || true;
      if (transparent) currMesh.material.alphaTest = alphaTest || 0;
      currMesh.material.needsUpdate = true;
      if (cubeTexture) {
        const texture = cubeTexture;
        // eslint-disable-next-line no-param-reassign
        texture.magFilter = LinearFilter;
        // eslint-disable-next-line no-param-reassign
        texture.minFilter = LinearFilter;
        texture.encoding = sRGBEncoding;
        currMesh.material.envMap = texture;
      }
      currMesh.material.envMapIntensity = envMapIntensity || 1;
    }
    currMesh.castShadow = castShadow;
    currMesh.receiveShadow = receiveShadow;
    // else {
    //   currMesh.children.map(item => {
    //     return this.setDeptAndShadow(config, item, cubeTexture);
    //   });
    // }
  }

  uvMapAnimation(model) {
    const { uvMap, key } = model.userData.config;
    if (uvMap) {
      if (Array.isArray(uvMap)) {
        uvMap.forEach(item => {
          this.bindAnimationManager(item, model, key);
        });
      } else {
        this.bindAnimationManager(uvMap, model, key);
      }
    }
  }

  bindAnimationManager(item, model, key) {
    const { name, offset } = item;
    // const mesh = model.children.filter(child => {
    //   return child.name === name;
    // })[0];
    const mesh = model.getObjectByName(name);
    this.animationManager.regist(
      ''.concat(`Update_uvMap_${key}_${name}`),
      LoadModels.uvMapOnRender.bind(this, mesh, offset)
    );
  }

  static uvMapOnRender(model, offset) {
    const mesh = model;
    if (!mesh || !mesh.material.map) return;
    mesh.material.map.offset.x += offset.x;
    mesh.material.map.offset.y += offset.y;
  }

  modelAnimation(model, animations) {
    const temp = model;
    temp.animations = animations;
    if (animations.length <= 0) return;
    let { animation } = temp.userData.config;
    if (!animation) animation = {};
    const { isOpen, startTime, isLoop = true } = animation;
    if (!isOpen) return;
    temp.startAnimation = () => this.toggleAnimation(true, temp);
    temp.stopAnimation = () => this.toggleAnimation(false, temp);
    temp.reStart = newSpeed => this.reStart(newSpeed, temp);
    const mixer = new AnimationMixer(temp);
    const actions = [];
    animations.forEach(aniam => {
      const action = mixer.clipAction(aniam);
      action.loop = isLoop ? LoopRepeat : LoopOnce; // 动画重复次数，是重复循环还是一次
      action.startAt(startTime || 0);
      action.play();
      actions.push(action);
    });
    temp.animationObj = {
      mixer,
      actions
    };
    const clock = new Clock();
    this.animationManager.regist(`${temp.name}_animation`, () => {
      const t = clock.getDelta();
      mixer.update(t);
    });
  }

  reStart(newSpeed, model) {
    this.animationManager.unload(`${model.name}_animation`);
    const mixer = new AnimationMixer(model);
    mixer.timeScale = newSpeed;
    mixer.clipAction(model.animations[0]).play();
    const clock = new Clock();
    this.animationManager.regist(`${model.name}_animation`, () => {
      const t = clock.getDelta();
      mixer.update(t);
    });
  }

  toggleAnimation(isOpen, model) {
    if (!isOpen) {
      this.animationManager.pause(`${model.name}_animation`);
    } else {
      this.animationManager.resume(`${model.name}_animation`);
    }
  }

  setModelStateByTween(themeName, progress, isShow) {
    this.modelGroupsObj[themeName].children.map(model => {
      this.recursionModel(model, progress, isShow);
      return model;
    });
  }

  recursionModel(model, progress, isShow) {
    const currMesh = model;
    if (currMesh.isMesh) {
      if (isShow && progress === 1) {
        const { transparent } = currMesh.userData.config;
        currMesh.material.transparent = transparent;
        currMesh.material.opacity = 1;
      } else {
        currMesh.material.transparent = true;
        currMesh.material.format = RGBAFormat;
        currMesh.material.opacity = 1 - progress;
      }
    } else {
      if (progress > 0.98) {
        currMesh.visible = isShow;
      }
      currMesh.children.map(item => {
        return this.recursionModel(item, progress, isShow);
      });
    }
  }

  createUuid() {
    const S4 = () => {
      return ((1 + Math.random()) * 0x10000 || 0).toString(16).substring(1);
    };
    return `${S4() + S4()}-${S4()}-${S4()}-${S4()}-${S4()}${S4()}${S4()}`;
  }

  clearGroup(group) {
    // 释放 几何体 和 材质
    const clearCache = item => {
      item.geometry.dispose();
      // eslint-disable-next-line no-restricted-syntax
      for (const key in item.material) {
        if (key !== 'envMap' && item.material[key] && item.material[key].isTexture) {
          item.material[key].dispose();
        }
      }
      item.material.dispose();
    };

    // 递归释放物体下的 几何体 和 材质
    const removeObj = obj => {
      if (obj instanceof Group) {
        obj.traverse(child => {
          if (child.isMesh || child instanceof Sprite) {
            clearCache(child);
            child.clear();
            obj.remove(child);
          }
        });
        obj.clear();
        cancelAnimationFrame(this.animationId);
        Cache.clear();
        console.log(this.renderer.info);
      }
    };
    // 移除 group
    removeObj(group);
  }
}

export default LoadModels;
