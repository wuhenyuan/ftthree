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
          // splatAlphaRemovalThreshold: 5,
          rotation: rotation || [0, 0, 0, 0],
          scale: scale || [1, 1, 1],
          position: position || [0, 0, 0]
        }
      ],
      showLoadingUI,
      ()=>{
        console.log('splat complete');
      }
    );
    return this.model;
  }
}
export default GuassianSplattingLayer;
