import { MeshStandardMaterial, Color, Vector4 } from 'three';



/**
 * 光泽材质
 */
export default class MeshGlossMaterial extends MeshStandardMaterial {
  constructor(parameters) {
    super();
    this.isMeshGlossMaterial = true;
    /**
     * 定义材质中光线的颜色
     */
    this.glossColor = new Color(0.25614, 0.25614, 0.25614);  // 8a8a8a
    /**
     * 定义材质中高光的锐利程度。
     * 值越大越锐利，给结果带来更有光泽的感觉。
     * 相反，越小的值模糊给结果更粗糙的感觉。
     *
     */
    this.glossPower = 30;

    this.setValues(parameters);

    // this.metalness = 0.25;

    this.defines.USE_GLOSS = ``;

    this._gloss = new Vector4();
  }

  onBeforeCompile(shader, ...args) {
    super.onBeforeCompile(shader, ...args);
    shader.fragmentShader = shader.fragmentShader.replace(
      `#include <lights_physical_fragment>`,
      `#include <lights_physical_fragment>\n\t#include <lights_gloss_fragment>`
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      `vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular`,
      // `vec3 totalSpecular = material.glossColor * (reflectedLight.directSpecular * RECIPROCAL_PI + reflectedLight.indirectSpecular)`
      `vec3 totalSpecular = material.glossColor * (reflectedLight.directSpecular) + (reflectedLight.indirectSpecular)`
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      `vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse`,
      // `vec3 totalDiffuse =  material.diffuseColor * (reflectedLight.directDiffuse * RECIPROCAL_PI + reflectedLight.indirectDiffuse)`
      `vec3 totalDiffuse =  material.diffuseColor * (reflectedLight.directDiffuse * RECIPROCAL_PI) + reflectedLight.indirectDiffuse`
      // `vec3 totalDiffuse =  material.diffuseColor`
      // `vec3 totalDiffuse = iblIrradiance * RECIPROCAL_PI2`
      // `vec3 totalDiffuse = (RECIPROCAL_PI * material.diffuseColor * reflectedLight.directDiffuse) + reflectedLight.indirectDiffuse`
    );

    const scope = this;
    shader.uniforms.glossColor = {
      get value() {
        return scope._gloss.set(
          scope.glossColor.r,
          scope.glossColor.g,
          scope.glossColor.b,
          scope.glossPower
        );
      }
    };
  }
}
