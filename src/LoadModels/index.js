/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-05-27 15:47:10
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-10-09 10:20:48
 */
import {
  Group,
  CubeTextureLoader,
  LinearFilter,
  AnimationMixer,
  Clock,
  RGBAFormat,
  Sprite
} from 'three';
import GlbLayer from '../LoadService/glbLayer';
import { bloom } from '../Postprocessing/bloom';

class LoadModels {
  constructor(viewer) {
    const { scene, animationManager, renderer, animationId } = viewer;
    this.renderer = renderer;
    this.glbLayer = new GlbLayer(this.renderer);
    this.modelGroupsObj = {};
    this.scene = scene;
    this.animationManager = animationManager;
    this.animationId = animationId;
  }

  addModelGroup(name) {
    const modelGroup = new Group();
    modelGroup.name = name;
    this.scene.add(modelGroup);
    this.modelGroupsObj[name] = modelGroup;
  }

  addGltfModel(url, key, config, themeName, callbackFn) {
    const { envmapUrl } = config;
    // eslint-disable-next-line no-param-reassign
    let cubeTexture;
    if (envmapUrl.length > 0) cubeTexture = new CubeTextureLoader().load(envmapUrl);
    this.glbLayer.addGltfModel(url, key, null, (model, animation) => {
      const child = model;
      child.userData.config = config;
      this.modelGroupsObj[themeName].add(child);
      this.addModelConfig(child, cubeTexture);
      this.uvMapAnimation(child);
      this.modelAnimation(child, animation);
      if (callbackFn instanceof Function) {
        callbackFn(child, animation);
      }
    });
  }

  addModelConfig(model, cubeTexture) {
    const { position, rotate, scale, isBloom, bloomList } = model.userData.config;
    const pos = position || [0, 0, 0];
    model.position.set(...pos);
    if (rotate) {
      model.rotateX(rotate[0]);
      model.rotateY(rotate[1]);
      model.rotateZ(rotate[2]);
    }
    const curscale = scale || [1, 1, 1];
    model.scale.set(...curscale);
    if (isBloom) {
      if (bloomList.length > 0) {
        for (let i = 0; i < bloomList.length; i++) {
          bloom(this.scene, bloomList[i]);
        }
      } else {
        bloom(this.scene, model.name);
      }
    }
    this.setDeptAndShadow(model.userData.config, model, cubeTexture);
  }

  setDeptAndShadow(config, mesh, cubeTexture) {
    const {
      opacity,
      transparent,
      castShadow,
      receiveShadow,
      depthTestState,
      depthWrite,
      alphaTest,
      envMapIntensity,
      renderOrder
    } = config;
    const currMesh = mesh;
    if (currMesh.isMesh) {
      currMesh.userData.config = config;
      currMesh.material.opacity = opacity || 1.0;
      currMesh.material.transparent = transparent || false;
      currMesh.renderOrder = renderOrder || 0;
      // 手动加个Uuid
      if (!currMesh.uuid) {
        currMesh.uuid = this.createUuid();
      }
      if (castShadow) currMesh.castShadow = castShadow;
      if (receiveShadow) currMesh.receiveShadow = receiveShadow;
      currMesh.material.depthWrite = depthWrite || true;
      currMesh.material.depthTest = depthTestState || true;
      currMesh.material.alphaTest = alphaTest || 0;
      if (cubeTexture) {
        // const cubeTexture = new THREE.CubeTextureLoader().load(envmapUrl);
        // eslint-disable-next-line no-param-reassign
        cubeTexture.magFilter = LinearFilter;
        // eslint-disable-next-line no-param-reassign
        cubeTexture.minFilter = LinearFilter;
        currMesh.material.envMapIntensity = envMapIntensity;
        currMesh.material.envMap = cubeTexture;
      }
      currMesh.material.needsUpdate = true;
    } else {
      currMesh.children.map(item => {
        return this.setDeptAndShadow(config, item, cubeTexture);
      });
    }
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
    const mesh = model.children.filter(child => {
      return child.name === name;
    })[0];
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
    const { config } = temp.userData;
    if (config.animation === undefined) return;
    if (config.animation.isOpen === undefined) return;
    const { speed, isOpen } = temp.userData.config.animation;
    if (animations.length <= 0) return;
    temp.animations = animations;
    temp.startAnimation = () => this.toggleAnimation(true, temp);
    temp.stopAnimation = () => this.toggleAnimation(false, temp);
    temp.reStart = newSpeed => this.reStart(newSpeed, temp);
    const mixer = new AnimationMixer(temp);
    mixer.speedScale = speed || 1.0;
    mixer.clipAction(animations[0]).play();
    const clock = new Clock();
    this.animationManager.regist(`${temp.name}_animation`, () => {
      const t = clock.getDelta();
      mixer.update(t);
    });
    if (isOpen === false) this.toggleAnimation(false, temp);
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
      cancelAnimationFrame(this.animationId);
    };

    // 递归释放物体下的 几何体 和 材质
    const removeObj = obj => {
      // let arr = obj.children.filter(x => x);
      // arr.forEach(item => {
      //   if (item.children.length) {
      //     removeObj(item);
      //   } else {
      //     clearCache(item);
      //     item.clear();
      //     obj.remove(item);
      //   }
      // });
      // obj.clear();
      // arr = null;
      if (obj instanceof Group) {
        obj.traverse(child => {
          if (child.isMesh || child instanceof Sprite) {
            clearCache(child);
            child.clear();
            obj.remove(child);
          }
        });
        obj.clear();
      }
    };

    // 移除 group
    removeObj(group);
  }
}

export default LoadModels;
