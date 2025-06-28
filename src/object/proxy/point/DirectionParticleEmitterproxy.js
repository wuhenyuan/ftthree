import { Clock } from 'three';
import ParticleEmitterProxy from './ParticleEmitterProxy';
import { MathTool } from '../../../utils';

export default class DirectionParticleEmitterProxy extends ParticleEmitterProxy {
  static type = 'DirectionParticleEmitter';

  constructor(app, params) {
    super(app, params);
    this.isDirectionParticleEmitter = true; // 标识
    this._removed = false;
    this._app = app;
    this.clock = new Clock();
    this.initAnimation();
  }

  initAnimation(data) {
    this._position = [0, 0, 0];
    this.uuid = MathTool.generateUUID();
    this.app.animationManager.regist(
      `${this.constructor.type}Update_${this.uuid}`,
      this.update.bind(this)
    );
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
      this.excludeFromDepthNormal();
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
    const dt = this.clock.getDelta();
    // console.log('update');
    this.node.update(dt);
  }

  /**
   * @description 克隆对象
   * @param {object} source - 源对象
   */
  copy(source) {
    super.copy(source);
    // this.createNode(source);

    // // this.deserializeAfterReady(source, true);

    // this.resetProperty('', source);
    // this.resetProperty('texture', source);
    // this.resetProperty('maxCount', source);
    // this.resetProperty('lifetime', source);
    // this.resetProperty('width', source);
    // this.resetProperty('height', source);
    // this.resetProperty('color', source);
    // this.resetProperty('rotate', source);
    // this.resetProperty('opacity', source);
    // this.resetProperty('endWidth', source);
    // this.resetProperty('endHeight', source);
    // this.resetProperty('endColor', source);
    // this.resetProperty('endRotate', source);
    // this.resetProperty('endOpacity', source);
    // this.resetProperty('rate', source);
    // this.resetProperty('area', source);
    // this.resetProperty('velocity', source);
    // this.resetProperty('acceleration', source);
    // this.resetProperty('centripetalAcceleration', source);

    this.deserialize(source);
    return this;
  }
}
