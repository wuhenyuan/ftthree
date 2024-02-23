import { DirectionalLight, DirectionalLightHelper } from 'three';
import { BaseUtils, MathTool } from '../../utils';

class DirectionalLightNode extends DirectionalLight {
  /**
   * @description 平行光
   * @param {string} color - 颜色
   * @param {number} intensity - 强度
   * @param {number} name
   * @param {number} id
   * @param {number} uuid
   * @returns
   */
  constructor(color, intensity, name, id, uuid) {
    super(color, intensity);
    /**
     * @description 名称
     */
    this.name = BaseUtils.parseValue(name, '');

    /**
     * @description 索引id
     */
    this.id = BaseUtils.parseValue(id, MathTool.generateUUID());

    /**
     * @description 索引uuid
     */
    this.uuid = uuid || MathTool.generateUUID();
    /**
     *@description 显示/隐藏 辅助线
     */
    this.isHelper = false;

    /**
     * @description 显示/隐藏灯光
     * @description
     */
    this.show = this.visible;

    return this;
  }

  set id(value) {
    this.id = value;
  }

  get id() {
    return this.id;
  }

  set uuid(value) {
    this.uuid = value;
  }

  get uuid() {
    return this.uuid;
  }

  set isHelper(value) {
    if (value) {
      this.helper = new DirectionalLightHelper(this, 5);
      this.helper.visible = this.isHelper;
      this.add(this.helper);
    } else {
      this.remove(this.helper);
    }
  }

  get isHelper() {
    return this._isHelper;
  }
}

export default DirectionalLightNode;
