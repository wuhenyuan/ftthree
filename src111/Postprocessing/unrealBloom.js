/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-06-10 11:50:24
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-04-19 15:52:08
 */
import { Vector2, MeshBasicMaterial, ShaderMaterial, Layers } from 'three';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass';
// import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer';
import { utilsFindParent } from '../Util/threeObject';

/**
 * @description 创建辉光通道
 * @param canvas
 * @param options
 */
function createUnrealBloomPass(canvas, options) {
  const bloomPass = new UnrealBloomPass(
    new Vector2(canvas.clientWidth, canvas.clientHeight),
    1.5,
    0.4,
    0.85
  );
  const params = options || {
    bloomThreshold: 0,
    bloomStrength: 1, // 辉光强度
    bloomRadius: 0
  };
  bloomPass.threshold = params.bloomThreshold || 0;
  bloomPass.strength = params.bloomStrength;
  bloomPass.radius = params.bloomRadius;
  bloomPass.basic = new MeshBasicMaterial({ color: 0x29ebe2 });
  return bloomPass;
}

/**
 * @description ShaderPass，自定义着色器pass
 * @param bloomComposer
 */
function createShaderPass(bloomComposer) {
  const shaderMaterial = new ShaderMaterial({
    uniforms: {
      baseTexture: { value: null },
      bloomTexture: { value: bloomComposer.renderTarget2.texture }
    },
    vertexShader: ` varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
    }`,
    // fragmentShader: ` uniform sampler2D baseTexture;
    // uniform sampler2D bloomTexture;
    // varying vec2 vUv;
    // vec4 mapTexelToLinear( vec4 value ) {
    //   return LinearToLinear( value );
    // }
    // vec4 getTexture( sampler2D texelToLinearTexture ) {
    //   return mapTexelToLinear( texture2D( texelToLinearTexture , vUv ) );
    // }
    // void main() {
    //   gl_FragColor = ( getTexture( baseTexture ) + vec4( 1.0 ) * getTexture( bloomTexture ) );
    //   gl_FragColor.a =  getTexture( baseTexture ).a;
    // }`,
    fragmentShader: `uniform sampler2D baseTexture;
        uniform sampler2D bloomTexture;
        varying vec2 vUv;
        void main() {gl_FragColor = ( texture2D( baseTexture, vUv ) + vec4( 1.0 ) * texture2D( bloomTexture, vUv ) );}
    `,
    defines: {}
  });
  const shaderPass = new ShaderPass(shaderMaterial, 'baseTexture');
  shaderPass.needsSwap = true;
  shaderPass.enabled = true;
  return shaderPass;
}

const darkMaterial = new MeshBasicMaterial( { color: 'black' } );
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
      const isTransformControls = utilsFindParent(obj, o => o.isTransformControls);
      if (tObj.material instanceof Array) {
        for (let i = 0; i < tObj.material.length; i++) {
          // const material = tObj.material[i];
          if (isTransformControls) {
            tObj.material[i].colorWrite = false;
          } else {
            tObj.material[i] = darkMaterial;  // 2024.1.23 解决设置辉光后导致穿透问题
          }
        }
      } else if(isTransformControls) {
        tObj.material.colorWrite = false;
      } else {
        tObj.material = darkMaterial;  // 2024.1.23 解决设置辉光后导致穿透问题
      }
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
      // 2024.1.23 解决设置辉光后导致穿透问题
      tObj.material = materials[obj.uuid];
      tObj.material.colorWrite = true;
      // if (tObj.material instanceof Array) {
      //   for (let i = 0; i < tObj.material.length; i++) {
      //     const material1 = tObj.material[i];
      //     material1.colorWrite = true;
      //   }
      // } else {
      //   tObj.material.colorWrite = true;
      // }
      delete tMaterials[obj.uuid];
    }
  };
}

/**
 * @description 创建后处理辉光通道
 * @param sceneObj
 * @param renderTarget
 * @param options
 */
function createBloomPass(sceneObj, options) {
  const { renderer, canvas } = sceneObj;
  const bloomComposer = new EffectComposer(renderer);
  bloomComposer.renderToScreen = false; // 不渲染到屏幕上
  const bloomPass = createUnrealBloomPass(canvas, options);
  const shaderPass = createShaderPass(bloomComposer);
  return { bloomComposer, bloomPass, shaderPass };
}

/**
 * @description 创建图层，用于区分发光物体
 * @param num
 */
function createLayer(num) {
  const layer = new Layers();
  layer.set(num);
  return layer;
}

export { darkenNonBloomed, restoreMaterial, createBloomPass, createLayer, createUnrealBloomPass };
