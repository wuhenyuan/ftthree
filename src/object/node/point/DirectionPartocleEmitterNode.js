import { Vector2, Vector3 } from 'three';
import ParticleEmitterNode from './ParticleEmitterNode';

const getDefaultOptions = () => {
  return {
    dimensions: new Vector2(1.0, 1.0),
    direction: new Vector3(1.0, 0.0, 0.0)
  };
};
export default class DirectionParticleEmitterNode extends ParticleEmitterNode {
  static type = 'DirectionParticleEmitter';

  constructor(options = getDefaultOptions()) {
    super(options);
    /** @type {Vector2} */
    this.dimensions = options.dimensions.clone();

    /** @type {Vector3} */
    this.direction = options.direction.clone().normalize();

    /** @type {number} */
    this.minimumParticleSpeed = options.minimumParticleSpeed ?? 1.0;

    /** @type {number} */
    this.maximumParticleSpeed = options.minimumParticleSpeed ?? 1.0;

    /** @type {number} */
    this.minimumParticleOpacity = options.minimumParticleOpacity ?? 1.0;

    /** @type {number} */
    this.maximumParticleOpacity = options.maximumParticleOpacity ?? 1.0;

    this.customParticleProperties.opacity = {
      itemSize: 1
    };
  }

  /**
   * 每个 particle emitter 都需要定义它初始化粒子的方法
   * @param {points} points
   */
  initParticle(points) {
    const particle = points;
    particle.position.x = 0.0;
    particle.position.y = this.dimensions.x * -0.5 + this.dimensions.x * Math.random();
    particle.position.z = this.dimensions.y * -0.5 + this.dimensions.y * Math.random();

    const s = 0.4 + Math.random() * 0.1;
    particle.scale.set(s, s, s);

    particle.velocity.copy(this.direction);
    const speed =
      this.minimumParticleSpeed +
      Math.random() * (this.maximumParticleSpeed - this.minimumParticleSpeed);
    particle.velocity.multiplyScalar(speed);

    particle.color.set(
      0.9 + 0.1 * Math.random(),
      0.2 + 0.4 * Math.random(),
      0.0 + 0.1 * Math.random()
    );

    this.minimumParticleOpacity = Math.min(
      this.minimumParticleOpacity,
      this.maximumParticleOpacity
    );
    particle.customProperties.opacity =
      this.minimumParticleOpacity +
      Math.random() * (this.maximumParticleOpacity - this.minimumParticleOpacity);
  }

  dispose() {
    this.dimensions = null;
    this.direction = null;
    this.minimumParticleSpeed = null;
    this.maximumParticleSpeed = null;
    this.minimumParticleOpacity = null;
    this.maximumParticleOpacity = null;
    this.customParticleProperties.opacity = null;
  }
}
