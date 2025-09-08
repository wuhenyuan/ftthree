import { Clock } from 'three';
import ParticleEmitterProxy from './ParticleEmitterProxy';

export default class DirectionParticleEmitterProxy extends ParticleEmitterProxy {
  static type = 'DirectionParticleEmitter';

  constructor(app, params) {
    super(app, params);
    this.isDirectionParticleEmitter = true; // 标识
    this._removed = false;
    this._app = app;
    this.clock = new Clock();
    this.init(params);
    window.particle = this;
  }

  init(data) {
    const { name, id } = data;
    this._position = [0, 0, 0];
    this.app.animationManager.regist(`${name}Update_${id}`, this.update.bind(this));
    // const transformControls = new TransformControls(this.app.camera, this.app.renderer.domElement);
    // const transform = new TransformController(this.app);
    // transform.attach(this);
    // setTimeout(() => {
    //   this.app.transform.attach(this);
    // }, 2000);
  }

  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 反序列化方法
   *
   * @param data
   */
  async deserialize(data) {
    // 执行添加的操作
    if (!this.node) {
      const node = this.objects.createNode(data.type);
      this.node = node;
      if (node) {
        if (node.isReady()) {
          super.deserialize(data);
          this.data = data;
          // if (data.complete) data.complete(this);
          // this.resetProperty('', data);
          this.resetProperty('texture', data);
          this.resetProperty('maxCount', data);
          this.resetProperty('lifetime', data);
          this.resetProperty('width', data);
          this.resetProperty('height', data);
          this.resetProperty('color', data);
          this.resetProperty('rotate', data);
          this.resetProperty('opacity', data);
          this.resetProperty('endWidth', data);
          this.resetProperty('endHeight', data);
          this.resetProperty('endColor', data);
          this.resetProperty('endRotate', data);
          this.resetProperty('endOpacity', data);
          this.resetProperty('rate', data);
          this.resetProperty('area', data);
          this.resetProperty('velocity', data);
          this.resetProperty('acceleration', data);
          this.resetProperty('centripetalAcceleration', data);
        }
      }
    }
  }

  updateAnimation() {
    this.node.update();
  }

  update() {
    if (!this.visible) return;
    const dt = this.clock.getDelta();
    // console.log('update');
    this.node.update(dt);
  }
}
