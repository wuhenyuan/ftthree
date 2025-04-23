import { Color, DirectionalLight, TextureLoader, Vector3 } from 'three';
import { Lensflare, LensflareElement } from 'three/examples/jsm/Addons.js';

export default class SkyLight {
  constructor(sky) {
    this._sky = sky;
    this.lightObj = new DirectionalLight();
    this.lightObj.visible = false;
    this.lightObj.intensity = 0;
    this.position = new Vector3();
    this.direction = new Vector3();
    this.scope = 300;
    this.lightObj.lookAt(new Vector3());
    this.lensflareColor = new Color('#ffffff');
    this.absolutePosition = new Vector3();
    this._mapSize = 4096;
    this.lightObj.shadow.mapSize.set(this._mapSize, this._mapSize);
    this.initLensFlare();
    window.sunLight = this;
  }

  set visible(val) {
    this.lightObj.visible = val;
  }

  get visible() {
    return this.lightObj.visible;
  }

  set intensity(val) {
    this.lightObj.intensity = val;
  }

  get intensity() {
    return this.lightObj.intensity;
  }

  get color() {
    return this.lightObj.color;
  }

  get target() {
    return this.lightObj.target;
  }

  get shadow() {
    return this.lightObj.shadow;
  }

  set scope(d) {
    // const d = 1000;
    if (this._scope === d) return;
    this._scope = d;
    const { lightObj: light } = this;
    // sunLight.castShadow = true;
    this.shadow.camera.scope = d;
    light.shadow.camera.left = -d;
    light.shadow.camera.right = d;
    light.shadow.camera.bottom = -d;
    light.shadow.camera.top = d;
    light.shadow.camera.near = 1;
    light.shadow.camera.far = 2 * d;
    light.shadow.camera.updateProjectionMatrix();
  }

  get scope() {
    return this._scope;
  }

  initLensFlare() {
    const textureLoader = new TextureLoader();
    const textureFlare0 = textureLoader.load('src/assets/lensflare/lensflare0.png');
    const textureFlare3 = textureLoader.load('src/assets/lensflare/lensflare3.png');
    const lensflare = new Lensflare();
    this.lensflareElements = [];
    this.lensflareElements.push(new LensflareElement(textureFlare0, 700, 0, this.lensflareColor));
    this.lensflareElements.push(new LensflareElement(textureFlare3, 60, 0.6));
    this.lensflareElements.push(new LensflareElement(textureFlare3, 70, 0.7));
    this.lensflareElements.push(new LensflareElement(textureFlare3, 120, 0.9));
    this.lensflareElements.push(new LensflareElement(textureFlare3, 70, 1));
    for (const ls of this.lensflareElements) {
      lensflare.addElement(ls);
    }
    this.lensflare = lensflare;
    // this.sunLight.add(lensflare);
  }

  getAbsolutePosition() {
    this.absolutePosition.copy(this.direction).multiplyScalar(15e10);
    return this.absolutePosition;
  }

  /**更新灯光位置， 主要再阴影起效 */
  updateLightObjPosition() {
    this.direction.copy(this.position).normalize();
    this.lightObj.position.copy(this.direction).multiplyScalar(this._scope);
  }

  // updateLensflareintensity(scale) {
  //   this.lensflareColor.copy(this.color).multiplyScalar(scale);
  //   for (const ls of this.lensflareElements) {
  //     ls.color.copy(this.lensflareColor);
  //   }
  // }

  updateShadowConfig(config) {
    const { shadowIntensity, bias, radius, mapSize } = config;

    this.shadow.intensity = shadowIntensity;
    this.shadow.bias = bias;

    this.scope = radius;
    if (mapSize === this._mapSize) return;
    if (typeof mapSize === 'number') {
      this.shadow.mapSize.set(mapSize, mapSize);
    } else {
      const mapSizes = mapSize.split(',');
      if (mapSizes.length === 2) {
        const mapSize = Number(mapSizes[0]);
        if (this._mapSize === mapSize) return;
        this._mapSize = mapSize;
        this.shadow.mapSize.set(mapSize, mapSize);
      }
    }
    if (this.shadow.map) {
      this.shadow.map.dispose();
      this.shadow.map = null;
    }
  }
}
