import { Fog, Group, Object3D, Color, Material } from 'three';

// 全局高度雾参数控制
const FogHeightProps = {
  disabledHeight: true,  // 是否禁用高度雾
  fogTop: 3000,  // 结束高度
  fogBottom: 0,   // 起始高度
}

Material.prototype.onBuild = (object, parameters) => {
  const props = FogHeightProps;
  const {uniforms} = parameters;

  Object.keys(FogHeightProps).forEach(prop => {
    uniforms[prop] = {
      get value() {
        return props[prop];
      }
    };
  });
};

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
   * @param {boolean} disabledHeight - 是否禁用高度雾
   * @param {number} fogBottom - 开始高度
   * @param {number} fogTop - 结束高度
   */
  setFogs(isOpen, color, near, far, disabledHeight = true, fogBottom = 0, fogTop = 3000) {
    if (isOpen) {
      if (this.scene.fog) {
        this.scene.fog.color = new Color(color);
        this.scene.fog.near = near;
        this.scene.fog.far = far;
      } else {
        this.scene.fog = new Fog(new Color(color), near, far);
      }
      FogHeightProps.disabledHeight = !!disabledHeight;
      FogHeightProps.fogBottom = fogBottom;
      FogHeightProps.fogTop = fogTop;
    } else {
      this.scene.fog = null;
    }
    this.enabled = isOpen;
    // 已升级144版本，暂关闭
    // this.animationManager.regist(
    //   ''.concat('updateFOG', 'Update_').concat('123123'),
    //   this.updateSceneMaterial.bind(this)
    // );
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
