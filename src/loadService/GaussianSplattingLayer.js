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
      sceneRevealMode: GaussianSplats3D.SceneRevealMode.Instant,
      integerBasedSort: false
    });
  }

  addGuassianLayer(url) {
    return new Promise((resolve, reject) => {
      this.model
        .addSplatScene(url, {
          showLoadingUI: false,
          progressiveLoad: true
        })
        .then(() => {
          resolve(this.model);
        })
        .catch(error => {
          console.error('Error loading splat scene:', error);
          reject(error);
        });
    });
  }
}
export default GuassianSplattingLayer;
