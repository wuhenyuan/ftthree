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
    this._errorThreshold = 10;
    // this._maxDepth = 30;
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

    tilesRenderer.errorTarget = 6;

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

    tilesRenderer.lruCache.maxSize = 10000;
    tilesRenderer.lruCache.minSize = 8000;
    tilesRenderer.lruCache.maxBytesSize = 4 * 2 ** 30; // 1GB = 1,073,741,824 字节
    tilesRenderer.lruCache.minByteSize = 2 * 2 ** 30; // 0.8GB = 858,993,459 字节
    offsetParent.scale.set(size, size, size);

    tilesRenderer.addEventListener('load-model', ({ tile }) => {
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

  get size() {
    return this._size;
  }

  update(param) {
    // this.errorTarget = param.errorTarget || this.errorTarget;
    this.size = param.size || this.size;
    this.rotation = param.rotation || this.rotation;
    this.position = param.position || this.position;
    // if (this.tilesRenderer) {
    // this.tilesRenderer.errorThreshold = param.errorThreshold || 5;
    // this.tilesRenderer.maxDepth = param.maxDepth || 30;
    // }
  }
}
