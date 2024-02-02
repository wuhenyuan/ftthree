/*
 * @Description:
 * @Autor: xjh
 * @Date: 2023-03-10 11:43:22
 * @LastEditors: xjh
 * @LastEditTime: 2023-04-26 21:06:30
 */
import * as THREE from 'three';

/**
 * @description: 仿溶解效果材质
 * @param {*} opts -edgeColor 溶解边界颜色 -edgeWidth 溶解边宽  -threshold 溶解阈值  -mainMap 材质贴图  -noiseTex 黑白噪点图
 * @returns {THREE.Material}
 * @author: xjh
 */
const createDissolveMaterial = opts => {
  const textureLoader = new THREE.TextureLoader();
  const uniforms = {
    edgeColor: { value: new THREE.Color(opts.edgeColor) },
    edgeWidth: { value: opts.edgeWidth },
    edgeBrightness: { value: 2.0 },
    threshold: { value: opts.threshold },
    mainTex: {
      value: opts.mainMap
    },
    noiseTex: {
      value: textureLoader.load(opts.noiseTex)
    }
  };
  const shaderMaterial = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `varying vec2 vUv;

    void main()
    {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

    }`,
    fragmentShader: `uniform float threshold;
    uniform float edgeWidth;
    uniform float edgeBrightness;
    uniform vec3 edgeColor;

    uniform sampler2D mainTex;     // 获取纹理
    uniform sampler2D noiseTex;    // 需要使用的噪点图片

    varying vec2 vUv;   // 纹理坐标

    void main(void){

        // float threshold = 0.5;

        // texture2D()获取颜色值

        vec4 color = texture2D(mainTex, vUv);
        // 纹理贴图中该点处的颜色值(r, g, b, a)

        vec4 noiseValue = texture2D(noiseTex, vUv);
        // 噪点图片中该点处的颜色值(r, g, b, a), r == g == b

        if(noiseValue.r < threshold)
        {
            discard;
        }

        if(noiseValue.r - edgeWidth < threshold){
            color = vec4(edgeColor, 1.0);
        }

        gl_FragColor = color;
    }`,
    side: THREE.FrontSide
    // blending: THREE.AdditiveBlending,
    // transparent: true
  });
  return shaderMaterial;
};

export default createDissolveMaterial;
