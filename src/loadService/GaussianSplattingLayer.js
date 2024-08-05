// eslint-disable-next-line import/no-extraneous-dependencies
import * as GaussianSplats3D from '@mkkellogg/gaussian-splats-3d';
import { LoadingManager } from 'three';

/**
 * @description 支持加载高斯溅射模型
 */
class GuassianSplattingLayer {
  constructor(renderer, camera, manager) {
    this.renderer = renderer;
    this.camera = camera;
    this.initLoader(manager);
  }

  initLoader(manager) {
    this.MANAGER = manager || new LoadingManager();
    // MANAGER.onStart = (url, itemsLoaded, itemsTotal) => {
    //   console.log(`Started loading file: ${url}\nLoaded ${itemsLoaded} of ${itemsTotal} files.`);
    // };
    this.MANAGER.onLoad = () => {
      console.log('Loading complete!');
    };
    // MANAGER.onProgress = (url, itemsLoaded, itemsTotal) => {
    //   console.log(`Loading file: ${url}\nLoaded ${itemsLoaded} of ${itemsTotal} files.`);
    // };
    this.MANAGER.onError = url => {
      console.log(`There was an error loading ${url}`);
    };
    this.model = new GaussianSplats3D.DropInViewer({
      // selfDrivenMode: false,
      // renderer: this.renderer,
      // camera: this.camera,
      // useBuiltInControls: false,
      // ignoreDevicePixelRatio: false, // 忽略屏幕像素比
      // gpuAcceleratedSort: true,
      // enableSIMDInSort: true,
      // sharedMemoryForWorkers: false, // 告诉查看器通过 使用共享内存SharedArrayBuffer与排序 Web 工作器之间传输数据
      // integerBasedSort: true,
      // halfPrecisionCovariancesOnGPU: true,
      // dynamicScene: true, // 告诉查看器不要进行任何依赖于场景静态的优化。此外，默认情况下，从查看器的 splat 网格检索到的所有 splat 数据都不会应用其各自的场景变换。
      // webXRMode: GaussianSplats3D.WebXRMode.None,
      // renderMode: GaussianSplats3D.RenderMode.OnChange,
      // sceneRevealMode: GaussianSplats3D.SceneRevealMode.Instant,
      // antialiased: false,
      // focalAdjustment: 1.0,
      // logLevel: GaussianSplats3D.LogLevel.None,
      // sphericalHarmonicsDegree: 0,
      // enableOptionalEffects: false, // 允许修改不透明度调整
      // plyInMemoryCompressionLevel: 2,
      // freeIntermediateSplatData: false
      selfDrivenMode: false,
      renderer: this.renderer,
      camera: this.camera,
      useBuiltInControls: false,
      ignoreDevicePixelRatio: false,
      gpuAcceleratedSort: false,
      halfPrecisionCovariancesOnGPU: true,
      sharedMemoryForWorkers: false,
      integerBasedSort: false,
      Gradual: 1
    });
  }

  addGuassianLayer(url, rotation, scale, position) {
    const showLoadingUI = false; // 不显示Loading
    this.model.addSplatScenes(
      [
        {
          path: url,
          splatAlphaRemovalThreshold: 5,
          rotation: rotation || [0, 0, 0, 0],
          scale: scale || [10, 10, 10],
          position: position || [0, 100, 0]
        }
      ],
      showLoadingUI,
      this.MANAGER.onLoad // 配合loading
    );
    return this.model;
  }
}
export default GuassianSplattingLayer;
