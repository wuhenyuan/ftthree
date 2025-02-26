import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader';
import { LoadingManager, Group,Vector3 } from 'three';
// eslint-disable-next-line import/no-extraneous-dependencies
import { TilesRenderer, GLTFExtensionsPlugin } from '3d-tiles-renderer';
import { DebugTilesPlugin } from '3d-tiles-renderer/plugins';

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

  /**
   * 添加瓦片集
   * @param {string} url - 瓦片集的URL
   * @param {string} key - 瓦片集的键名
   * @returns {object} 包含 offsetParent 和 tilesRenderer 的对象
   */
  addTileset(url, key) {
    const offsetParent = new Group();
    if (key) offsetParent.name = key;

    const tilesRenderer = new TilesRenderer(url);
    this.initLoader(tilesRenderer);

    if (this.tilesRenderers.length === 0) {
        this.sharedCache = tilesRenderer.lruCache;
        this.sharedDownloadQueue = tilesRenderer.downloadQueue;
        this.sharedParseQueue = tilesRenderer.parseQueue;
    } else {
        tilesRenderer.lruCache = this.sharedCache;
        tilesRenderer.downloadQueue = this.sharedDownloadQueue;
        tilesRenderer.parseQueue = this.sharedParseQueue;
    }

    tilesRenderer.downloadQueue.maxJobs = 10; // 增加并发数

    // 调整优先级回调以使用基于屏幕中心的错误度量
    tilesRenderer.downloadQueue.priorityCallback = (itemA, itemB) => {
        const errorA = this.calculateScreenCenterError(itemA);
        const errorB = this.calculateScreenCenterError(itemB);

        return errorA - errorB;
    };

    // 实现调度回调
    tilesRenderer.downloadQueue.schedulingCallback = callback => {
        // 使用 requestAnimationFrame 来调度回调
        requestAnimationFrame(() => {
            callback();
        });
    };

    tilesRenderer.setCamera(this.camera);
    tilesRenderer.setResolutionFromRenderer(this.camera, this.renderer);
    tilesRenderer.fetchOptions.mode = 'cors';
    offsetParent.add(tilesRenderer.group);

    this.tilesRenderers.push(tilesRenderer);

    console.log('offsetParent', offsetParent);

    tilesRenderer.registerPlugin(new DebugTilesPlugin());
    const plugin = tilesRenderer.getPluginByName('DEBUG_TILES_PLUGIN');
    plugin.enabled = true;
    plugin.displayBoxBounds = true;
    plugin.displayParentBounds = true;

    return { offsetParent, tilesRenderer };
  }

  /**
   * 计算基于屏幕中心的错误度量
   * @param {object} item - 瓦片对象
   * @returns {number} 基于屏幕中心的错误度量
   */
  calculateScreenCenterError(item) {
    if (!item || !item.boundingVolume || !item.boundingVolume.box) {
        return Infinity;
    }
    
    // Assuming box is in the format [minX, minY, minZ, maxX, maxY, maxZ]
    const { box } = item.boundingVolume;
    const minX = box[0];
    const minY = box[1];
    const minZ = box[2];
    const maxX = box[3];
    const maxY = box[4];
    const maxZ = box[5];

    // Calculate the center of the box
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    const centerZ = (minZ + maxZ) / 2;
    const tilePosition = new Vector3(centerX, centerY, centerZ);

    // 将瓦片中心投影到屏幕空间
    tilePosition.project(this.camera);

    // 假设屏幕中心在标准化设备坐标 (NDC) 中的 (0, 0)
    const screenCenter = new Vector3(0, 0, 0);

    // 计算到屏幕中心的距离
    const distanceToScreenCenter = tilePosition.distanceTo(screenCenter);

    // 使用基础误差和到屏幕中心距离的加权组合
    const baseError = item.geometricError || 1; // 如果未定义，默认几何误差为1

    // Normalize and scale factors
    const distanceFactor = Math.min(distanceToScreenCenter / 10, 1); // Normalize distance
    const errorFactor = Math.min(baseError / 10, 1); // Normalize error
    const depthFactor = Math.min(item.__depth / 10, 1); // Normalize depth

    // Combine factors into a single priority value
    const priority = (distanceFactor * 1e2) + (errorFactor * 1e1) + depthFactor;

    // 将调整后的误差存储在瓦片中以供以后使用
    // eslint-disable-next-line no-param-reassign
    item.__screenCenterError = priority;
    
    // eslint-disable-next-line no-param-reassign
    item.__distanceFromScreenCenter = distanceToScreenCenter;

    return priority;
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

  /**
   * 更新瓦片渲染器
   */
  update() {
    this.tilesRenderers.forEach(tilesRenderer => {
        tilesRenderer.update();
    });
    requestAnimationFrame(this.update.bind(this));
  }
}

export default TileSetLayer;
