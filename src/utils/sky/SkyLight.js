import {
  Color,
  DirectionalLight,
  TextureLoader,
  Vector3,
  DirectionalLightHelper,
  CameraHelper
} from 'three';
import { Lensflare, LensflareElement } from 'three/examples/jsm/Addons.js';
import ObjectUtils from '../ObjectUtils';
import LightProxy from '../../object/proxy/LightProxy';

export default class SkyLight extends LightProxy {
  constructor(sky, app) {
    const name = 'sun_light';
    super(app, { name, id: name, type: name });
    this._sky = sky;
    this.app = app;
    this.node = new DirectionalLight();
    // this.node.visible = false;
    this.visible = true;
    this.node.intensity = 0;
    this._position = new Vector3(-21213, 0, 21213);
    this._direction = new Vector3(-1, 0, 1);
    this.scope = 300;
    this.node.lookAt(new Vector3());
    this.lensflareColor = new Color('#ffffff');
    this.absolutePosition = new Vector3();
    this._mapSize = 4096;
    this.node.shadow.mapSize.set(this._mapSize, this._mapSize);
    // this.initLensFlare();
    this.isLock = true;
    this.isSunLight = true;
    window.sunLight = this;
  }

  get objects() {
    return this.app?.objects;
  }

  set visible(val) {
    this.node.visible = val;
  }

  get visible() {
    return this.node.visible;
  }

  set intensity(val) {
    this.node.intensity = val;
  }

  get intensity() {
    return this.node.intensity;
  }

  get color() {
    return this.node.color;
  }

  get target() {
    return this.node.target;
  }

  get shadow() {
    return this.node.shadow;
  }

  set castShadow(value) {
    if (this._castShadow === value) return;
    this._castShadow = value;
    this.node.castShadow = value;
    if (this.isHelper) {
      this.handleShadowHelper(value ? 'add' : 'remove');
    }
  }

  get castShadow() {
    return this.node.castShadow;
  }

  set scope(d) {
    // const d = 1000;
    if (this._scope === d) return;
    this.needUpdatLightPosition = true;
    this._scope = d;
    const { node: light } = this;
    // sunLight.castShadow = true;
    this.castShadow = true;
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

  set direction(value) {
    if (ObjectUtils.utilsPointEqual(this._direction, value)) return;
    this._direction.copy(value);
    this._position.copy(value).multiplyScalar(3e4);
    this.needUpdatLightPosition = true;
  }

  get direction() {
    return this._direction;
  }

  set isHelper(value) {
    if (value) {
      if (!this.helper) {
        this.helper = new DirectionalLightHelper(this.node, 5);
        // this.node.add(this.helper);
        this.objects.lightLayer.add(this.helper);
      }
      if (this.castShadow) this.handleShadowHelper('add');
    } else {
      if (this.helper) {
        this.objects.lightLayer.remove(this.helper);
        try {
          this.helper.dispose();
        } catch (e) {}
        this.helper = null;
      }
      this.handleShadowHelper('remove');
    }
    this._isHelper = value;
  }

  get isHelper() {
    return this._isHelper;
  }

  // 重写positoin get set
  get position() {
    return this._position;
  }

  set position(val) {
    this._position = val;
  }

  deSelect() {
    this.isHelper = false;
  }

  select() {
    this.isHelper = true;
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
    if (!this.needUpdatLightPosition) return;
    this.needUpdatLightPosition = false;
    this.node.position.copy(this.direction).multiplyScalar(this._scope);
    // 刷新helper
    // this.refreshHelper();
    this.updateHelper();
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

  // 太阳光helper
  // 刷新helper
  refreshHelper() {
    if (this.helper) {
      this.isHelper = false;
      this.isHelper = true;
    }
  }

  updateHelper() {
    if (this.helper) {
      this.node.updateMatrixWorld(true);
      if (this.node.target) this.node.target.updateMatrixWorld(true);
      this.helper.update();
    }
    if (this.castShadow && this.shadowHelper) {
      this.node.shadow.updateMatrices(this.node);
      this.shadowHelper.camera.updateProjectionMatrix();
      this.shadowHelper.updateMatrixWorld();
      // this._syncDirectionalLight();
      this.shadowHelper.update();
    }
  }

  handleShadowHelper(type) {
    if (type === 'add' && !this.shadowHelper) {
      this.shadowHelper = new CameraHelper(this.node.shadow.camera);
      this.objects.lightLayer.add(this.shadowHelper);
      return;
    }
    if (type === 'remove' && this.shadowHelper) {
      this.objects.lightLayer.remove(this.shadowHelper);
      try {
        this.shadowHelper.dispose();
      } catch (e) {}
      this.shadowHelper = null;
    }
  }
}
