import {
  Group,
  Object3D,
  Mesh,
  MeshStandardMaterial,
  MeshPhysicalMaterial,
  BufferGeometry,
  BufferAttribute,
  FileLoader,
  Color,
  Texture,
  Vector2
} from 'three';
import { WorkerPool } from 'three/examples/jsm/utils/WorkerPool';

import ObjectUtils from './ObjectUtils';

export default class WorkerLoaders {
  // 线程池
  static workerPool = new WorkerPool();

  static workerLimit = 6;

  // worker路径
  static workerSourceURL = '';

  // worker配置参数
  static workerConfig = null;

  // 开关
  static enabled = true;

  // 初始化
  static initialized = false;

  static setWorkerLimit(workerLimit) {
    this.workerPool.setWorkerLimit(workerLimit);

    this.workerLimit = workerLimit;

    return this;
  }

  static init(publicPath) {
    if (this.initialized || !this.enabled) return Promise.resolve(null);
    // 贴图合并

    // this.setWorkerLimit(Math.max(navigator?.hardwareConcurrency - 4, 6) || 6);

    // idb脚本加载
    const idbContent = new FileLoader().loadAsync(
      `${
        publicPath ? `${publicPath}version-test/assets/scene/handmadeLine` : ''
      }/worker/idb.umd.js`
      // `/worker/idb.umd.js`
    );

    const CustomGLTFLoaderContent = new FileLoader().loadAsync(
      `${
        publicPath ? `${publicPath}version-test/assets/scene/handmadeLine` : ''
      }/worker/CustomGLTFLoader.js`
      // `/worker/CustomGLTFLoader.js`
    );

    this.workerPending = Promise.all([
      idbContent,
      CustomGLTFLoaderContent
      // eslint-disable-next-line no-shadow
    ]).then(([idbContent, CustomGLTFLoaderContent]) => {
      // const fn = WorkerLoaders.WORKER.toString();
      const fn = WorkerLoaders.WORKER;

      const body = [
        '/* idbContent */',
        idbContent,
        '/* CustomGLTFLoaderContent */',
        CustomGLTFLoaderContent,
        '/* worker */',
        fn.substring(fn.indexOf('{') + 1, fn.lastIndexOf('}'))
      ].join('\n');

      this.workerSourceURL = URL.createObjectURL(new Blob([body]));

      this.workerPool.setWorkerCreator(() => {
        const worker = new Worker(this.workerSourceURL);

        worker.postMessage({ type: 'init', config: this.workerConfig });
        console.log('create worker');
        return worker;
      });

      this.workerPool.postMessage({ type: 'open', config: this.workerConfig });

      this.initialized = true;
    });

    return this.workerPending;
  }

  static getObjectByType(tyep) {
    let objType = null;
    switch (tyep) {
      case 'Group':
        objType = Group;
        break;
      case 'Object3D':
        objType = Object3D;
        break;
      case 'Mesh':
        objType = Mesh;
        break;
      case 'MeshStandardMaterial':
        objType = MeshStandardMaterial;
        break;
      case 'MeshPhysicalMaterial':
        objType = MeshPhysicalMaterial;
        break;
      case 'BufferGeometry':
        objType = BufferGeometry;
        break;
      case 'BufferAttribute':
        objType = BufferAttribute;
        break;
      default:
        objType = Object3D;
        break;
    }

    return objType;
  }

  static _execute(url, renderer) {
    const lodPending = this.workerPool.postMessage({ type: 'transcode', url }).then(res => {
      const { scene, loader } = res.data;

        if (loader) {
          console.log('Main Loader');
          return loader;
        } 
        console.log('worker transcode size:', scene);
        const t = Date.now();
        const newScene = this.conversionToObject3d(scene, renderer);
        console.log('main thread conversion time:', Date.now() - t, newScene);
        return {
          scene: newScene,
          scenes: [newScene],
          animations: [],
          userData: {},
          asset: {}
        };
      
      
    });
    return lodPending;
  }

  static conversionToObject3d(scene, renderer) {
    const objMap = new Map();
    const mtlMap = new Map();
    const geoMap = new Map();
    const texMap = new Map();

    ObjectUtils.utilsTraverseData(
      scene,
      obj => {
        const objType = this.getObjectByType(obj.type);

        let newObj;
        let geo;
        let mtl;

        if (obj.geometry) {
          geo = this.conversionToGeometry(obj.geometry, geoMap);
          mtl = this.conversionToMaterial(obj.material, renderer, mtlMap, texMap);
          // eslint-disable-next-line new-cap
          newObj = new objType(geo, mtl, obj.uuid);
        } else {
          // eslint-disable-next-line new-cap
          newObj = new objType(obj.uuid);
        }

        if (obj.position) newObj.position.fromArray(obj.position);
        if (obj.quaternion) newObj.quaternion.fromArray(obj.quaternion);
        if (obj.scale) newObj.scale.fromArray(obj.scale);
        if (obj.name) newObj.name = obj.name;
        if (obj.userData) newObj.userData = obj.userData;

        const parentObj3d = objMap.get(obj.parent);
        if (obj.parent && parentObj3d) {
          parentObj3d.add(newObj);
        }
        objMap.set(obj, newObj);

        return newObj;
      },
      true
    );

    const newScene = objMap.get(scene);
    objMap.clear();
    mtlMap.clear();
    geoMap.clear();
    texMap.clear();
    // eslint-disable-next-line no-const-assign
    if (newScene.children[0]) newScene.userData = newScene.children[0].userData;
    return newScene;
  }

