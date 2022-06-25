/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-06-24 10:33:04
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-06-25 16:19:22
 * @FilePath: \ftthree\src\Viewer\CubemapGenerator.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import * as THREE from 'three';

class CubemapGenerator {
  constructor(renderer, scene) {
    this.renderer = renderer;
    this.scene = scene;
  }

  fromEquirectangular(texture, options) {
    const option = options || {};
    const material = new THREE.ShaderMaterial({
      type: 'CubemapFromEquirect',
      uniforms: THREE.UniformsUtils.clone({
        tEquirect: {
          value: texture
        }
      }),
      vertexShader:
        '\n\t\t\tvarying vec3 vWorldDirection;\n\n\t\t\t//include \x3ccommon\x3e\n\t\t\tvec3 transformDirection( in vec3 dir, in mat4 matrix ) {\n\n\t\t\t\treturn normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );\n\n\t\t\t}\n\n\t\t\tvoid main() {\n\n\t\t\t\tvWorldDirection \x3d transformDirection( position, modelMatrix );\n\n\t\t\t\t#include \x3cbegin_vertex\x3e\n\t\t\t\t#include \x3cproject_vertex\x3e\n\n\t\t\t}\n\t\t\t',
      fragmentShader:
        '\n\t\t\tuniform sampler2D tEquirect;\n\n\t\t\tvarying vec3 vWorldDirection;\n\n\t\t\t//include \x3ccommon\x3e\n\t\t\t#define RECIPROCAL_PI 0.31830988618\n\t\t\t#define RECIPROCAL_PI2 0.15915494\n\n\t\t\tvoid main() {\n\n\t\t\t\tvec3 direction \x3d normalize( vWorldDirection );\n\n\t\t\t\tvec2 sampleUV;\n\n\t\t\t\tsampleUV.y \x3d asin( clamp( direction.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;\n\n\t\t\t\tsampleUV.x \x3d atan( direction.z, direction.x ) * RECIPROCAL_PI2 + 0.5;\n\n\t\t\t\tgl_FragColor \x3d texture2D( tEquirect, sampleUV );\n\n\t\t\t}\n\t\t\t',
      side: THREE.DoubleSide,
      blending: THREE.NoBlending
    });
    // material.uniforms.tEquirect.value = texture;
    const mesh = new THREE.Mesh(new THREE.BoxBufferGeometry(10000, 10000, 10000), material);
    this.scene.add(mesh);
    // Create cube render target
    const cubeRenderTarget = new THREE.WebGLCubeRenderTarget(option.resolution || 512, {
      type: texture.type,
      format: texture.format,
      encoding: texture.encoding,
      generateMipmaps: true,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter
    });
    cubeRenderTarget.texture = texture;
    const camera = new THREE.CubeCamera(1, 10, cubeRenderTarget);
    camera.update(this.renderer, this.scene);
    mesh.geometry.dispose();
    mesh.material.dispose();
    return camera.renderTarget;
  }
}

export default CubemapGenerator;
