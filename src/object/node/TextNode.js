import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry';
import { MeshPhongMaterial, Mesh } from 'three';
import BaseNode from './BaseNode';
import { NodeMappingType } from '../../enum';

export default class TextNode extends BaseNode {
  static type = NodeMappingType.text;

  constructor(...args) {
    super(...args);
    this.isTextNode = true;
    // this.isEntityNode = true;
  }

  set text(value) {
    this._text = value;
    if (value) {
      this.add(value);
      this._isReady = true;
    }
  }

  get text() {
    return this._text;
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
    super.deserialize(data);
  }

  updateGeometry(style = {}) {
    Object.assign(this.options, style);
    this.text.geometry.dispose();
    this.text.geometry = this.createGeometry();
  }

  createGeometry() {
    const { content, size, height, font, isWrap } = this.options;
    // 新增兼容换行设置 默认实现换行
    const geometry = new TextGeometry(
      isWrap ? content?.split('').join('\n') : content.replace(/\\n/g, '\n'),
      {
        font,
        size,
        height,
        curveSegments: 12,
        bevelEnabled: false
      }
    );
    // 修正字体中心
    geometry.center();
    return geometry;
  }

  creatTextNode(style) {
    this.options = { ...style };
    const { size, color } = this.options;
    const geometry = this.createGeometry();

    // geometry.computeBoundingBox();

    // const centerOffset = -0.5 * (geometry.boundingBox.max.x - geometry.boundingBox.min.x);

    // const material = new MeshBasicMaterial({ color });

    const material = new MeshPhongMaterial({ color });

    this.text = new Mesh(geometry, material);

    // 调整位置以确保文本贴地
    this.text.position.y = size / 2;

    // this.text.position.x = centerOffset;
  }
}
