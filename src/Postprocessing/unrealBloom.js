/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-06-10 11:50:24
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-05-27 16:10:43
 */
import * as THREE from 'three';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass';
// import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer';

/**
 * @description 创建辉光通道
 * @param canvas
 * @param options
 */
function createUnrealBloomPass(canvas, options) {
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(canvas.clientWidth, canvas.clientHeight),
    1.13,
    0,
    0.69
  );
  const params = options || {
    bloomThreshold: 0.69,
    bloomStrength: 1.13, // 辉光强度
    bloomRadius: 0
  };
  bloomPass.threshold = params.bloomThreshold;
  bloomPass.strength = params.bloomStrength;
  bloomPass.radius = params.bloomRadius;
  bloomPass.basic = new THREE.MeshBasicMaterial({ color: 0x29ebe2 });
  return bloomPass;
}
//
/**
 * @description ShaderPass，自定义着色器pass
 * @param bloomComposer
 */
function createShaderPass(bloomComposer) {
  const shaderMaterial = new THREE.ShaderMaterial({
    uniforms: {
      baseTexture: { value: null },
      bloomTexture: { value: bloomComposer.renderTarget2.texture }
    },
    vertexShader: ` varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
    }`,
    fragmentShader: ` uniform sampler2D baseTexture;
    uniform sampler2D bloomTexture;
    varying vec2 vUv;
    vec4 mapTexelToLinear( vec4 value ) {
      return LinearToLinear( value );
    }
    vec4 getTexture( sampler2D texelToLinearTexture ) {
      return mapTexelToLinear( texture2D( texelToLinearTexture , vUv ) );
    }
    void main() {
      gl_FragColor = ( getTexture( baseTexture ) + vec4( 1.0 ) * getTexture( bloomTexture ) );
      gl_FragColor.a =  getTexture( baseTexture ).a;
    }`,
    //     fragmentShader: `uniform sampler2D baseTexture;
    //     uniform sampler2D bloomTexture;
    //     varying vec2 vUv;
    //     void main() {
    //       gl_FragColor = ( texture2D( baseTexture, vUv ) + vec4( 1.0 ) * texture2D( bloomTexture, vUv ) );

    //     }
    // `,
    defines: {}
  });
  const shaderPass = new ShaderPass(shaderMaterial, 'baseTexture');
  shaderPass.needsSwap = true;
  return shaderPass;
}

// /**
//  * @description 抗锯齿，fxaa、smaa、ssaa都可以抗锯齿，抗锯齿效果依次增强
//  * @param renderer
//  * @param canvas
//  */
// function createFxaaPass(renderer, canvas) {
//   const FxaaPass = new ShaderPass(FXAAShader);
//   const pixelRatio = renderer.getPixelRatio();
//   FxaaPass.material.uniforms.resolution.value.x = 1 / (canvas.clientWidth * pixelRatio);
//   FxaaPass.material.uniforms.resolution.value.y = 1 / (canvas.clientHeight * pixelRatio);
//   FxaaPass.renderToScreen = true;
//   return FxaaPass;
// }

/**
 * @param renderer
 * @param canvas
 */
function createSmaaPass(renderer, canvas) {
  const pixelRatio = renderer.getPixelRatio();
  const smaaPass = new SMAAPass(canvas.clientWidth * pixelRatio, canvas.clientHeight * pixelRatio);
  return smaaPass;
}

/**
 * @description 存储当前网格对象材质
 * @param bloomLayer
 * @param materials
 */
function darkenNonBloomed(bloomLayer, materials) {
  const tMaterials = materials;
  return obj => {
    const tObj = obj;
    if ((obj.isMesh || obj.isSprite || obj.isLine) && bloomLayer.test(obj.layers) === false) {
      tMaterials[obj.uuid] = obj.material;
      tObj.material.colorWrite = false;
    }
  };
}

/**
 * @description 恢复场景网格对象材质，材质颜色写入设置为true
 * @param materials
 */
function restoreMaterial(materials) {
  const tMaterials = materials;
  return obj => {
    const tObj = obj;
    if (materials[obj.uuid]) {
      tObj.material.colorWrite = true;
      delete tMaterials[obj.uuid];
    }
  };
}

/**
 * @description 创建后处理辉光通道
 * @param sceneObj
 * @param options
 */
function createBloomPass(sceneObj, options) {
  const { scene, camera, renderer, canvas } = sceneObj;
  const renderPass = new RenderPass(scene, camera);
  const bloomComposer = new EffectComposer(renderer);
  bloomComposer.renderToScreen = false; // 不渲染到屏幕上
  const bloomPass = createUnrealBloomPass(canvas, options);
  bloomComposer.addPass(renderPass);
  bloomComposer.addPass(bloomPass);
  const shaderPass = createShaderPass(bloomComposer);
  const smaaPass = createSmaaPass(renderer, canvas);
  return { bloomComposer, bloomPass, shaderPass, smaaPass };
}

export {
  createUnrealBloomPass,
  createShaderPass,
  // createFxaaPass,
  // createSmaaPass,
  darkenNonBloomed,
  restoreMaterial,
  createBloomPass
};
