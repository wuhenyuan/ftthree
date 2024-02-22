
  /**
   * @param light
   */
  function castShadow(light) {
    return light.shadow && light.castShadow;
  }

  /**
   * @param lightA
   * @param lightB
   */
  function shadowCastingLightsFirst(lightA, lightB) {
    const a = castShadow(lightA) ? 1 : 0;
    const b = castShadow(lightB) ? 1 : 0;
    return b - a;
  }

  /**
   * @param a
   * @param b
   */
  function defaultOpaqueSortCompare(a, b) {
    if (a.renderOrder !== b.renderOrder) {
      return a.renderOrder - b.renderOrder;
    } if (a.material.id !== b.material.id) {
      return a.material.id - b.material.id;
    } 
      return a.id - b.id;
    
  }
  /**
   * @param a
   * @param b
   */
  function defaultTransparentSortCompare(a, b) {
    if (a.renderOrder !== b.renderOrder) {
      return a.renderOrder - b.renderOrder;
    } if (a.z !== b.z) {
      return b.z - a.z;
    } if (a.material.id !== b.material.id) {
      // fix Unstable sort below chrome version 7.0
      // if render same object with different materials
      return a.material.id - b.material.id;
    } 
      return a.id - b.id;
    
  }

  export {castShadow,shadowCastingLightsFirst,defaultOpaqueSortCompare,defaultTransparentSortCompare};