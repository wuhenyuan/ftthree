import { Vector3, Color, Quaternion, Euler } from 'three';
import BaseNode from '../BaseNode';
import { Physics, MathTool } from '../../../utils';
import CentripetalForce from '../../../base/CentripetalForce';
import ColorRange from '../../../utils/ColorRange';
import ColorInterpolator from '../../../utils/ColorInterpolator';

export default class ParticleNode extends BaseNode {
  static type = 'ParticleNode';

/*************  ✨ Codeium Command ⭐  *************/
  /**
   * @constructor
   * @param {number} lifeTime - Particle node's life time
   * @param {object} options - Particle node's options
   * @property {boolean} isParticleNode - Whether it is a particle node
   * @property {boolean} isEntityNode - Whether it is an entity node
   * @property {boolean} isDead - Whether it is dead
   * @property {object} opts - Options for particle node
   * @property {Color} color - Particle node's color
   * @property {Vector3} position - Particle node's position
   * @property {Vector3} scale - Particle node's scale
   * @property {Quaternion} rotation - Particle node's rotation
   * @property {Euler} eulerRotation - Particle node's euler rotation
   * @property {number} opacity - Particle node's opacity
   * @property {number} lifeTimer - Particle node's life timer
   * @property {CentripetalForce} centripetalForce - Particle node's centripetal force
   */
/******  b02f8a93-a990-4900-870d-b7cb766440a5  *******/
  constructor(lifeTime, options) {
    super(options);

    this.isParticleNode = true;
    this.isEntityNode = true;
    this.isDead = false;
    this.opts = options;

    this.color = new Color();
    this.position = new Vector3();
    this.scale = new Vector3();
    this.rotation = new Quaternion();
    this.eulerRotation = new Euler();
    this.opacity = 1;
    this.lifeTimer = lifeTime;
    // Initialize size, rotate, opacity, and physics attributes
    this.initSize(options.basic);
    this.initRotation(options.basic);
    this.initOpacity(options.basic);
    this.initPhysics(options.emit);
    this.initColor(options.basic);

    this.centripetalForce = null;
  }

  initSize(basicConfig) {
    const { start, end } = basicConfig;
    this.width = this.createAttribute(start.size.width, end.size.width, true);
    this.height = this.createAttribute(start.size.height, end.size.height, false);
    this.setWidth(this.width.value);
    this.setHeight(this.height.value);
  }

  initRotation(basicConfig) {
    const { start, end } = basicConfig;
    const startRotate = this.randomValue(start.rotate);
    const endRotate = this.randomValue(end.rotate);
    this.rotate = this.createAttribute(startRotate, endRotate, true);
    this.setRotate(this.rotate.value);
  }

  initOpacity(basicConfig) {
    const { start, end } = basicConfig;
    this.attOpacity = this.createAttribute(start.opacity, end.opacity, false);
    this.setOpacity(this.attOpacity.value);
  }

  initColor(basicConfig) {
    const { start, end } = basicConfig;
    const startColor = new ColorRange.ParseColor(start.color).get(Math.random());
    const endColor = new ColorRange.CreateColorInterpolator(end.color).get(Math.random());
    if (startColor !== endColor) {
      this.colorLerp = new ColorRange.ParseColor(startColor, endColor);
      this.colorLerpRatio = new ColorInterpolator(0, 1, this.lifeTimer);
      this.setColor(this.colorLerpRatio.value);
    } else {
      this.color.set(startColor);
    }
  }

  initPhysics(emitConfig) {
    const { initVelocity, constantAcceleration, centripetalAcceleration } = emitConfig;
    this.physics = new Physics();
    this.physics.velocity.copy(MathTool.calculateDirectionVector(initVelocity));

    if (constantAcceleration.show) {
      this.physics.setForce('constant', MathTool.calculateDirectionVector(constantAcceleration));
    }

    if (centripetalAcceleration.show) {
      // eslint-disable-next-line no-unused-vars
      const force = new CentripetalForce(
        (function () {
          throw new Error('Function not implemented.');
        })(),
        MathTool.calculateDirectionVector(centripetalAcceleration.value)
      );
      this.physics.setForce('centripetal', force);
      this.centripetalForce = force;
    }
  }

  createAttribute(start, end) {
    return start !== end ? new ColorInterpolator(start, end, this.lifeTimer) : null;
  }


  setColor(value) {
    this.color.set(this.colorLerp.get(value) || '#fff');
  }

  setPosition(x, y, z) {
    this.position.set(x, y, z);
    this.physics.position.set(x, y, z);

    if (this.centripetalForce) {
      this.centripetalForce.setPosition(this.position);
      this.physics.composite();
    }
  }

  setOpacity(value) {
    if (this.attOpacity) {
      this.opacity = this.attOpacity.value;
    } else {
      this.opacity = value;
    }
  }

  setWidth(value) {
    this.scale.set(value, this.scale.y, 1);
  }

  setHeight(value) {
    this.scale.set(this.scale.x, value, 1);
  }

  setRotate(value) {
    this.eulerRotation.set(0, 0, value);
    this.rotation.setFromEuler(this.eulerRotation);
  }

  update(deltaTime) {
    if (this.lifeTimer <= 0) {
      this.isDead = true;
    } else {
      this.lifeTimer -= deltaTime;

      if (this.width) this.width.update(deltaTime);
      if (this.height) this.height.update(deltaTime);
      if (this.rotate) this.rotate.update(deltaTime);
      if (this.attOpacity) this.attOpacity.update(deltaTime);
      if (this.colorLerpRatio) this.colorLerpRatio.update(deltaTime);

      this.setWidth(this.width?.value);
      this.setHeight(this.height?.value);
      this.setRotate(this.rotate?.value);
      this.setOpacity(this.attOpacity?.value);
      this.setColor(this.colorLerpRatio?.value);

      this.physics.update(deltaTime / 1000);
      this.position.copy(this.physics.position);

      if (this.centripetalForce) {
        this.centripetalForce.setPosition(this.position);
        this.physics.composite();
      }
    }
  }
}
