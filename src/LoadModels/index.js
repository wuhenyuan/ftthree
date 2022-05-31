/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-05-27 15:47:10
 * @LastEditors: xjh
 * @LastEditTime: 2022-05-30 17:53:05
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';

class LoadModels {
  constructor(viewer) {
    const { scene, animationManager } = viewer;
    this.dracoLoader = new DRACOLoader();
    this.gltfLoader = new GLTFLoader();
    this.modelGroupsObj = {};
    this.scene = scene;
    this.animationManager = animationManager;
    this.initLoader();
  }

  initLoader() {
    const workerUrl = `./draco/`;
    this.dracoLoader.setDecoderPath(workerUrl);
    this.dracoLoader.setDecoderConfig({ type: 'js' });
    this.dracoLoader.preload();
    this.gltfLoader.setDRACOLoader(this.dracoLoader);
  }

  addModelGroup(name) {
    const modelGroup = new THREE.Group();
    modelGroup.name = name;
    this.scene.add(modelGroup);
    this.modelGroupsObj[name] = modelGroup;
  }

  addGltfModel(url, key, config, themeName) {
    this.gltfLoader.load(url, obj => {
      const { scene, animations } = obj;
      scene.name = key;
      scene.userData.config = config;
      this.modelGroupsObj[themeName].add(scene);
      this.addModelConfig(scene);
      this.uvMapAnimation(scene);
      // 模型动画注册
      this.modelAnimation(scene, animations);
    });
  }

  addModelConfig(model) {
    const { position, rotate, scale } = model.userData.config;
    const pos = position || [0, 0, 0];
    model.position.set(...pos);
    if (rotate) {
      model.rotateX(rotate[0]);
      model.rotateY(rotate[1]);
      model.rotateZ(rotate[2]);
    }
    const curscale = scale || [1, 1, 1];
    model.scale.set(...curscale);
    this.setDeptAndShadow(model.userData.config, model);
  }

  setDeptAndShadow(config, mesh) {
    const {
      opacity,
      transparent,
      castShadow,
      receiveShadow,
      depthTestState,
      depthWrite,
      alphaTest
    } = config;
    const currMesh = mesh;
    if (currMesh.isMesh) {
      currMesh.userData.config = config;
      currMesh.material.opacity = opacity || 1.0;
      currMesh.material.transparent = transparent || false;
      if (castShadow) currMesh.castShadow = castShadow;
      if (receiveShadow) currMesh.receiveShadow = receiveShadow;
      currMesh.material.depthWrite = depthWrite || true;
      currMesh.material.depthTest = depthTestState || true;
      currMesh.material.alphaTest = alphaTest || 0;
    } else {
      currMesh.children.map(item => {
        return this.setDeptAndShadow(config, item);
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
    if (animations.length <= 0) return;
    const mixer = new THREE.AnimationMixer(model);
    mixer.clipAction(animations[0]).play();
    this.animationManager.regist(`${model.name}_animation`, () => {
      mixer.update(0.1);
    });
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
}

export default LoadModels;
