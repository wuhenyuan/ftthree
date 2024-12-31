/*
 * @Author: xiejiahao john@frontop.cn
 * @Date: 2024-04-25 18:20:49
 * @LastEditors: xiejiahao john@frontop.cn
 * @LastEditTime: 2024-05-08 15:01:07
 * @FilePath: \ftthree\src\loadService\TileSetLayer.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader';
import { LoadingManager, Group } from 'three';
// eslint-disable-next-line import/no-extraneous-dependencies
import { TilesRenderer, GLTFExtensionsPlugin } from '3d-tiles-renderer';
// eslint-disable-next-line import/no-unresolved
// import { GLTFExtensionsPlugin } from '3d-tiles-renderer/plugins';

/**
 * @description 3dtiles瓦片图层
 * @param {ftthree.renderer} renderer - 渲染器
 */

class TileSetLayer {
  constructor(app) {
    this.app = app;
    this.camera = app.camera.object;
    this.renderer = app.renderer;
    this.tilesRenderer = null;
  }

  addTileset(url, key) {
    const offsetParent = new Group();
    if (key) offsetParent.name = key;

    this.tilesRenderer = new TilesRenderer(url);

    this.initLoader(this.tilesRenderer);
    this.tilesRenderer.setCamera(this.camera);
    this.tilesRenderer.setResolutionFromRenderer(this.camera, this.renderer);
    this.tilesRenderer.fetchOptions.mode = 'cors';
    offsetParent.add(this.tilesRenderer.group);
    console.log('offsetParent', offsetParent);

    return { offsetParent, tilesRenderer: this.tilesRenderer };
  }

  initLoader(tilesRenderer) {
    const MANAGER = tilesRenderer.manager || new LoadingManager();
    MANAGER.onLoad = () => {
      // console.log('Loading complete!');
    };

    MANAGER.onError = url => {
      console.log(`There was an error loading ${url}`);
    };

    const DRACO_LOADER = new DRACOLoader(MANAGER);
    DRACO_LOADER.setDecoderPath(
      `${
        this.app.publicPath ? `${this.app.publicPath}version-test/assets/public` : './public'
      }/draco/`
    );
    DRACO_LOADER.setDecoderConfig({ type: 'js' });
    DRACO_LOADER.preload();

    const KTX2_LOADER = new KTX2Loader(MANAGER);
    // KTX2_LOADER.setTranscoderPath('./basis/');
    KTX2_LOADER.setTranscoderPath(
      `${
        this.app.publicPath ? `${this.app.publicPath}version-test/assets/public` : './public'
      }/basis/`
    );
    KTX2_LOADER.detectSupport(this.renderer);

    tilesRenderer.registerPlugin(
      new GLTFExtensionsPlugin({
        rtc: true,
        dracoLoader: DRACO_LOADER,
        ktxLoader: KTX2_LOADER
      })
    );
    // MANAGER.addHandler(/\.ktx2$/, KTX2_LOADER);
  }
}

export default TileSetLayer;
