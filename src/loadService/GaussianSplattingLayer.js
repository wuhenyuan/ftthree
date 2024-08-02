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
    const MANAGER = manager || new LoadingManager();
    // MANAGER.onStart = (url, itemsLoaded, itemsTotal) => {
    //   console.log(`Started loading file: ${url}\nLoaded ${itemsLoaded} of ${itemsTotal} files.`);
    // };
    MANAGER.onLoad = () => {
      console.log('Loading complete!');
    };
    // MANAGER.onProgress = (url, itemsLoaded, itemsTotal) => {
    //   console.log(`Loading file: ${url}\nLoaded ${itemsLoaded} of ${itemsTotal} files.`);
    // };
    MANAGER.onError = url => {
      console.log(`There was an error loading ${url}`);
    };
    this.model = new GaussianSplats3D.DropInViewer({
      selfDrivenMode: false,
      renderer: this.renderer,
      camera: this.camera,
      useBuiltInControls: false,
      ignoreDevicePixelRatio: false,
      gpuAcceleratedSort: true,
      enableSIMDInSort: true,
      sharedMemoryForWorkers: false,
      integerBasedSort: true,
      halfPrecisionCovariancesOnGPU: true,
      dynamicScene: true,
      webXRMode: GaussianSplats3D.WebXRMode.None,
      renderMode: GaussianSplats3D.RenderMode.OnChange,
      sceneRevealMode: GaussianSplats3D.SceneRevealMode.Instant,
      antialiased: false,
      focalAdjustment: 1.0,
      logLevel: GaussianSplats3D.LogLevel.None,
      sphericalHarmonicsDegree: 0,
      enableOptionalEffects: false,
      plyInMemoryCompressionLevel: 2,
      freeIntermediateSplatData: false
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
      showLoadingUI
    );
    return this.model;
  }
}
export default GuassianSplattingLayer;
