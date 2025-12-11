import { UniformsLib } from 'three';
import SceneModelSwitcher from './SceneModelSwitcher';
import { ObjectUtils } from '../utils';
/**
 * 场景内容切换
 *
 * SceneSwitcher            // 主控：负责整体场景切换逻辑（统一入口）
 *  ├─ SceneModelSwitcher   // 负责模型加载/卸载/替换
 *
 */
export default class SceneSwitcher {
  constructor(app) {
    this.app = app;
    this.modelSwitcher = new SceneModelSwitcher(this);
    // 实例化节点缓存
    this.cacheNode = {};
    // 加载缓存
    this.cacheLoader = {
      parkScene: {},
      floorScene: {}
    };
    this.commonFloorSceneCacheNode = []; // 公共缓存节点
    this.lastFloorSceneCacheNode = null; // 旧的楼层场景node缓存
    this.isParkScene = true; // 是否园区场景
    this.running = false;
  }

  /**
   * 切换多个模块（统一入口）
   *
   * @param {object} profile - 各模块的配置
   * @param {Function} profile.loading - 进度条
   * @param {boolean} isParkScene - 是否切换到园区场景.
   * @param {boolean} storeyId - 楼层id
   */
  async switchScene(profile, isParkScene) {
    this.running = true;

    const tasks = [];

    // 获取当前时间
    const now = new Date();

    // 使用toLocaleTimeString方法获取时分秒（这会根据你的系统语言设置自动格式化）
    const timeString = now.toLocaleTimeString();

    // 打印当前时分秒
    console.log(`当前时间：${timeString}`);
    // this.app.scene.environmentIntensity = profile.environment.envMap.environmentIntensity;
    // this.app.initEnvironment(profile.environment.envMap);


    const appEnabled = this.app.enabled;
    this.app.enabled = false;
    this.app.inputManager.enabled = false;

    // 是否园区场景
    this.isParkScene = isParkScene;

    this.app.sceneInitializing = true;
    this.loading = true;
    this.commonFloorSceneCacheNode = [];

    // 兼容切换关卡移除释放内存与内存管理冲突问题
    this.app.objectManger.modelLayer._skipDisposeGeommetry = this.loading;
    this.app.objectManger.layer._skipDisposeGeommetry = this.loading;

    this.reserveCacahe();
    this.clear();

    if (profile?.environment?.lights) {
      this.app.initLights(profile.environment.lights);
    }

    if (profile.environment.envMap) {
      this.app.initEnvironment(profile.environment.envMap);
    }

    if (profile?.environment?.camera) {
      this.app.updateCamera(profile.environment.camera);
      this.app.camera.near = profile.environment.camera.viewDistanceMin || this.app.camera.near;
      this.app.camera.far = profile.environment.camera.viewDistanceMax || this.app.camera.far;

      if (Array.isArray(profile.environment.camera.position[0])) {
        // eslint-disable-next-line prefer-destructuring
        this.app.camera.position = profile.environment.camera.position[0];
      }

      if (Array.isArray(profile.environment.camera.target[0])) {
        // eslint-disable-next-line prefer-destructuring
        this.app.camera.target = profile.environment.camera.target[0];
      }
    }



    if (profile.models || profile.layers || profile.group || profile.industrialUnits) {
      tasks.push(
        this.modelSwitcher.load(
          profile.models
            // .concat(industrialModel)
            .concat(profile.group)
            .concat(profile.industrialUnits)
            .concat(profile.twinRunner)
            .concat(profile.icons)
            .concat(profile.layers)
            .concat(profile.effects)
            .concat(profile.spaceEffect || [])
            .concat(profile.particle),
          profile.loading
        )
      );
    }

    await Promise.all(tasks);

    this.app.sceneInitializing = false;
    this.loading = false;
    this.app.objectManger.modelLayer._skipDisposeGeommetry = this.loading;
    this.app.objectManger.layer._skipDisposeGeommetry = this.loading;
    this.app.events.emitSceneInitializedEvent();

    this.app.enabled = appEnabled;
    this.app.inputManager.enabled = false;
  
    this.app.events.emitSceneLoadingEvent(1, true);

    setTimeout(() => {
      this.app.memoryManager.cleraThreeFileCache();
    }, 1000);
    
    const t = Date.now();
    // 清除不重复治具
    if (
      !this.isParkScene &&
      this.lastFloorSceneCacheNode &&
      Object.keys(this.lastFloorSceneCacheNode).length
    ) {
      const currCacheNode = this.app.properties.get('cacheNode');
      const dbCache = this.app.indexdb.getCache();
      const loaderCache = this.app.loaderManager._cache;
      Object.keys(this.lastFloorSceneCacheNode).forEach(url => {
        if (!this.commonFloorSceneCacheNode.includes(url)) {
          // 释放内存
          currCacheNode[url].resetInstancedGroup();
          ObjectUtils.utilsDisposeNode(currCacheNode[url]);
          // if (currCacheNode[url].instance) ObjectUtils.utilsDisposeNode(currCacheNode[url].instance);
          delete currCacheNode[url];

          const newUrl = url.split('|useWorker')[0];
          if (dbCache.has(newUrl)) {
            this.app.indexdb.revokeObjectURL(dbCache.get(newUrl));
            dbCache.delete(newUrl);
          }
          

          if (loaderCache.has(newUrl)) {
            loaderCache.get(newUrl).then(result => {
              ObjectUtils.utilsDisposeNode(result.scene);
              loaderCache.delete(newUrl);
            });
          }
        }
      });
    }

    this.running = false;

    console.log(`时间1`, Date.now() - t);
    console.log('时间2',Date.now() - now);
  }

