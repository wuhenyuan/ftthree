import { Fog, Group, Object3D, Color } from 'three';

class FogController {
  /**
   * @description 雾控制器
   * @param {Viewer} viewer
   */
  constructor(viewer) {
    const { scene, animationManager } = viewer;
    this.scene = scene;
    this.animationManager = animationManager;
  }

  /**
   * @description 设置雾化效果
   * @param {boolean} isOpen - 雾化是否开启
   * @param {string} color - 雾的颜色
   * @param {number} near - 开始距离
   * @param {number} far - 结束距离
   */
  setFogs(isOpen, color, near, far) {
    if (isOpen) {
      this.scene.fog = new Fog(new Color(color), near, far);
    } else {
      this.scene.fog = null;
    }
    this.enabled = isOpen;
    this.animationManager.regist(
      ''.concat('updateFOG', 'Update_').concat('123123'),
      this.updateSceneMaterial.bind(this)
    );
  }

  // fix:fog置空后材质编译雾化效果仍存在的Bug
  updateSceneMaterial() {
    if (this.scene.children.length > 0) {
      for (let i = 0; i < this.scene.children.length; i++) {
        const mesh = this.scene.children[i];
        this.updateMaterial(mesh, i);
      }
    }
  }

  updateMaterial(child, i) {
    const mesh = child;
    if (mesh.isMesh && mesh.name !== 'skybox' && mesh.type !== 'Reflector') {
      mesh.material.fog = this.enabled;
      mesh.material.needsUpdate = true;
      if (i === this.scene.children.length - 1) {
        this.animationManager.unload(
          ''.concat('updateFOG', 'Update_').concat('123123'),
          this.updateSceneMaterial
        );
      }
    } else if (mesh instanceof Group || mesh instanceof Object3D) {
      mesh.children.forEach(item => {
        this.updateMaterial(item, i);
      });
    }
  }
}

export default FogController;
