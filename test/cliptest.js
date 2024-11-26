import * as THREE from 'three';
import App from '../src/app/App';

window.THREE = THREE;

const container = document.querySelector('#app');

const config = {
    "environment": {
        "lightIconVisible": true,
        "skyBox": {
            "skyType": "sphere",
            "type": "skyBox",
            "imageType": "default",
            "envMapType": "default",
            "texture": "version-test/assets/scene/skyBox/lightsky.jpg",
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
                "intensity": 3,
                "color": "rgba(255,255,255,1)",
                "skyColor": "rgba(255,255,255,1)",
                "groundColor": "rgba(255,255,255,1)",
                "distance": 500,
                "rotateY": -160,
                "rotateX": -40,
                "angle": 60,
                "position": [
                    -131.00131511469255,
                    321.3938048432696,
                    -359.9231551964772
                ],
                "shadowArea": 300,
                "target": [
                    0,
                    0,
                    0
                ],
                "isFollowCamera": false,
                "isCastShadow": true,
                "bias": -0.001,
                "mapSize": [
                    4096,
                    4096
                ],
                "radius": 100,
                "focus": 1,
                "isHelper": false,
                "specular": "rgba(255,255,255,1)",
                "penumbra": 0.62,
                "shadowIntensity": 1,
                "width": 1000,
                "height": 1000,
                "id": "4dd07431-99e4-4dd8-9393-073c52705685",
                "visible": true,
                "scope": 300,
                "castShadow": true,
                "camera": {
                    "near": 1,
                    "far": 1000
                }
            },
            {
                "id": "43635eb4-3d1e-4023-8ab3-8a32f6dacdd1",
                "type": "ambientLight",
                "visible": true,
                "intensity": 0.3,
                "color": "rgba(214,229,255,1)"
            }
        ],
        "fog": {
            "enable": false,
            "color": "rgba(210,210,210,1)",
            "near": 500,
            "far": 1500,
            "disabledHeight": true,
            "fogBottom": 0,
            "fogTop": 3000,
            "isDefault": true
        },
        "skyCloud": {
            "type": "sky",
            "skyType": "dynamic",
            "cloudType": 0,
            "cloudy": 0.6,
            "speed": 0.001,
            "angle": 89,
            "enableSunLight": true,
            "enableCloud": true,
            "time": 17,
            "exposure": 0.9,
            "height": 1500,
            "thickness": 0.23,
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
            "ssrOpacity": 0.8,
            "ssrDistance": 0,
            "ssrThickness": 0,
            "gtaoEnabled": false,
            "gtaoRadius": 0.5,
            "gtaoIntensity": 0.8,
            "sharpenEnabled": false,
            "sharpness": 0.2,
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
            "colorExposure": 0.03,
            "colorBrightness": -0.6,
            "colorContrast": -0.9,
            "colorSaturation": 0.3,
            "coloTemperature": 0,
            "colorTint": 0,
            "colorHue": 0,
            "lutEnabled": false,
            "lutIntensity": 0.2,
            "lutType": "Lenox 340",
            "lutUrl": "version-test/assets/scene/lut",
            "antiAliasingType": "MSAA",
            "smaaEnabled": false,
            "fxaaEnabled": false,
            "msaaEnabled": true,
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
            "godRayEnable": false,
            "godRayBlurriness": 1,
            "godRayDensity": 0.96,
            "godRayDecay": 0.98,
            "godRayWeight": 0.3,
            "godRayExposure": 0.54,
            "godRayClampMax": 1,
            "godRaySamples": 32,
            "godRayColor": "rgba(255,221,170,1)",
            "godRayOpacity": 1,
            "godRayRadius": 40,
            "godRayResolutionScale": 0.5,
            "godRayPosition": [
                1500,
                150,
                1500
            ],
            "outlineEnabled": false,
            "gammaEnabled": false
        },
        "spaceEffect": [],
        "camera": {
            "autoRotate": false,
            "viewLimitEnable": true,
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
        "animation": {
            "keyframes": []
        },
        "background": {
            "type": "skyBox",
            "value": "http://10.0.3.243:60034/version-test/assets/scene/skyBox/lightsky.jpg",
            "backgroundRotationY": 0
        },
        "envMap": {
            "type": "jpg",
            "path": "http://10.0.3.243:60034/version-test/assets/scene/skyBox/lightsky.jpg",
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
                "sharpen": {
                    "enable": false,
                    "sharpness": 0.2
                },
                "ssao": {
                    "enable": false,
                    "radius": 0,
                    "intensity": 0,
                    "samples": 0
                },
                "gtao": {
                    "enable": false,
                    "radius": 0.5,
                    "intensity": 0.8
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
                "godRay": {
                    "enable": false,
                    "blurriness": 1,
                    "resolutionScale": 0.5,
                    "radius": 40,
                    "density": 0.96,
                    "decay": 0.98,
                    "weight": 0.3,
                    "exposure": 0.54,
                    "clampMax": 1,
                    "opacity": 1,
                    "samples": 32,
                    "color": "rgba(255,221,170,1)",
                    "position": [
                        1500,
                        150,
                        1500
                    ]
                },
                "colorCorrect": {
                    "enable": false,
                    "exposure": 0.03,
                    "brightness": -0.6,
                    "contrast": -0.9,
                    "saturation": 0.3,
                    "temperature": 0,
                    "tint": 0,
                    "hue": 0
                },
                "lut": {
                    "enable": false,
                    "intensity": 0.2,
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
        {
            "icon": "icon-link",
            "img": "version-test/assets/scene/cover/defaultModelCover.png",
            "type": "model",
            "id": "scene - 2024-11-14T091527.237",
            "index": "scene - 2024-11-14T091527.237",
            "name": "scene - 2024-11-14T091527.237",
            "title": "scene - 2024-11-14T091527.237",
            "path": "http://10.0.3.243:60034/version-test/scene/17698/71ad4055-aecc-49f7-a551-0d905a3695be.glb",
            "loaded": true,
            "objId": 163361,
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
                    "name": "Box_1",
                    "zIndex": 1,
                    "isLock": false,
                    "type": "common",
                    "visible": true,
                    "castShadow": true,
                    "receiveShadow": true,
                    "renderOrder": 0,
                    "index": "a966d0bc-1ab3-47bd-affa-1f564ac0edce",
                    "id": "a966d0bc-1ab3-47bd-affa-1f564ac0edce",
                    "isReset": false,
                    "animation": false,
                    "isLoop": false,
                    "position": [
                        0,
                        0,
                        -13.608818558443653
                    ],
                    "rotation": [
                        0,
                        0,
                        0
                    ],
                    "scale": [
                        10,
                        10,
                        10
                    ],
                    "material": "TEMP",
                    "children": [],
                    "style": {
                        "0": "n",
                        "1": "o",
                        "2": "r",
                        "3": "m",
                        "4": "a",
                        "5": "l",
                        "name": "TEMP",
                        "polygonOffsetFactor": 0,
                        "polygonOffsetUnits": 0,
                        "metalness": 0,
                        "side": "front",
                        "forceSinglePass": false,
                        "fog": true,
                        "envMapIntensity": 1,
                        "bumpMapScale": 1,
                        "normalMapScale": 1,
                        "transparent": false,
                        "opacity": 1,
                        "roughness": 1,
                        "aoMapIntensity": 1,
                        "emissiveIntensity": 1,
                        "color": "#f0b2b2",
                        "depthType": "normal",
                        "depthWrite": true,
                        "depthTest": true,
                        "mapIntensity": 1,
                        "materialType": "MeshStandardMaterial",
                        "alpha": 1,
                        "emissive": "#000000",
                        "textureType": "normalMap",
                        "reflectType": "environment",
                        "ScreenSpaceReflection": false,
                        "repeatType": "RepeatWrapping",
                        "wireframe": false,
                        "wireframeColor": "#ffffff",
                        "wireframeOpacity": 1,
                        "envMap": [],
                        "index": "Q1QuuiKy-GctM-49Kc-8PJ0-06zRStbrwONc",
                        "normalXScale": 1,
                        "normalYScale": 1,
                        "xMapAnimationFactor": 0,
                        "yMapAnimationFactor": 0,
                        "mapWrapX": "repeat",
                        "mapWrapY": "repeat",
                        "mapRepeatX": 0.1,
                        "mapRepeatY": 0.1,
                        "mapOffsetX": 0,
                        "mapOffsetY": 0,
                        "mapRotation": 0
                    },
                    "styleType": "Standard",
                    "glow": false
                },
                {
                    "name": "Box",
                    "zIndex": 1,
                    "isLock": false,
                    "type": "common",
                    "visible": true,
                    "castShadow": true,
                    "receiveShadow": true,
                    "renderOrder": 0,
                    "index": "f346646b-0644-42b2-a388-3a881b221c37",
                    "id": "f346646b-0644-42b2-a388-3a881b221c37",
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
                        10,
                        10,
                        10
                    ],
                    "material": "TEMP",
                    "children": [],
                    "style": {
                        "0": "n",
                        "1": "o",
                        "2": "r",
                        "3": "m",
                        "4": "a",
                        "5": "l",
                        "name": "TEMP",
                        "polygonOffsetFactor": 0,
                        "polygonOffsetUnits": 0,
                        "metalness": 0,
                        "side": "front",
                        "forceSinglePass": false,
                        "fog": true,
                        "envMapIntensity": 1,
                        "bumpMapScale": 1,
                        "normalMapScale": 1,
                        "transparent": false,
                        "opacity": 1,
                        "roughness": 1,
                        "aoMapIntensity": 1,
                        "emissiveIntensity": 1,
                        "color": "#f0b2b2",
                        "depthType": "normal",
                        "depthWrite": true,
                        "depthTest": true,
                        "mapIntensity": 1,
                        "materialType": "MeshStandardMaterial",
                        "alpha": 1,
                        "emissive": "#000000",
                        "textureType": "normalMap",
                        "reflectType": "environment",
                        "ScreenSpaceReflection": false,
                        "repeatType": "RepeatWrapping",
                        "wireframe": false,
                        "wireframeColor": "#ffffff",
                        "wireframeOpacity": 1,
                        "envMap": [],
                        "index": "Q1QuuiKy-GctM-49Kc-8PJ0-06zRStbrwONc",
                        "normalXScale": 1,
                        "normalYScale": 1,
                        "xMapAnimationFactor": 0,
                        "yMapAnimationFactor": 0,
                        "mapWrapX": "repeat",
                        "mapWrapY": "repeat",
                        "mapRepeatX": 0.1,
                        "mapRepeatY": 0.1,
                        "mapOffsetX": 0,
                        "mapOffsetY": 0,
                        "mapRotation": 0
                    },
                    "styleType": "Standard",
                    "glow": false
                }
            ],
            "position": [
                10,
                4.158841721859517,
                0
            ],
            "opacity": 1,
            "uvMap": [],
            "scale": [
                10,
                10,
                10
            ],
            "rotation": [
                0,
                -45,
                0
            ],
            "envmapUrl": [],
            "isFloorCutting": false,
            "floors": [],
            "displayMode": "scene - 2024-11-14T091527.237",
            "hoverShow": false,
            "hoverMode": {
                "outlineShow": true,
                "outlineIntensity": 10,
                "outlineColor": "rgba(18, 114, 249, 1)"
            },
            "perspectiveModeOption": {
                "display": false,
                "color": "rgba(15,78,240,1)",
                "opacity": 0.2,
                "time1": 0,
                "time2": 0
            },
            "url": "http://10.0.3.243:60034/version-test/scene/17698/71ad4055-aecc-49f7-a551-0d905a3695be.glb",
            "animationShow": true,
            "selectToShowAnimation": []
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
            "objId": 163360,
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
                    "index": "54ea53a2-adc7-4336-98a7-8138250a6a1c",
                    "id": "54ea53a2-adc7-4336-98a7-8138250a6a1c",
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
                        "forceSinglePass": false,
                        "fog": true,
                        "envMapIntensity": 1,
                        "bumpMapScale": 1,
                        "normalMapScale": 1,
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
                        "textureType": "normalMap",
                        "reflectType": "environment",
                        "ScreenSpaceReflection": false,
                        "repeatType": "RepeatWrapping",
                        "wireframe": false,
                        "wireframeColor": "#ffffff",
                        "wireframeOpacity": 1,
                        "envMap": [],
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
            "perspectiveModeOption": {
                "display": false,
                "color": "rgba(15,78,240,1)",
                "opacity": 0.2,
                "time1": 0,
                "time2": 0
            },
            "url": "http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/24/ground.glb"
        }
    ],
    "tileSets": [],
    "projectVideo": [],
    "texts": [],
    "icons": [],
    "layers": [],
    "effects": [],
    "guassians": [],
    "group": [],
    "publicPath": "http://10.0.3.243:60034/",
    "sceneVersionId": 4,
    "loading": null
}

config.loading = (res) => {
        
}

const app = new App(container, config);
console.log(app);


app.renderer.setClearColor(0xcccccc);
app.scene.add(new THREE.AxesHelper(10000));







