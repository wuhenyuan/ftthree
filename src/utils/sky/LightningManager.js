import { Vector3 } from 'three';

const zero = new Vector3();

class LightningToCloud {
  static lifeTime = 3;
  static lightningTime = 0.1;
  static maxLightningInitRange = 1e4;
  static minLightningInitRange = 5e3;
  static lightningRange = 5e3;
  constructor(lightningManager, index) {
    this.lightningCenterTimes = [];
    this.lightningStrength = 0;
    this.lightningPosition = new Vector3();
    this._isEnabled = false;
    this._lightningManager = lightningManager;
    this._index = index;
    this._lightningManager.updateCCLightningPosition(this._index, this.lightningPosition);
    this._lightningManager.updateCCLightningRange(this._index, LightningToCloud.lightningRange);
    this._lightningManager.updateCCLightningStrength(this._index, 0);
  }
  start() {
    var g, v, y;
    if (this._isEnabled) return;
    this._isEnabled = false;
    let scene = this._lightningManager.scene,
      camera = scene.activeCamera,
      //   t = (g = camera == null ? undefined : camera.position) != null ? g : new Vector3();
      cameraPosition = camera.position;
    const randomAngle =
      (camera.alpha
        ? camera.alpha + Math.PI
        : (y = (v = camera.rotation) == null ? void 0 : v.y) != null
        ? y
        : 0) +
      Math.PI * (Math.random() - 0.5);
    n =
      LightningToCloud.minLightningInitRange +
      Math.random() *
        (LightningToCloud.maxLightningInitRange - LightningToCloud.minLightningInitRange);
    o = Math.cos(randomAngle) * n + cameraPosition.x;
    d = Math.sin(randomAngle) * n + cameraPosition.z;
    this.lightningPosition = new Vector3(
      o,
      this._lightningManager.cloud.lowestCloudAltitude + 500,
      d
    );
    this._lightningManager.updateCCLightningPosition(this._index, this.lightningPosition);
    this._lightningManager.updateCCLightningRange(this._index, LightningToCloud.lightningRange);
    let flashTime =
      2 +
      Math.min(
        Math.ceil(Math.random() * 3),
        Math.floor(LightningToCloud.lifeTime / LightningToCloud.lightningTime)
      );
    let percent = (LightningToCloud.lifeTime - LightningToCloud.lightningTime) / flashTime;
    // 系数
    let coefficients = [];
    for (let i = 0; i < flashTime; i++) {
      let lightCenterTime =
        (i + 0.5) * LightningToCloud.lightningTime + (i + Math.random()) * percent;
      this.lightningCenterTimes.push(lightCenterTime);
      coefficients.push(2 + 0.4 * Math.random());
    }
    this._lightningManager.sparkCGLightning(this._index);
    let lastTime = Date.now();
    const f = () => {
      let delta = Date.now() - lastTime;
      if (delta > LightningToCloud.lifeTime * 1e3) {
        this._lightningManager.updateCCLightningStrength(this._index, 0);
        this._isEnabled = false;
        this.lightningCenterTimes = [];
        this.lightningStrength = 0;
        this.lightningPosition = zero;
        scene.unregisterBeforeRender(f);
        return;
      }
      let lifeTime = (delta / 1e3) % LightningToCloud.lifeTime,
        strength = 0;
      for (let i = 0; i < flashTime; i++) {
        let centerTime = this.lightningCenterTimes[i];
        if (
          lifeTime >= centerTime - 0.5 * LightningToCloud.lightningTime &&
          lifeTime <= centerTime + 0.5 * LightningToCloud.lightningTime
        ) {
          strength =
            1 -
            4 *
              Math.pow(1 / LightningToCloud.lightningTime, 2) *
              Math.pow(lifeTime - centerTime, 2);
          strength *= coefficients[i];
        }
      }
      this._lightningManager.updateCCLightningStrength(this._index, strength);
    };
    scene.registerBeforeRender(f);
  }
}

export default class LightningManager {
  static lightningCount = 4;
  constructor(cloud, app) {
    this.isEnabled = false;
    this.lightningFrequency = 0;
    this._CClightnings = [];
    this._CGlightnings = [];
    this.cloud = cloud;
    this.app = app;
    for (let i = 0; i < LightningManager.lightningCount; i++) {
      this._CClightnings.push(new LightningToCloud(this, i));
      // this._CGlightnings.push(new LightningToMesh(this, i));
    }
    let lastTime = Date.now();
    app.registerBeforeRender(() => {
      if (!this.isEnabled) return;
      if (Date.now() - lastTime > LightningToCloud.lifeTime * 1e3 + 1e3) {
        lastTime = Date.now();
        for (let i = 0; i < LightningManager.lightningCount; i++)
          if (Math.random() > 1 - 0.4 * Math.min(1, Math.max(0, this.lightningFrequency))) {
            this._CClightnings[i].start();
          }
      }
    });
  }
  updateCCLightningPosition(index, position) {
    this.cloud.lightningPositions[index * 3 + 0] = position.x;
    this.cloud.lightningPositions[index * 3 + 1] = position.y;
    this.cloud.lightningPositions[index * 3 + 2] = position.z;
  }
  updateCCLightningStrength(index, strength) {
    this.cloud.lightningStrengths[index] = strength;
  }
  updateCCLightningRange(index, range) {
    this.cloud.lightningRanges[index] = range;
  }
  sparkCGLightning(index) {
    this._CGlightnings[index].sparkedByCCLightning(this._CClightnings[index]);
  }
}
