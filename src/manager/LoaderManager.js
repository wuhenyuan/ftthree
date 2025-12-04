import { LoadingManager, FileLoader, TextureLoader, VideoTexture } from 'three';
import Hls from 'hls.js';
import { SparkRenderer } from '@ft/gaussian-splatting';
import { _loadingError, _sceneLoadingEvent } from '../events';
import GlbLayer from '../loadService/GlbLayer';
import PlyLayer from '../loadService/PlyLayer';
import FbxLayer from '../loadService/FbxLayer';
import DxfLayer from '../loadService/dxf/DxfLayer';
import TileSetLayer from '../loadService/TileSetLayer';
import GuassianSplattingLayer from '../loadService/GaussianSplattingLayer';
import GuassianSplattingLayerV2 from '../loadService/GaussianSplattingLayerV2';
import { ObjectUtils, BaseUtils } from '../utils';
import LoadingProgressManager from './LoadingProgressManager';

/**
 * 加载器
 */
class LoaderManager {
  constructor(app) {
    this.app = app;
    this.mainManager = new LoadingManager();
    this.createGlbLoader();
    this.fbxLoader = new FbxLayer(this.mainManager);
    this.plyLoader = new PlyLayer(this.mainManager);
    this.tilesetLayer = new TileSetLayer(app);
    this.guassianSplattingLoader = new GuassianSplattingLayer(
      app.renderer,
      app.camera.object,
      this.mainManager
    );

    this.guassianSplattingLoaderV2 = new GuassianSplattingLayerV2(
      app.renderer,
      app.camera.object,
      this.mainManager
    );
    const spark = new SparkRenderer({
      renderer: app.renderer,
      preBlurAmount: 0.0,
      blurAmount: 0.3,
      focalAdjustment: 2.0
    });
    app.scene.add(spark);
    spark.visible = false;
    spark.name = 'spark';
    spark.isSparkRenderer = true;

    this.fileLoader = new FileLoader();
    this.textureLoader = new TextureLoader();
    this.dxfLayer = new DxfLayer(app);
    this.progressManager = new LoadingProgressManager(app, this.mainManager);
    this._cache = new Map();
    this.hls = new Hls();

    let lastSceneInitializing;
    setTimeout(() => {
      this.app.on(
        _sceneLoadingEvent.type,
        res => {
          if (res.progress < 1.0) {
            lastSceneInitializing = this.sceneInitializing;
          }
          if (res.progress === 1.0 && lastSceneInitializing) {
            this.disposeGlbLoader(); // 初始化结束释放
            this.app.off(_sceneLoadingEvent.type, `sceneLoading2`); // 移除事件绑定
          }
        },
        'sceneLoading2'
      );
    });

    // this.rgbeLoader = new RGBELoader();
    // this.rgbeLoader.setDataType(HalfFloatType)
  }

  get sceneInitializing() {
    return this.app.sceneInitializing;
  }

  loadFile() {}

  loadFiles() {}

