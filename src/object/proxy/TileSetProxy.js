/*
 * @Author: xiejiahao john@frontop.cn
 * @Date: 2024-05-07 15:54:39
 * @LastEditors: xiejiahao john@frontop.cn
 * @LastEditTime: 2024-05-08 16:04:02
 * @FilePath: \ftthree\src\object\proxy\TileSetProxy.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Vector3, Box3 } from 'three';
import BaseProxy from './BaseProxy';
import { ProxyMappingType } from '../../enum';
// import {
//   DebugTilesPlugin,
//   ImplicitTilingPlugin,
//   TileCompressionPlugin,
//   ReorientationPlugin,
//   UnloadTilesPlugin
// } from '3d-tiles-renderer/plugins';

export default class TileSetProxy extends BaseProxy {
  static type = ProxyMappingType.tileSet;

  constructor(app, params) {
    super(app, params);
    this.is3dTiles = true;
    this.box = new Box3();
    this._url = null; // 服务路径
    this._errorTarget = 3; // 屏幕误差检测
    this._size = null; // 比例
    this._removed = false;
    this.signRegistUpdate = false;
    this.animationKey = `${this.constructor.type}_Update_${this.uuid.toLocaleUpperCase()}`;
    this._errorThreshold = 1; // 误差阈值
    this._maxDepth = 30; // 最大深度
    this._lruCache = {
      maxSize: 10000, // 最大缓存大小
      minSize: 8000, // 最小缓存大小
      maxBytesSize: 4 * 2 ** 30, // 最大缓存字节大小
      minBytesSize: 2 * 2 ** 30 // 最小缓存字节大小
    };
  }

  /**
   * 加载资源
   *
   * @param {object} data - 数据
   */
  async load(data) {
    const { url, errorTarget, size } = data;
    this._url = url;
    this._errorTarget = errorTarget;
    this._size = size;
    const { offsetParent, tilesRenderer } = await this.app.loader.load(url);

    tilesRenderer.errorTarget = 13;
    tilesRenderer.errorThreshold = 8;

    // 调试
    // tilesRenderer.registerPlugin(new DebugTilesPlugin());
    // const plugin = tilesRenderer.getPluginByName('DEBUG_TILES_PLUGIN');
    // plugin.enabled = true;
    // plugin.displayBoxBounds = true;
    // plugin.displayParentBounds = true;

    // tilesRenderer.registerPlugin(new ImplicitTilingPlugin());
    // tilesRenderer.registerPlugin(new TileCompressionPlugin());

    // tilesRenderer.errorThreshold = 1000;
    // tilesRenderer.maxDepth = 33;

    tilesRenderer.lruCache.maxSize = this._lruCache.maxSize;
    tilesRenderer.lruCache.minSize = this._lruCache.minSize;
    tilesRenderer.lruCache.maxBytesSize = this._lruCache.maxBytesSize;
    tilesRenderer.lruCache.minBytesSize = this._lruCache.minBytesSize;
    offsetParent.scale.set(size, size, size);

    tilesRenderer.addEventListener('load-model', ({ tile }) => {
      console.log('load-model', tile);
      const upAxis = new Vector3(0, 1, 0);
      const transform = tile.transform || tile.parent?.parent?.transform;
      if (transform)
        offsetParent.quaternion.setFromUnitVectors(
          new Vector3().fromArray(transform, 2 * 4),
          upAxis
        );
    });
    this.node.add(offsetParent);
    this.tilesRenderer = tilesRenderer;
    this.render();
  }

  test() {
    const result = new Vector3();
    // 多个城市坐标
    const cities = [
      // { name: '北京', lat: 39.9042, lon: 116.4074, height: 50 },
      // { name: '上海', lat: 31.2304, lon: 121.4737, height: 10 },
      // { name: '广州', lat: 23.1291, lon: 113.2644, height: 20 },
      { name: '测试', lat: 24.3873, lon: 109.3814, height: 20 }
    ];

    cities.forEach(city => {
      const latRad = (city.lat * Math.PI) / 180;
      const lonRad = (city.lon * Math.PI) / 180;

      this.tilesRenderer.ellipsoid.getPositionToSurfacePoint(latRad, lonRad, city.height, result);

      console.log(`${city.name}:`, result);
    });
  }

  /**
   * 渲染图层
   *
   * @param {string} url - 资源路径
   */
  render() {
    if (!this.signRegistUpdate) {
      // 注册动画
      this.signRegistUpdate = true;
      this.app.animationManager.regist(this.animationKey, () => {
        this.onUpdate();
      });
    }
  }

  /**
   * 更新矩阵及位置
   *
   * @param {string} url - 资源路径
   */
  onUpdate() {
    if (this.tilesRenderer.getBoundingBox(this.box)) {
      this.box.getCenter(this.tilesRenderer.group.position);
      this.tilesRenderer.group.position.multiplyScalar(-1);
    }
    this.tilesRenderer.group.parent.updateMatrixWorld(true);
    this.app.camera.object.updateMatrixWorld();
    // this.tilesRenderer.update();

    // 只更新视椎体内的瓦片
    this.tilesRenderer.update(); // 正确更新瓦片状态
    this.tilesRenderer.traverse(tile => {
      if (tile.visible) {
        // 仅处理可见瓦片
        // eslint-disable-next-line no-param-reassign
        tile.__visible = true;
      } else {
        // eslint-disable-next-line no-param-reassign
        tile.__visible = false;
      }
    });

    // 避免重复渲染 场景卡顿
    // this.app.renderer.render(this.app.scene, this.app.camera.object);
  }

  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 反序列化方法
   *
   * @param data
   */
  deserialize(data) {
    if (data.url && (data.url !== this.url || !this.node)) {
      this.createNode(data);
      if (this.node) {
        this.load({ errorTarget: this.errorTarget, ...data });
        super.deserialize(data);
      }
    } else {
      data.error?.(this);
    }
  }

  /**
   * 创建node
   *
   * @param data
   * @param {string} data.type - node类型
   */
  createNode(data) {
    const node = this.objects.createNode(data.type);
    this.node = node;
  }

  /**
   * @description 设置/获取3dtiles资源路径
   * @param {string} value - 资源路径
   */
  set url(value) {
    if (!value || !this.node) return;
    setTimeout(() => {
      this.load(value);
    });
  }

  get url() {
    return this._url;
  }

  /**
   * @description 设置误差检测目标数
   * @param {number} value - 误差检测目标数
   */
  set errorTarget(value) {
    this._errorTarget = value;
    this.tilesRenderer.errorTarget = value;
  }

  get errorTarget() {
    return this._errorTarget;
  }

  /**
   * @description 设置误差阈值
   * @param {number} value - 误差阈值
   */
  set errorThreshold(value) {
    this._errorThreshold = value;
    this.tilesRenderer.errorThreshold = value;
  }

  get errorThreshold() {
    return this._errorThreshold;
  }

  // set maxDepth(value) {
  //   this._maxDepth = value;
  //   this.tilesRenderer.maxDepth = value;
  // }

  // get maxDepth() {
  //   return this._maxDepth;
  // }

  /**
   * @description 设置比例大小
   * @param {number}  value - 比例大小
   */
  set size(value) {
    this._size = value;
    this.tilesRenderer.group.parent.scale.set(value, value, value);
  }

  /**
   * @description 设置 最大缓存字节大小，单位MB
   * @param {number} value - 最大缓存字节大小
   */
  set maxBytesSize(value) {
    this._lruCache.maxBytesSize = value * 1024 * 1024;
    this.tilesRenderer.lruCache.maxBytesSize = this._lruCache.maxBytesSize;
  }

  /**
   * @description 获取 最大缓存字节大小，单位MB
   * @returns {number} - 最大缓存字节大小
   */
  get maxBytesSize() {
    return this._lruCache.maxBytesSize / 1024 / 1024;
  }

  update(param) { 
    this.errorTarget = param.errorTarget || this.errorTarget; // 误差检测目标数
    this.size = param.size || this.size; // 比例大小
    this.rotation = param.rotation || this.rotation; // 旋转
    this.position = param.position || this.position; // 位置
    this.maxBytesSize = param.maxBytesSize || this.maxBytesSize; // 最大缓存字节大小
  }
}
