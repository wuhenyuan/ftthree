import { DepthTexture, UnsignedShortType, DepthFormat, WebGLMultipleRenderTargets } from 'three';
import RegisterMaterialPlugin from '../materialPlugin';
import { _sceneLoadingEvent } from '../events';

const GBufferPluginNameMap = {
  normal: 'NormalOutput'
};

class GBufferRenderer {
  constructor(app, renderer, width, height) {
    this.app = app;
    this.renderer = renderer;

    // 创建共享深度纹理
    // this._globalDepthTexture = new DepthTexture(1920, 919);
    this._globalDepthTexture = new DepthTexture();
    // this._globalDepthTexture.type = UnsignedShortType;
    this._globalDepthTexture.format = DepthFormat;

    this._globalColorTexture = null;

    // 渲染目标存储
    this.renderTargets = [];

    this.isReady = false;
    // 初始化默认的G-Buffer RenderTarget
    this._currentRenderTarget = this.createRenderTarget(width, height);
    this.initEvent();
  }

  // 创建并配置RenderTarget
  createRenderTarget(width, height) {
    const renderTarget = new WebGLMultipleRenderTargets(width, height, 2);
    renderTarget.texture[0].name = 'gColor';
    renderTarget.texture[1].name = 'gNormal';

    renderTarget.depthTexture = this._globalDepthTexture;

    this.renderTargets.push(renderTarget);
    return renderTarget;
  }

  get outputNormal() {
    return this._outputNormal;
  }

  set globalColorTexture(value) {
    this._globalColorTexture = value;
    this._currentRenderTarget.texture[0] = value;
  }

  get globalColorTexture() {
    return this._globalColorTexture;
  }

  set outputNormal(value) {
    if (this._outputNormal === value) return;
    this._outputNormal = value;
    if (!this.isReady) return;
    const normalPluginName = GBufferPluginNameMap.normal;
    if (value) {
      this.applyPlugin(normalPluginName);
      this.setRT();
    } else {
      this.disablePlugin(normalPluginName);
      this.resetRT();
    }
  }

  get globalDepthTexture() {
    return this._globalDepthTexture;
  }

  get globalNormalTexture() {
    return this.mrt.texture[1];
  }

  get mrt() {
    return this._currentRenderTarget;
  }

  // 更新RenderTarget尺寸
  resize(width, height) {
    this.renderTargets.forEach(rt => {
      rt.setSize(width, height);
    });
  }

  setRT() {}

  resetRT() {}

  applyPlugin(pluginName) {
    if (pluginName === GBufferPluginNameMap.normal) {
      this.app.scene.traverse(el => {
        if (el.isMesh) {
          const { material } = el;
          if (!material.isMeshStandardMaterial) return;
          // 共享材质，重复添加等
          if (material._pluginManager && material._pluginManager.pluginInstalled(pluginName)) {
            const plugin = material.getPlugin(pluginName);
            plugin.isEnable = true;
          } else RegisterMaterialPlugin.register(material, [pluginName], this.app);
          // }
        }
      });

      this.switchRenderPassAfterMaterialConvert(true);
    }
  }

  disablePlugin(pluginName) {
    if (pluginName === GBufferPluginNameMap.normal) {
      this.app.scene.traverse(el => {
        if (el.isMesh) {
          const { material } = el;
          if (!material.isMeshStandardMaterial) return;
          // 共享材质，重复添加等
          if (material._pluginManager && material._pluginManager.pluginInstalled(pluginName)) {
            const plugin = material.getPlugin(pluginName);
            plugin.isEnable = false;
          }
        }
      });
      this.switchRenderPassAfterMaterialConvert(false);
    }
  }

  initEvent() {
    setTimeout(() => {
      // 因为是材质插件，并且给所有材质插入法线输出，所以需要等场景加载完成才配置渲染通道
      this.app.eventsManger.addEventListener(_sceneLoadingEvent.type, ev => {
        if (ev.progress < 1) return;
        this.isReady = true;
        // this.initFogs();
        this.app.EffectManager.setGlobalTexture(this.globalDepthTexture, this.globalNormalTexture);
        if (this.outputNormal) {
          this.applyPlugin(GBufferPluginNameMap.normal);
        }
      });
    });
  }

  switchRenderPassAfterMaterialConvert(value) {
    this.app.EffectManager.switchRenderPass(value ? 'mrtRenderPass' : 'renderPass');
  }

  // 渲染方法
  render(scene, camera) {
    this.renderTargets.forEach(rt => {
      this.renderer.setRenderTarget(rt);
      this.renderer.render(scene, camera);
    });
    this.renderer.setRenderTarget(null);
  }
}

export default GBufferRenderer;
