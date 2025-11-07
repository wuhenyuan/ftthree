import { Color } from 'three';
import BaseController from './BaseController';

// 模型节点告警闪烁控制器
export default class FlashingMaterialController extends BaseController {
  constructor(app) {
    super(app);
    // this.flashingNodeMap = new Map();
    this.speed = 1.0; // 闪烁速度，默认1秒一次
    this.intensity = 1.0; // 闪烁强度，默认全亮
    this.time = 0;
    this.nodeList = [];
  }

  /**
   * 根据模型节点名称设置红色闪烁效果
   *
   * @param {Array} nameList - 模型节点名称列表
   * @param {object} options - 闪烁参数
   * @param {number} [options.speed=1.0] - 闪烁速度
   * @param {number} [options.intensity=1.0] - 闪烁强度(0-1)
   */
  setModelFlashing(nameList, options = {}) {
    // 清空之前的闪烁效果
    this.restoreOriginalMaterial();

    if (!(nameList?.length > 0)) return;
    nameList.forEach(name => {
      const node = this.app.scene.getObjectByName(name);
      if (!node) return;
      this.nodeList.push(node);
      this.speed = options.speed || 1.0;
      this.intensity = options.intensity || 1.0;
      this.time = 0;
      node.traverse(child => {
        const curChild = child;
        if (curChild.isMesh) {
          // 保存原始颜色以便恢复
          if (!curChild.userData.originalMaterial) {
            curChild.userData.originalMaterial = curChild.material;
            curChild.material = curChild.material.clone();
          }
        }
      });
      // this.flashingNodeMap.set(name, node);
    });

    this.app.animationManager.regist('FlashingMaterialControllerRender', this.update.bind(this));
  }

  /**
   * 恢复模型的原始材质
   *
   * @param {string} name - 模型节点名称
   * @param name
   */
  restoreOriginalMaterial() {
    this.nodeList.forEach(node => {
      node.traverse(child => {
        const curChild = child;
        if (curChild.isMesh && curChild.userData.originalMaterial) {
          curChild.material = curChild.userData.originalMaterial;
          delete curChild.userData.originalMaterial;
        }
      });
    });
    this.nodeList = [];
    // this.flashingNodeMap.clear();

    this.app.animationManager.unload('FlashingMaterialControllerRender', this.update.bind(this));
  }

  update(delta) {
    this.time += delta;
    const intensity = (0.5 + 0.5 * Math.sin(this.time * this.speed * Math.PI * 2)) * this.intensity;
    const color = new Color(intensity, 0, 0);

    // 遍历所有闪烁节点并更新材质颜色
    // Array.from(this.flashingNodeMap.values()).
    this.nodeList.forEach(node => {
      node.traverse(child => {
        const curChild = child;
        if (curChild.isMesh) {
          curChild.material.color = color;
        }
      });
    });
  }
}
