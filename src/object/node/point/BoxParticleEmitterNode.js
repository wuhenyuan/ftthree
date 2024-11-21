import { Vector3 } from 'three';
import DirectionParticleEmitterNode from './DirectionPartocleEmitterNode';

const scratchVector3 = new Vector3();

export default class BoxParticleEmitter extends DirectionParticleEmitterNode {
  static type = 'BoxParticleEmitter';

  constructor(...args) {
    super(...args);
    this.dimensions = new Vector3();
  }

  /**
   *
   * @param {Particle} particle
   */
  initParticle(particle) {
    scratchVector3.copy(this.dimensions);
    // eslint-disable-next-line no-param-reassign
    particle.position.x = scratchVector3.x * -0.5 + scratchVector3.x * Math.random();
    // eslint-disable-next-line no-param-reassign
    particle.position.y = scratchVector3.y * -0.5 + scratchVector3.y * Math.random();
    // eslint-disable-next-line no-param-reassign
    particle.position.z = scratchVector3.z * -0.5 + scratchVector3.z * Math.random();

    particle.velocity.copy(particle.position).normalize();
  }
}
