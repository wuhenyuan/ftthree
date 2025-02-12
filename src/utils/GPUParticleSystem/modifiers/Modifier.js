/* eslint-disable import/prefer-default-export */

export class Modifier {
  defines = {};

  uniforms = {};

  bitFlag = 0;

  uniformName;

  uniformValue;

  constructor(value, uniformName) {
    this.uniformValue = { value };
    this.uniformName = uniformName;
    this.uniforms[this.uniformName] = this.uniformValue;
  }

  get value() {
    return this.uniformValue.value;
  }

  set value(v) {
    this.uniformValue.value = v;
  }

  // eslint-disable-next-line no-unused-vars
  update(deltaTime, runTime) {}
}
