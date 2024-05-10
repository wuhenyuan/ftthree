import { SpotLight, Object3D, Color } from 'three';
import NodeMixin from '../NodeMixin';

class SpotLightNode extends NodeMixin(SpotLight) {
  static ignoreRaycast = true; // 灯光不需要射线检测

  static type = 'SpotLight';

  constructor(color, intensity, distance = 0, angle = Math.PI / 3, penumbra = 0, decay = 2) {
    super(color, intensity);
    this.isLightNode = true; // 灯标识
    this.isSpotLightNode = true; // 环境光标识

    this.type = 'SpotLight';
    this.position.copy(Object3D.DEFAULT_UP);
    this.updateMatrixWorld();
    this.target = new Object3D();
    this.distance = distance;
    this.angle = angle;
    this.penumbra = penumbra;
    this.decay = decay; // for physically correct lights, should be 2.

    this.specular = new Color(1, 1, 1);

    return this;
  }

  set position(value) {
   this._position = value;
   this.updateMatrixWorld();
  }
  
  get position() {
    return this._position;
  }

  set rotation(value) {
    this._rotation = value;
    this.updateMatrixWorld();
  }
}

export default SpotLightNode;
