import BaseProxy from './BaseProxy';
import { StyleMappingType } from '../../enum';
import { BaseUtils } from '../../utils';

export default class IconProxy extends BaseProxy {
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

  set userContentType(value) {
    if(value) {
      this.node.userContentType = value;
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

  /**
   * @description 设置图标
   * @param param
   * @param {object} params - 参数列表
   */
  setContent(param) {
    this.userContentType = param.contentType;
    super.deserialize(param);
    if (this.isReady && param.style) {
      this.heightHalf = this.app.size[1] / 2;
      this.followCamera = param.followCamera;
      this.sizeAttenuation = param.sizeAttenuation;
      this.center = param.center;
    }
    // 处理内容为空的情况
    if(this.node.imgDom && !param.style.svg) {
      this.node.imgDom.style.visibility = 'hidden';
    }
    if(this.node.txtDom && !param.style.text) {
      this.node.txtDom.style.visibility = 'hidden';
    }
  }
  
  /**
   * @description 单独设置图标的图片
   * @param {string} url - 图标的路径
   */
  setBackground(url) {
    this.node.setBackground(url);
  }
}
