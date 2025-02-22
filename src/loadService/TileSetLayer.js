// /*
//  * @Author: xiejiahao john@frontop.cn
//  * @Date: 2024-04-25 18:20:49
//  * @LastEditors: xiejiahao john@frontop.cn
//  * @LastEditTime: 2024-05-08 15:01:07
//  * @FilePath: \ftthree\src\loadService\TileSetLayer.js
//  * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
//  */
// import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';
// import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader';
// import { LoadingManager, Group } from 'three';
// // eslint-disable-next-line import/no-extraneous-dependencies
// import { TilesRenderer, GLTFExtensionsPlugin } from '3d-tiles-renderer';
// // eslint-disable-next-line import/no-unresolved
// // import { GLTFExtensionsPlugin } from '3d-tiles-renderer/plugins';

// /**
//  * @description 3dtiles瓦片图层
//  * @param {ftthree.renderer} renderer - 渲染器
//  */

// class TileSetLayer {
//   constructor(app) {
//     this.app = app;
//     this.camera = app.camera.object;
//     this.renderer = app.renderer;
//     this.tilesRenderer = null;
//   }

//   addTileset(url, key) {
//     const offsetParent = new Group();
//     if (key) offsetParent.name = key;

//     this.tilesRenderer = new TilesRenderer(url);

//     this.initLoader(this.tilesRenderer);
//     this.tilesRenderer.setCamera(this.camera);
//     this.tilesRenderer.setResolutionFromRenderer(this.camera, this.renderer);
//     this.tilesRenderer.fetchOptions.mode = 'cors';
//     offsetParent.add(this.tilesRenderer.group);
//     console.log('offsetParent', offsetParent);

//     return { offsetParent, tilesRenderer: this.tilesRenderer };
//   }

//   initLoader(tilesRenderer) {
//     const MANAGER = tilesRenderer.manager || new LoadingManager();
//     MANAGER.onLoad = () => {
//       // console.log('Loading complete!');
//     };

//     MANAGER.onError = url => {
//       console.log(`There was an error loading ${url}`);
//     };

//     const DRACO_LOADER = new DRACOLoader(MANAGER);
//     DRACO_LOADER.setDecoderPath(
//       `${
//         this.app.publicPath ? `${this.app.publicPath}version-test/assets/public` : './public'
//       }/draco/`
//     );
//     DRACO_LOADER.setDecoderConfig({ type: 'js' });
//     DRACO_LOADER.preload();

//     const KTX2_LOADER = new KTX2Loader(MANAGER);
//     // KTX2_LOADER.setTranscoderPath('./basis/');
//     KTX2_LOADER.setTranscoderPath(
//       `${
//         this.app.publicPath ? `${this.app.publicPath}version-test/assets/public` : './public'
//       }/basis/`
//     );
//     KTX2_LOADER.detectSupport(this.renderer);

//     tilesRenderer.registerPlugin(
//       new GLTFExtensionsPlugin({
//         rtc: true,
//         dracoLoader: DRACO_LOADER,
//         ktxLoader: KTX2_LOADER
//       })
//     );
//     // MANAGER.addHandler(/\.ktx2$/, KTX2_LOADER);
//   }
// }

// export default TileSetLayer;

// 优先队列测试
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
    console.log('offsetParent', offsetParent);

    // 将新创建的 tilesRenderer 添加到 tilesRenderers 数组
    this.tilesRenderers.push(tilesRenderer);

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

// 优先队列测试

// import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';
// import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader';
// import { LoadingManager, Group } from 'three';
// // eslint-disable-next-line import/no-extraneous-dependencies
// import { TilesRenderer, GLTFExtensionsPlugin } from '3d-tiles-renderer';

// /**
//  * @description 3dtiles瓦片图层
//  * @param {ftthree.renderer} renderer - 渲染器
//  */
// class TileSetLayer {
//   constructor(app) {
//     this.app = app;
//     this.camera = app.camera.object;
//     this.renderer = app.renderer;
//     this.tilesRenderers = []; // 用于存储多个 TilesRenderer
//     this.sharedCache = null; // 共享的 LRU 缓存
//     this.sharedDownloadQueue = null; // 共享的下载队列
//     this.sharedParseQueue = null; // 共享的解析队列
//   }

//   addTileset(url, key) {
//     const offsetParent = new Group();
//     if (key) offsetParent.name = key;

