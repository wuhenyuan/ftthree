import { Color, DirectionalLight, TextureLoader, Vector3 } from 'three';
import { Lensflare, LensflareElement } from 'three/examples/jsm/Addons.js';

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
    this.lensflareColor = new Color('#ffffff');

    this._mapSize = 4096;
    this.sunLight.shadow.mapSize.set(this._mapSize, this._mapSize);
    this.initLensFlare();
    window.sunLight = this;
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
    // sunLight.castShadow = true;
    this.shadow.camera.scope = d;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 2 * d;
    sunLight.shadow.camera.updateProjectionMatrix();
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

  updateLightPosition() {
    this.direction.copy(this.position).normalize();
    this.sunLight.position.copy(this.direction).multiplyScalar(this._scope);
  }

  updateLensflareintensity(scale) {
    this.lensflareColor.copy(this.color).multiplyScalar(scale);
    for (const ls of this.lensflareElements) {
      ls.color.copy(this.lensflareColor);
    }
  }

  updateShadow(config) {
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
        this._mapSize = Number(mapSizes[0]);
        this.shadow.mapSize.set(Number(mapSizes[0]), Number(mapSizes[1]));
      }
    }
    if (this.shadow.map) {
      this.shadow.map.dispose();
      this.shadow.map = null;
    }
  }
}
