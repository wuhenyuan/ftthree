import { LoadingManager, FileLoader, TextureLoader, VideoTexture } from 'three';

import GlbLayer from '../loadService/GlbLayer';
import FbxLayer from '../loadService/FbxLayer';
import TileSetLayer from '../loadService/TileSetLayer';
import GuassianSplattingLayer from '../loadService/GaussianSplattingLayer';
import { ObjectUtils, BaseUtils } from '../utils';
import LoadingProgressManager from './LoadingProgressManager';

/**
 * 加载器
 */
class LoaderManager {
  constructor(app) {
    this.app = app;
    this.mainManager = new LoadingManager();
    this.glbLoader = new GlbLayer(app.renderer, this.mainManager, app.publicPath);
    this.fbxLoader = new FbxLayer(this.mainManager);
    this.tilesetLayer = new TileSetLayer(app.camera.object, app.renderer);
    this.guassianSplattingLoader = new GuassianSplattingLayer(
      app.renderer,
      app.camera.object,
      this.mainManager
    );
    this.fileLoader = new FileLoader();
    this.textureLoader = new TextureLoader();
    this.progressManager = new LoadingProgressManager(app, this.mainManager);
    this._cache = new Map();
    // this.rgbeLoader = new RGBELoader();
    // this.rgbeLoader.setDataType(HalfFloatType)
  }

  loadFile() {}

  loadFiles() {}

  load(url) {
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
      extension = ObjectUtils.utilsGetFileType(_url);
    }

    if (this._cache.get(cacheKey)) {
      return this._cache.get(cacheKey);
    }

    let result;
    let video;
    switch (extension) {
      case 'glb':
      case 'gltf': {
        this.progressManager.recordModelUrl(url);
        const onProgress = xhr => {
          // 此模型的下载进度
          this.progressManager.onLoadModelProgress(url, xhr.loaded, xhr.total);
        };

        // 需要用每一个url 记录对应的
        const onLoad = () => {
          // 模型加载完成
          this.progressManager.onModelLoaded(url);
        };

        const onDecrypted = blob => {
          // 记录模型大小
          this.progressManager.setModelSize(url, blob.size);
        };
        result = this.glbLoader.addGltfModelAsync(_url, {
          onProgress,
          onLoad,
          onDecrypted
        });
        break;
      }
      case 'fbx':
        result = this.fbxLoader.addFBXModelAsync(_url);
        break;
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
      case 'splat':
      case 'ply':
      case 'ksplat':
        result = this.guassianSplattingLoader.addGuassianLayer(_url);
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

  dispose() {
    this._cache.forEach(promise => {
      promise.then(result => {
        if (result.isTexture) result.dispose();
      });
    });

    this._cache.clear();
  }
}

export default LoaderManager;
