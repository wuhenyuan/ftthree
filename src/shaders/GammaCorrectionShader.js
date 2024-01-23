/**
 * Gamma Correction Shader
 * http://en.wikipedia.org/wiki/gamma_correction
 */

const GammaCorrectionShader = {
  uniforms: {
    tDiffuse: { value: null }
  },

  vertexShader: /* glsl */ `

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,

  fragmentShader: /* glsl */ `
		precision highp float;
		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );
			
			gl_FragColor.rgb = toneMapping(gl_FragColor.rgb);

			gl_FragColor = linearToOutputTexel( gl_FragColor );

		}`
};

export default GammaCorrectionShader;