  // 处理需要保留的缓存
  reserveCacahe() {
    const currCacheNode = this.app.properties.get('cacheNode');
    // 存储园区实例缓存
    if (!this.isParkScene) {
      // 切楼层
      if (!this.cacheNode.parkScene) {
        this.cacheNode.parkScene = currCacheNode;
        this.cacheLoader.parkScene = {
          db: new Map(this.app.indexdb.getCache()),
          loader: new Map(this.app.loaderManager._cache)
        };
      }

      // Object.keys(currCacheNode).forEach(key => {
      //   currCacheNode[key]._skipDisposeGeommetry = true;
      //   currCacheNode[key].removeFromParent();
      //    currCacheNode[key]._skipDisposeGeommetry = false;
      //   if (currCacheNode[key].instance) {
      //     currCacheNode[key].instance._skipDisposeGeommetry = true;
      //     currCacheNode[key].instance.removeFromParent();
      //     currCacheNode[key].instance._skipDisposeGeommetry = false;
      //   }
      // });

      // this.app.properties.remove('cacheNode');
      this.app.properties.set('cacheNode', this.cacheNode.floorScene);
      this.lastFloorSceneCacheNode = { ...this.cacheNode.floorScene };

      if (this.cacheLoader.floorScene.db) this.app.indexdb.setCache(this.cacheLoader.floorScene.db);
      if (this.cacheLoader.floorScene.loader)
        this.app.loaderManager.setCache(this.cacheLoader.floorScene.loader);
    } else {
      // 切园区
      if (this.cacheNode.floorScene && Object.keys(this.cacheNode.floorScene).length) {
        this.lastFloorSceneCacheNode = this.cacheNode.floorScene;
      }
      this.cacheNode.floorScene = currCacheNode;

      Object.keys(currCacheNode).forEach(key => {
        if (currCacheNode[key].instance) {
          currCacheNode[key].resetInstancedGroup();
          currCacheNode[key].instance._signalUpdate = false;
        }
      })

      this.cacheLoader.floorScene.db = new Map(this.app.indexdb.getCache());
      this.cacheLoader.floorScene.loader = new Map(this.app.loaderManager._cache);
      this.app.properties.set('cacheNode', this.cacheNode.parkScene);

      if (this.cacheLoader.parkScene.loader)
        this.app.indexdb.setCache(this.cacheLoader.parkScene.db);
      if (this.cacheLoader.parkScene.loader)
        this.app.loaderManager.setCache(this.cacheLoader.parkScene.loader);
    }

    Object.keys(currCacheNode).forEach(key => {
      currCacheNode[key]._skipDisposeGeommetry = true;
      currCacheNode[key].removeFromParent();
      currCacheNode[key]._skipDisposeGeommetry = false;
      if (currCacheNode[key].instance) {
        currCacheNode[key].instance._skipDisposeGeommetry = true;
        currCacheNode[key].instance.removeFromParent();
        currCacheNode[key].instance._skipDisposeGeommetry = false;
      }
    });
  }

  clearBlobCache() {}

  getCacheNode(url) {
    const currCacheNode = this.app.properties.get('cacheNode');
    if (!this.isParkScene && this.loading && this.lastFloorSceneCacheNode) {
      if (this.lastFloorSceneCacheNode[url]) {
        // 记录使用的缓存节点
        ObjectUtils.utilsArrayAddNode(this.commonFloorSceneCacheNode, url);
      }
    }
    return currCacheNode;
  }

  clear() {
    // model
    console.time();
    this.removeChildren(this.app.objectManger.modelLayer);

    this.removeChildren(this.app.objectManger.layer);

    this.removeChildren(this.app.objectManger.groupLayer);

    // instanced mesh
    this.app.objectManger.intsanceLayer.clear();
    // if (!isParkScene) {
    //   this.app.objectManger.intsanceLayer.clear();
    // } else {
    //   ObjectUtils.utilsDisposeMesh(this.app.objectManger.intsanceLayer);
    // }

    this.removeChildren(this.app.objectManger.twinIconLayer);

    this.removeChildren(this.app.objectManger.twinPanelIconLayer);

    this.removeChildren(this.app.objectManger.twinRunnerLayer);

    // light
    this.removeChildren(this.app.objectManger.lightLayer);

    // entityLayer
    this.removeChildren(this.app.objectManger.entityLayer);

    // spaceEffectLayer
    this.removeChildren(this.app.objectManger.spaceEffectLayer);

    // iconLayer
    this.removeChildren(this.app.objectManger.iconLayer);

    // 删除实例缓存
    // this.app.properties.remove('cacheNode');

    // 删除loadermanager缓存
    // this.app.loaderManager.dispose();

    console.timeEnd();
  }

  removeChildren(object) {
    const children = object.children.slice(0);
    children.forEach(el => {
      if (el.userData.__pId !== undefined) this.app.objectManger.remove(el.userData.__pId);
    });
    object.clear();
  }

  /**
   * 模型内容切换
   *
   * @param {Array} models-模型数据
   * @param {boolean} deep- - 释放深度切换 true会清楚缓存
   * @param models
   * @param deep
   */
  switchModels(models, deep = false) {
    this.modelSwitcher.load(models, deep);
  }
}



function extractIndustrialGroup(arr) {
  const extracted = [];
  let writeIndex = 0;

  for (let i = 0; i < arr.length; i++) {
    const obj = arr[i];
    if (obj.type === 'industrialGroup') {
      extracted.push(obj);
    } else {
      arr[writeIndex++] = obj;
    }
  }

  // 截断旧数组（删除所有 industrialGroup）
  arr.length = writeIndex;

  return extracted;
}