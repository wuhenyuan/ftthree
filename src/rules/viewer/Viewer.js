import OriginSettingViewer from './OriginSettingViewer';
import AdsorptionSettingViewer from './AdsorptionSettingViewer';
import GlbLayer from '../../loadService/GlbLayer';

export default class Viewer {
  constructor(originSettingDomElement, AdsorptionSettingDomElement, publicPath) {
    this.publicPath = publicPath;
    if (originSettingDomElement)
      this.originSettingViewer = new OriginSettingViewer(this, originSettingDomElement);
    if (AdsorptionSettingDomElement)
      this.adsorptionSettingViewer = new AdsorptionSettingViewer(this, AdsorptionSettingDomElement);
    this.glbLayer = new GlbLayer(
      this.originSettingViewer?.renderer || this.adsorptionSettingViewer?.renderer,
      undefined,
      publicPath
    );
  }

  // 添加原点设置模型
  addOriginSettingModel(url, callback) {
    this.addGltfModel(url, (scene, animations) => {
      if (callback) callback(scene); 
      this.enabledShadow(scene);
      this.originSettingViewer.add(scene);
      this.originSettingViewer.url = url;
    });
  }

  // 添加吸附设置模型
  addAdsorptionSettingModel(url, callback) {
    this.addGltfModel(url, (scene, animations) => {
      if (callback) callback(scene); 
      this.enabledShadow(scene);
      this.adsorptionSettingViewer.add(scene);
      this.adsorptionSettingViewer.url = url;
    });
  }

  synchronization() {}

  enabledShadow(scene) {
    scene.traverse(el => {
      el.castShadow = true;
      el.receiveShadow = true;
    });
  }

  addGltfModel(url, callback) {
    this.glbLayer.addGltfModel(url, undefined, undefined, callback);
  }

  saveRules() {}

  destroy() {
    this.glbLayer.dispose();
  }
}

// window.Viewer = Viewer;
