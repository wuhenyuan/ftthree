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

    return this;
  }


  set isHelper(value) {
    if (value) {
      this.helper = new DirectionalLightHelper(this, 5);
      this.add(this.helper);
    } else {
      this.remove(this.helper);
    }
    this._isHelper = value;
  }

  get isHelper() {
    return this._isHelper;
  }

  set id(value) {
    this._id = value;
  }

  get id(){
    return this._id;
  }


}

export default DirectionalLightNode;
