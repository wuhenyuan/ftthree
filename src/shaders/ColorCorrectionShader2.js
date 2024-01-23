import {
    Vector3
} from 'three';

/**
 * Color correction
 */

const ColorCorrectionShader2 = {

    uniforms: {
        'tDiffuse': { value: null },
        "exposure": { value: 0 }, // 曝光
        "saturation": { value: 0 },  // 饱和度
        "hue": { value: new Vector3(1, 0, 0) },  // 色相
        "highlight": { value: 0 },
        "shadow": { value: 0 },
        "contrast": { value: 0 }, // 对比度
        "brightness": { value: 0 }, // 亮度
        "naturalSaturation": { value: 0 },  // 自然饱和度
        "temperature": { value: 0 },  // 色温
        "tint": { value: 0 },  // 色偏
        "clarity": { value: 0 }  // 清晰度

    },

    vertexShader: /* glsl */`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,

    fragmentShader: /* glsl */`
        varying vec2 vUv;
        uniform sampler2D tDiffuse;
		    uniform float exposure; 
        uniform float brightness; 
        uniform float contrast; 
        uniform float highlight; 
        uniform float shadow; 
        uniform float saturation; 
        uniform vec3 hue; 
        uniform float naturalSaturation; 
        uniform float temperature; 
        uniform float tint; 
        uniform float clarity; 
        
        void mainImage(const in vec4 inputColor,const in vec2 uv,out vec4 outputColor) {
        
            vec4 color = vec4(inputColor);
        
            // 曝光
            color.rgb *= pow(2.0, exposure * 5.0);
        
            // 饱和度
            float average = (color.r + color.g + color.b) / 3.0;
            color.rgb = mix(vec3(average), color.rgb, saturation + 1.0);
        
            // 自然饱和度
        
        
            // 亮度
            color.rgb += vec3(brightness * 0.2 - 0.5);
        
            // 对比度
            if(contrast > 0.0) {
        
              color.rgb /= vec3(1.0 - contrast * 0.2);
        
            } else {
        
              color.rgb *= vec3(1.0 + contrast * 0.2);
        
            }
        
            color.rgb += vec3(0.5);
        
            // 色相
            color.rgb = vec3(dot(color.rgb, hue.xyz), dot(color.rgb, hue.zxy), dot(color.rgb, hue.yzx));
        
            // 高光
            if (average < 0.5) {
              // color.rgb *= pow(2.0, shadow * 5.0);
              color.rgb *= pow(2.0, shadow * 0.5);
            } else if (average > 0.5) {
              color.rgb *= pow(2.0, highlight * 0.2);
            // } else {
            //     float ratio = (average - 0.33) / 0.34;
            //     color.rgb *= ratio;
            }
        
            // 色温
            color.r += temperature * 0.5;
            color.b -= temperature * 0.5;
        
            // 色偏
            color.r += tint * 0.5;
            color.g -= tint * 0.5;
        
            // 清晰度
            // vec3 edge = texture(tex, gl_TexCoord[0].xy + vec2(1.0)/textureSize(tex, 0)).rgb;
            // edge -= color.rgb;
            // color.rgb += edge * clarity;
        
            outputColor = vec4(color);
        }
        
        void main() {

			vec4 inC = texture2D( tDiffuse, vUv );
			mainImage(inC, vUv, gl_FragColor);

		}
    `

};

export default ColorCorrectionShader2;
