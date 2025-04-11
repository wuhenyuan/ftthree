/* eslint-disable import/no-unresolved */
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader';
import { LoadingManager, Group, Vector3 } from 'three';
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
    tilesRenderer.lruCache.unloadPercent = 0.1;
    // tilesRenderer.lruCache.downloadQueue = new PriorityQueue();
    // tilesRenderer.lruCache.parseQueue = new PriorityQueue();
    // tilesRenderer.lruCache.parseQueue.maxJobs = 5;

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

    tilesRenderer.downloadQueue.maxJobs = 20;
    tilesRenderer.parseQueue.maxJobs = 10;

    tilesRenderer.downloadQueue.priorityCallback = (itemA, itemB) => {
      const errorA = this.calculateScreenCenterError(itemA);
      const errorB = this.calculateScreenCenterError(itemB);
      const distanceA = itemA.__distanceFromScreenCenter || Infinity;
      const distanceB = itemB.__distanceFromScreenCenter || Infinity;
      return distanceA - distanceB || errorA - errorB;
    };

    tilesRenderer.downloadQueue.schedulingCallback = callback => setTimeout(callback, 0);

    tilesRenderer.setCamera(this.camera);
    tilesRenderer.setResolutionFromRenderer(this.camera, this.renderer);
    tilesRenderer.fetchOptions.mode = 'cors';
    offsetParent.add(tilesRenderer.group);

    this.tilesRenderers.push(tilesRenderer);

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

    const { box } = item.boundingVolume;
    const minX = box[0];
    const minY = box[1];
    const minZ = box[2];
    const maxX = box[3];
    const maxY = box[4];
    const maxZ = box[5];

    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    const centerZ = (minZ + maxZ) / 2;

    const center = new Vector3(centerX, centerY, centerZ);
    const tilePosition = center.clone();
    tilePosition.project(this.camera);

    const screenCenter = new Vector3(0, 0, 0);
    const distanceToScreenCenter = tilePosition.distanceTo(screenCenter);

    const baseError = item.geometricError || 1;

    // 获取相机的 FOV 并进行归一化
    const { fov } = this.camera;
    const fovFactor = Math.min(fov / Math.PI, 1); // 归一化 FOV，假设最大值为 π

    // 计算屏幕空间误差 (SSE)
    const sse = this.calculateScreenSpaceError(item, distanceToScreenCenter);
    const sseFactor = Math.min(sse / 100, 1); // 假设最大 SSE 为 100

    // 归一化和缩放因子
    const distanceFactor = Math.min(distanceToScreenCenter / 10, 1);
    const errorFactor = Math.min(baseError / 10, 1);
    const depthFactor = Math.min(item.__depth / 10, 1);

    // 新的优先级计算，包含 FOV 和 SSE 因子
    const priority = this.normalizeAndCombineFactors(
      distanceFactor,
      errorFactor,
      depthFactor,
      fovFactor,
      sseFactor
    );

    // eslint-disable-next-line no-param-reassign
    item.__screenCenterError = priority;
    // eslint-disable-next-line no-param-reassign
    item.__distanceFromScreenCenter = distanceToScreenCenter;

    return priority;
  }

  calculateScreenSpaceError(item, distanceToScreenCenter) {
    if (!item) return 0;

    const geometricError = item.geometricError ?? 1;
    if (geometricError <= 0) return 0;

    const fovRad = (this.camera.fov * Math.PI) / 180;
    const sseDenominator = 2 * Math.tan(fovRad / 2);

    const distance = Math.max(distanceToScreenCenter, 1e-6); // 防止0除
    const screenHeight = this.renderer.domElement.clientHeight;

    return (geometricError * screenHeight) / (distance * sseDenominator);
  }

  normalizeAndCombineFactors(distanceFactor, errorFactor, depthFactor, fovFactor, sseFactor) {
    // 归一化并将因子组合成一个单一的优先级值
    const distanceDigits = this.isolateDigits(distanceFactor, 4, 0);
    const errorDigits = this.isolateDigits(errorFactor, 4, 4);
    const depthDigits = this.isolateDigits(depthFactor, 4, 8);
    const fovDigits = this.isolateDigits(fovFactor, 4, 12);
    const sseDigits = this.isolateDigits(sseFactor, 4, 16);

    return distanceDigits + errorDigits + depthDigits + fovDigits + sseDigits;
  }

  isolateDigits(normalizedValue, numberOfDigits, leftShift) {
    // eslint-disable-next-line no-restricted-properties
    const scaled = normalizedValue * Math.pow(10, numberOfDigits);
    const integer = parseInt(scaled, 10);
    // eslint-disable-next-line no-restricted-properties
    return integer * Math.pow(10, leftShift);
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
  }
}

export default TileSetLayer;
