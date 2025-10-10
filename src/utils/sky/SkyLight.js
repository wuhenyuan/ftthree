import { Color, TextureLoader, Vector3 } from 'three';
import ObjectUtils from '../ObjectUtils';
import DirectionalLightProxy from '../../object/proxy/DirectionalLightProxy';
import DirectionalLightNode from '../../object/node/light/DirectionalLightNode';

export default class SkyLight extends DirectionalLightProxy {
  constructor(sky, app) {
    const name = 'sun_light';
    super(app, { name, id: name, type: 'DirectionalLight' });
    this._sky = sky;

    // 手动创建节点 - 因为LightProxy在deserialize时才创建节点
    // this.createNode({ name, id: name, type: 'DirectionalLight' });
    this.node = new DirectionalLightNode();
    // SkyLight特有的初始化
    this.visible = true;
    this.node.intensity = 0;
    this._position = new Vector3(-21213, 0, 21213);
    this._direction = new Vector3(-1, 0, 1);
    this.scope = 300;
    this.node.lookAt(new Vector3());
    this.absolutePosition = new Vector3();
    this._mapSize = 4096;
    this.node.shadow.mapSize.set(this._mapSize, this._mapSize);
    this.isLock = true;
    this.isSunLight = true;

    // 确保SkyLight支持CSM配置 - 初始化父类的CSM相关属性
    this._castShadow = false; // 初始状态，由Sky.js控制
    this._isUseCSM = false;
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

  set direction(value) {
    if (ObjectUtils.utilsPointEqual(this._direction, value)) return;
    this._direction.copy(value);
    this._position.copy(value).multiplyScalar(3e4);
    this.needUpdatLightPosition = true;
  }

  get direction() {
    return this._direction;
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

  getAbsolutePosition() {
    this.absolutePosition.copy(this.direction).multiplyScalar(15e10);
    return this.absolutePosition;
  }

  /**更新灯光位置， 主要再阴影起效 */
  updateLightObjPosition() {
    if (!this.needUpdatLightPosition) return;
    this.needUpdatLightPosition = false;
    this.node.position.copy(this.direction).multiplyScalar(this.scope);
    this.updateHelper();
  }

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

  // 调试方法：检查SkyLight的阴影状态
  debugShadowStatus() {
    console.log('🌞 SkyLight阴影状态:', {
      _castShadow: this._castShadow,
      'node.castShadow': this.node.castShadow,
      'node.castCascadeShadow': this.node.castCascadeShadow,
      isUseCSM: this.isUseCSM,
      intensity: this.node.intensity,
      visible: this.node.visible
    });
  }
}
