import { SpotLight, SpotLightHelper, Object3D } from 'three';
import { BaseUtils, MathTool } from '../../utils';

class SpotLightNode extends SpotLight {
  constructor(
    color,
    intensity,
    distance = 0,
    angle = Math.PI / 3,
    penumbra = 0,
    decay = 1,
    name,
    id,
    uuid
  ) {
    super(color, intensity);
    this.isSpotLight = true;
    this.type = 'SpotLight';
    this.position.copy(Object3D.DefaultUp);
    this.updateMatrix();
    this.target = new Object3D();
    this.distance = distance;
    this.angle = angle;
    this.penumbra = penumbra;
    this.decay = decay; // for physically correct lights, should be 2.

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

  set isHelper(value) {
    if (value) {
      this.helper = new SpotLightHelper(this, 5);
      this.helper.visible = this.isHelper;
      this.add(this.helper);
    } else {
      this.remove(this.helper);
    }
  }

  get isHelper() {
    return this._isHelper;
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
}

export default SpotLightNode;