  load(url, source = '', size) {
    // debugger;
    let _url = url;
    let extension;
    let cacheKey = url;
    if (BaseUtils.isArray(url)) {
      if (url.length === 6) extension = 'cube';
      else if (url.length === 1) {
        extension = 'equirect'; // 等距柱状投影贴图
        [_url] = url;
      }
      cacheKey = url.join('`');
    } else if (_url.indexOf(`base64`) !== -1) {
      extension = 'base64';
    } else {
      extension = ObjectUtils.utilsGetFileType(source || _url);
    }

    if (this._cache.get(cacheKey)) {
      return this._cache.get(cacheKey);
    }

    let result;
    let video;
    const onError = () => {
      this.progressManager.removeModelUrl(_url);
      this.app.events.emit(_loadingError.type, null, { type: extension, url });
    };

    switch (extension) {
      case 'glb':
      case 'gltf': {
        // index存储
        // const { accessibleUrl, size } = await this.app.indexdb.resolveMedia(url, undefined, uuid);
        // if (size === 0) console.error('Model Size: 0');

        // _url = accessibleUrl;

        this.progressManager.recordModelUrl(_url);
        const onProgress = xhr => {
          // 此模型的下载进度
          this.progressManager.onLoadModelProgress(_url, xhr.loaded, xhr.total);
        };

        // 需要用每一个url 记录对应的
        const onLoad = () => {
          // 模型加载完成
          this.progressManager.onModelLoaded(_url);

          if (!this.sceneInitializing && this.glbLoader) {
            this.glbLoader.__queueProgress++;
            // 避免组成员的加载进程中被释放导致个别成员无法加载
            if (this.glbLoader.__queueProgress === this.glbLoader.__queue) {
              this.disposeGlbLoader(); // 使用结束释放
            }
          }
        };

        const onDecrypted = blob => {
          // 记录模型大小
          this.progressManager.setModelSize(_url, blob.size);
        };

        onDecrypted({ size });

        // const onError = () => {
        //   this.progressManager.removeModelUrl(_url);
        //   this.app.events.emit(_loadingError.type, null, { type: extension, url });
        // };

        if (!this.glbLoader) this.createGlbLoader();
        // 统计队列数量
        if (this.glbLoader && this.glbLoader.__queue === undefined && !this.sceneInitializing) {
          this.glbLoader.__queue = 0;
          this.glbLoader.__queueProgress = 0;
        }
        this.glbLoader.__queue++;

        result = this.glbLoader.addGltfModelAsync(_url, {
          onProgress,
          onLoad,
          onDecrypted,
          onError
        });
        break;
      }
      case 'fbx':
        result = this.fbxLoader.addFBXModelAsync(_url);
        break;

      // case 'ply':
      //   result = this.plyLoader.addPlyModelAsync(_url);
      //   break;
      case 'jpeg':
      case 'jpg':
      case 'png':
      case 'base64':
        result = this.textureLoader.loadAsync(_url);
        break;
      case 'hdr':
      case 'exr':
      case 'equirect':
        result = this.app._extendPmrem.getEnvironmentMap(
          _url,
          extension === 'equirect' ? ObjectUtils.utilsGetFileType(_url) : extension
        );
        result = Promise.resolve(result.then(el => el.envMap));
        break;
      case 'cube':
        result = this.app._extendPmrem.getCubeMapTexture(_url);
        break;
      case 'svg':
        result = this.fileLoader.loadAsync(_url);
        break;
      case 'json':
        // result = this.tilesetLayer.addTileset(_url);
        result = Promise.resolve(this.tilesetLayer.addTileset(_url));
        break;
      case 'mp4':
      case 'webm':
        video = document.createElement('video');
        video.crossOrigin = 'anonymous';
        video.setAttribute('src', _url);
        video.loop = true;
        video.muted = true;
        video.play();
        result = Promise.resolve(new VideoTexture(video));
        break;
      case 'm3u8':
        video = document.createElement('video');
        video.crossOrigin = 'anonymous';
        // video.setAttribute('src', _url);
        video.loop = true;
        video.muted = true;
        this.hls.loadSource(url);
        this.hls.attachMedia(video);
        video.play();
        result = Promise.resolve(new VideoTexture(video));
        break;
      case 'splat':
      case 'ksplat':
      case 'ply':
      case 'spz':
      case 'zip':
        if (this.app.objectManger.getObject3dByName('spark')) this.app.objectManger.getObject3dByName('spark').visible = true;
        result = this.guassianSplattingLoaderV2.addGuassianLayer(url);
        break;
      case 'dxf':
      case 'DXF':
        result = this.dxfLayer.addDxfModelAsync(_url, {
          onError
        });
        break;
      default:
        // eslint-disable-next-line prefer-promise-reject-errors
        result = Promise.reject(null);
        break;
    }
    if (result) {
      this._cache.set(cacheKey, result);
    }

    return result;
  }

  async loadSplatData(data) {
    return this.guassianSplattingLoader.loadSplatData(data);
  }

  createGlbLoader() {
    this.glbLoader = new GlbLayer(this.app.renderer, this.mainManager, this.app.publicPath);
  }

  disposeGlbLoader() {
    this.glbLoader?.dispose();
    this.glbLoader = undefined;
    this.app.indexdb.clear();
    this.clearCache();
  }

  clearCache() {
    this._cache.forEach((el, key) => {
      if (key.indexOf('blob:') !== -1) {
        setTimeout(() => {
          URL.revokeObjectURL(key);
        }, 500);
      }
    });

    this._cache.clear();
  }

  dispose() {
    this._cache.forEach(promise => {
      promise.then(result => {
        if (result.isTexture) {
          result.dispose();
          if (result.image?.close) result.image.close();
        }
      });
    });

    this._cache.clear();
  }
}

export default LoaderManager;
