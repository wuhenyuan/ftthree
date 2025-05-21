import { FontLoader } from 'three/examples/jsm/loaders/FontLoader';
// import optimerRegular from 'three/examples/fonts/optimer_regular.typeface.json';
import BaseProxy from './BaseProxy';
// import Alibaba from '../../assets/fonts/Alibaba PuHuiTi_Regular.json';
import { ProxyMappingType } from '../../enum';

export default class TextProxy extends BaseProxy {
  static type = ProxyMappingType.text;

  constructor(app, params) {
    super(app, params);
    this.isText = true;

    // 加载字体文件
    this.fontLoader = new FontLoader();
    this._isReady = false;
  }

  get isReady() {
    return this._isReady;
  }

  get text() {
    return this.node.text;
  }

  /**
   * @description 设置文本内容并更新几何体
   * @param {string} value - 新的文本内容
   */
  set content(value) {
    if (this._content === value) return;
    this._content = value;
    if (this.text) this.node.updateGeometry({ content: value });
  }

  get content() {
    return this._content;
  }

  /**
   * @description 设置字体大小并更新几何体
   * @param {number} value - 新的字体大小
   */
  set size(value) {
    if (this._size === value) return;
    this._size = value;
    if (this.text) this.node.updateGeometry({ size: value });
  }

  get size() {
    return this._size;
  }

  /**
   * @description 设置是否自动换行并更新几何体
   * @param {boolean} value - 是否自动换行
   */
  set isWrap(value) {
    if (this._isWrap === value) return;
    this._isWrap = value;
    if (this.text) this.node.updateGeometry({ isWrap: value });
  }

  get isWrap() {
    return this._isWrap;
  }

  /**
   * @description 设置文本高度并更新几何体
   * @param {number} value - 文本高度
   */
  set height(value) {
    if (this._height === value) return;
    this._height = value;
    if (this.text) this.node.updateGeometry({ height: value });
  }

  get height() {
    return this._height;
  }

  /**
   * @description 设置文本颜色
   * @param {string|number|THREE.Color} value - 文本颜色，可以是字符串、数字或 THREE.Color 实例
   */
  set color(value) {
    if (this._color === value) return;
    this._color = value;
    if (this.text) this.text.material.color.set(value);
  }

  get color() {
    return this._color;
  }

  // async getFontFile() {
  //   try {
  //     const response = await fetch('../../assets/fonts/Alibaba PuHuiTi_Regular.json'); // path为相对路径，例如 './assets/data.json'
  //     if (!response.ok) {
  //       throw new Error('Network response was not ok');
  //     }
  //     const jsonData = await response.json();
  //     const font = await this.fontLoader.loadAsync(jsonData);
  //     console.log(font);
  //     // 在这里可以对jsonData进行进一步处理
  //   } catch (error) {
  //     console.error('Failed to fetch JSON file:', error);
  //   }
  // }

  // getFongFile() {
  //   return new Promise(async (resolve, reject) => {
  //     try {
  //       const jsonData = await fetch('../../assets/fonts/Alibaba PuHuiTi_Regular.json');
  //       resolve(this.fontLoader.loadAsyn(jsonData));
  //     } catch (error) {
  //       reject(error);
  //     }
  //   });
  // }

  /**
   * 加载资源
   *
   * @param text
   */
  async load(text) {
    this.fontFamily = text;
    if (this.app.fontCache.get('Alibaba')) {
      this.font = this.app.fontCache.get('Alibaba');
    } else {
      this.font = await this.fontLoader.loadAsync(
        `${
          this.app.publicPath ? `${this.app.publicPath}version-test/assets` : 'public'
        }/fonts/Alibaba PuHuiTi_Regular.json`
      );
      this._isReady = true;
      // this.font = await this.fontLoader.loadAsync(
      //   `https://www.frontop.cloud/version-test/assets/fonts/Alibaba%20PuHuiTi_Regular.json`
      // );
      // this.font = await this.fontLoader.loadAsync(`fonts/Alibaba PuHuiTi_Regular.json`);
      // await this.getFontFile();
      // this.font = await this.getFongFile(`fonts/Alibaba PuHuiTi_Regular.json`);
      // this.app.fontCache.set('Alibaba', this.font);
    }
  }

  initText() {
    const { content, size, height, color, bgColor, isWrap } = this.data;
    this.content = content;
    this.size = size;
    this.height = height;
    this.color = color;
    this.node.creatTextNode({ content, size, height, color, isWrap, bgColor, font: this.font });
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
  async deserialize(data) {
    if (!this.node) {
      const node = this.objects.createNode(data.type);
      this.node = node;
      if (node) {
        if (node.isReady()) {
          super.deserialize(data);
          // 兼容BI 实现先归零再设置属性
          await this.load(data.fontFamily);
          this.data = data;
          if (this.isReady && data.complete) {
            data.complete(this);
          }
          this.initText();
        }
      }
    }
  }

  /**
   * @description 克隆对象
   * @param source
   * @param {object} params - 参数
   */
  copy(source) {
    super.copy(source);
    this.deserialize(source);
    return this;
  }
}
