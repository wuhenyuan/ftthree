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
      sharedMemoryForWorkers: false,
      gpuAcceleratedSort: false,
      sceneRevealMode: GaussianSplats3D.SceneRevealMode.Instant,
      integerBasedSort: false
    });
  }

  addGuassianLayer(url, rotation, scale, position) {
    // const showLoadingUI = true; // 不显示Loading
    // this.model.viwer.addSplatScenes(
    //   [
    //     {
    //       path: url,
    //       // splatAlphaRemovalThreshold: 5,
    //       rotation: rotation || [0, 0, 0, 0],
    //       scale: scale || [1, 1, 1],
    //       position: position || [0, 0, 0],
    //       progressiveLoad: true
    //     }
    //   ],
    //   showLoadingUI,
    //   progress => {
    //     // if (progress === 1) {

    //     // }
    //     console.log('splat complete', progress);
    //   }
    // );
    // return this.model;
    // this.model
    //   .addSplatScene(url, {
    //     showLoadingUI: false,
    //     progressiveLoad: true
    //   })
    //   .then(e => {
    //     console.log('e', e);
    //     console.log('this.model', this.model);
    //     this.model.start();
    //   });
    // return this.model;
    return new Promise((resolve, reject) => {
      this.model
        .addSplatScene(url, {
          showLoadingUI: false,
          progressiveLoad: true
        })
        .then(() => {
          // this.model.start();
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