  static conversionToGeometry(geometryData, geoMap) {
    if (geoMap.has(geometryData.uuid)) {
      return geoMap.get(geometryData.uuid);
    }
    // eslint-disable-next-line new-cap
    const geo = new (this.getObjectByType(geometryData.type))(geometryData.uuid);

    Object.keys(geometryData.attributes).forEach(attributeName => {
      geo.setAttribute(
        attributeName,
        // eslint-disable-next-line new-cap
        new (this.getObjectByType(geometryData.attributes[attributeName].type))(
          geometryData.attributes[attributeName].array,
          geometryData.attributes[attributeName].itemSize
        )
      );
    });
    if (geometryData.index)
      geo.setIndex(
        // eslint-disable-next-line new-cap
        new (this.getObjectByType(geometryData.index.type))(
          geometryData.index.array,
          geometryData.index.itemSize
        )
      );

    geo.userData = geometryData.userData;

    geoMap.set(geometryData.uuid, geo);

    return geo;
  }

  static conversionToMaterial(materialData, renderer, mtlMap, texMap) {
    // eslint-disable-next-line new-cap
    if (mtlMap.has(materialData.uuid)) {
      return mtlMap.get(materialData.uuid);
    }
    const mtl = new (this.getObjectByType(materialData.type))(materialData.uuid);

    const color = this.conversionToColor(materialData.color);
    if (color) {
      // eslint-disable-next-line no-param-reassign
      materialData.color = color;
    }

    const specularColor = this.conversionToColor(materialData.specularColor);
    if (specularColor) {
      // eslint-disable-next-line no-param-reassign
      materialData.specularColor = specularColor;
    }

    const emissive = this.conversionToColor(materialData.emissive);
    if (emissive) {
      // eslint-disable-next-line no-param-reassign
      materialData.emissive = emissive;
    }

    const map = this.conversionToTexture(materialData.map);
    if (map) {
      // eslint-disable-next-line no-param-reassign
      materialData.map = map;
      renderer.initTexture(map);
      // if (window.initTexture) initTextureAsync(renderer, map);
    }

    const aoMap = this.conversionToTexture(materialData.aoMap);
    if (aoMap) {
      // eslint-disable-next-line no-param-reassign
      materialData.aoMap = aoMap;
      renderer.initTexture(aoMap);
      // if (window.initTexture) initTextureAsync(renderer, aoMap);
    }

    const metalnessMap = this.conversionToTexture(materialData.metalnessMap);
    if (metalnessMap) {
      // eslint-disable-next-line no-param-reassign
      materialData.metalnessMap = metalnessMap;
      renderer.initTexture(metalnessMap);
      // if (window.initTexture) initTextureAsync(renderer, metalnessMap);
    }

    const roughnessMap = this.conversionToTexture(materialData.roughnessMap);
    if (roughnessMap) {
      // eslint-disable-next-line no-param-reassign
      materialData.roughnessMap = roughnessMap;
      renderer.initTexture(roughnessMap);
      // if (window.initTexture) initTextureAsync(renderer, roughnessMap);
    }

    const emissiveMap = this.conversionToTexture(materialData.emissiveMap);
    if (emissiveMap) {
      // eslint-disable-next-line no-param-reassign
      materialData.emissiveMap = emissiveMap;
      renderer.initTexture(emissiveMap);
      // if (window.initTexture) initTextureAsync(renderer, roughnessMap);
    }


    if (materialData.normalScale) {
      // eslint-disable-next-line no-param-reassign
      materialData.normalScale = new Vector2().fromArray(materialData.normalScale);
    }

    // // eslint-disable-next-line no-param-reassign
    // materialData.id = undefined;
    // // eslint-disable-next-line no-param-reassign
    // materialData.tyep = undefined;

    materialData.id = undefined;
    materialData.type = undefined;
    // if (materialData.name === undefined) delete materialData.name;

    mtl.setValues(materialData);

    mtl.userData = materialData.userData;

    mtlMap.set(materialData.uuid, mtl);

    return mtl;
  }

  static conversionToColor(colorData) {
    if (colorData) {
      const color = new Color();
      if (colorData.colorSpace) {
        color.setRGB(
          colorData.value[0],
          colorData.value[1],
          colorData.value[2],
          colorData.colorSpace
        );
      } else {
        color.fromArray(colorData.value);
      }
      return color;
    }
    return null;
  }

