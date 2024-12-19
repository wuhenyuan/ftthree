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

    this.MANAGER.onLoad = () => {
      console.log('Loading complete!');
    };

    this.MANAGER.onError = url => {
      console.log(`There was an error loading ${url}`);
    };
    this.model = new GaussianSplats3D.DropInViewer({
      selfDrivenMode: false,
      renderer: this.renderer,
      camera: this.camera,
      useBuiltInControls: false,
      sharedMemoryForWorkers: false,
      gpuAcceleratedSort: false,
      dynamicScene:true,
      sceneRevealMode: GaussianSplats3D.SceneRevealMode.Instant,
      integerBasedSort: false
    });
  }

  async addGuassianLayer(url) {
    try {
      while (this.model.viewer.isLoadingOrUnloading()) {
        // eslint-disable-next-line no-await-in-loop
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      await this.model.addSplatScene(url, {
        showLoadingUI: false,
        progressiveLoad: true
      });

      return this.model;
    } catch (error) {
      console.error('Error loading splat scene:', error);
      throw error;
    }
  }
}
export default GuassianSplattingLayer;
