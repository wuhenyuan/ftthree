// import * as THREE from 'three';
import App from '../src/app/App';
// import testSvg from './assets/testSvg.svg';
// import MeshStandardWithFlowMaterial from '../src/materials/MeshStandardWithFlowMaterial';

const container = document.querySelector('#app');
const config = {
  environment: {
    renderer: {
      exposure:0.5,
      clearColor: 0x000000,
      toneMapping: 'Linear',
      shadowEnabled: true,
      outputEncoding: 3000
    },
    background: {
      type: 'none',
      value: 'http://10.0.3.243:60034/version-test/assets/scene/skyBox/lightsky.jpg'
    },
    envMap: {
      type: 'hdr', //  neutral || exr || hdr || png ||jpg || jpeg || none
      path: 'http://10.0.3.243:60034/version-test/scene/11797/49971791-5ce5-49db-a4b2-78bac853fe60.hdr'
    },
    // background:'rgb(255,255,0)',
    fog: {
      enable: false,
      color: 0xadd8e6,
      near: 1,
      far: 2,
      disabledHeight: true,
      fogBottom: 0,
      fogTop: 300,
      isDefault: true
    },
    lights: [
      {
        type: 'ambientLight',
        intensity: 0.4,
        name: '主光源',
        color: 'rgba(255,255,255,1)',
        id: 123123123,
        visible: true
      },
      {
        type: 'directionalLight',
        name: '灯光1',
        intensity:0.3,
        visible: true,
        isHelper: true,
        id: 33333333,
        color: 'rgba(255,255,255,1)',
        mapSize: [2048, 2048]
      },
      // {
      //   id: 111111,
      //   type: 'spotLight',
      //   name: '聚光灯',
      //   visible: true,
      //   intensity: 6,
      //   color: 0xffff00,
      //   isCastShadow: true,
      //   distance: 60000000,
      //   angle: 80,
      //   position: [10, 10, 10],
      //   target: [5, 5, 5],
      //   isFllowCamera: false,
      //   bias: 0.0001,
      //   mapSize: [2048, 2048],
      //   radius: 1,
      //   focus: 1,
      //   isHelper: false
      // },
      // {
      //   id: 222222,
      //   type: 'pointLight',
      //   name: '点光源',
      //   visible: true,
      //   intensity: 1,
      //   color: 0xffb6c1,
      //   isCastShadow: true,
      //   distance: 60,
      //   position: [10, 10, 10],
      //   isFllowCamera: true,
      //   bias: 0.0001,
      //   mapSize: [2048, 2048],
      //   radius: 1,
      //   isHelper: false,
      //   normalBias: 0.001
      // }
    ],
    postprocessing: {
      postEffect: {
        // If enable post effects.
        enable: true, // Configuration about bloom post effect
        bloom: {
          // If enable bloom
          enable: false, // Intensity of bloom
          strength: 1,
          radius: 0.5,
          threshold: 0.3
        }, // Configuration about screen space ambient occulusion
        globalBloom: {
          enable: false,
          strength: 0.332,
          radius: 0.3,
          threshold: 0.2
        },
        edgeBlur: {
          enable: false,
          opacity: 1,
          resolution: 1024,
          scale: 0.01
        },
        dof: {
          enable: false,
          quality: 0.5, // 虚化强度
          focalDistance: 0.5, // 景深范围
          focusDistance: 0 // 孔径
        },
        ssr: {
          enable: false,
          opacity: 0.3,
          thickness: 0.1,
          maxDistance: 10
        },
        ssao: {
          enable: false,
          radius: 1,
          intensity: 1,
          samples: 1
        },
        lut: {
          enable: false,
          intensity: 1,
          type: 'Arabica 12',
          url: 'http://10.0.3.243:60034/version-test/assets/scene/lut'
        },
        colorCorrect: {
          enable: false,
          exposure: 0,
          brightness: -0.15,
          contrast: 0.2,
          saturation: 0.09,
          temperature: 0, // 色温
          tint: 0,
          hue: 0
        },
        smaa: {
          enable: false
        },
        fxaa: {
          enable: false,
          samples: 16,
          minEdgeThreshold: 0.1,
          maxEdgeThreshold: 1,
          subpixelQuality: 1
        },
        msaa: {
          enable: false,
          samples: 4
        },
        outline: {
          enable: false,
          strength: 10,
          pulsePeriod: 0,
          visColor: 0xff9600,
          hidColor: 0x2b0d00
        },
        flow: {
          enable: false,
          intensity: 1,
          color: 0x3e706a,
          position: [0, 0, 0],
          speed:0.5,
          radius:5000
        }
      }
    }
  },
  models: [{
    "icon": "icon-link",
    "img": "version-test/assets/scene/cover/defaultModelCover.png",
    "type": "model",
    "id": "山test",
    "index": "山test",
    "name": "山test",
    "title": "山test",
    "path": "http://10.0.3.243:60034/version-test/scene/12727/e72ba733-aff3-441b-b29c-67f59b1ce2ea.glb",
    "loaded": true,
    "objId": 56671,
    "showSubComponent": false,
    "scaleLock": false,
    "isLock": false,
    "visible": true,
    "renderOrder": 0,
    "isBloom": false,
    "isReset": false,
    "modelCenterType": "default",
    "animation": false,
    "isRotate": false,
    "pathAnimation": false,
    "isLoop": false,
    "pathIndex": "",
    "animationSpeed": 1,
    "loopMode": "round",
    "delayPlayTime": 0,
    "castShadow": true,
    "receiveShadow": true,
    "children": [
        {
            "name": "山",
            "zIndex": 1,
            "isLock": false,
            "type": "common",
            "visible": true,
            "castShadow": true,
            "receiveShadow": true,
            "renderOrder": 0,
            "index": "607e7cc1-9ba6-4114-8c54-a9b35c8b8d09",
            "id": "607e7cc1-9ba6-4114-8c54-a9b35c8b8d09",
            "isReset": false,
            "animation": false,
            "isLoop": false,
            "position": [
                -246.126343,
                51.26505,
                38.5368652
            ],
            "rotation": [
                0,
                -0.000020035824507062313,
                0
            ],
            "scale": [
                0.9999999999999999,
                1,
                0.9999999999999999
            ],
            "children": [
                {
                    "name": "山_2",
                    "zIndex": 2,
                    "isLock": false,
                    "type": "common",
                    "visible": true,
                    "castShadow": true,
                    "receiveShadow": true,
                    "renderOrder": 0,
                    "index": "9f48a0bc-e4f6-4cae-9766-b33959b39a3b",
                    "id": "9f48a0bc-e4f6-4cae-9766-b33959b39a3b",
                    "isReset": false,
                    "animation": false,
                    "isLoop": false,
                    "position": [
                        0,
                        0,
                        0
                    ],
                    "rotation": [
                        0,
                        0,
                        0
                    ],
                    "scale": [
                        1,
                        1,
                        1
                    ],
                    "material": "山2",
                    "children": [],
                    "flow": true,
                    "style": {
                        "0": "n",
                        "1": "o",
                        "2": "r",
                        "3": "m",
                        "4": "a",
                        "5": "l",
                        "name": "山2",
                        "polygonOffsetFactor": 0,
                        "polygonOffsetUnits": 0,
                        "metalness": 0,
                        "side": "front",
                        "fog": true,
                        "envMapIntensity": 1,
                        "transparent": false,
                        "opacity": 1,
                        "roughness": 0.450053632,
                        "aoMapIntensity": 1,
                        "emissiveIntensity": 1,
                        "color": "#006d84",
                        "depthType": "normal",
                        "depthWrite": true,
                        "depthTest": true,
                        "mapIntensity": 1,
                        "materialType": "MeshStandardMaterial",
                        "alpha": 1,
                        "emissive": "#000000",
                        "textureType": "bumpMap",
                        "reflectType": "environment",
                        "ScreenSpaceReflection": false,
                        "repeatType": "RepeatWrapping",
                        "wireframe": false,
                        "wireframeColor": "#ffffff",
                        "wireframeOpacity": 1,
                        "envMap": [],
                        "index": "Lp5sprNK-59Wy-4mul-80hI-oz1JxrbhHgom",
                        "xMapAnimationFactor": 0,
                        "yMapAnimationFactor": 0,
                        "wrapS": "repeat",
                        "wrapT": "repeat",
                        "mapRepeatX": 1,
                        "mapRepeatY": 1,
                        "mapOffsetX": 0,
                        "mapOffsetY": 0,
                        "mapRotation": 0
                    },
                    "styleType": "Standard",
                    "glow": false
                },
                {
                    "name": "山_1",
                    "zIndex": 2,
                    "isLock": false,
                    "type": "common",
                    "visible": true,
                    "castShadow": true,
                    "receiveShadow": true,
                    "renderOrder": 0,
                    "index": "9fa530d8-e858-41ec-ab7e-8d62f56f8074",
                    "id": "9fa530d8-e858-41ec-ab7e-8d62f56f8074",
                    "isReset": false,
                    "animation": false,
                    "isLoop": false,
                    "position": [
                        0,
                        0,
                        0
                    ],
                    "rotation": [
                        0,
                        0,
                        0
                    ],
                    "scale": [
                        1,
                        1,
                        1
                    ],
                    "material": "山1",
                    "children": [],
                    "flow": true,
                    "style": {
                        "0": "n",
                        "1": "o",
                        "2": "r",
                        "3": "m",
                        "4": "a",
                        "5": "l",
                        "name": "山1",
                        "polygonOffsetFactor": 0,
                        "polygonOffsetUnits": 0,
                        "metalness": 0,
                        "side": "front",
                        "fog": true,
                        "envMapIntensity": 1,
                        "transparent": false,
                        "opacity": 1,
                        "roughness": 0.450053632,
                        "aoMapIntensity": 1,
                        "emissiveIntensity": 1,
                        "color": "#84caca",
                        "depthType": "normal",
                        "depthWrite": true,
                        "depthTest": true,
                        "mapIntensity": 1,
                        "materialType": "MeshStandardMaterial",
                        "alpha": 1,
                        "emissive": "#000000",
                        "textureType": "bumpMap",
                        "reflectType": "environment",
                        "ScreenSpaceReflection": false,
                        "repeatType": "RepeatWrapping",
                        "wireframe": false,
                        "wireframeColor": "#ffffff",
                        "wireframeOpacity": 1,
                        "envMap": [],
                        "index": "bSWardKn-MSPy-45gU-8fn1-vavfJqH68sO6",
                        "xMapAnimationFactor": 0,
                        "yMapAnimationFactor": 0,
                        "wrapS": "repeat",
                        "wrapT": "repeat",
                        "mapRepeatX": 1,
                        "mapRepeatY": 1,
                        "mapOffsetX": 0,
                        "mapOffsetY": 0,
                        "mapRotation": 0
                    },
                    "styleType": "Standard",
                    "glow": false
                }
            ],
            "flow": true,
            "glow": false
        },
        {
            "name": "Camera001Target",
            "zIndex": 1,
            "isLock": false,
            "type": "common",
            "visible": true,
            "castShadow": true,
            "receiveShadow": true,
            "renderOrder": 0,
            "index": "08579148-7bba-4bc7-91fa-71c68ea85646",
            "id": "08579148-7bba-4bc7-91fa-71c68ea85646",
            "isReset": false,
            "animation": false,
            "isLoop": false,
            "position": [
                -72.9153,
                -29.32373,
                0
            ],
            "rotation": [
                0,
                0,
                0
            ],
            "scale": [
                1,
                1,
                1
            ],
            "children": [],
            "glow": false
        }
    ],
    "position": [
        0,
        0,
        0
    ],
    "opacity": 1,
    "uvMap": [],
    "scale": [
        1,
        1,
        1
    ],
    "rotation": [
        0,
        0,
        0
    ],
    "envmapUrl": [],
    "isFloorCutting": false,
    "floors": [],
    "displayMode": "山test",
    "hoverShow": false,
    "hoverMode": {
        "outlineShow": true,
        "outlineIntensity": 1,
        "outlineColor": "rgba(255, 255, 255, 1)"
    },
    "url": "http://10.0.3.243:60034/version-test/scene/12727/e72ba733-aff3-441b-b29c-67f59b1ce2ea.glb"
}
],
  icons: [
    {
      type: 'icon',
      id: 'icon',
      style: {
        background:
          'http://10.0.3.243:60034/version-test/assets/publicResource/publicIcon/3/point01.png'
      }
    },
    {
      type: 'icon',
      id: 'icon1',
      position: [110, 0, 0],
      style: {
        background:
          'http://10.0.3.243:60034/version-test/assets/publicResource/publicIcon/3/point01.png'
      }
    }
  ],
  attribution: false,
  loading(res) {
    console.log(11111111111111111111, res);
  }
};
const app = new App(container, config);
console.log(app);

// const flowMaterial = new MeshStandardWithFlowMaterial();
// window.flowMaterial = flowMaterial;

// setTimeout(() => {
//   flowMaterial.copy(app.getObjectById('bGMIwfao-iLyj-42sQ-8yqv-tcb93tt90g1k').node.material);
//   app.getObjectById('bGMIwfao-iLyj-42sQ-8yqv-tcb93tt90g1k').node.material = flowMaterial;
//   flowMaterial.dropLight();
// }, 10000);

// app.EffectManager._passes.flowPass.selectObjects  = app.objectManger.modelLayer.children;

// setTimeout(()=>{
//   app.objectManger.modelLayer.traverse((child)=>{app.EffectManager._passes.flowPass.selectedObjects.push(child)});
// },5000);