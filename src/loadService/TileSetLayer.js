import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader';
import { LoadingManager, Group } from 'three';
// eslint-disable-next-line import/no-extraneous-dependencies
import { TilesRenderer, GLTFExtensionsPlugin } from '3d-tiles-renderer';

/**
 * @description 3dtiles瓦片图层
 * @param {ftthree.renderer} renderer - 渲染器
 */
class TileSetLayer {
  constructor(app) {
    this.app = app;
    this.camera = app.camera.object;
    this.renderer = app.renderer;
    this.tilesRenderers = []; // 用于存储多个 TilesRenderer
    this.sharedCache = null; // 共享的 LRU 缓存
    this.sharedDownloadQueue = null; // 共享的下载队列
    this.sharedParseQueue = null; // 共享的解析队列
  }

  addTileset(url, key) {
    const offsetParent = new Group();
    if (key) offsetParent.name = key;

    const tilesRenderer = new TilesRenderer(url);
    this.initLoader(tilesRenderer);

    // 如果这是第一个 tilesRenderer，则初始化共享的缓存和队列
    if (this.tilesRenderers.length === 0) {
      this.sharedCache = tilesRenderer.lruCache;
      this.sharedDownloadQueue = tilesRenderer.downloadQueue;
      this.sharedParseQueue = tilesRenderer.parseQueue;
    } else {
      // 设置第二个及以后的 tilesRenderer 使用共享的缓存和队列
      tilesRenderer.lruCache = this.sharedCache;
      tilesRenderer.downloadQueue = this.sharedDownloadQueue;
      tilesRenderer.parseQueue = this.sharedParseQueue;
    }

    tilesRenderer.setCamera(this.camera);
    tilesRenderer.setResolutionFromRenderer(this.camera, this.renderer);
    tilesRenderer.fetchOptions.mode = 'cors';
    offsetParent.add(tilesRenderer.group);

    // 将新创建的 tilesRenderer 添加到 tilesRenderers 数组
    this.tilesRenderers.push(tilesRenderer);

    console.log('offsetParent', offsetParent);

    return { offsetParent, tilesRenderer };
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
    MANAGER.addHandler(/\.ktx2$/, KTX2_LOADER);
    // MANAGER.addHandler(/\.gltf$/, GLTFLoader);
    // MANAGER.addHandler(/\.glb$/, gltfLoader);
  }
}

export default TileSetLayer;
