import { GodRaysEffect, BlendFunction } from "postprocessing";
import { SphereGeometry, MeshBasicMaterial,Mesh,Group } from "three";

export default class GlobalGodRayEffect extends GodRaysEffect{
  constructor(scene, camera, opts) {
    // Sun

    const sunMaterial = new MeshBasicMaterial({
      color: opts.color ?? 0xffddaa,
      transparent: true,
      fog: false
    });

    const radius = opts.radius ?? 10;
    const sunGeometry = new SphereGeometry(radius, 32, 32);
    const sun = new Mesh(sunGeometry, sunMaterial);
    sun.frustumCulled = false;
    sun.matrixAutoUpdate = false;
    const group = new Group();
    // group.position.copy(opts.light.position);
    // group.add(sun);
    sun.position.copy(opts.position);
    // sun.matrixAutoUpdate = true;
    sun.updateMatrix();
    super(camera, sun, opts);
    // this.blendMode.opacity.value = opts.opacity ?? 0.2;
    this.blendFunction = BlendFunction.SCREEN;
    this.kernelSize = 0;
  
  	this.lightSourceGroup = group;
    this.sun = sun;
  }

  set blurriness(value) {
    this.blurPass.kernelSize = value;
  }

  set height(val) {
    this.resolution.height = val;
  }

  set radius(val) {
    if (this.sun.geometry.radius === val) return;
    // this.sun.radius = val;
    this.sun.removeFromParent();
    this.lightSourceGroup.remove(this.sun);
    this.lightScene.remove(this.sun)
    // this.sun.dispose();
    const sunMaterial = this.sun.material;

    this.sun.geometry.dispose();
    const sunGeometry = new SphereGeometry(val, 32, 32);
    this.sun = new Mesh(sunGeometry, sunMaterial);
    this.lightSourceGroup.add(this.sun);
    this.lightSource = this.sun;
  }

  set density(val) {
    this.godRaysMaterial.uniforms.density.value = val;
  }

  set decay(val) {
    this.godRaysMaterial.uniforms.decay.value = val;
  }

  set weight(val) {
    this.godRaysMaterial.uniforms.weight.value = val;
  }

  set exposure(val) {
    this.godRaysMaterial.uniforms.exposure.value = val;
  }

  set clampMax(val) {
    this.godRaysMaterial.uniforms.clampMax.value = val;
  }

  set opacity(val) {
    this.blendMode.opacity.value = val;
  }

  set blendFunction(value) {
    this.blendMode.blendFunction = value;
  }

  set color(value) {
    this.lightSource.material.color.set(value);
  }

  update(renderer, inputBuffer, deltaTime) {
    super.update(renderer, inputBuffer, deltaTime)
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