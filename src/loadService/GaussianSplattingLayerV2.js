/* eslint-disable no-shadow */
// eslint-disable-next-line import/no-extraneous-dependencies
import { SplatLoader, SplatMesh } from '@ft/gaussian-splatting';

class GaussianSplattingLayerV2 {
  constructor(renderer, camera, manager) {
    this.renderer = renderer;
    this.camera = camera;
    this.initLoader(manager);
  }

  initLoader(manager) {
    this.MANAGER = manager;
    this.gaussianSplattingLoader = new SplatLoader();

    this.MANAGER.onLoad = () => {
      console.log('Loading complete!');
    };

    this.MANAGER.onError = url => {
      console.log(`There was an error loading ${url}`);
    };
  }

  /**
   * @param {string} url
   * @param {THREE.Scene} scene
   * @returns {Promise<SplatMesh>}
   */
  async addGuassianLayer(url) {
    try {
      const packedSplats = await this.gaussianSplattingLoader.loadAsync(url, event => {
        if (event.type === 'progress') {
          const progress = event.lengthComputable
            ? `${((event.loaded / event.total) * 100).toFixed(2)}%`
            : `${event.loaded} bytes`;
          console.log(`Background download progress: ${progress}`);
        }
      });
      const splatMesh = new SplatMesh({ packedSplats });
      // splatMesh.quaternion.set(1, 0, 0, 0);
      splatMesh.position.set(0, 0, 0);
      splatMesh.scale.set(50, 50, 50);

      return splatMesh;
    } catch (error) {
      console.warn(error);
      throw error;
    }
  }
}
export default GaussianSplattingLayerV2;
