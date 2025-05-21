// eslint-disable-next-line import/no-cycle
import RevealProxy from './RevealProxy';
import { StyleMappingType } from '../../enum';
import { BaseUtils } from '../../utils';

export default class IconProxy extends RevealProxy {
  static type = 'Icon';

  constructor(app, params) {
    super(app, params);
    this.isIcon = true;
    this._removed = false;
    this._useStyle = true; // 使用样式标识, 只有设置true, getStyle才有效
    this._styleType = StyleMappingType[this.constructor.type]; // 当前样式类型， 需设置useStyle为true
    this._followCamera = null;
    this._sizeAttenuation = null;
    this._center = null;
  }

  shouldDeserialize() {
    // return !!entityJson.components.find((c) => c.name === this.componentName);
  }

  /**
   *  序列化方法
   */
  serialize() {}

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
        this.setContent(data);
      }
    }
  }

  /**
   * @description 创建实例对象
   * @param {object} object - 代理对象，如果不传会新建一个
   * @returns instance
   */
  createInstance(object) {
    const source = this;
    const obj = object || new this.constructor(source.app, {});
    obj.name = source.name;
    obj.type = source.type;
    if (!object) {
      obj.createNode(source);
      obj._url = source.url;
    }
    let nodeInstance = this.node;
    const cacheNode = this.app.properties.get('cacheNode');
    if (cacheNode[obj._url]) {
      nodeInstance = cacheNode[obj._url];
    } else {
      cacheNode[obj._url] = this.node;
    }

    if (source.node.parent && !source.parent) source.objects.addObject(obj); // add scene
    obj.isInstanced = true;

    obj.node.addInstance(
      nodeInstance,
      {
        position: source.node.position,
        scale: source.node.scale,
        rotation: source.node.rotation
      },
      this.app.objects.instanceLayer
    );

    obj.superDeserialize(source);

    return obj;
  }

  /**
   * @description 设置/获取图标朝向相机方式
   * @param {string} value - all：完全朝向相机 horizontal: 水平朝向 none: 完全不朝向，默认all
   */
  set followCamera(value) {
    if (value === this._followCamera || !BaseUtils.isString(value)) return;
    if (this.node) {
      this._followCamera = value;
      this.node.setFollowCamera(value);
    }
  }

  get followCamera() {
    return this._followCamera;
  }

  /**
   * @description 设置/获取图标大小是否因相机深度而衰减。默认为false
   * @param {boolean} value - 大小是否因相机深度而衰减
   */
  set sizeAttenuation(value) {
    if (value === this._sizeAttenuation || !BaseUtils.isBoolean(value)) return;
    if (this.node) {
      this._sizeAttenuation = value;
      this.node.setSizeAttenuation(value);
    }
  }

  get sizeAttenuation() {
    return this._sizeAttenuation;
  }

  /**
   * @description 设置/获取图标原点
   * @param {string} value - center：中点 bottom: 底部中心
   */
  set center(value) {
    if (value === this._center || !BaseUtils.isString(value)) return;
    if (this.node) {
      this._center = value;
      this.node.setCenter(value);
    }
  }

  get center() {
    return this._center;
  }

  /**
   * 设置/获取窗口半高度
   *
   * @param {number} value - 窗口半高度
   */
  set heightHalf(value) {
    if (this.node) {
      this.node.heightHalf = value;
    }
  }

  get heightHalf() {
    return this.node.heightHalf;
  }

  get userContentType() {
    return this.node.userContentType;
  }

  /**
   * @description 设置用户内容类型。
   * @param {string} value - 用户定义的内容类型标识符。
   */
  set userContentType(value) {
    if (value) {
      this.node.userContentType = value;
    }
  }

  get svg() {
    return this.node.svg;
  }

  /**
   * @description 设置 SVG 数据。
   * @param {string} value - SVG 字符串数据。
   */
  set svg(value) {
    this.node.svg = value;
  }

  get text() {
    return this.node.text;
  }

  /**
   * @description 设置显示的文本内容。
   * @param {string} value - 文本字符串。
   */
  set text(value) {
    this.node.text = value;
  }

  /**
   * @description 设置渲染器对象。
   * @param {any} value - 用于渲染的对象（依具体实现可能是函数、组件或渲染配置）。
   */
  set renderer(value) {
    this.node.renderer = value;
  }

  get renderer() {
    return this.node.renderer;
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

  /**
   * @description 设置图标
   * @param param
   * @param {object} params - 参数列表
   */
  setContent(param) {
    this.renderer = this.app.renderer;
    const convertData = this.convertData(param);
    this.userContentType = convertData.contentType;
    if (BaseUtils.isValid(convertData?.style?.svg)) {
      this.svg = convertData.style.svg;
    }

    if (BaseUtils.isValid(convertData?.style?.text)) {
      this.text = convertData?.style?.text;
    }

    if (
      BaseUtils.isValid(this.text) &&
      convertData.style &&
      !BaseUtils.isValid(convertData.style.text)
    )
      convertData.style.text = this.text;
    if (
      BaseUtils.isValid(this.svg) &&
      convertData.style &&
      !BaseUtils.isValid(convertData.style.svg)
    )
      convertData.style.svg = this.svg;

    super.deserialize(convertData);
    if (this.isReady) {
      this.heightHalf = this.app.size[1] / 2;
      this.followCamera = convertData.followCamera;
      this.sizeAttenuation = convertData.sizeAttenuation;
      this.center = convertData.center;
    }
  }

  /**
   * @description 单独设置图标的图片
   * @param {string} url - 图标的路径
   */
  setBackground(url) {
    this.node.setBackground(url);
  }

  /**
   * @description 转换数据
   * @param {object} data - 图标的参数
   */
  convertData(data) {
    return { ...data, style: data.style };
  }

  superDeserialize(data) {
    super.deserialize(data);
  }

  /**
   * @description 设置弹窗面板
   * @param {boolean} data.visible - 弹窗显隐
   * @param {number} data.boxOffsetX - 横向偏移
   * @param {number} data.boxOffsetY - 纵向偏移
   * @param data
   * @param {HTMLElement} data.element - 弹窗内容
   */
  setDomState(data) {
    if (!data.visible) {
      this.node.unMountDom();
    } else {
      this.node.mountDom(data);
    }
  }
}
