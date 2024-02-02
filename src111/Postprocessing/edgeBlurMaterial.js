/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2023-06-07 11:22:14
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-06-09 14:48:06
 * @FilePath: \ftthree\src\Postprocessing\edgeBlurMaterial.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { ShaderMaterial, NoBlending, Uniform, Vector2 } from 'three';

class EdgeBlurMaterial extends ShaderMaterial {
  constructor(e = new Vector2()) {
    const KernelSize = {
      VERY_SMALL: 0,
      SMALL: 1,
      MEDIUM: 2,
      LARGE: 3,
      VERY_LARGE: 4,
      HUGE: 5
    };

    const vertexShader$1 =
      '\nvarying vec2 vUv;\n\nvoid main() {\n\tvUv = uv;\n\tgl_Position = vec4(position.xy, 1.0, 1.0);\n}\n';
    const fragmentShader$1 =
      '\n#ifdef FRAMEBUFFER_PRECISION_HIGH\n\tuniform mediump sampler2D inputBuffer;\n#else\n\tuniform lowp sampler2D inputBuffer;\n#endif\n\nuniform float radius;\nuniform vec2 texelSize;\nuniform vec2 halfTexelSize;\nuniform float kernel;\nuniform float scale;\n\nvarying vec2 vUv;\n\nvoid main() {\n\n\tfloat d = distance(vec2(0.5, 0.5), vUv) - radius / 2.0;\n\tif (d <= 0.0) {\n\t\tgl_FragColor = texture2D(inputBuffer, vUv);\n\t} else {\n\t\tvec2 dUv = (texelSize * vec2(kernel) + halfTexelSize) * scale;\n\t\tdUv *= (d * 4.0);\n\t\t// Sample top left, top right, bottom left, bottom right texels.\n\t\tvec4 sum = texture2D(inputBuffer, vec2(vUv.x - dUv.x, vUv.y + dUv.y)) \n\t\t\t+ texture2D(inputBuffer, vec2(vUv.x + dUv.x, vUv.y + dUv.y))\n\t\t\t+ texture2D(inputBuffer, vec2(vUv.x + dUv.x, vUv.y - dUv.y))\n\t\t\t+ texture2D(inputBuffer, vec2(vUv.x - dUv.x, vUv.y - dUv.y));\n\t\t// Compute the average.\n\t\tgl_FragColor = sum * 0.25;\n\t\n\t\t#ifdef DITHERING\n\t\n\t\t\tgl_FragColor.rgb = dithering( gl_FragColor.rgb );\n\t\n\t\t#endif\n\t}\n\t\n}\n';
    super({
      type: 'EdgeBlurMaterial',
      uniforms: {
        inputBuffer: new Uniform(null),
        radius: new Uniform(1),
        texelSize: new Uniform(new Vector2()),
        halfTexelSize: new Uniform(new Vector2()),
        kernel: new Uniform(0),
        scale: new Uniform(1)
      },
      fragmentShader: fragmentShader$1,
      vertexShader: vertexShader$1,
      blending: NoBlending,
      depthWrite: !1,
      depthTest: !1
    });
    this.kernelPresets = [
      new Float32Array([0, 0]),
      new Float32Array([0, 1, 1]),
      new Float32Array([0, 1, 1, 2]),
      new Float32Array([0, 1, 2, 2, 3]),
      new Float32Array([0, 1, 2, 3, 4, 4, 5]),
      new Float32Array([0, 1, 2, 3, 4, 5, 7, 8, 9, 10])
    ];

    this.toneMapped = !1;
    this.setTexelSize(e.x, e.y);
    this.kernelSize = KernelSize.LARGE;
  }

  getKernel() {
    return this.kernelPresets[this.kernelSize];
  }

  setTexelSize(e, t) {
    // eslint-disable-next-line no-unused-expressions
    this.uniforms.texelSize.value.set(e, t);
    this.uniforms.halfTexelSize.value.set(e, t).multiplyScalar(0.5);
  }
}

export default EdgeBlurMaterial;
