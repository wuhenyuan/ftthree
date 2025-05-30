/* eslint-disable no-shadow */
// eslint-disable-next-line import/no-extraneous-dependencies
import * as GaussianSplats3D from '@mkkellogg/gaussian-splats-3d';

const { SceneFormat } = GaussianSplats3D;

/**
 * @description 支持加载高斯溅射模型
 */
class GuassianSplattingLayer {
  constructor(renderer, camera) {
    this.renderer = renderer;
    this.camera = camera;
  }

  // initLoader(manager) {
  //   // this.MANAGER = manager || new LoadingManager();

  //   // this.MANAGER.onLoad = () => {
  //   //   console.log('Loading complete!');
  //   // };

  //   // this.MANAGER.onError = url => {
  //   //   console.log(`There was an error loading ${url}`);
  //   // };
  //   this.model = new GaussianSplats3D.DropInViewer({
  //     selfDrivenMode: false,
  //     renderer: this.renderer,
  //     camera: this.camera,
  //     useBuiltInControls: false,
  //     sharedMemoryForWorkers: false,
  //     gpuAcceleratedSort: false,
  //     dynamicScene: true,
  //     sceneRevealMode: GaussianSplats3D.SceneRevealMode.Instant,
  //     integerBasedSort: false
  //   });
  // }

  createModel() {
    return new GaussianSplats3D.DropInViewer({
      selfDrivenMode: false,
      renderer: this.renderer,
      camera: this.camera,
      useBuiltInControls: false,
      sharedMemoryForWorkers: false,
      gpuAcceleratedSort: false,
      dynamicScene: false,
      sceneRevealMode: GaussianSplats3D.SceneRevealMode.Instant,
      integerBasedSort: false
    });
  }

  async addGuassianLayer(url) {
    const model = this.createModel();
    try {
      while (model.viewer.isLoadingOrUnloading()) {
        // eslint-disable-next-line no-await-in-loop
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      await model.addSplatScene(url, {
        showLoadingUI: false,
        progressiveLoad: true
      });

      return model;
    } catch (error) {
      console.error('Error loading splat scene:', error);
      throw error;
    }
  }

  async loadSplatData(data) {
    const model = this.createModel();
    try {
      while (model.viewer.isLoadingOrUnloading()) {
        // eslint-disable-next-line no-await-in-loop
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      const blob = new Blob([data], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);

      try {
        // 首先尝试 Splat 格式，因为这是最常见的格式
        await model.addSplatScene(url, {
          showLoadingUI: false,
          progressiveLoad: true,
          format: SceneFormat.Splat
        });
        console.log('Successfully loaded with Splat format');
        return model;
      } catch (error) {
        console.log('Failed with Splat format:', error);

        // 如果 Splat 格式失败，尝试 KSplat 格式
        try {
          await model.addSplatScene(url, {
            showLoadingUI: false,
            progressiveLoad: true,
            format: SceneFormat.KSplat
          });
          console.log('Successfully loaded with KSplat format');
          return model;
        } catch (error) {
          console.log('Failed with KSplat format:', error);

          // 最后尝试 Ply 格式
          try {
            await model.addSplatScene(url, {
              showLoadingUI: false,
              progressiveLoad: true,
              format: SceneFormat.Ply
            });
            console.log('Successfully loaded with Ply format');
            return model;
          } catch (error) {
            console.log('Failed with Ply format:', error);
            throw error;
          }
        }
      } finally {
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Error loading splat data:', error);
      throw error;
    }
  }
}
export default GuassianSplattingLayer;
