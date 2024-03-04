import { SpotLight, SpotLightHelper, Object3D} from 'three';
import NodeMixin from '../node/NodeMixin';

class SpotLightNode extends NodeMixin(SpotLight) {
  static ignoreRaycast = true; // 灯光不需要射线检测

  static type = 'SpotLight';

  constructor(
    color,
    intensity,
    distance = 0,
    angle = Math.PI / 3,
    penumbra = 0,
    decay = 1
    
  ) {
    super(color, intensity);
    this.isLightNode = true; // 灯标识
    this.isSpotLightNode = true; // 环境光标识

    this.type = 'SpotLight';
    this.position.copy(Object3D.DefaultUp);
    this.updateMatrix();
    this.target = new Object3D();
    this.distance = distance;
    this.angle = angle;
    this.penumbra = penumbra;
    this.decay = decay; // for physically correct lights, should be 2.
    
    
    /**
     *@description 显示/隐藏 辅助线
     */
    this.isHelper = false;

    
    return this;
  }

  set isHelper(value) {
    if (value) {
      this.helper = new SpotLightHelper(this, 5);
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

export default SpotLightNode;
