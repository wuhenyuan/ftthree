import { LoadingManager, FileLoader, TextureLoader } from 'three';
import GlbLayer from '../loadService/GlbLayer';
import FbxLayer from '../loadService/FbxLayer';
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
    this.FileLoader = new FileLoader(this.mainManager);
    this.textureLoader = new TextureLoader();
    this._cache = new Map();
    // this.rgbeLoader = new RGBELoader();
    // this.rgbeLoader.setDataType(HalfFloatType)
  }

  loadFile() {}

  loadFiles() {}

  load(url) {
    if (this._cache.get(url)) {
      return this._cache.get(url);
    }
    let extension;
    if (BaseUtils.isArray(url)) {
      extension = 'cube';
    } else {
      extension = ObjectUtils.utilsGetFileType(url);
    }

    let result;
    switch (extension) {
      case 'glb':
        result = this.glbLoader.addGltfModelAsync(url);
        break;
      case 'fbx':
        result = this.glbLoader.addGltfModelAsync(url);
        break;
      case 'jpeg':
      case 'jpg':
      case 'png':
        result = this.textureLoader.loadAsync(url);
        break;
      case 'hdr':
      case 'exr':
        result = this.app._extendPmrem.getEnvironmentMap(url, extension);
        // this.rgbeLoader.loadAsync(url);
        break;
      case 'cube':
        result = this.app._extendPmrem.getCubeMapTexture(url);
        break;
      default:
        break;
    }
    if (result) {
      this._cache.set(url, result);
    }

    return result;
  }

  dispose() {
    this._cache.forEach(promise => {
      promise.then(result => {
        if (result.isTexture) result.dispose();
      });
    });
  }
}

export default LoaderManager;
