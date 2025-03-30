import { DirectionalLight, Vector3 } from 'three';

export default class SkyLight {
  constructor(sky) {
    this._sky = sky;
    this.sunLight = new DirectionalLight();
    this.sunLight.visible = false;
    this.sunLight.intensity = 0;
    this.position = new Vector3();
    this.direction = new Vector3();
    this.scope = 300;
    this.sunLight.lookAt(new Vector3());
  }

  set visible(val) {
    this.sunLight.visible = val;
  }

  get visible() {
    return this.sunLight.visible;
  }

  set intensity(val) {
    this.sunLight.intensity = val;
  }

  get intensity() {
    return this.sunLight.intensity;
  }

  get color() {
    return this.sunLight.color;
  }

  get target() {
    return this.sunLight.target;
  }

  get shadow() {
    return this.sunLight.shadow;
  }

  set scope(d) {
    // const d = 1000;
    if (this._scope === d) return;
    this._scope = d;
    const { sunLight } = this;
    sunLight.castShadow = true;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.camera.top = d;
    // sunLight.shadow.camera.near
    sunLight.shadow.camera.far = 2 * d;
    sunLight.shadow.camera.updateProjectionMatrix();
    sunLight.shadow.mapSize.set(4096, 4096);
  }

  get scope() {
    return this._scope;
  }

  updateLightPosition() {
    this.direction.copy(this.position).normalize();
    this.sunLight.position.copy(this.direction).multiplyScalar(this._scope);
  }
}
