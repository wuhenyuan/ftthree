export default {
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
                "intensity": 1,
                "color": "rgba(255,255,255,1)",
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
                "visible": true,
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
            "enabled": false
        },
        "renderer": {
            "envType": "neutral",
            "envHdr": "",
            "shadowEnabled": true,
            "toneMapping": "Linear",
            "exposure": 1,
            "outputEncoding": 3000,
            "outputColorSpace": "srgb-linear"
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
            "outlineEnabled": false,
            "gammaEnabled": false
        },
        "spaceEffect": [],
        "camera": {
            "autoRotate": false,
            "fov": 45,
            "distanceMin": 1,
            "distanceMax": 30000,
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
                    -287.74457290116015,
                    477.3249385720636,
                    -691.870476658378
                ]
            ],
            "target": [
                [
                    184.63021426156845,
                    -6.178238722653622e-16,
                    328.55551165788415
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
            "img": "version-test/assets/publicResource/publicModel/modelImage/24/ground.png",
            "type": "model",
            "id": "网格地面1",
            "index": "网格地面1",
            "name": "网格地面1",
            "title": "网格地面1",
            "path": "http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/24/ground.glb",
            "loaded": true,
            "objId": 124276,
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
                    "index": "f1159625-f103-4bd9-a4dd-a96e6812a283",
                    "id": "f1159625-f103-4bd9-a4dd-a96e6812a283",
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
                "outlineIntensity": 10,
                "outlineColor": "rgba(18, 114, 249, 1)"
            },
            "url": "http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/24/ground.glb"
        }
    ],
    "tileSets": [],
    "texts": [],
    "icons": [],
    "layers": [],
    "effects": [],
    "guassians": [
        {
            "icon": "icon-link",
            "img": "version-test/assets/scene/cover/defaultModelCover.png",
            "type": "guassianSplat",
            "id": "bingmayong2",
            "index": "bingmayong2",
            "name": "bingmayong2",
            "title": "bingmayong2",
            "path": "version-test/scene/15746/fe88660c-66dc-4682-98f5-585b1c43ea5c.splat",
            "loaded": true,
            "objId": 124277,
            "showSubComponent": false,
            "scaleLock": true,
            "isLock": false,
            "visible": true,
            "position": [
                917.9472112989931,
                -100.68660403130261,
                1782.7404641101516
            ],
            "scale": [
                1,
                1,
                1
            ],
            "rotation": [
                41.351562952023016,
                -38.48562684292163,
                -57.78623644007064
            ],
            "url": "http://10.0.3.243:60034/version-test/scene/15746/fe88660c-66dc-4682-98f5-585b1c43ea5c.splat",
            "displayMode": "bingmayong2"
        }
    ],
    "group": [],
    "publicPath": "http://10.0.3.243:60034/",
    "sceneVersionId": 4
}