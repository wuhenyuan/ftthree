export default {
  "environment": {
    "lightIconVisible": true,
    "skyBox": {
      "skyType": "sphere",
      "type": "skyBox",
      "imageType": "default",
      "envMapType": "default",
      "texture": "version-test/assets/scene/skyBox/dusk.jpg",
      "image": "",
      "video": "",
      "position": [
        0,
        0,
        0
      ],
      "rotateY": 0,
      "radius": 6000,
      "distance": 10000,
      "cloudSpeed": 0.02,
      "cloudScale": 2.1,
      "cloudInt": 0.5,
      "skycolor1": "#336699",
      "skycolor2": "#66b2ff",
      "color": "rgba(210,210,210,1)",
      "envSourceUrl": "version-test/assets/scene/envmap",
      "isFollowSkyBox": true,
      "environment": "",
      "environmentIntensity": 1,
      "backgroundRotationY": 0,
      "environmentRotationY": 0
    },
    "lights": [
      {
        "index": "4dd07431-99e4-4dd8-9393-073c52705685",
        "tabsName": "灯光1",
        "show": true,
        "type": "directionalLight",
        "intensity": 1,
        "color": "rgba(255,255,255,1)",
        "skyColor": "rgba(255,255,255,1)",
        "groundColor": "rgba(255,255,255,1)",
        "distance": 3000,
        "rotateY": 120,
        "rotateX": -60,
        "angle": 60,
        "position": [
          1500,
          2121.320343559643,
          -1500
        ],
        "shadowArea": 300,
        "target": [
          0,
          0,
          0
        ],
        "isFollowCamera": false,
        "isCastShadow": true,
        "bias": -0.0001,
        "mapSize": [
          4096,
          4096
        ],
        "radius": 100,
        "focus": 1,
        "isHelper": false,
        "specular": "rgba(255,255,255,1)",
        "id": "4dd07431-99e4-4dd8-9393-073c52705685",
        "visible": true,
        "scope": 300,
        "castShadow": true,
        "camera": {
          "near": 1,
          "far": 6000
        }
      },
      {
        "id": "43635eb4-3d1e-4023-8ab3-8a32f6dacdd1",
        "type": "ambientLight",
        "visible": false,
        "intensity": 0.1,
        "color": "rgba(255,255,255,1)"
      }
    ],
    "fog": {
      "enable": false,
      "color": "rgba(210,210,210,1)",
      "near": 1,
      "far": 10000,
      "disabledHeight": true,
      "fogBottom": 0,
      "fogTop": 3000,
      "isDefault": true
    },
    "skyCloud": {
      "type": "sky",
      "skyType": "dynamic",
      "cloudType": 1,
      "cloudy": 0.52,
      "speed": 0.04,
      "angle": 0,
      "enableSunLight": true,
      "enableCloud": true,
      "time": 9.5,
      "exposure": 1,
      "height": 1500,
      "thickness": 0.8,
      "enabled": true
    },
    "renderer": {
      "envType": "neutral",
      "envHdr": "",
      "shadowEnabled": true,
      "toneMapping": "Linear",
      "exposure": 1,
      "outputEncoding": 3001,
      "outputColorSpace": "srgb"
    },
    "postProcessing": {
      "enabled": true,
      "ssrEnabled": false,
      "ssrOpacity": 0.8,
      "ssrDistance": 0,
      "ssrThickness": 0,
      "gtaoEnabled": false,
      "gtaoRadius": 0.25,
      "gtaoIntensity": 1,
      "dofEnabled": false,
      "dofFocus": 50,
      "dofAperture": 0.025,
      "dofMaxblur": 0.01,
      "unrealBloomEnabled": false,
      "bloomStrength": 0.6,
      "bloomRadius": 0.7,
      "bloomThreshold": 0.7,
      "globalUnrealBloomEnabled": true,
      "globalBloomStrength": 1,
      "globalBloomRadius": 0.5,
      "globalBloomThreshold": 0.09,
      "colorCorrectEnabled": false,
      "colorExposure": 0,
      "colorBrightness": 0,
      "colorContrast": 0,
      "colorSaturation": 0,
      "coloTemperature": 0,
      "colorTint": 0,
      "colorHue": 0,
      "lutEnabled": false,
      "lutIntensity": 1,
      "lutType": "Lenox 340",
      "lutUrl": "version-test/assets/scene/lut",
      "antiAliasingType": "MSAA",
      "smaaEnabled": false,
      "fxaaEnabled": false,
      "msaaEnabled": false,
      "samples": 4,
      "flowEnabled": false,
      "flowIntensity": 1,
      "flowColor": "rgba(255,255,255,1)",
      "flowPosition": [
        0,
        0,
        0
      ],
      "flowSpeed": 0.5,
      "flowMaxRadius": 5000,
      "outlineEnabled": false,
      "gammaEnabled": false
    },
    "spaceEffect": [],
    "camera": {
      "autoRotate": false,
      "fov": 45,
      "distanceMin": 1,
      "distanceMax": 3000,
      "viewDistanceMin": 1,
      "viewDistanceMax": 50000,
      "inclinationAngleMin": -90,
      "inclinationAngleMax": 90,
      "rotationAngleLimited": false,
      "rotationAngleMin": -180,
      "rotationAngleMax": 180,
      "positionCenter": [
        0,
        0,
        0
      ],
      "positionMin": [
        -1000,
        -1000,
        -1000
      ],
      "positionMax": [
        1000,
        1000,
        1000
      ],
      "position": [
        [
          -2874.579221284655,
          547.7609495368175,
          110.61804371171041
        ]
      ],
      "target": [
        [
          -233.8116287061383,
          3.76448155488097e-15,
          349.0728909041509
        ]
      ],
      "flyTime": [
        1.5
      ],
      "flyInterval": 0,
      "dollySpeed": 0.05,
      "truckSpeed": 1,
      "polarRotateSpeed": 1,
      "azimuthRotateSpeed": 1,
      "dampingFactor": 0.5,
      "draggingDampingFactor": 0.25
    },
    "publishQuality": {
      "resolution": "orignal",
      "effect": "none",
      "shadow": "medium",
      "texture": "medium",
      "mergeType": "merge",
      "num": 10
    },
    "performance": {
      "type": "none",
      "num": 5
    },
    "background": {
      "type": "skyBox",
      "value": "http://10.0.3.243:60034/version-test/assets/scene/skyBox/dusk.jpg",
      "backgroundRotationY": 0
    },
    "envMap": {
      "type": "jpg",
      "path": "http://10.0.3.243:60034/version-test/assets/scene/skyBox/dusk.jpg",
      "environmentIntensity": 1,
      "environmentRotationY": 0
    },
    "postprocessing": {
      "postEffect": {
        "enable": true,
        "ssr": {
          "enable": false,
          "opacity": 0.8,
          "maxDistance": 0,
          "thickness": 0
        },
        "godRay": {
          position: [1000, 100, 1000],
          density: 1,
          enable: true,
          decay: 1,
          weight:1,
          exposure: 1,
          samples: 200,
          clampMax: 1
        },
        "ssao": {
          "enable": false,
          "radius": 0,
          "intensity": 0,
          "samples": 0
        },
        "gtao": {
          "enable": false,
          "radius": 0.25,
          "intensity": 1
        },
        "dof": {
          "enable": false,
          "focalDistance": 0.5,
          "quality": 1
        },
        "bloom": {
          "enable": false,
          "strength": 0.6,
          "radius": 0.7,
          "threshold": 0.7
        },
        "globalBloom": {
          "enable": true,
          "strength": 1,
          "radius": 0.5,
          "threshold": 0.09
        },
        "colorCorrect": {
          "enable": false,
          "exposure": 0,
          "brightness": 0,
          "contrast": 0,
          "saturation": 0,
          "temperature": 0,
          "tint": 0,
          "hue": 0
        },
        "lut": {
          "enable": false,
          "intensity": 1,
          "type": "Lenox 340",
          "url": "http://10.0.3.243:60034/version-test/assets/scene/lut"
        },
        "smaa": {
          "enable": false
        },
        "fxaa": {
          "enable": false
        },
        "msaa": {
          "enable": true,
          "samples": 4
        },
        "flow": {
          "enable": false,
          "intensity": 1,
          "color": "rgba(255,255,255,1)",
          "position": [
            0,
            0,
            0
          ],
          "speed": 0.5,
          "maxRadius": 5000
        },
        "gamma": {
          "enable": false
        },
        "distort": {
          "enable": false,
          "intensity": 1
        },
        "edgeBlur": {
          "enable": false,
          "opacity": 1,
          "resolution": 1024,
          "scale": 0.01
        },
        "outline": {
          "enable": false,
          "strength": 0.3,
          "edgeGlow": 0.1,
          "edgeThickness": 0.2,
          "pulsePeriod": 0,
          "visColor": 16750080,
          "hidColor": 2821376
        }
      }
    }
  },
  "models": [
    // {
    //   "icon": "icon-link",
    //   "img": "version-test/assets/publicResource/publicModel/modelImage/19/SM_JZ_53.png",
    //   "type": "model",
    //   "id": "居民楼47",
    //   "index": "居民楼47",
    //   "name": "居民楼47",
    //   "title": "居民楼47",
    //   "path": "http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/19/SM_JZ_53.glb",
    //   "loaded": true,
    //   "objId": 125958,
    //   "showSubComponent": false,
    //   "scaleLock": true,
    //   "isLock": false,
    //   "visible": true,
    //   "renderOrder": 0,
    //   "isBloom": false,
    //   "flow": false,
    //   "isReset": false,
    //   "modelCenterType": "default",
    //   "animation": false,
    //   "isRotate": false,
    //   "pathAnimation": false,
    //   "isLoop": false,
    //   "pathIndex": "",
    //   "animationSpeed": 1,
    //   "pathAnimationSpeed": 1,
    //   "animationList": [],
    //   "loopMode": "round",
    //   "delayPlayTime": 0,
    //   "castShadow": true,
    //   "receiveShadow": true,
    //   "children": [
    //     {
    //       "name": "jianzhu39",
    //       "zIndex": 1,
    //       "isLock": false,
    //       "type": "common",
    //       "visible": true,
    //       "castShadow": true,
    //       "receiveShadow": true,
    //       "renderOrder": 0,
    //       "index": "1634eabb-e90b-4090-89c4-1b6e96558b35",
    //       "id": "1634eabb-e90b-4090-89c4-1b6e96558b35",
    //       "isReset": false,
    //       "animation": false,
    //       "isLoop": false,
    //       "position": [
    //         0,
    //         0,
    //         0
    //       ],
    //       "rotation": [
    //         0,
    //         0,
    //         0
    //       ],
    //       "scale": [
    //         1,
    //         1,
    //         1
    //       ],
    //       "children": [
    //         {
    //           "name": "jianzhu39_6",
    //           "zIndex": 2,
    //           "isLock": false,
    //           "type": "common",
    //           "visible": true,
    //           "castShadow": true,
    //           "receiveShadow": true,
    //           "renderOrder": 0,
    //           "index": "c422a600-923f-4cea-bd3d-4514c830989a",
    //           "id": "c422a600-923f-4cea-bd3d-4514c830989a",
    //           "isReset": false,
    //           "animation": false,
    //           "isLoop": false,
    //           "position": [
    //             0,
    //             0,
    //             0
    //           ],
    //           "rotation": [
    //             0,
    //             0,
    //             0
    //           ],
    //           "scale": [
    //             1,
    //             1,
    //             1
    //           ],
    //           "material": "vray 5  é˜³å°åº•æ¿ä½å®…-46",
    //           "children": [],
    //           "style": {
    //             "0": "n",
    //             "1": "o",
    //             "2": "r",
    //             "3": "m",
    //             "4": "a",
    //             "5": "l",
    //             "map": "default",
    //             "name": "vray 5  é˜³å°åº•æ¿ä½å®…-46",
    //             "polygonOffsetFactor": 0,
    //             "polygonOffsetUnits": 0,
    //             "metalness": 0,
    //             "side": "front",
    //             "fog": true,
    //             "envMapIntensity": 1,
    //             "bumpMapScale": 1,
    //             "normalMapScale": 1,
    //             "transparent": false,
    //             "opacity": 1,
    //             "roughness": 0.800000011920929,
    //             "aoMapIntensity": 1,
    //             "emissiveIntensity": 1,
    //             "color": "#ffffff",
    //             "depthType": "normal",
    //             "depthWrite": true,
    //             "depthTest": true,
    //             "mapIntensity": 1,
    //             "materialType": "MeshStandardMaterial",
    //             "alpha": 1,
    //             "emissive": "#000000",
    //             "textureType": "normalMap",
    //             "reflectType": "environment",
    //             "ScreenSpaceReflection": false,
    //             "repeatType": "RepeatWrapping",
    //             "wireframe": false,
    //             "wireframeColor": "#ffffff",
    //             "wireframeOpacity": 1,
    //             "envMap": [],
    //             "index": "WK2W15Q7-3gl6-4Uy7-bTR8-6lIs7pIMTXwR",
    //             "normalXScale": 1,
    //             "normalYScale": 1,
    //             "xMapAnimationFactor": 0,
    //             "yMapAnimationFactor": 0,
    //             "mapWrapX": "repeat",
    //             "mapWrapY": "repeat",
    //             "mapRepeatX": 1,
    //             "mapRepeatY": 1,
    //             "mapOffsetX": 0,
    //             "mapOffsetY": 0,
    //             "mapRotation": 0
    //           },
    //           "styleType": "Standard",
    //           "glow": false
    //         },
    //         {
    //           "name": "jianzhu39_5",
    //           "zIndex": 2,
    //           "isLock": false,
    //           "type": "common",
    //           "visible": true,
    //           "castShadow": true,
    //           "receiveShadow": true,
    //           "renderOrder": 0,
    //           "index": "fc335514-5216-4c16-a5d8-2210126e840f",
    //           "id": "fc335514-5216-4c16-a5d8-2210126e840f",
    //           "isReset": false,
    //           "animation": false,
    //           "isLoop": false,
    //           "position": [
    //             0,
    //             0,
    //             0
    //           ],
    //           "rotation": [
    //             0,
    //             0,
    //             0
    //           ],
    //           "scale": [
    //             1,
    //             1,
    //             1
    //           ],
    //           "material": "çŽ»ç’ƒä½å®…-46",
    //           "children": [],
    //           "style": {
    //             "0": "d",
    //             "1": "e",
    //             "2": "p",
    //             "3": "t",
    //             "4": "h",
    //             "5": "W",
    //             "6": "r",
    //             "7": "i",
    //             "8": "t",
    //             "9": "e",
    //             "name": "çŽ»ç’ƒä½å®…-46",
    //             "polygonOffsetFactor": 0,
    //             "polygonOffsetUnits": 0,
    //             "metalness": 0.800000011920929,
    //             "side": "front",
    //             "fog": true,
    //             "envMapIntensity": 1,
    //             "bumpMapScale": 1,
    //             "normalMapScale": 1,
    //             "transparent": true,
    //             "opacity": 0.6000000238418579,
    //             "roughness": 0,
    //             "aoMapIntensity": 1,
    //             "emissiveIntensity": 1,
    //             "color": "#a7d4f4",
    //             "depthType": "depthWrite",
    //             "depthWrite": false,
    //             "depthTest": true,
    //             "mapIntensity": 1,
    //             "materialType": "MeshStandardMaterial",
    //             "alpha": 1,
    //             "emissive": "#000000",
    //             "textureType": "normalMap",
    //             "reflectType": "environment",
    //             "ScreenSpaceReflection": false,
    //             "repeatType": "RepeatWrapping",
    //             "wireframe": false,
    //             "wireframeColor": "#ffffff",
    //             "wireframeOpacity": 1,
    //             "envMap": [],
    //             "index": "mPGzpImk-8qpa-4Wyz-8V9J-0dQyg3zrSuIj",
    //             "normalXScale": 1,
    //             "normalYScale": 1,
    //             "xMapAnimationFactor": 0,
    //             "yMapAnimationFactor": 0,
    //             "mapWrapX": "repeat",
    //             "mapWrapY": "repeat",
    //             "mapRepeatX": 1,
    //             "mapRepeatY": 1,
    //             "mapOffsetX": 0,
    //             "mapOffsetY": 0,
    //             "mapRotation": 0
    //           },
    //           "styleType": "Standard",
    //           "glow": false
    //         },
    //         {
    //           "name": "jianzhu39_4",
    //           "zIndex": 2,
    //           "isLock": false,
    //           "type": "common",
    //           "visible": true,
    //           "castShadow": true,
    //           "receiveShadow": true,
    //           "renderOrder": 0,
    //           "index": "04381e04-941b-42dc-bac7-af256d480ace",
    //           "id": "04381e04-941b-42dc-bac7-af256d480ace",
    //           "isReset": false,
    //           "animation": false,
    //           "isLoop": false,
    //           "position": [
    //             0,
    //             0,
    //             0
    //           ],
    //           "rotation": [
    //             0,
    //             0,
    //             0
    //           ],
    //           "scale": [
    //             1,
    //             1,
    //             1
    //           ],
    //           "material": "vray ä½å®…-46çª—ç­",
    //           "children": [],
    //           "style": {
    //             "0": "n",
    //             "1": "o",
    //             "2": "r",
    //             "3": "m",
    //             "4": "a",
    //             "5": "l",
    //             "name": "vray ä½å®…-46çª—ç­",
    //             "polygonOffsetFactor": 0,
    //             "polygonOffsetUnits": 0,
    //             "metalness": 0,
    //             "side": "front",
    //             "fog": true,
    //             "envMapIntensity": 1,
    //             "bumpMapScale": 1,
    //             "normalMapScale": 1,
    //             "transparent": false,
    //             "opacity": 1,
    //             "roughness": 0.800000011920929,
    //             "aoMapIntensity": 1,
    //             "emissiveIntensity": 1,
    //             "color": "#717171",
    //             "depthType": "normal",
    //             "depthWrite": true,
    //             "depthTest": true,
    //             "mapIntensity": 1,
    //             "materialType": "MeshStandardMaterial",
    //             "alpha": 1,
    //             "emissive": "#000000",
    //             "textureType": "normalMap",
    //             "reflectType": "environment",
    //             "ScreenSpaceReflection": false,
    //             "repeatType": "RepeatWrapping",
    //             "wireframe": false,
    //             "wireframeColor": "#ffffff",
    //             "wireframeOpacity": 1,
    //             "envMap": [],
    //             "index": "5l97tmzm-1fx2-4wtO-8jLp-rWqruOij2msb",
    //             "normalXScale": 1,
    //             "normalYScale": 1,
    //             "xMapAnimationFactor": 0,
    //             "yMapAnimationFactor": 0,
    //             "mapWrapX": "repeat",
    //             "mapWrapY": "repeat",
    //             "mapRepeatX": 1,
    //             "mapRepeatY": 1,
    //             "mapOffsetX": 0,
    //             "mapOffsetY": 0,
    //             "mapRotation": 0
    //           },
    //           "styleType": "Standard",
    //           "glow": false
    //         },
    //         {
    //           "name": "jianzhu39_3",
    //           "zIndex": 2,
    //           "isLock": false,
    //           "type": "common",
    //           "visible": true,
    //           "castShadow": true,
    //           "receiveShadow": true,
    //           "renderOrder": 0,
    //           "index": "3a01542d-9ded-45c7-a925-617e88ee4afd",
    //           "id": "3a01542d-9ded-45c7-a925-617e88ee4afd",
    //           "isReset": false,
    //           "animation": false,
    //           "isLoop": false,
    //           "position": [
    //             0,
    //             0,
    //             0
    //           ],
    //           "rotation": [
    //             0,
    //             0,
    //             0
    //           ],
    //           "scale": [
    //             1,
    //             1,
    //             1
    //           ],
    //           "material": "æ¥¼é¡¶1ä½å®…-46",
    //           "children": [],
    //           "style": {
    //             "0": "n",
    //             "1": "o",
    //             "2": "r",
    //             "3": "m",
    //             "4": "a",
    //             "5": "l",
    //             "map": "default",
    //             "name": "æ¥¼é¡¶1ä½å®…-46",
    //             "polygonOffsetFactor": 0,
    //             "polygonOffsetUnits": 0,
    //             "metalness": 0,
    //             "side": "front",
    //             "fog": true,
    //             "envMapIntensity": 1,
    //             "bumpMapScale": 1,
    //             "normalMapScale": 1,
    //             "transparent": false,
    //             "opacity": 1,
    //             "roughness": 0.800000011920929,
    //             "aoMapIntensity": 1,
    //             "emissiveIntensity": 1,
    //             "color": "#ffffff",
    //             "depthType": "normal",
    //             "depthWrite": true,
    //             "depthTest": true,
    //             "mapIntensity": 1,
    //             "materialType": "MeshStandardMaterial",
    //             "alpha": 1,
    //             "emissive": "#000000",
    //             "textureType": "normalMap",
    //             "reflectType": "environment",
    //             "ScreenSpaceReflection": false,
    //             "repeatType": "RepeatWrapping",
    //             "wireframe": false,
    //             "wireframeColor": "#ffffff",
    //             "wireframeOpacity": 1,
    //             "envMap": [],
    //             "index": "mynt1ejX-xSQb-4qVd-90pU-9TppTIS69XOi",
    //             "normalXScale": 1,
    //             "normalYScale": 1,
    //             "xMapAnimationFactor": 0,
    //             "yMapAnimationFactor": 0,
    //             "mapWrapX": "repeat",
    //             "mapWrapY": "repeat",
    //             "mapRepeatX": 1,
    //             "mapRepeatY": 1,
    //             "mapOffsetX": 0,
    //             "mapOffsetY": 0,
    //             "mapRotation": 0
    //           },
    //           "styleType": "Standard",
    //           "glow": false
    //         },
    //         {
    //           "name": "jianzhu39_2",
    //           "zIndex": 2,
    //           "isLock": false,
    //           "type": "common",
    //           "visible": true,
    //           "castShadow": true,
    //           "receiveShadow": true,
    //           "renderOrder": 0,
    //           "index": "c123b1ed-b5f3-4cca-992e-ab2b3f65bc7e",
    //           "id": "c123b1ed-b5f3-4cca-992e-ab2b3f65bc7e",
    //           "isReset": false,
    //           "animation": false,
    //           "isLoop": false,
    //           "position": [
    //             0,
    //             0,
    //             0
    //           ],
    //           "rotation": [
    //             0,
    //             0,
    //             0
    //           ],
    //           "scale": [
    //             1,
    //             1,
    //             1
    //           ],
    //           "material": "vray ä½å®…-46å¢™--å¢™ç™½",
    //           "children": [],
    //           "style": {
    //             "0": "n",
    //             "1": "o",
    //             "2": "r",
    //             "3": "m",
    //             "4": "a",
    //             "5": "l",
    //             "map": "default",
    //             "name": "vray ä½å®…-46å¢™--å¢™ç™½",
    //             "polygonOffsetFactor": 0,
    //             "polygonOffsetUnits": 0,
    //             "metalness": 0,
    //             "side": "front",
    //             "fog": true,
    //             "envMapIntensity": 1,
    //             "bumpMapScale": 1,
    //             "normalMapScale": 1,
    //             "transparent": false,
    //             "opacity": 1,
    //             "roughness": 0.800000011920929,
    //             "aoMapIntensity": 1,
    //             "emissiveIntensity": 1,
    //             "color": "#ffffff",
    //             "depthType": "normal",
    //             "depthWrite": true,
    //             "depthTest": true,
    //             "mapIntensity": 1,
    //             "materialType": "MeshStandardMaterial",
    //             "alpha": 1,
    //             "emissive": "#000000",
    //             "textureType": "normalMap",
    //             "reflectType": "environment",
    //             "ScreenSpaceReflection": false,
    //             "repeatType": "RepeatWrapping",
    //             "wireframe": false,
    //             "wireframeColor": "#ffffff",
    //             "wireframeOpacity": 1,
    //             "envMap": [],
    //             "index": "nxQgG6TW-pmUz-4pzn-8wMT-6I2N1v4udSXQ",
    //             "normalXScale": 1,
    //             "normalYScale": 1,
    //             "xMapAnimationFactor": 0,
    //             "yMapAnimationFactor": 0,
    //             "mapWrapX": "repeat",
    //             "mapWrapY": "repeat",
    //             "mapRepeatX": 1,
    //             "mapRepeatY": 1,
    //             "mapOffsetX": 0,
    //             "mapOffsetY": 0,
    //             "mapRotation": 0
    //           },
    //           "styleType": "Standard",
    //           "glow": false
    //         },
    //         {
    //           "name": "jianzhu39_1",
    //           "zIndex": 2,
    //           "isLock": false,
    //           "type": "common",
    //           "visible": true,
    //           "castShadow": true,
    //           "receiveShadow": true,
    //           "renderOrder": 0,
    //           "index": "517311b6-a119-4a43-8fd7-2a1221f2e140",
    //           "id": "517311b6-a119-4a43-8fd7-2a1221f2e140",
    //           "isReset": false,
    //           "animation": false,
    //           "isLoop": false,
    //           "position": [
    //             0,
    //             0,
    //             0
    //           ],
    //           "rotation": [
    //             0,
    //             0,
    //             0
    //           ],
    //           "scale": [
    //             1,
    //             1,
    //             1
    //           ],
    //           "material": "vray ç°å¢™ä½å®…-46",
    //           "children": [],
    //           "style": {
    //             "0": "n",
    //             "1": "o",
    //             "2": "r",
    //             "3": "m",
    //             "4": "a",
    //             "5": "l",
    //             "map": "default",
    //             "name": "vray ç°å¢™ä½å®…-46",
    //             "polygonOffsetFactor": 0,
    //             "polygonOffsetUnits": 0,
    //             "metalness": 0,
    //             "side": "front",
    //             "fog": true,
    //             "envMapIntensity": 1,
    //             "bumpMapScale": 1,
    //             "normalMapScale": 1,
    //             "transparent": false,
    //             "opacity": 1,
    //             "roughness": 0.800000011920929,
    //             "aoMapIntensity": 1,
    //             "emissiveIntensity": 1,
    //             "color": "#ffffff",
    //             "depthType": "normal",
    //             "depthWrite": true,
    //             "depthTest": true,
    //             "mapIntensity": 1,
    //             "materialType": "MeshStandardMaterial",
    //             "alpha": 1,
    //             "emissive": "#000000",
    //             "textureType": "normalMap",
    //             "reflectType": "environment",
    //             "ScreenSpaceReflection": false,
    //             "repeatType": "RepeatWrapping",
    //             "wireframe": false,
    //             "wireframeColor": "#ffffff",
    //             "wireframeOpacity": 1,
    //             "envMap": [],
    //             "index": "zQ8gkna7-s8ok-4Ibb-8rl5-QPmWm7VHe9yP",
    //             "normalXScale": 1,
    //             "normalYScale": 1,
    //             "xMapAnimationFactor": 0,
    //             "yMapAnimationFactor": 0,
    //             "mapWrapX": "repeat",
    //             "mapWrapY": "repeat",
    //             "mapRepeatX": 1,
    //             "mapRepeatY": 1,
    //             "mapOffsetX": 0,
    //             "mapOffsetY": 0,
    //             "mapRotation": 0
    //           },
    //           "styleType": "Standard",
    //           "glow": false
    //         }
    //       ],
    //       "glow": false
    //     }
    //   ],
    //   "position": [
    //     0,
    //     0,
    //     0
    //   ],
    //   "opacity": 1,
    //   "uvMap": [],
    //   "scale": [
    //     10,
    //     10,
    //     10
    //   ],
    //   "rotation": [
    //     0,
    //     0,
    //     0
    //   ],
    //   "envmapUrl": [],
    //   "isFloorCutting": false,
    //   "floors": [],
    //   "displayMode": "居民楼47",
    //   "hoverShow": false,
    //   "hoverMode": {
    //     "outlineShow": true,
    //     "outlineIntensity": 10,
    //     "outlineColor": "rgba(18, 114, 249, 1)"
    //   },
    //   "url": "http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/19/SM_JZ_53.glb"
    // },
    {
      "icon": "icon-link",
      "img": "version-test/assets/publicResource/publicModel/modelImage/24/ground.png",
      "type": "model",
      "id": "网格地面1",
      "index": "网格地面1",
      "name": "网格地面1",
      "title": "网格地面1",
      "path": "http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/24/ground.glb",
      "loaded": true,
      "objId": 125957,
      "showSubComponent": false,
      "scaleLock": true,
      "isLock": false,
      "visible": true,
      "renderOrder": 0,
      "isBloom": false,
      "flow": false,
      "isReset": false,
      "modelCenterType": "default",
      "animation": false,
      "isRotate": false,
      "pathAnimation": false,
      "isLoop": false,
      "pathIndex": "",
      "animationSpeed": 1,
      "pathAnimationSpeed": 1,
      "animationList": [],
      "loopMode": "round",
      "delayPlayTime": 0,
      "castShadow": true,
      "receiveShadow": true,
      "children": [
        {
          "name": "pPlane1",
          "zIndex": 1,
          "isLock": false,
          "type": "common",
          "visible": true,
          "castShadow": true,
          "receiveShadow": true,
          "renderOrder": 0,
          "index": "468ac527-8814-4bab-b5e8-39d7420a435d",
          "id": "468ac527-8814-4bab-b5e8-39d7420a435d",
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
            0.009999999776482582,
            0.009999999776482582,
            0.009999999776482582
          ],
          "material": "lambert2",
          "children": [],
          "style": {
            "0": "n",
            "1": "o",
            "2": "r",
            "3": "m",
            "4": "a",
            "5": "l",
            "map": "default",
            "name": "lambert2",
            "polygonOffsetFactor": 0,
            "polygonOffsetUnits": 0,
            "metalness": 0,
            "side": "front",
            "fog": true,
            "envMapIntensity": 1,
            "bumpMapScale": 1,
            "normalMapScale": 1,
            "transparent": false,
            "opacity": 1,
            "roughness": 1,
            "aoMapIntensity": 1,
            "emissiveIntensity": 1,
            "color": "rgba(255,255,255,1)",
            "depthType": "normal",
            "depthWrite": true,
            "depthTest": true,
            "mapIntensity": 1,
            "materialType": "MeshStandardMaterial",
            "alpha": 1,
            "emissive": "rgba(0,0,0,1)",
            "textureType": "normalMap",
            "reflectType": "environment",
            "ScreenSpaceReflection": false,
            "repeatType": "RepeatWrapping",
            "wireframe": false,
            "wireframeColor": "#ffffff",
            "wireframeOpacity": 1,
            "envMap": [],
            "index": "G1rrNwv7-GgHe-42SO-892c-gXOdHd1KWmqv",
            "normalXScale": 1,
            "normalYScale": 1,
            "xMapAnimationFactor": 0,
            "yMapAnimationFactor": 0,
            "mapWrapX": "repeat",
            "mapWrapY": "repeat",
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
      "displayMode": "网格地面1",
      "hoverShow": false,
      "hoverMode": {
        "outlineShow": true,
        "outlineIntensity": 10,
        "outlineColor": "rgba(18, 114, 249, 1)"
      },
      "url": "http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/24/ground.glb"
    }
  ],
  "tileSets": [],
  "projectVideo": [],
  "texts": [],
  "icons": [],
  "layers": [
    {
      "id": "Layer-1",
      "title": "Layer-1",
      "name": "Layer-1",
      "type": "layer",
      // "children": [
      //   {
      //     "type": "model",
      //     "img": "version-test/assets/publicResource/publicModel/modelImage/19/SM_JZ_53.png",
      //     "name": "居民楼47_1",
      //     "id": "60b520e9-c8c5-4f4d-b4ab-187e6b229406",
      //     "loaded": true,
      //     "title": "居民楼47_1",
      //     "groupId": 125959,
      //     "parent": "Layer-1",
      //     "index": "60b520e9-c8c5-4f4d-b4ab-187e6b229406",
      //     "showSubComponent": false,
      //     "url": "http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/19/SM_JZ_53.glb",
      //     "position": [
      //       16.439043858807228,
      //       0.010004062652405991,
      //       -134.00197916924526
      //     ],
      //     "rotation": [
      //       0,
      //       0,
      //       0
      //     ],
      //     "scale": [
      //       1,
      //       1,
      //       1
      //     ],
      //     "isLock": false,
      //     "scaleLock": true,
      //     "visible": true,
      //     "displayMode": "60b520e9-c8c5-4f4d-b4ab-187e6b229406",
      //     "useInstance": true
      //   },
      //   {
      //     "type": "model",
      //     "img": "version-test/assets/publicResource/publicModel/modelImage/19/SM_JZ_53.png",
      //     "name": "居民楼47_2",
      //     "id": "58bd60a8-261f-404a-88e8-7986fdc14c32",
      //     "loaded": true,
      //     "title": "居民楼47_2",
      //     "groupId": 125959,
      //     "parent": "Layer-1",
      //     "index": "58bd60a8-261f-404a-88e8-7986fdc14c32",
      //     "showSubComponent": false,
      //     "url": "http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/19/SM_JZ_53.glb",
      //     "position": [
      //       39.74041363092727,
      //       0.010004062652405991,
      //       -164.82554127169095
      //     ],
      //     "rotation": [
      //       0,
      //       0,
      //       0
      //     ],
      //     "scale": [
      //       1,
      //       1,
      //       1
      //     ],
      //     "isLock": false,
      //     "scaleLock": true,
      //     "visible": true,
      //     "displayMode": "58bd60a8-261f-404a-88e8-7986fdc14c32",
      //     "useInstance": true
      //   },
      //   {
      //     "type": "model",
      //     "img": "version-test/assets/publicResource/publicModel/modelImage/19/SM_JZ_53.png",
      //     "name": "居民楼47_3",
      //     "id": "088b489b-db3a-4ee6-be38-48625a632d29",
      //     "loaded": true,
      //     "title": "居民楼47_3",
      //     "groupId": 125959,
      //     "parent": "Layer-1",
      //     "index": "088b489b-db3a-4ee6-be38-48625a632d29",
      //     "showSubComponent": false,
      //     "url": "http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/19/SM_JZ_53.glb",
      //     "position": [
      //       22.28363466292862,
      //       0.010004062652351422,
      //       -49.47128145541269
      //     ],
      //     "rotation": [
      //       0,
      //       0,
      //       0
      //     ],
      //     "scale": [
      //       1,
      //       1,
      //       1
      //     ],
      //     "isLock": false,
      //     "scaleLock": true,
      //     "visible": true,
      //     "displayMode": "088b489b-db3a-4ee6-be38-48625a632d29",
      //     "useInstance": true
      //   },
      //   {
      //     "type": "model",
      //     "img": "version-test/assets/publicResource/publicModel/modelImage/19/SM_JZ_53.png",
      //     "name": "居民楼47_4",
      //     "id": "223eb475-ccca-4b53-925d-f3cfcee7417b",
      //     "loaded": true,
      //     "title": "居民楼47_4",
      //     "groupId": 125959,
      //     "parent": "Layer-1",
      //     "index": "223eb475-ccca-4b53-925d-f3cfcee7417b",
      //     "showSubComponent": false,
      //     "url": "http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/19/SM_JZ_53.glb",
      //     "position": [
      //       -15.778299345672504,
      //       0.010004062652351422,
      //       -92.31399597495695
      //     ],
      //     "rotation": [
      //       0,
      //       0,
      //       0
      //     ],
      //     "scale": [
      //       1,
      //       1,
      //       1
      //     ],
      //     "isLock": false,
      //     "scaleLock": true,
      //     "visible": true,
      //     "displayMode": "223eb475-ccca-4b53-925d-f3cfcee7417b",
      //     "useInstance": true
      //   },
      //   {
      //     "type": "model",
      //     "img": "version-test/assets/publicResource/publicModel/modelImage/19/SM_JZ_53.png",
      //     "name": "居民楼47_5",
      //     "id": "a0a08a17-d845-46f5-8530-80a0f346ca2c",
      //     "loaded": true,
      //     "title": "居民楼47_5",
      //     "groupId": 125959,
      //     "parent": "Layer-1",
      //     "index": "a0a08a17-d845-46f5-8530-80a0f346ca2c",
      //     "showSubComponent": false,
      //     "url": "http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/19/SM_JZ_53.glb",
      //     "position": [
      //       45.730056149455336,
      //       0.010004062652369613,
      //       -36.858272381357665
      //     ],
      //     "rotation": [
      //       0,
      //       0,
      //       0
      //     ],
      //     "scale": [
      //       1,
      //       1,
      //       1
      //     ],
      //     "isLock": false,
      //     "scaleLock": true,
      //     "visible": true,
      //     "displayMode": "a0a08a17-d845-46f5-8530-80a0f346ca2c",
      //     "useInstance": true
      //   },
      //   {
      //     "type": "model",
      //     "img": "version-test/assets/publicResource/publicModel/modelImage/19/SM_JZ_53.png",
      //     "name": "居民楼47_6",
      //     "id": "9a5953f1-485f-4b2a-9582-32d0670d6a4e",
      //     "loaded": true,
      //     "title": "居民楼47_6",
      //     "groupId": 125959,
      //     "parent": "Layer-1",
      //     "index": "9a5953f1-485f-4b2a-9582-32d0670d6a4e",
      //     "showSubComponent": false,
      //     "url": "http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/19/SM_JZ_53.glb",
      //     "position": [
      //       24.1449410949387,
      //       0.010004062652369613,
      //       -113.14963010319607
      //     ],
      //     "rotation": [
      //       0,
      //       0,
      //       0
      //     ],
      //     "scale": [
      //       1,
      //       1,
      //       1
      //     ],
      //     "isLock": false,
      //     "scaleLock": true,
      //     "visible": true,
      //     "displayMode": "9a5953f1-485f-4b2a-9582-32d0670d6a4e",
      //     "useInstance": true
      //   },
      //   {
      //     "type": "model",
      //     "img": "version-test/assets/publicResource/publicModel/modelImage/19/SM_JZ_53.png",
      //     "name": "居民楼47_7",
      //     "id": "6d46e70a-b155-4987-9766-dae6b5c6b23b",
      //     "loaded": true,
      //     "title": "居民楼47_7",
      //     "groupId": 125959,
      //     "parent": "Layer-1",
      //     "index": "6d46e70a-b155-4987-9766-dae6b5c6b23b",
      //     "showSubComponent": false,
      //     "url": "http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/19/SM_JZ_53.glb",
      //     "position": [
      //       48.87578502709735,
      //       0.010004062652369613,
      //       -77.19609804759054
      //     ],
      //     "rotation": [
      //       0,
      //       0,
      //       0
      //     ],
      //     "scale": [
      //       1,
      //       1,
      //       1
      //     ],
      //     "isLock": false,
      //     "scaleLock": true,
      //     "visible": true,
      //     "displayMode": "6d46e70a-b155-4987-9766-dae6b5c6b23b",
      //     "useInstance": true
      //   },
      //   {
      //     "type": "model",
      //     "img": "version-test/assets/publicResource/publicModel/modelImage/19/SM_JZ_53.png",
      //     "name": "居民楼47_8",
      //     "id": "8bc8601d-5d9e-463c-80a4-8921cc7a8f7b",
      //     "loaded": true,
      //     "title": "居民楼47_8",
      //     "groupId": 125959,
      //     "parent": "Layer-1",
      //     "index": "8bc8601d-5d9e-463c-80a4-8921cc7a8f7b",
      //     "showSubComponent": false,
      //     "url": "http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/19/SM_JZ_53.glb",
      //     "position": [
      //       -49.0204450396875,
      //       0.010004062652351422,
      //       -91.82822848941268
      //     ],
      //     "rotation": [
      //       0,
      //       0,
      //       0
      //     ],
      //     "scale": [
      //       1,
      //       1,
      //       1
      //     ],
      //     "isLock": false,
      //     "scaleLock": true,
      //     "visible": true,
      //     "displayMode": "8bc8601d-5d9e-463c-80a4-8921cc7a8f7b",
      //     "useInstance": true
      //   },
      //   {
      //     "type": "model",
      //     "img": "version-test/assets/publicResource/publicModel/modelImage/19/SM_JZ_53.png",
      //     "name": "居民楼47_9",
      //     "id": "b90260cc-9041-40ff-be57-60ec03dfbf91",
      //     "loaded": true,
      //     "title": "居民楼47_9",
      //     "groupId": 125959,
      //     "parent": "Layer-1",
      //     "index": "b90260cc-9041-40ff-be57-60ec03dfbf91",
      //     "showSubComponent": false,
      //     "url": "http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/19/SM_JZ_53.glb",
      //     "position": [
      //       45.96373394152977,
      //       0.010004062652369613,
      //       -99.52169846414706
      //     ],
      //     "rotation": [
      //       0,
      //       0,
      //       0
      //     ],
      //     "scale": [
      //       1,
      //       1,
      //       1
      //     ],
      //     "isLock": false,
      //     "scaleLock": true,
      //     "visible": true,
      //     "displayMode": "b90260cc-9041-40ff-be57-60ec03dfbf91",
      //     "useInstance": true
      //   },
      //   {
      //     "type": "model",
      //     "img": "version-test/assets/publicResource/publicModel/modelImage/19/SM_JZ_53.png",
      //     "name": "居民楼47_10",
      //     "id": "5486ce80-1a35-4943-805b-0c230c307466",
      //     "loaded": true,
      //     "title": "居民楼47_10",
      //     "groupId": 125959,
      //     "parent": "Layer-1",
      //     "index": "5486ce80-1a35-4943-805b-0c230c307466",
      //     "showSubComponent": false,
      //     "url": "http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/19/SM_JZ_53.glb",
      //     "position": [
      //       62.24938391351262,
      //       0.010004062652369613,
      //       -134.96442718383057
      //     ],
      //     "rotation": [
      //       0,
      //       0,
      //       0
      //     ],
      //     "scale": [
      //       1,
      //       1,
      //       1
      //     ],
      //     "isLock": false,
      //     "scaleLock": true,
      //     "visible": true,
      //     "displayMode": "5486ce80-1a35-4943-805b-0c230c307466",
      //     "useInstance": true
      //   }
      // ],
      "objId": 125959,
      "index": "Layer-1",
      "loaded": true,
      "showSubComponent": false,
      "isExpand": true,
      "isname": false,
      "key": "Layer-1",
      "isLock": false,
      "visible": true,
      "scaleMode": "outer",
      "initialScale": true,
      "scaleLock": true,
      "position": [
        0,
        0,
        684.4308731114863
      ],
      "scale": [
        10,
        10,
        10
      ],
      "innerScale": [
        1,
        1,
        1
      ],
      "rotation": [
        0,
        0,
        0,
        "XYZ"
      ],
      "displayMode": "Layer-1"
    }
  ],
  "effects": [],
  "guassians": [],
  "group": [],
  "publicPath": "http://10.0.3.243:60034/",
  "sceneVersionId": 4
}