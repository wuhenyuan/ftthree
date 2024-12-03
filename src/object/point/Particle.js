import { Vector3, Quaternion, Color } from 'three';

const lerp = (a, b, t) => {
  if (a === b) return a;
  return a + (b - a) * t;
};

const color1 = new Color();
const color2 = new Color();
const mixColor = new Color();
const lerpColor = (c1, c2, t) => {
  color1.set(c1);
  color2.set(c2);
  mixColor.lerpColors(color1, color2, t);
  return mixColor.getHex();
};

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

    this.acceleration = new Vector3(0, 0, 0);

    /** @type {number} */
    this.life = options?.life ?? Number.MAX_VALUE;

    this.color = new Color();
    this.width = 1;
    this.height = 1;
    this.opacity = 0;

    this.startColor = null;
    this.startWidth = 1;
    this.startHeight = 1;
    this.startOpacity = 1;

    this.endColor = new Color();
    this.endWidth = 1;
    this.endHeight = 1;
    this.endOpacity = 1;

    this.rotate = 0;
    this._startRotate = 0;
    this._endRotate = 0;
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

  set startRotate(val) {
    this._startRotate = (val / 180) * Math.PI;
  }

  get startRotate() {
    return this._startRotate;
  }

  set endRotate(val) {
    this._endRotate = (val / 180) * Math.PI;
  }

  get endRotate() {
    return this._endRotate;
  }

  /**
   * @private
   * @param {number} dt
   * @param {(particle: Particle, dt: number) => void} particleUpdateCallback
   * @returns {boolean} if die return false
   */
  _update(dt, particleUpdateCallback) {
    // TODO, dir normalizer
    // 更新加速度,
    this.velocity.addScaledVector(this.acceleration, dt);
    // 更新当前位置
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
      // console.log(this._normalizedAge);
    }

    // 颜色插值
    const newColor = lerpColor(this.startColor, this.endColor, this._normalizedAge);
    // console.log(newColor);
    this.color.set(newColor);

    // 缩放插值
    this.rotate = lerp(this.startRotate, this.endRotate, this._normalizedAge);

    this.width = lerp(this.startWidth, this.endWidth, this._normalizedAge);
    this.height = lerp(this.startHeight, this.endHeight, this._normalizedAge);
    const scale = Math.cos(this.rotate);
    this.scale.set(this.width * scale, this.height * scale, 1);

    // 透明度插值
    this.opacity = lerp(this.startOpacity, this.endOpacity, this._normalizedAge);
    this.customProperties.opacity = this.opacity;

    // If this particle is older than it's lifespan then die.
    return this._age <= this.life;
  }
}
