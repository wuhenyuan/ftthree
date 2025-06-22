/*
 * @Author: xiejiahao john@frontop.cn
 * @Date: 2024-05-07 15:54:39
 * @LastEditors: xiejiahao john@frontop.cn
 * @LastEditTime: 2024-05-08 16:04:02
 * @FilePath: \ftthree\src\object\proxy\TileSetProxy.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Box3, Euler } from 'three';
import BaseProxy from './BaseProxy';
import { ProxyMappingType } from '../../enum';

export default class GuassianProxy extends BaseProxy {
  static type = ProxyMappingType.guassianSplat;

  constructor(app, params) {
    super(app, params);
    this.isGuassianSplat = true;
    this.box = new Box3();
    this._url = null; // 服务路径
    this._removed = false;
    this.signRegistUpdate = false;
    this.animationKey = `${this.constructor.type}_Update_${this.uuid.toLocaleUpperCase()}`;
    this.lastRotation = new Euler();
  }

  async load(d) {
    const { url } = d;
    this._url = url;

    const { accessibleUrl, size, data } = await this.app.indexdb.resolveMedia(url, this.name);

    if (size === 0) {
      console.error('Model Size: 0');
      this.removeFromParent();
      return;
    }

    // 如果有data，说明是splat文件，直接使用数据加载
    if (data) {
      const model = await this.app.loader.loadSplatData(data);
      if (!model) {
        throw new Error('Model loading failed.');
      }

      // 绑定模型到节点
      this.node.model = model;

      if (typeof model.viewer.start === 'function') {
        this.render();
      }

      // eslint-disable-next-line consistent-return
      return model;
    }

    // 其他类型文件使用URL加载
    const model = await this.app.loader.load(accessibleUrl);
    if (!model) {
      throw new Error('Model loading failed.');
    }

    // 绑定模型到节点
    this.node.model = model;

    if (typeof model.viewer.start === 'function') {
      this.render();
    }

    // eslint-disable-next-line consistent-return
    return model;
  }

  /**
   * 渲染图层
   */
  render() {
    if (!this.signRegistUpdate) {
      // 注册动画
      // this.signRegistUpdate = true;
      this.app.animationManager.regist(this.animationKey, () => {
        this.onUpdate();
      });
    }
  }

  /**
   * @description 更新矩阵及位置
   */
  onUpdate() {
    // this.node.model.viewer.update();
    // this.node.model.viewer.render();
    if (!this.node?.model && !this.node.model?.parent) return;
    if (!this.node.model.parent.rotation.equals(this.lastRotation)) {
      this.node.model.viewer.runSplatSort(true);
      this.lastRotation.copy(this.node.model.parent.rotation);
    }
  }

  /**
   *  序列化方法
   */
  serialize() {} //

  // /**
  //  * 反序列化方法
  //  *
  //  * @param data
  //  */
  // async deserialize(data) {
  //   if (data.url && (data.url !== this.url || !this.node)) {
  //     this.createNode(data);
  //     if (this.node) {
  //       await this.load({ ...data });
  //       super.deserialize(data);
  //       this.resetProperty('position', data);
  //       this.resetProperty('rotation', data);
  //       this.resetProperty('scale', data);

  //       if (this.isReady) {
  //         data.complete(this);
  //       }
  //     }
  //   } else {
  //     data.error?.(this);
  //   }
  // }

  async deserialize(data) {
    if (data.url && (data.url !== this.url || !this.node)) {
      this.createNode(data);

      if (this.node) {
        try {
          await this.load({ ...data });

          super.deserialize(data);
          this.resetProperty('position', data);
          this.resetProperty('rotation', data);
          this.resetProperty('scale', data);

          console.log('this.node.model', this.node.model);

          if (this.node.isReady) {
            data.complete?.(this);
          }

          // if (typeof this.onReady === 'function') {
          //   this.onReady();
          // }
        } catch (error) {
          data.error?.(this);
        }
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

  update() {}
}
