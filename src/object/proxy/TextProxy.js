import { FontLoader } from 'three/examples/jsm/loaders/FontLoader';
// import optimerRegular from 'three/examples/fonts/optimer_regular.typeface.json';
import BaseProxy from './BaseProxy';
import { ProxyMappingType } from '../../enum';

export default class TextProxy extends BaseProxy {
  static type = ProxyMappingType.text;

  constructor(app, params) {
    super(app, params);
    this.isText = true;

    // 加载字体文件
    this.fontLoader = new FontLoader();
  }

  get text() {
    return this.node.text;
  }

  set content(value) {
    this._content = value;
    if (this.text) this.node.updateGeometry({ content: value });
  }

  get content() {
    return this._content;
  }

  set size(value) {
    this._size = value;
    if (this.text) this.node.updateGeometry({ size: value });
  }

  get size() {
    return this._size;
  }

  set height(value) {
    this._height = value;
    if (this.text) this.node.updateGeometry({ height: value });
  }

  get height() {
    return this._height;
  }

  set color(value) {
    this._color = value;
    if (this.text) this.text.material.color.set(value);
  }

  get color() {
    return this._color;
  }

  /**
   * 加载资源
   *
   * @param text
   */
  async load(text) {
    this.fontFamily = text;
    this.font = await this.fontLoader.loadAsync('fonts/Alibaba PuHuiTi_Regular.json');
  }

  initText() {
    const { content, size, height, color, bgColor } = this.data;
    this.content = content;
    this.size = size;
    this.height = height;
    this.color = color;
    this.node.creatTextNode({ content, size, height, color, bgColor, font: this.font });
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
        await this.load(data.fontFamily);
        if (node.isReady()) {
          super.deserialize(data);
          this.data = data;
          this.initText();
        }
      }
    }
  }
}
