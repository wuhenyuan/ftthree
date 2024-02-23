import { DirectionalLight, DirectionalLightHelper } from 'three';
// import { BaseUtils, MathTool } from '../../utils';

class DirectionalLightNode extends DirectionalLight {
  /**
   * @description 平行光
   * @param {string} color - 颜色
   * @param {number} intensity - 强度
   * @returns
   */
  constructor(color, intensity) {
    super(color, intensity);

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

  // set name(value) {
  //   this.name = BaseUtils.parseValue(value, '');
  // }

  // get name() {
  //   return this.id;
  // }

  // set id(value) {
  //   this.id = BaseUtils.parseValue(value, MathTool.generateUUID());
  // }

  // get id() {
  //   return this.id;
  // }

  // set uuid(value) {
  //   this.uuid = BaseUtils.parseValue(value, MathTool.generateUUID());
  // }

  // get uuid() {
  //   return this.uuid;
  // }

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
