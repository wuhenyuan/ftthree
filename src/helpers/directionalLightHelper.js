
import {Object3D, BufferGeometry, Float32BufferAttribute, LineBasicMaterial, Line}  from 'three';

export default class FTDirectionalLightHelper extends Object3D {
    constructor(light, size, color) {
      super();
  
      this.name = "FTDirectionalLightHelper";
  
      this.light = light;
  
      this.color = color;
  
      // eslint-disable-next-line no-param-reassign
      if (size === undefined) size = 1;
  
      let geometry = new BufferGeometry();
      geometry.setAttribute(
        "position",
        new Float32BufferAttribute([-size, size, 0, size, size, 0, size, -size, 0, -size, -size, 0, -size, size, 0], 3)
      );
  
      const material = new LineBasicMaterial({ fog: false });
  
      this.lightPlane = new Line(geometry, material);
      this.add(this.lightPlane);
  
      geometry = new BufferGeometry();
      geometry.setAttribute("position", new Float32BufferAttribute([0, 0, 0, 0, 0, 1], 3));
  
      this.targetLine = new Line(geometry, material);
      this.add(this.targetLine);
  
      this.update();
    }
  
    update() {
      if (this.color !== undefined) {
        this.lightPlane.material.color.set(this.color);
        this.targetLine.material.color.set(this.color);
      } else {
        this.lightPlane.material.color.copy(this.light.color);
        this.targetLine.material.color.copy(this.light.color);
      }
    }
  
    dispose() {
      this.lightPlane.geometry.dispose();
      this.lightPlane.material.dispose();
      this.targetLine.geometry.dispose();
      this.targetLine.material.dispose();
    }
  }
  
  