//     const tilesRenderer = new TilesRenderer(url);
//     this.initLoader(tilesRenderer);

//     // 如果这是第一个 tilesRenderer，则初始化共享的缓存和队列
//     if (this.tilesRenderers.length === 0) {
//       this.sharedCache = tilesRenderer.lruCache;
//       this.sharedDownloadQueue = tilesRenderer.downloadQueue;
//       this.sharedParseQueue = tilesRenderer.parseQueue;
//     } else {
//       // 设置第二个及以后的 tilesRenderer 使用共享的缓存和队列
//       tilesRenderer.lruCache = this.sharedCache;
//       tilesRenderer.downloadQueue = this.sharedDownloadQueue;
//       tilesRenderer.parseQueue = this.sharedParseQueue;
//     }

//     // 设置最大任务数，避免一次处理过多任务
//     tilesRenderer.downloadQueue.maxJobs = 6; // 限制最大并发任务数为6

//     // 设置任务优先级，以确保靠近相机的瓦片优先加载
//     tilesRenderer.downloadQueue.priorityCallback = (itemA, itemB) => {
//       const distA = this.calculateDistance(itemA, this.camera.position);
//       const distB = this.calculateDistance(itemB, this.camera.position);
//       return distA - distB; // 距离较近的瓦片优先加载
//     };

//     // 自定义任务调度，使用 requestAnimationFrame 来控制加载任务的执行
//     tilesRenderer.downloadQueue.schedulingCallback = callback => {
//       requestAnimationFrame(() => {
//         callback(); // 使用 requestAnimationFrame 确保任务不会在单一帧内过多执行
//       });
//     };

//     tilesRenderer.setCamera(this.camera);
//     tilesRenderer.setResolutionFromRenderer(this.camera, this.renderer);
//     tilesRenderer.fetchOptions.mode = 'cors';
//     offsetParent.add(tilesRenderer.group);

//     // 将新创建的 tilesRenderer 添加到 tilesRenderers 数组
//     this.tilesRenderers.push(tilesRenderer);

//     console.log('offsetParent', offsetParent);

//     return { offsetParent, tilesRenderer };
//   }

//   calculateDistance(tile, cameraPosition) {
//     // 检查 tile 是否有有效的 boundingVolume 和 center
//     if (!tile.boundingVolume || !tile.boundingVolume.center) {
//       // 如果没有 boundingVolume 或 center，则返回一个较大的默认值，避免影响排序
//       // console.warn(`Tile missing boundingVolume or center: ${tile}`);
//       return Infinity; // 返回一个很大的值，让没有有效数据的瓦片在队列中排在后面
//     }

//     // 计算瓦片与相机的距离
//     const dx = tile.boundingVolume.center.x - cameraPosition.x;
//     const dy = tile.boundingVolume.center.y - cameraPosition.y;
//     const dz = tile.boundingVolume.center.z - cameraPosition.z;
//     return Math.sqrt(dx * dx + dy * dy + dz * dz); // 欧几里得距离
//   }

//   initLoader(tilesRenderer) {
//     const MANAGER = tilesRenderer.manager || new LoadingManager();
//     MANAGER.onLoad = () => {
//       // console.log('Loading complete!');
//     };

//     MANAGER.onError = url => {
//       console.log(`There was an error loading ${url}`);
//     };

//     const DRACO_LOADER = new DRACOLoader(MANAGER);
//     DRACO_LOADER.setDecoderPath(
//       `${
//         this.app.publicPath ? `${this.app.publicPath}version-test/assets/public` : './public'
//       }/draco/`
//     );
//     DRACO_LOADER.setDecoderConfig({ type: 'js' });
//     DRACO_LOADER.preload();

//     const KTX2_LOADER = new KTX2Loader(MANAGER);
//     KTX2_LOADER.setTranscoderPath(
//       `${
//         this.app.publicPath ? `${this.app.publicPath}version-test/assets/public` : './public'
//       }/basis/`
//     );
//     KTX2_LOADER.detectSupport(this.renderer);

//     tilesRenderer.registerPlugin(
//       new GLTFExtensionsPlugin({
//         rtc: true,
//         dracoLoader: DRACO_LOADER,
//         ktxLoader: KTX2_LOADER
//       })
//     );
//     // MANAGER.addHandler(/\.ktx2$/, KTX2_LOADER);
//   }
// }

// export default TileSetLayer;
