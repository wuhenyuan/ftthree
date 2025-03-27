import OriginSettingViewer from './OriginSettingViewer';
import AdsorptionSettingViewer from './AdsorptionSettingViewer';
import GlbLayer from '../../loadService/GlbLayer';

export default class Viewer {
  constructor(originSettingDomElement, AdsorptionSettingDomElement, publicPath) {
    if (originSettingDomElement) this.originSettingViewer = new OriginSettingViewer(this, originSettingDomElement);
    if (AdsorptionSettingDomElement) this.adsorptionSettingViewer = new AdsorptionSettingViewer(this, AdsorptionSettingDomElement);
    this.glbLayer = new GlbLayer(this.originSettingViewer?.renderer || this.adsorptionSettingViewer?.renderer, undefined, publicPath);
  }

  // 添加原点设置模型
  addOriginSettingModel(url) {
    this.addGltfModel(url, (scene, animations) => {
      this.enabledShadow(scene);
      this.originSettingViewer.add(scene);
    });
  }

  // 添加吸附设置模型
  addAdsorptionSettingModel(url) {
    this.addGltfModel(url, (scene, animations) => {
      console.log(scene);
      this.enabledShadow(scene);
      this.adsorptionSettingViewer.add(scene);
    });
  }

  // // 添加需要吸附的节点对象
  // addAdsorptionNode(name) {
  //   this.adsorptionSettingViewer.addAdsorptionNode(name);
  // }

  // setAdsorptionType(name, type) {
  //   this.adsorptionSettingViewer.setAdsorptionType(name, type);
  // }

  synchronization() {

  }

  enabledShadow(scene) {
    scene.traverse(el => {
      el.castShadow = true;
      el.receiveShadow = true;
    });
  }

  addGltfModel(url, callback) {
    this.glbLayer.addGltfModel(url, undefined, undefined, callback);
  }

  saveRules() {
    
  }

  destroy() {
    this.glbLayer.dispose();
  }
}

