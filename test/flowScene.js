// import * as THREE from 'three';
import App from '../src/app/App';
// import testSvg from './assets/testSvg.svg';
// import MeshStandardWithFlowMaterial from '../src/materials/MeshStandardWithFlowMaterial';

const container = document.querySelector('#app');
const config = {
  environment: {
    "lightIconVisible": true,
    "skyBox": {
        "skyType": "sphere",
        "type": "skyBox",
        "imageType": "default",
        "texture": "version-test/assets/scene/skyBox/lightsky.jpg",
        "image": "",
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
        "environment": "",
        "environmentIntensity": 1
    },
    "lights": [
        {
            "index": "4dd07431-99e4-4dd8-9393-073c52705685",
            "tabsName": "灯光1",
            "show": true,
            "type": "directionalLight",
            "intensity": 2.3,
            "color": "rgba(255,255,255,1.00)",
            "skyColor": "rgba(255,255,255,1)",
            "groundColor": "rgba(255,255,255,1)",
            "distance": 3000,
            "rotateY": -45,
            "rotateX": -45,
            "angle": 60,
            "position": [
                -1500,
                2121.320343559643,
                1500
            ],
            "shadowArea": 300,
            "target": [
                0,
                0,
                0
            ],
            "isFllowCamera": false,
            "isCastShadow": true,
            "bias": -0.0001,
            "mapSize": [
                4096,
                4096
            ],
            "radius": 100,
            "focus": 1,
            "isHelper": true,
            "specular": "rgba(255,255,255,1.00)",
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
            "index": "43635eb4-3d1e-4023-8ab3-8a32f6dacdd1",
            "tabsName": "灯光2",
            "show": true,
            "type": "ambientLight",
            "intensity": 0.1,
            "color": "rgba(255,255,255,1)",
            "skyColor": "rgba(255,255,255,1)",
            "groundColor": "rgba(255,255,255,1)",
            "distance": 1000,
            "rotateY": -45,
            "rotateX": -45,
            "angle": 60,
            "position": [
                1000,
                1000,
                1000
            ],
            "shadowArea": 300,
            "target": [
                0,
                0,
                0
            ],
            "isFllowCamera": false,
            "isCastShadow": false,
            "bias": -0.0001,
            "mapSize": "4096,4096",
            "radius": 100,
            "focus": 1,
            "isHelper": true,
            "specular": "rgba(255,255,255,1)",
            "id": "43635eb4-3d1e-4023-8ab3-8a32f6dacdd1",
            "visible": true,
            "scope": 300,
            "castShadow": false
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
        "enabled": false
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
        "ssrDistance": 0,
        "ssrThickness": 0,
        "gtaoEnabled": false,
        "gtaoRadius": 5,
        "gtaoIntensity": 10,
        "dofEnabled": false,
        "dofFocus": 50,
        "dofAperture": 0.025,
        "dofMaxblur": 0.01,
        "unrealBloomEnabled": false,
        "bloomStrength": 0.6,
        "bloomRadius": 0.7,
        "bloomThreshold": 0.7,
        "globalUnrealBloomEnabled": false,
        "globalBloomStrength": 0.3,
        "globalBloomRadius": 0.7,
        "globalBloomThreshold": 0.7,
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
        "antiAliasingType": "none",
        "smaaEnabled": false,
        "fxaaEnabled": false,
        "msaaEnabled": false,
        "samples": 4,
        "flowEnabled": true,
        "flowIntensity": 1.9,
        "flowColor": "rgba(26,233,36,1.00)",
        "flowPosition": [
            0,
            0,
            0
        ],
        "outlineEnabled": false,
        "gammaEnabled": false,
        "ssaoMinDistance": 0,
        "ssaoMaxDistance": 0,
        "flowMaxRadius": 10,
        "flowSpeed": 0.61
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
                5,
                65,
                110
            ]
        ],
        "target": [
            [
                0,
                0,
                0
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
    "background": {
        "type": "skyBox",
        "value": "http://10.0.3.243:60034/version-test/assets/scene/skyBox/lightsky.jpg"
    },
    "envMap": {
        "type": "none",
        "path": "",
        "environmentIntensity": 1
    },
    "postprocessing": {
        "postEffect": {
            "enable": true,
            "ssr": {
                "enable": false,
                "opacity": 0.3,
                "maxDistance": 0,
                "thickness": 0
            },
            "ssao": {
                "enable": false,
                "radius": 1,
                "intensity": 0,
                "samples": 0
            },
            "gtao": {
                "enable": false,
                "radius": 5,
                "intensity": 10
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
                "enable": false,
                "strength": 0.3,
                "radius": 0.7,
                "threshold": 0.7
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
                "enable": false,
                "samples": 4
            },
            "flow": {
                "enable": true,
                "intensity": 1.9,
                "color": "rgba(26,233,36,1.00)",
                "position": [
                    0,
                    0,
                    0
                ],
                "speed": 0.61,
                "maxRadius": 10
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
  models: [
    {
        "icon": "icon-link",
        "img": "version-test/assets/scene/cover/defaultModelCover.png",
        "type": "model",
        "id": "zhutijianzhu",
        "index": "zhutijianzhu",
        "name": "zhutijianzhu",
        "title": "zhutijianzhu",
        "path": "http://10.0.3.243:60034/version-test/scene/12806/c0bffbff-4084-4ccd-9208-34c418214502.glb",
        "loaded": true,
        "left": 1059,
        "top": 626,
        "objId": 57991,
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
                "name": "city_01",
                "zIndex": 1,
                "isLock": false,
                "type": "common",
                "visible": true,
                "castShadow": true,
                "receiveShadow": true,
                "renderOrder": 0,
                "index": "f4ec3de2-e02b-4ada-928c-c4116f88a3f3",
                "id": "f4ec3de2-e02b-4ada-928c-c4116f88a3f3",
                "isReset": false,
                "animation": false,
                "isLoop": false,
                "position": [
                    0.14743651449680328,
                    3.92301082611084,
                    0.4101855456829071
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
                "children": [
                    {
                        "name": "对象10787",
                        "zIndex": 2,
                        "isLock": false,
                        "type": "common",
                        "visible": true,
                        "castShadow": true,
                        "receiveShadow": true,
                        "renderOrder": 0,
                        "index": "29a4e5a9-6ea3-4a93-aa22-c00ff2485ae5",
                        "id": "29a4e5a9-6ea3-4a93-aa22-c00ff2485ae5",
                        "isReset": false,
                        "animation": false,
                        "isLoop": false,
                        "position": [
                            -14.743651390075684,
                            337.1149597167969,
                            -41.0185546875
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
                        "material": "城市地板",
                        "children": [],
                        "flow": true,
                        "style": {
                            "0": "n",
                            "1": "o",
                            "2": "r",
                            "3": "m",
                            "4": "a",
                            "5": "l",
                            "name": "城市地板",
                            "polygonOffsetFactor": 0,
                            "polygonOffsetUnits": 0,
                            "metalness": 1,
                            "side": "double",
                            "fog": true,
                            "envMapIntensity": 1,
                            "transparent": false,
                            "opacity": 1,
                            "roughness": 0.858578622341156,
                            "aoMapIntensity": 1,
                            "emissiveIntensity": 1,
                            "color": "#cacaca",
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
                            "index": "M29OoRGi-lvg3-4K10-8xTX-j0uzoSkLhKHf",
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
                        "name": "city_01001",
                        "zIndex": 2,
                        "isLock": false,
                        "type": "common",
                        "visible": true,
                        "castShadow": true,
                        "receiveShadow": true,
                        "renderOrder": 0,
                        "index": "092dc3e9-5f56-4374-8cff-1d3bd7cc4024",
                        "id": "092dc3e9-5f56-4374-8cff-1d3bd7cc4024",
                        "isReset": false,
                        "animation": false,
                        "isLoop": false,
                        "position": [
                            6582.54931640625,
                            -392.301025390625,
                            -1381.26025390625
                        ],
                        "rotation": [
                            0,
                            89.99999222175191,
                            0
                        ],
                        "scale": [
                            0.9999999657714602,
                            1,
                            0.9999999657714602
                        ],
                        "material": "城市",
                        "children": [],
                        "flow": true,
                        "style": {
                            "0": "n",
                            "1": "o",
                            "2": "r",
                            "3": "m",
                            "4": "a",
                            "5": "l",
                            "name": "城市",
                            "polygonOffsetFactor": 0,
                            "polygonOffsetUnits": 0,
                            "metalness": 1,
                            "side": "double",
                            "fog": true,
                            "envMapIntensity": 1,
                            "transparent": false,
                            "opacity": 1,
                            "roughness": 0.858578622341156,
                            "aoMapIntensity": 1,
                            "emissiveIntensity": 1,
                            "color": "#ffffff",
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
                            "index": "Gug1PJn1-6IlL-4Upq-8Jn5-scwjkKwb2r6M",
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
            }
        ],
        "position": [
            15.78849151037309,
            -0.21178274043675643,
            -13.385534530931112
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
        "displayMode": "zhutijianzhu",
        "hoverShow": false,
        "hoverMode": {
            "outlineShow": true,
            "outlineIntensity": 1,
            "outlineColor": "rgba(255, 255, 255, 1)"
        },
        "url": "http://10.0.3.243:60034/version-test/scene/12806/c0bffbff-4084-4ccd-9208-34c418214502.glb"
    },
    {
        "icon": "icon-link",
        "img": "version-test/assets/scene/cover/defaultModelCover.png",
        "type": "model",
        "id": "peilou",
        "index": "peilou",
        "name": "peilou",
        "title": "peilou",
        "path": "http://10.0.3.243:60034/version-test/scene/12806/e6ff6b47-70dd-47ca-ab81-cff818fd0568.glb",
        "loaded": true,
        "left": 1174,
        "top": 441,
        "objId": 57990,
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
                "name": "配楼",
                "zIndex": 1,
                "isLock": false,
                "type": "common",
                "visible": true,
                "castShadow": true,
                "receiveShadow": true,
                "renderOrder": 0,
                "index": "411d3503-1145-41fc-8a91-eb1ae1864797",
                "id": "411d3503-1145-41fc-8a91-eb1ae1864797",
                "isReset": false,
                "animation": false,
                "isLoop": false,
                "position": [
                    -0.3417915999889374,
                    6.320224285125732,
                    16.686992645263672
                ],
                "rotation": [
                    89.9999999999988,
                    0.000004325711224880505,
                    -179.99999567428935
                ],
                "scale": [
                    0.010000002463659709,
                    0.010000001120071236,
                    0.010000001120071236
                ],
                "material": "",
                "children": [],
                "flow": true,
                "glow": false
            }
        ],
        "position": [
            23.47785244560862,
            0,
            -3.408957894791225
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
        "displayMode": "peilou",
        "hoverShow": false,
        "hoverMode": {
            "outlineShow": true,
            "outlineIntensity": 1,
            "outlineColor": "rgba(255, 255, 255, 1)"
        },
        "url": "http://10.0.3.243:60034/version-test/scene/12806/e6ff6b47-70dd-47ca-ab81-cff818fd0568.glb"
    },
    {
        "icon": "icon-link",
        "img": "version-test/assets/scene/cover/defaultModelCover.png",
        "type": "model",
        "id": "shanti",
        "index": "shanti",
        "name": "shanti",
        "title": "shanti",
        "path": "http://10.0.3.243:60034/version-test/scene/12806/71ff0cd9-d7a0-4a9c-9a4c-d6d75a142820.glb",
        "loaded": true,
        "left": 1014,
        "top": 506,
        "objId": 57989,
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
                "name": "Default",
                "zIndex": 1,
                "isLock": false,
                "type": "common",
                "visible": true,
                "castShadow": true,
                "receiveShadow": true,
                "renderOrder": 0,
                "index": "dfb68a65-47a7-4ec1-89dd-9900410a88e1",
                "id": "dfb68a65-47a7-4ec1-89dd-9900410a88e1",
                "isReset": false,
                "animation": false,
                "isLoop": false,
                "position": [
                    0,
                    0,
                    0
                ],
                "rotation": [
                    90.0000076981957,
                    0,
                    0
                ],
                "scale": [
                    0.009999999776482582,
                    0.009999999434197191,
                    0.009999999434197191
                ],
                "material": "Default",
                "children": [],
                "flow": true,
                "style": {
                    "0": "n",
                    "1": "o",
                    "2": "r",
                    "3": "m",
                    "4": "a",
                    "5": "l",
                    "name": "Default",
                    "polygonOffsetFactor": 0,
                    "polygonOffsetUnits": 0,
                    "metalness": 0,
                    "side": "double",
                    "fog": true,
                    "envMapIntensity": 1,
                    "transparent": false,
                    "opacity": 1,
                    "roughness": 0.4343145787715912,
                    "aoMapIntensity": 1,
                    "emissiveIntensity": 1,
                    "color": "rgba(248,240,232,1.00)",
                    "depthType": "normal",
                    "depthWrite": true,
                    "depthTest": true,
                    "mapIntensity": 1,
                    "materialType": "MeshStandardMaterial",
                    "alpha": 1,
                    "emissive": "rgba(0,0,0,1.00)",
                    "textureType": "bumpMap",
                    "reflectType": "environment",
                    "ScreenSpaceReflection": false,
                    "repeatType": "RepeatWrapping",
                    "wireframe": false,
                    "wireframeColor": "#ffffff",
                    "wireframeOpacity": 1,
                    "envMap": [],
                    "index": "I4KXo70n-wwW8-4OH9-8utW-wdtuqO4SH1HV",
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
        "position": [
            15.261904770351531,
            0.000001116878609425628,
            -13.217910290605623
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
        "displayMode": "shanti",
        "hoverShow": false,
        "hoverMode": {
            "outlineShow": true,
            "outlineIntensity": 1,
            "outlineColor": "rgba(255, 255, 255, 1)"
        },
        "url": "http://10.0.3.243:60034/version-test/scene/12806/71ff0cd9-d7a0-4a9c-9a4c-d6d75a142820.glb"
    },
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
        "objId": 57944,
        "showSubComponent": false,
        "scaleLock": false,
        "isLock": false,
        "visible": false,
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
                "name": "pPlane1",
                "zIndex": 1,
                "isLock": false,
                "type": "common",
                "visible": true,
                "castShadow": true,
                "receiveShadow": true,
                "renderOrder": 0,
                "index": "61884098-33a2-4fee-9e0f-ce99ae23b7a0",
                "id": "61884098-33a2-4fee-9e0f-ce99ae23b7a0",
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
                    "transparent": false,
                    "opacity": 1,
                    "roughness": 1,
                    "aoMapIntensity": 1,
                    "emissiveIntensity": 1,
                    "color": "#ffffff",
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
                    "index": "4Ulc0VRs-OJg9-4jlS-8g20-dSdV4KLrodaL",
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
            "outlineIntensity": 1,
            "outlineColor": "rgba(255, 255, 255, 1)"
        },
        "url": "http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/24/ground.glb"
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

