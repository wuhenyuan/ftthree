import BaseNode from '../BaseNode';

export default class ParticleSystemNode extends BaseNode {
  /**
   * @example
   * const particleSystem = new ParticleSystem();
   * particleSystem.addEmitter(new XXXParticleEmitter());
   * scene.add( particleSystem );
   * 
   * @see {ParticleEmitter}
   * @see {Particle}
   * @see {DirectionParticleEmitter}
   * @see {BoxParticleEmitter}
   */
  constructor() {
    super();
    this.frustumCulled = false;

    this._previousTime = undefined;
    this._currentTime = 0.0;
  }

  /**
   * @type {ParticleEmitter[]}
   */
  get emitters() {
    return this.children;
  }

  /**
   * 添加一个 emitter 到该粒子系统
   * @param {ParticleEmitter} emitter 
   */
  addEmitter( emitter ) {
    this.add( emitter );
  }

  /**
   * 从该粒子系统移除一个 emitter
   * @param {ParticleEmitter} emitter 
   */
  removeEmitter( emitter ) {
    this.remove( emitter );
  }

  onBeforeRender(renderer, scene, camera, geometry, material, group) {
    let dt = 0.0;
    const frameTime = performance.now() / 1000;
    if (this._previousTime) {
      dt = frameTime - this._previousTime;
    }
    if (dt < 0.0) {
      dt = 0.0;
    }

    this._previousTime = frameTime;
    this._currentTime += dt;

    // eslint-disable-next-line no-restricted-syntax
    for (const emitter of this.emitters) {
      emitter.update(dt);
    }

  }

}
