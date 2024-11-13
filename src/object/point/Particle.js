import { Vector3, Quaternion, Color } from 'three';

export default class Particle {
  /**
   *
   * @param {object} options
   * @param {Vector3} [options.position=new Vector3(0.0, 0.0, 0.0)]
   * @param {Quaternion} [options.rotation=new Quaternion()]
   * @param {Vector3} [options.scale=new Vector3(1.0, 1.0, 1.0)]
   * @param {Color} [options.color=new Color()]
   * @param {Vector3} [options.velocity=new Vector3(0.0, 0.0, 0.0)]
   * @param {number} [options.life=Number.MAX_VALUE]
   */
  constructor(options) {
    /** @type {Vector3} */
    this.position = options?.position ?? new Vector3(0.0, 0.0, 0.0);

    /** @type {Quaternion} */
    this.rotation = options?.rotation ?? new Quaternion();

    /** @type {Vector3} */
    this.scale = options?.scale ?? new Vector3(1.0, 1.0, 1.0);
    // this.scale = options?.scale ?? new Vector3(100.0, 100.0, 100.0);

    /** @type {Color} */
    this.color = options?.color ?? new Color();

    /** @type {Vector3} */
    this.velocity = options?.velocity ?? new Vector3(0.0, 0.0, 0.0);

    /** @type {number} */
    this.life = options?.life ?? Number.MAX_VALUE;

    /**
     * 粒子自定义属性的值，会作为顶点属性传给顶点着色器，用法见 {@link DirectionParticleEmitter} 源码
     * @type {{ [propertyName: string]: number | Vector2 | Vector3 | Vector4 }}
     */
    this.customProperties = {};

    /** @private @type {number} */
    this._age = 0.0;
    /** @private @type {number} */
    this._normalizedAge = 0.0;
  }

  /**
   * @private
   * @param {number} dt
   * @param {(particle: Particle, dt: number) => void} particleUpdateCallback
   * @returns {boolean} if die return false
   */
  _update(dt, particleUpdateCallback) {
    this.position.addScaledVector(this.velocity, dt);

    if (particleUpdateCallback) {
      particleUpdateCallback(this, dt);
    }

    this._age += dt;

    // Compute the normalized age.
    if (this.life === Number.MAX_VALUE) {
      this._normalizedAge = 0.0;
    } else {
      this._normalizedAge = this._age / this.life;
    }

    // If this particle is older than it's lifespan then die.
    return this._age <= this.life;
  }
}
