import { Fog, Group, Object3D, Color, ShaderChunk } from 'three';
import ObjectUtils from '../utils/ObjectUtils';
// eslint-disable-next-line import/no-cycle
import RegisterMaterialPlugin from '../materialPlugin';
import { _sceneLoadingEvent } from '../events';

// 全局高度雾参数控制
const FogHeightProps = {
  disabledHeight: true, // 是否禁用高度雾
  fogTop: 300, // 结束高度
  fogBottom: 0 // 起始高度
};

ObjectUtils.utilsRegisterMaterialOnBuild((object, parameters) => {
  const props = FogHeightProps;
  const { uniforms } = parameters;

  Object.keys(FogHeightProps).forEach(prop => {
    uniforms[prop] = {
      get value() {
        return props[prop];
      }
    };
  });
});

class FogManager {
  /**
   * @description 雾控制器
   * @param {app} app
   */
  constructor(app) {
    const { scene, animationManager } = app;
    this.app = app;
    this.scene = scene;
    this.animationManager = animationManager;
    this.fog = this.app.scene.fog;
    // this.initEvent();
  }

  enableCustomFog() {
    const { sky } = this.app.sky;
    return (
      sky.atmosphere.aerialPerspectiveEnabled ||
      sky.fog.fogData.density > 0 ||
      sky.fog.fog2Data.density > 0
    );
  }

  initEvent() {
    return;
    this.app.eventsManger.addEventListener(_sceneLoadingEvent.type, ev => {
      if (ev.progress < 1) return;
      if (this.enableCustomFog) this.setCustomFog();
    });
  }

  /**
   * @description 设置雾化效果
   * @param {boolean} enable - 是否开启
   * @param {string} color - 雾的颜色
   * @param {number} near - 开始距离
   * @param {number} far - 结束距离
   * @param {boolean} disabledHeight - 是否禁用高度雾
   * @param {number} fogBottom - 开始高度
   * @param {number} fogTop - 结束高度
   * @param {boolean} isDefault - 是否跟随背景贴图颜色自动更改颜色
   */
  setFogs({
    enable = true,
    color = 0xffffff,
    near = 0,
    far = 10000,
    disabledHeight = true,
    fogBottom = 0,
    fogTop = 300,
    isDefault = true
  }) {
    if (enable) {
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
    this.enabled = enable;
    this.isDefault = isDefault;
    this.setFogFromSkyBox();
  }

  /**
   * @description 根据背景设置雾颜色
   */
  setFogFromSkyBox() {
    if (
      this.enabled &&
      this.isDefault &&
      this.scene.environment &&
      this.scene.environment.fogColor
    ) {
      this.scene.fog.color.setRGB(...this.scene.environment.fogColor);
      if (this.app.renderer.toneMapping === 1) {
        this.scene.fog.color.multiplyScalar(this.app.renderer.toneMappingExposure);
      } else if (this.app.renderer.toneMapping === 4) {
        ObjectUtils.utilsAcesFilmicToneMapping(
          this.scene.fog.color,
          this.app.renderer.toneMappingExposure
        );
      }
    }
  }

  setCustomFog() {
    this.app.scene.traverse(el => {
      if (el.isMesh) {
        const { material } = el;
        if (!material.isMeshStandardMaterial) return;
        // if (material.name !== 'GPUComputationShader' && !material.isSpriteMaterial) {
        // 共享材质，重复添加等
        if (material._pluginManager && material._pluginManager.pluginInstalled('Fog')) return;
        RegisterMaterialPlugin.register(material, ['Fog'], this.app);
        // }
      }
    });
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

export default FogManager;
