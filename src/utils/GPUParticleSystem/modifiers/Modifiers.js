/* eslint-disable import/prefer-default-export */

export class Modifiers {
  storage = [];

  uniforms = {
    uModifierBitMask: {
      value: 0
    }
  };

  hasBitFlag(bitFlag) {
    return (this.uniforms.uModifierBitMask.value & bitFlag) !== 0;
  }

  setBitFlag(bitFlag) {
    this.uniforms.uModifierBitMask.value |= bitFlag;
  }

  clearBitFlag(bitFlag) {
    this.uniforms.uModifierBitMask.value &= ~bitFlag;
  }

  // Checks whether the given modifier already exists
  // in the `storage` array, or whether a modifier
  // of that type has already been added.
  has(modifier) {
    return (
      this.storage.indexOf(modifier) > -1 ||
      this.storage.find(d => d.constructor === modifier.constructor) ||
      this.hasBitFlag(modifier.bitFlag)
    );
  }

  add(modifier) {
    if (this.has(modifier)) {
      console.info('Already has modifier:', modifier.constructor.name);
      return;
    }

    this.storage.push(modifier);
    this.setBitFlag(modifier.bitFlag);
  }

  remove(modifier) {
    const index = this.storage.indexOf(modifier);

    if (index === -1) {
      return;
    }

    this.storage.splice(index, 1);
    this.clearBitFlag(modifier.bitFlag);
  }

  generateDefines() {
    return this.storage.reduce((defines, modifier) => {
      Object.entries(modifier.defines).forEach(([defineName, defineValue]) => {
        defines[defineName] = defineValue;
      });

      return defines;
    }, {});
  }

  generateUniforms() {
    const uniforms = {
      uModifierBitMask: this.uniforms.uModifierBitMask
    };

    // eslint-disable-next-line no-shadow
    return this.storage.reduce((uniforms, modifier) => {
      Object.entries(modifier.uniforms).forEach(([uniformName, value]) => {
        uniforms[uniformName] = value;
      });

      return uniforms;
    }, uniforms);
  }

  update(deltaTime, runTime) {
    for (let i = 0, il = this.storage.length; i < il; ++i) {
      this.storage[i].update(deltaTime, runTime);
    }
  }
}
