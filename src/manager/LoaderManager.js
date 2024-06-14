import { LoadingManager, FileLoader, TextureLoader, VideoTexture } from 'three';

import GlbLayer from '../loadService/GlbLayer';
import FbxLayer from '../loadService/FbxLayer';
import TileSetLayer from '../loadService/TileSetLayer';
import { ObjectUtils, BaseUtils } from '../utils';

/**
 * 加载器
 */
class LoaderManager {
  constructor(app) {
    this.app = app;
    this.mainManager = new LoadingManager();
    this.glbLoader = new GlbLayer(app.renderer, this.mainManager);
    this.fbxLoader = new FbxLayer(this.mainManager);
    this.tilesetLayer = new TileSetLayer(app.camera.object, app.renderer);
    this.fileLoader = new FileLoader();
    this.textureLoader = new TextureLoader();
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
      case 'gltf':
        result = this.glbLoader.addGltfModelAsync(_url);
        break;
      case 'fbx':
        result = this.glbLoader.addGltfModelAsync(_url);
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
        result = this.tilesetLayer.addTileset(_url);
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
