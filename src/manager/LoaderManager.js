import { LoadingManager, FileLoader, TextureLoader } from 'three';
import GlbLayer from '../loadService/GlbLayer';
import FbxLayer from '../loadService/FbxLayer';
import { ObjectUtils } from '../utils';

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
  }

  loadFile() {}

  loadFiles() {}

  load(url) {
    const extension = ObjectUtils.utilsGetFileType(url);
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
      default:
        break;
    }
    return result;
  }
}

export default LoaderManager;
