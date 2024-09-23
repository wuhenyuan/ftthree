import { GodRaysEffect } from "postprocessing";
import { MeshBasicMaterial,Mesh, IcosahedronGeometry } from "three";

export default class GlobalGodRayEffect extends GodRaysEffect{
  constructor(scene, camera, opts) {
    // Sun
    const sun = new Mesh(
      new IcosahedronGeometry(1, 3),
      new MeshBasicMaterial({
        color: opts.color ?? 0xffddaa,
        transparent: true,
        fog: false
      })
    );
    sun.frustumCulled = false;
    const radius = opts.radius ?? 40;
    sun.scale.setScalar(radius);
    sun.matrixAutoUpdate = false;
    sun.position.set(...opts.position);
    sun.updateMatrix();
    super(camera, sun, opts);
    this.sun = sun;
    this.opacity = opts.opacity;
    this.color = opts.color;
  }

  set blurriness(value) {
    this.blurPass.kernelSize = value;
  }

  set resolutionScale(val) {
    this.resolution.scale = val;
  }

  set radius(val) {
    if (this.sun.scale.x === val) return;
    this.sun.scale.setScalar(val);
  }

  set density(val) {
    this.godRaysMaterial.density = val;
  }

  set decay(val) {
    this.godRaysMaterial.decay = val;
  }

  set weight(val) {
    this.godRaysMaterial.weigh = val;
  }

  set exposure(val) {
    this.godRaysMaterial.exposure = val;
  }

  set clampMax(val) {
    this.godRaysMaterial.maxIntensity = val;
  }

  set opacity(val) {
    this.blendMode.opacity.value = val;
  }

  // set samples GodRayEffect已经实现
  // set samples(value) {
  //   this.godRaysMaterial.samples = value;
  // }

  // set blur GodRayEffect已经实现
  // set blur(value) {
  //   this.blurPass.enabled = value;
  // }

  set blendFunction(value) {
    this.blendMode.blendFunction = value;
  }

  set color(value) {
    this.lightSource.material.color.set(value).convertSRGBToLinear();
  }

  update(renderer, inputBuffer, deltaTime) {
    super.update(renderer, inputBuffer, deltaTime);
  }

  set sunPosition(position) {
    const oldPosition = this.sun.position;
    if (oldPosition.x === position.x && oldPosition.y === position.y && oldPosition.z === position.z) {
      return;
    }
    
    this.sun.position.set(...position);
    this.sun.updateMatrix();
  }
}