/*
 * @Author: xiejiahao john@frontop.cn
 * @Date: 2024-04-25 18:20:49
 * @LastEditors: xiejiahao john@frontop.cn
 * @LastEditTime: 2024-05-08 15:01:07
 * @FilePath: \ftthree\src\loadService\TileSetLayer.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader';
import { LoadingManager, Group } from 'three';
// eslint-disable-next-line import/no-extraneous-dependencies
import { TilesRenderer, GLTFCesiumRTCExtension } from '3d-tiles-renderer';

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

  // addTileset(url, key) {
  //   const offsetParent = new Group();
  //   if(key) offsetParent.name = key;
  //   this.tilesRenderer = new TilesRenderer(url);
  //   this.tilesRenderer.fetchOptions.mode = "cors";
  //   this.initLoader(this.tilesRenderer.manager);
  //   this.tilesRenderer.setCamera(this.camera);
  //   this.tilesRenderer.setResolutionFromRenderer(this.camera, this.renderer);
  //   offsetParent.add(this.tilesRenderer.group);
  //   return { offsetParent, tilesRenderer: this.tilesRenderer};
  // }
  addTileset(url, key) {
    const offsetParent = new Group();
    if (key) offsetParent.name = key;

    this.tilesRenderer = new TilesRenderer(url);
    this.tilesRenderer.fetchOptions.mode = 'cors';

    // 初始化加载器
    this.initLoader(this.tilesRenderer.manager);
    this.tilesRenderer.setCamera(this.camera);
    this.tilesRenderer.setResolutionFromRenderer(this.camera, this.renderer);

    // 将 `tilesRenderer.group` 添加到 `offsetParent`
    offsetParent.add(this.tilesRenderer.group);

    // 返回对象而不是 Promise
    return { offsetParent, tilesRenderer: this.tilesRenderer };
  }

  initLoader(manager) {
    const MANAGER = manager || new LoadingManager();
    MANAGER.onLoad = () => {
      console.log('Loading complete!');
    };

    MANAGER.onError = url => {
      console.log(`There was an error loading ${url}`);
    };
    const DRACO_LOADER = new DRACOLoader();
    DRACO_LOADER.setDecoderPath(
      `${
        this.app.publicPath ? `${this.app.publicPath}version-test/assets/public` : './public'
      }/draco/`
    );
    DRACO_LOADER.setDecoderConfig({ type: 'js' });
    DRACO_LOADER.preload();

    const KTX2_LOADER = new KTX2Loader();
    KTX2_LOADER.setTranscoderPath('./basis/');
    KTX2_LOADER.detectSupport(this.renderer);

    this.loader = new GLTFLoader(manager);
    this.loader.setDRACOLoader(DRACO_LOADER);
    this.loader.setKTX2Loader(KTX2_LOADER);
    this.loader.register(() => new GLTFCesiumRTCExtension());
    manager.addHandler(/\.gltf$/, this.loader);
  }
}

export default TileSetLayer;