  static conversionToTexture(textureData, renderer) {
    if (textureData) {
      const texture = new Texture(textureData.image);
      texture.offset.fromArray(textureData.offset);
      texture.repeat.fromArray(textureData.repeat);
      texture.wrapS = textureData.wrapS;
      texture.wrapT = textureData.wrapT;
      texture.userData = textureData.userData;
      texture.name = textureData.name;
      texture.flipY = textureData.flipY;
      if (textureData.colorSpace !== undefined) texture.colorSpace = textureData.colorSpace;
      texture.minFilter = textureData.minFilter;
      texture.magFilter = textureData.magFilter;
      texture.needsUpdate = true;
      // eslint-disable-next-line no-unused-expressions
      // renderer && renderer.initTexture(texture);
      return texture;
    }

    return null;
  }

  static dispose() {
    this.workerPool.dispose();
    if (this.workerSourceURL) URL.revokeObjectURL(this.workerSourceURL);
    this.workerPending = null;
  }
}

WorkerLoaders.WORKER = `function () {
  const { openDB, deleteDB } = self.idb;
  // console.log(CustomGLTFLoader);
  const gltfLoader = new CustomGLTFLoader();
  const StoreNames = [
    'modelStates' // 场景编辑模型仓库
  ];
  const name = 'EditorStorage';
  const version = 4;
  self.dbPromise = openDB(name, version, {
    // 新的数据库创建 或者数据库的版本号被更改会被触发
    upgrade(db) {
      console.log('IBD upgrade');
      storeNames.forEach(element => {
        if (db.objectStoreNames.contains(element) === false) {
          db.createObjectStore(element);
        }
      });
    }
  });
  const data = {};
  self.addEventListener('message', function (e) {
    const message = e.data;
    const t = Date.now();
    switch (message.type) {
      case 'init':
        console.log('init');
        break;
      case 'open':
        self.postMessage({
          msg: 'open done'
        });
        break;
      case 'transcode':
        // debugger;
        const t = Date.now();
        getAccessibleUrl(message.url).then(result => {
          // console.log(result);
          // if (message.url.indexOf('2135/0224cbd9-59b2-428a-a8a2-7deff23d07f6.glb') !== -1 || message.url.indexOf('a34273d1-ffe6-4b8e-8ff8-f32d3f9d441e.glb') !== -1) {
          // debugger;}
          if (result.mainWorkerLoader) {
            self.postMessage(
              { loader: result }
            );
          } else {
            gltfLoader.load(result.accessibleUrl, (scene, tranList) => {
            // console.log(scene, tranList);
            // debugger;
            console.log('worker transcode time:', Date.now() - t);
            scene.scene.traverse(el => { if(el.material && el.material.color && typeof (el.material.color) === 'number'){ 
              console.log(el);
              console.log(message.url);
              // debugger;
            } })
            self.postMessage(
              {
                scene: scene.scene
              },
              tranList
            );
          });
          }
          
        });
        break;
    }
  });

  /**
   * @param url
   */
  async function getAccessibleUrl(url) {
  // debugger;
    const newUrl = url.split('|useWorker=true')[0];
    // return Promise.resolve({accessibleUrl: url});
    const dbCache = await (await self.dbPromise).get('modelStates', newUrl);

    if (dbCache && dbCache.body) {
      const objectURL = URL.createObjectURL(dbCache.body);
      return { accessibleUrl: objectURL, contentType: 'model/gltf', size: dbCache.size, mainWorkerLoader: url.includes('isModel') };
    }


    let status = 200;
    const blob = await fetch(newUrl)
      .then(r => {
        status = r.status;
        return r.blob();
      })
      // eslint-disable-next-line no-unused-vars
      .catch(function (e) {
        status = 404;
        console.log('Oops, error');
      });

    if (status === 200) {
      const objectURL = URL.createObjectURL(blob);

      const record = {
        body: blob,
        size: blob.size || blob.length,
        date: new Date()
      };
      await (await self.dbPromise).put('modelStates', record, newUrl);
      return { accessibleUrl: objectURL, contentType: 'model/gltf', size: blob.size, mainWorkerLoader: true };
    }
  }
}`


/**
 * @param renderer
 * @param texture
 */
export async function initTextureAsync(renderer, texture) {
  if (!texture || texture.__inited) return;

  // 等待贴图像素准备完成
  if (!texture.image) {
    await new Promise(r => {
      const check = () => {
        if (texture.image) r();
        else requestAnimationFrame(check);
      };
      check();
    });
  }

  // 拆到下一帧做 GPU 上传
  await new Promise(r => requestAnimationFrame(r));

  renderer.initTexture(texture);
  texture.__inited = true;

  // 再给一帧给 GPU driver
  await new Promise(r => requestAnimationFrame(r));
}

