/*
 * @Author: ooco 80620808+bigbigbig2@users.noreply.github.com
 * @Date: 2025-11-06 17:20:11
 * @Description: 
 * @FilePath: grass.ts
 * @LastEditTime: 2025-11-11 09:34:12
 * @LastEditors: ooco 80620808+bigbigbig2@users.noreply.github.com
 * 
 * Copyright (c) 2025 by ooco, All Rights Reserved. 
 */
/**
 * 大平面+天空云环境
 */

import { Pane } from 'tweakpane';
import * as THREE from 'three'
import Viewer3D from '../../engine/viewer/Viewer3D';
import { Clock, Color, Data3DTexture, DoubleSide, GridHelper, LinearFilter, LinearMipMapLinearFilter, Mesh, MeshLambertMaterial, NoColorSpace, PlaneGeometry, RedFormat, RepeatWrapping, ShaderMaterial, Texture, TextureLoader, Vector2, Vector3, Vector4 } from 'three';
import { createData3DTextureLoaderClass, Ellipsoid, Geodetic, parseUint8Array, radians, STBNLoader } from '../../engine/packages/three-geospatial/src/index';
import {
    DitheringEffect,
    LensFlareEffect
} from '../../engine/packages/three-geospatial-effects/src/index'


import {
    AerialPerspectiveEffect,
    getMoonDirectionECEF,
    getSunDirectionECEF,
    PrecomputedTexturesLoader,
    SkyLightProbe,
    SkyMaterial,
    SunDirectionalLight,
    type PrecomputedTextures
} from '../../engine/packages/three-atmosphere/src/index'

import {
    EffectPass,
    NormalPass,
    RenderPass,
    ToneMappingEffect,
    ToneMappingMode
} from 'postprocessing'


import {
    CLOUD_SHAPE_DETAIL_TEXTURE_SIZE,
    CLOUD_SHAPE_TEXTURE_SIZE,
    CloudsEffect,
    type CloudsEffectChangeEvent
} from '../../engine/packages/three-clouds/src/index'


import VegetationSystem, { type VegetationSystemStats } from './src/world/vegetation/VegetationSystem';

let viewer3DConfig = {
    apiHost: '',
    domElement: 'viewer3d',
    control: 'orbitCtrl',
    navCubeCtrl: false,
    axisGizmoCtrl: true,
    source: [
        // {
        //     name: "porsche_911_1975_comp",
        //     type: "gltfModel",
        //     path: "/models/porsche_911_1975_comp.glb"
        // },

        // {
        //     name: 'environmentMapTexture',
        //     type: 'cubeTexture',
        //     path:
        //         [
        //             '/reality/envmaps/1/posx.jpg',
        //             '/reality/envmaps/1/negx.jpg',
        //             '/reality/envmaps/1/posy.jpg',
        //             '/reality/envmaps/1/negy.jpg',
        //             '/reality/envmaps/1/posz.jpg',
        //             '/reality/envmaps/1/negz.jpg'
        //         ]
        // },
        {
            name: "street_albedo",
            type: "texture",
            path: "/reality/textures/street_albedo.png"
        },
        {
            name: "street_normal",
            type: "texture",
            path: "/reality/textures/street_normal.png"
        },
        // {
        //     name: "build",
        //     type: "gltfModel",
        //     path: "/models/build.glb"
        // },
        {
            name: "grass",
            type: "texture",
            path: "/reality/world/grass.jpg"
        },
        {
            name: "grassGround",
            type: "texture",
            path: "/reality/world/grassGround.jpg"
        },
        {
            name: "heightmap",
            type: "texture",
            path: "/reality/world/heightmap.jpg"
        },
        // {
        //     name: "rain",
        //     type: "texture",
        //     path: "/weather/weather/rain.png"
        // },
        // {
        //     name: "rianCover",
        //     type: "texture",
        //     path: "/weather/level0FoamTexture.jpg"
        // },
        // {
        //     name: "noiseSampler_SnowCover",
        //     type: "tga",
        //     path: "/weather/snowCoverNoise.tga"
        // },
        // {
        //     name: "底座",
        //     type: "gltfModel",
        //     path: "/models/testScene/底座.glb"
        // },
        // {
        //     name: "楼",
        //     type: "gltfModel",
        //     path: "/models/testScene/楼.glb"
        // },
        // {
        //     name: "楼2",
        //     type: "gltfModel",
        //     path: "/models/testScene/楼2.glb"
        // },
        // {
        //     name: "楼3",
        //     type: "gltfModel",
        //     path: "/models/testScene/楼3.glb"
        // },
        // {
        //     name: "树",
        //     type: "gltfModel",
        //     path: "/models/testScene/树.glb"
        // },
        // {
        //     name: "树2",
        //     type: "gltfModel",
        //     path: "/models/testScene/树2.glb"
        // },
    ],
    entity: [],
    environment: {
        skybox: false
    },
    EffectComposer: [],

}

let viewer3d: Viewer3D;
const getTextureByName = (data: any[], name: any) => {
    const item = data.find((element: { name: any; }) => element.name === name);
    return item ? item.value : null;
};
let street_albedo: any;
let street_normal: any;

const sunDirection = new Vector3()
const moonDirection = new Vector3()
let skyMaterial: SkyMaterial
let skyLight: SkyLightProbe
let sunLight: SunDirectionalLight
let aerialPerspective: AerialPerspectiveEffect
let texturesLoader: PrecomputedTexturesLoader
let clouds: CloudsEffect
let toneMappingEffect:ToneMappingEffect;

const geodetic = new Geodetic(radians(80.2312), radians(27.2312), 100) // 经度0度，纬度67度，高度1000米）
const position = new Vector3()
const east = new Vector3()
const north = new Vector3()
const up = new Vector3()

// 草地配置参数（全局）- 固定区域模式
let numGrassBlades = 10000 // 草叶总数量
let fixedAreaCenterX =0.0 // 固定区域中心X
let fixedAreaCenterY =0.0 // 固定区域中心Y
let fixedAreaWidth = 200.0 // 固定区域宽度
let fixedAreaHeight = 200.0 // 固定区域高度
const HEIGHTFIELD_SIZE = 3072.0 // 地形高度场尺寸（世界单位）
const HEIGHTFIELD_HEIGHT = 180.0 // 地形最大高度
const GRASS_COLOR = new Color('#4a552c') // 草地颜色（深绿）
const WIND_DEFAULT = 1.5 // 默认风力强度
const BASE_DENSITY_PER_SQM = 2.5 // 每平方米草叶数量
const BLADES_PER_CLUSTER = 48 // 每簇草叶数量
const CLUSTER_RADIUS = 0.6 // 簇半径
const GRASS_BVH_MARGIN = 0.2 // BVH边界缓冲区

const clock = new THREE.Clock();


const vegetationFeature = {
    enabled: true,
    enableMetrics: true,
};

const LAYER_KEYS = ['trees', 'grass', 'billboardTrees'] as const;
type LayerKey = (typeof LAYER_KEYS)[number];

const createLayerStatsView = () => ({
    instanceCount: 0,
    visibleCount: 0,
    visibleRatio: 0,
    drawCalls: 0,
    lod0Count: 0,
    lod0Ratio: 0,
    lod2Count: 0,
    lod2Ratio: 0,
});

let vegetationSystem: VegetationSystem | null = null;

const vegetationStatsView = {
    instanceCount: 0,
    visibleCount: 0,
    visibleRatio: 0,
    drawCalls: 0,
    lod0Count: 0,
    lod0Ratio: 0,
    lod2Count: 0,
    lod2Ratio: 0,
    lastFrameTimeMs: 0,
    fps: 0,
    layers: {
        trees: createLayerStatsView(),
        grass: createLayerStatsView(),
        billboardTrees: createLayerStatsView(),
    },
};

const updateLayerStatsView = (
    key: LayerKey,
    source?: VegetationSystemStats['layers'][string],
) => {
    const target = vegetationStatsView.layers[key];
    if (!target) {
        return;
    }

    if (source) {
        target.instanceCount = source.instanceCount ?? 0;
        target.visibleCount = source.visibleCount ?? 0;
        target.drawCalls = source.drawCalls ?? 0;
        target.lod0Count = source.lod0Count ?? 0;
        target.lod2Count = source.lod2Count ?? 0;
    } else {
        target.instanceCount = 0;
        target.visibleCount = 0;
        target.drawCalls = 0;
        target.lod0Count = 0;
        target.lod2Count = 0;
    }

    target.visibleRatio = target.instanceCount > 0 ? target.visibleCount / target.instanceCount : 0;
    target.lod0Ratio = target.visibleCount > 0 ? target.lod0Count / target.visibleCount : 0;
    target.lod2Ratio = target.visibleCount > 0 ? target.lod2Count / target.visibleCount : 0;
};

declare global {
    interface Window {
        __VEGETATION_STATS__?: any;
    }
}



async function initializeViewer() {
    viewer3d = new Viewer3D(viewer3DConfig);

    await viewer3d.init();


    street_albedo = getTextureByName(viewer3d.initSceneSource.textures, 'grassGround')
    street_normal = getTextureByName(viewer3d.initSceneSource.textures, 'street_normal')
    const sharedGrassTexture = getTextureByName(viewer3d.initSceneSource.textures, 'grass')
    if (sharedGrassTexture) {
        sharedGrassTexture.wrapS = RepeatWrapping
        sharedGrassTexture.wrapT = RepeatWrapping
        sharedGrassTexture.colorSpace = THREE.SRGBColorSpace
        sharedGrassTexture.needsUpdate = true
            ; (window as any).__VEGETATION_GRASS_TEXTURE__ = sharedGrassTexture
    }
    // viewer3d.renderer.getScene().getObjectByName('porsche_911_1975_comp')?.scale.set(5, 5, 5)
    viewer3d.renderer.getScene().getObjectByName('build')?.scale.set(8, 8, 8)
    viewer3d.renderer.getScene().getObjectByName('build')?.position.set(10, 5, 0)
    viewer3d.renderer.getWebGLRendererInstance().toneMappingExposure = 8;
    // viewer3d.orbitCtrl.enableDamping(false);

    viewer3d.renderer.removeAllLight()
    viewer3d.renderer.initComposer()
    initEarth()
    initScene()
    await initVegetation()
    initPane()

    // if (vegetationFeature.enabled) {
    //     vegetationSystem = new VegetationSystem({
    //         viewer: viewer3d,
    //         config: {
    //             enableMetrics: vegetationFeature.enableMetrics,
    //             scatter: {
    //                 enabled: true,
    //                 count: 10000,
    //                 radius: 8000,
    //                 minRadius: 10,
    //                 seed: 1317,
    //                 scale: { min: 0.2, max: 0.5 },
    //             },
    //             lod: {
    //                 impostorDistance: 300,
    //                 hysteresis: 85,
    //             },
    //         }
    //     });
    //     await vegetationSystem.init();
    //     clock.start();
    // }


    viewer3d.render()

}

const initScene = () => {

    const planeGeometry = new PlaneGeometry(20000, 20000);
    const planeMaterial = new MeshLambertMaterial({
        map: street_albedo,
        // normalMap: street_normal,
        // normalScale: new Vector2(1, 1),
        side: 2,
        transparent: true,
        opacity: 1,
        color: GRASS_COLOR
    });

    // 设置纹理重复
    street_albedo.wrapS = street_albedo.wrapT = RepeatWrapping;
    // street_normal.wrapS = street_normal.wrapT = RepeatWrapping;
    street_albedo.repeat.set(2000, 2000);
    // street_normal.repeat.set(2000, 2000);

    planeGeometry.computeVertexNormals()
    const plane = new Mesh(planeGeometry, planeMaterial);
    plane.rotateX(Math.PI / 2);
    plane.receiveShadow = true;
    viewer3d.renderer.getScene().add(plane);
    // plane.visible = false


    const gridHelper = new GridHelper(20, 20, "teal", "darkgray");
    gridHelper.position.y = -0.01;
    viewer3d.renderer.getScene().add(gridHelper);
    viewer3d.setFreeView(gridHelper);
    gridHelper.visible = false
    viewer3d.render()


    //  const geometry = new SphereGeometry(1, 64, 64);
    // const material = new MeshStandardMaterial({
    //     metalness: 1,
    //     roughness: 0,
    //     // envMap: envMap
    // });

    // const sphere = new Mesh(geometry, material);
    // viewer3d.scene.add(sphere);


    //限制相机视角
    viewer3d.orbitCtrl.getOribitControl().maxPolarAngle = Math.PI / 2 - 0.1;  // 最大仰角


}



const initVegetation = async () => {
    if (!vegetationFeature.enabled) {
        return;
    }

    if (!(viewer3d.renderer.getRenderer?.() ?? viewer3d.renderer.getRenderer())) {
        console.warn('[Vegetation] renderer not available');
        return;
    }

    const bladesPerCluster = BLADES_PER_CLUSTER;
    const areaBlades = Math.ceil(BASE_DENSITY_PER_SQM * fixedAreaWidth * fixedAreaHeight);
    const estimatedBlades = Math.max(1, Math.max(numGrassBlades, areaBlades));
    const targetClusterCount = Math.max(1, Math.ceil(estimatedBlades / bladesPerCluster));

    vegetationSystem = new VegetationSystem({
        viewer: viewer3d,
        config: {
            enableMetrics: vegetationFeature.enableMetrics, // 启用性能指标
            layers: {
                trees: {
                    scatter: {
                        enabled: true,
                        count: 20000,
                        radius: 10000,
                        minRadius: 10,
                        seed: 1317,
                        scale: { min: 1.15, max: 1.45 },
                    },
                    lod: {
                        impostorDistance: 700,
                        hysteresis: 20,
                    },
                },
                // grass: {
                //     presets: ['GrassCluster'],
                //     scatter: {
                //         enabled: true,
                //         count: targetClusterCount, // 目标簇数量
                //         radius: Math.max(fixedAreaWidth, fixedAreaHeight) * 2.5, // 簇半径
                //         minRadius: 0,
                //         seed: 1337,
                //         rotation: 'randomY',
                //         scale: { min: 2.85, max: 3.15 },
                //         distribution: 'rect',
                //         areaSize: {
                //             width: fixedAreaWidth, // 区域宽度
                //             height: fixedAreaHeight, // 区域高度
                //         },
                //         origin: {
                //             x: fixedAreaCenterX,
                //             y: 0,
                //             z: fixedAreaCenterY,
                //         },
                //     },
                //     visibility: {
                //         bvhMargin: GRASS_BVH_MARGIN,
                //     },
                //     lod: {
                //         impostorDistance: 130,
                //         hysteresis: 5,
                //     },
                //     impostor: {
                //         spritesPerSide: 24, // 每边草叶数量
                //         textureSize: 4096, // 纹理大小
                //         alphaClamp: 0.18, // 透明度裁剪
                //         useHemiOctahedron: true, // 使用八面体
                //         cameraFactor: 1.1, // 相机因子
                //         baseMaterial: THREE.MeshStandardMaterial, // 基础材质
                //     },
                // },
            },
        },
    });

    await vegetationSystem.init();
    clock.start();
}

const initEarth = () => {
    // clock = new Clock()

    skyMaterial = new SkyMaterial()
    const sky = new Mesh(new PlaneGeometry(2, 2), skyMaterial)
    sky.frustumCulled = false
    viewer3d.renderer.getScene().add(sky)
    console.log("skyMaterial", skyMaterial);

    // 星空
    // startMaterial = new StarsMaterial({
    //     irradianceTexture,
    //     scatteringTexture,
    //     transmittanceTexture
    // })
    // getSunDirectionECEF(/* date */, material.sunDirection)
    // const stars = new Points(new StarsGeometry(data), material)
    // stars.setRotationFromMatrix(getECIToECEFRotationMatrix(/* date */))
    // scene.add(stars)

    // 光照探针 （用于间接天空辐照的光探测器 )
    skyLight = new SkyLightProbe()
    viewer3d.renderer.getScene().add(skyLight)

    // 太阳定向光叠加采样了transmittance 
    sunLight = new SunDirectionalLight({ distance: 300 })
    sunLight.intensity = 0.5;
    sunLight.castShadow = true
    sunLight.shadow.camera.top = 600
    sunLight.shadow.camera.bottom = -600
    sunLight.shadow.camera.left = -600
    sunLight.shadow.camera.right = 600
    sunLight.shadow.camera.near = 0
    sunLight.shadow.camera.far = 2000
    sunLight.shadow.mapSize.width = 2048
    sunLight.shadow.mapSize.height = 2048
    sunLight.shadow.normalBias = 1
    viewer3d.renderer.getScene().add(sunLight)
    viewer3d.renderer.getScene().add(sunLight.target)

    aerialPerspective = new AerialPerspectiveEffect(viewer3d.renderer.getCamera())
    aerialPerspective.sky = false;
    aerialPerspective.sun = false
    aerialPerspective.moon = false
    aerialPerspective.inscatter = true // 大气散射
    aerialPerspective.transmittance = true // 空气透视
    aerialPerspective.photometric = false;//是否使用光度学
    aerialPerspective.octEncodedNormal = false;//是否使用八面体编码的法线
    aerialPerspective.reconstructNormal = false;//是否使用重建法线
    aerialPerspective.correctAltitude = false;//是否校正高度
    aerialPerspective.correctGeometricError = false;//correctGeometricError
    aerialPerspective.skyIrradiance = false;//是否使用天空辐照度
    aerialPerspective.sunIrradiance = false;//是否使用太阳辐照度


    clouds = new CloudsEffect(viewer3d.renderer.getCamera())
    // clouds.coverage = 0.4
    clouds.events.addEventListener('change', onCloudsChange)
    // clouds.qualityPreset = 'medium'
    // clouds.coverage = 0.35;
    // clouds.localWeatherVelocity.set(0.001, 0);
    // clouds.shadow.farScale = 0.25;
    // clouds.shadow.maxFar = 1e5;
    // clouds.shadow.cascadeCount = 2;
    // clouds.shadow.mapSize.set(1024, 1024);
    // clouds.shadow.splitMode = 'practical';
    // clouds.shadow.splitLambda = 0.71;


    aerialPerspective = new AerialPerspectiveEffect(viewer3d.renderer.getCamera())
    const normalPass = new NormalPass(viewer3d.renderer.getScene(), viewer3d.renderer.getCamera())
    viewer3d.renderer.getComposer().addPass(normalPass)
    aerialPerspective.normalBuffer = normalPass.texture
    toneMappingEffect = new ToneMappingEffect({ mode: ToneMappingMode.AGX });
    const effectPass = new EffectPass(
        viewer3d.renderer.getCamera(),
        // clouds,
        aerialPerspective,
        new LensFlareEffect(),
        toneMappingEffect,
        new DitheringEffect()
    );
    viewer3d.renderer.getComposer().addPass(effectPass);


    texturesLoader = new PrecomputedTexturesLoader()
    texturesLoader.setTypeFromRenderer(viewer3d.renderer.getWebGLRendererInstance())
    texturesLoader.load('atmosphere', onPrecomputedTexturesLoad) //加载完成后，调用 onPrecomputedTexturesLoad(textures) 进行处理

    // Load textures for the clouds.
    new TextureLoader().load('clouds/local_weather.png', onLocalWeatherLoad)
    new (createData3DTextureLoaderClass(parseUint8Array, {
        width: CLOUD_SHAPE_TEXTURE_SIZE,
        height: CLOUD_SHAPE_TEXTURE_SIZE,
        depth: CLOUD_SHAPE_TEXTURE_SIZE
    }))().load('clouds/shape.bin', onShapeLoad)
    new (createData3DTextureLoaderClass(parseUint8Array, {
        width: CLOUD_SHAPE_DETAIL_TEXTURE_SIZE,
        height: CLOUD_SHAPE_DETAIL_TEXTURE_SIZE,
        depth: CLOUD_SHAPE_DETAIL_TEXTURE_SIZE
    }))().load('clouds/shape_detail.bin', onShapeDetailLoad)
    new TextureLoader().load('clouds/turbulence.png', onTurbulenceLoad)
    new STBNLoader().load('core/stbn.bin', onSTBNLoad)

}






function onPrecomputedTexturesLoad(textures: PrecomputedTextures): void {
    Object.assign(skyMaterial, textures)
    sunLight.transmittanceTexture = textures.transmittanceTexture
    skyLight.irradianceTexture = textures.irradianceTexture
    Object.assign(aerialPerspective, textures)

    Object.assign(clouds, textures)

    viewer3d.renderer.registerFrameFunc(animateFunc);
}

function onCloudsChange(event: CloudsEffectChangeEvent): void {
    switch (event.property) {
        case 'atmosphereOverlay':
            aerialPerspective.overlay = clouds.atmosphereOverlay
            break
        case 'atmosphereShadow':
            aerialPerspective.shadow = clouds.atmosphereShadow
            break
        case 'atmosphereShadowLength':
            aerialPerspective.shadowLength = clouds.atmosphereShadowLength
            break
    }
}

function onLocalWeatherLoad(texture: Texture): void {
    texture.minFilter = LinearMipMapLinearFilter
    texture.magFilter = LinearFilter
    texture.wrapS = RepeatWrapping
    texture.wrapT = RepeatWrapping
    texture.colorSpace = NoColorSpace
    texture.needsUpdate = true
    clouds.localWeatherTexture = texture
}

function onShapeLoad(texture: Data3DTexture): void {
    texture.format = RedFormat
    texture.minFilter = LinearFilter
    texture.magFilter = LinearFilter
    texture.wrapS = RepeatWrapping
    texture.wrapT = RepeatWrapping
    texture.wrapR = RepeatWrapping
    texture.colorSpace = NoColorSpace
    texture.needsUpdate = true
    clouds.shapeTexture = texture
}

function onShapeDetailLoad(texture: Data3DTexture): void {
    texture.format = RedFormat
    texture.minFilter = LinearFilter
    texture.magFilter = LinearFilter
    texture.wrapS = RepeatWrapping
    texture.wrapT = RepeatWrapping
    texture.wrapR = RepeatWrapping
    texture.colorSpace = NoColorSpace
    texture.needsUpdate = true
    clouds.shapeDetailTexture = texture
}

function onTurbulenceLoad(texture: Texture): void {
    texture.minFilter = LinearMipMapLinearFilter
    texture.magFilter = LinearFilter
    texture.wrapS = RepeatWrapping
    texture.wrapT = RepeatWrapping
    texture.colorSpace = NoColorSpace
    texture.needsUpdate = true
    clouds.turbulenceTexture = texture
}

function onSTBNLoad(texture: Data3DTexture): void {
    aerialPerspective.stbnTexture = texture
    clouds.stbnTexture = texture
}

let dayOfYear = 45; // 0 到 364
let timeOfDay = 11.7; // 0 到 24

const animateFunc = (time: any) => {
    const timeZoneOffset = -7; // 北京时间比UTC快8小时，需减去8小时
    const hour = Math.floor(timeOfDay) + timeZoneOffset;
    const minute = Math.floor((timeOfDay - Math.floor(timeOfDay)) * 60);
    const second = Math.floor((((timeOfDay - Math.floor(timeOfDay)) * 60) - minute) * 60);
    const baseYear = 2000;
    const msPerDay = 24 * 60 * 60 * 1000;
    const msPerHour = 60 * 60 * 1000;
    const baseDate = new Date(Date.UTC(baseYear, 0, 1, 0, 0, 0, 0));
    const targetTime = baseDate.getTime() + dayOfYear * msPerDay + hour * msPerHour + minute * 60 * 1000 + second * 1000;
    const currentDate = new Date(targetTime);
    getSunDirectionECEF(currentDate.getTime(), sunDirection);
    getMoonDirectionECEF(currentDate.getTime(), moonDirection);

    skyMaterial.sunDirection.copy(sunDirection);
    skyMaterial.moonDirection.copy(moonDirection);
    sunLight.sunDirection.copy(sunDirection);
    skyLight.sunDirection.copy(sunDirection);
    aerialPerspective.sunDirection.copy(sunDirection);
    clouds.sunDirection.copy(sunDirection)

    geodetic.toECEF(position) // 经纬度转ECEF（地心地固）

    aerialPerspective.ellipsoidCenter.copy(position).multiplyScalar(-1)
    clouds.ellipsoidCenter.copy(position).multiplyScalar(-1);
    skyMaterial.ellipsoidCenter.copy(position).multiplyScalar(-1)
    skyLight.ellipsoidCenter.copy(position).multiplyScalar(-1)
    sunLight.ellipsoidCenter.copy(position).multiplyScalar(-1)

    Ellipsoid.WGS84.getEastNorthUpVectors(position, east, north, up)
    skyMaterial.ellipsoidMatrix.makeBasis(north, up, east).invert()
    skyLight.ellipsoidMatrix.makeBasis(north, up, east).invert()
    sunLight.ellipsoidMatrix.makeBasis(north, up, east).invert()
    clouds.ellipsoidMatrix.makeBasis(north, up, east).invert()
    aerialPerspective.ellipsoidMatrix.makeBasis(north, up, east).invert()

    sunLight.update();
    skyLight.update();


    /*=================== world ===============*/

    if (vegetationSystem) {
        const delta = clock.getDelta();
        vegetationSystem.update(delta);
        if (vegetationFeature.enableMetrics) {
            const stats = vegetationSystem.getStats();
            window.__VEGETATION_STATS__ = stats;

            vegetationStatsView.instanceCount = stats.instanceCount;
            vegetationStatsView.visibleCount = stats.visibleCount;
            vegetationStatsView.drawCalls = stats.drawCalls;
            vegetationStatsView.lod0Count = stats.lod0Count;
            vegetationStatsView.lod2Count = stats.lod2Count;
            vegetationStatsView.lastFrameTimeMs = stats.lastFrameTime * 1000;
            vegetationStatsView.fps = stats.lastFrameTime > 0 ? 1 / stats.lastFrameTime : 0;
            vegetationStatsView.visibleRatio = stats.instanceCount > 0 ? stats.visibleCount / stats.instanceCount : 0;
            vegetationStatsView.lod0Ratio = stats.visibleCount > 0 ? stats.lod0Count / stats.visibleCount : 0;
            vegetationStatsView.lod2Ratio = stats.visibleCount > 0 ? stats.lod2Count / stats.visibleCount : 0;

            const layerStats = stats.layers ?? {};
            LAYER_KEYS.forEach((key) => {
                updateLayerStatsView(key, layerStats[key]);
            });
        }
    }
    
};


const initPane = () => {
    const pane = new Pane({
        title: 'configuration',
        expanded: true
    });

    pane.element.parentElement!.style.width = '280px'

    //viewer
    {
        const viewerFolder = pane.addFolder({ title: 'viewer', expanded: false });
        const rendererMangerFolder = viewerFolder.addFolder({ title: 'rendererManger', expanded: false });
        const rendererMangerParams = {
            RenderScale: 1.25,
        };


        rendererMangerFolder.addBinding(rendererMangerParams, 'RenderScale', { min: 0.5, max: 2.0, label: "RenderScale" }).on('change', (e) => {
            //@ts-ignore
            viewer3d.renderer.getWebGLRendererInstance().setPixelRatio(e.value);
            viewer3d.renderer.render()
        });

        const rootSceneFolder = viewerFolder.addFolder({ title: 'rootScene', expanded: false });
        const rootSceneParams = {
            backgroundColor: '#000000',
            toneMapping: 'None',
            tonMapExposure: 1.5,
            outPutColorSpace: 'sRGB'
        };

        rootSceneFolder.addBinding(rootSceneParams, 'backgroundColor').on('change', (value) => {
            viewer3d.renderer.getScene().background = new Color(value.value);
            viewer3d.renderer.render()
        });
        rootSceneFolder.addBinding(rootSceneParams, 'toneMapping', {
            options: {
                // None: THREE.NoToneMapping,
                Linear: THREE.LinearToneMapping,
                Reinhard: THREE.ReinhardToneMapping,
                Cineon: THREE.CineonToneMapping,
                ACESFilmic: THREE.ACESFilmicToneMapping
            }
        }).on('change', (e) => {
            viewer3d.renderer.setToneMapping(e.value);
            viewer3d.renderer.render();
        });
        rootSceneFolder.addBinding(rootSceneParams, 'tonMapExposure', { min: 0, max: 5, step: 0.01 }).on('change', (e) => {
            viewer3d.renderer.getWebGLRendererInstance().toneMappingExposure = e.value;
            viewer3d.renderer.render();
        });
        rootSceneFolder.addBinding(rootSceneParams, 'outPutColorSpace', {
            options: {
                sRGB: THREE.SRGBColorSpace,
                Linear: THREE.LinearSRGBColorSpace,
                // NoColorSpace: THREE.NoColorSpace
            }
        }).on('change', (e) => {
            viewer3d.renderer.setOutputColorSpace(e.value);
            viewer3d.renderer.render();
        });

    }



    //lightShadow
    {
        const lightShadowPARAMS = {
            directionalLight: true,
            ambientLight: true,
        }

        const lightShadow = pane.addFolder({ title: 'lightShadow', expanded: false });

        lightShadow.addBinding(lightShadowPARAMS, 'directionalLight').on('change', (e: any) => {
            viewer3d.renderer.dirLight.visible = e.value;
            viewer3d.render()
        });
        lightShadow.addBinding(lightShadowPARAMS, 'ambientLight').on('change', (e: any) => {
            viewer3d.renderer.ambientLight.visible = e.value;
            viewer3d.render()
        });

    }


    //helper
    {
        const helperPARAMS = {
            axes: false,
            pointLightHelper: false,
            spotLightHelper: false,
            directionalLightHelper: false,
            hemiLightHelper: false,
        }


        const helper = pane.addFolder({ title: 'helper', expanded: false });
        helper.addBinding(helperPARAMS, 'axes').on('change', (e: any) => {
            viewer3d.renderer.setAxesHelper(e.value)
            viewer3d.render()
        });


    }


    //camera
    {
        const cameraPARAMS = {
            autoRotate: false,
            enableDamping: false
        }

        const camera = pane.addFolder({ title: 'camera', expanded: false });

        camera.addBinding(cameraPARAMS, 'autoRotate').on('change', (e: any) => {
            viewer3d.orbitCtrl.getOribitControl().autoRotate = e.value;
            viewer3d.render()
        })
        camera.addBinding(cameraPARAMS, 'enableDamping').on('change', (e: any) => {
            viewer3d.orbitCtrl.getOribitControl().enableDamping = e.value;
            viewer3d.render()
        })


    }
     //后处理效果条调试器
     {

        const postprocessingParams = {
            toneMapping: 'AGX'
        };

        const toneMappingModes = {
            AGX: ToneMappingMode.AGX,
            REINHARD: ToneMappingMode.REINHARD,
            CINEON: ToneMappingMode.CINEON,
            LINEAR: ToneMappingMode.LINEAR,
            REINHARD2: ToneMappingMode.LINEAR,
            REINHARD2_ADAPTIVE: ToneMappingMode.REINHARD2_ADAPTIVE,
            UNCHARTED2: ToneMappingMode.UNCHARTED2,
            OPTIMIZED_CINEON: ToneMappingMode.OPTIMIZED_CINEON,
            ACES_FILMIC: ToneMappingMode.ACES_FILMIC,
            NEUTRAL: ToneMappingMode.NEUTRAL,
        };

        const postprocessingFolder = pane.addFolder({ title: 'postprocessing', expanded: false });

        postprocessingFolder.addBinding(postprocessingParams, 'toneMapping', {
            options: Object.keys(toneMappingModes).map(key => ({ text: key, value: key })),
            label: '色调映射'
        }).on('change', (e: any) => {
            //@ts-ignore
            toneMappingEffect.mode = toneMappingModes[e.value];
            viewer3d.renderer.render();
        });
    }


    //atmosphere
    {
        const atmosphereParams = {
            intensity: 5,
            dayOfYear: 28, // 0 到 364
            timeOfDay: 10, // 0 到 24

            //skymaterial Extends AtmosphereMaterialBase.
            sun: true,
            sunLightIntensity: 0.5,
            moon: true,
            moonAngularRadius: 0.0045, //月亮角半径
            lunarRadianceScale: 1, //月亮亮度等级
            sunAngularRadius: 0.004675, // 太阳角半径，如果太阳在低分辨率环境贴图中闪烁，请增加此值。除非太阳部分可见，否则修改此值不会影响天空的总辐射率。

            correctAltitude: true, //是否调整大气的内层球面来与椭圆体紧密接触（接触并共享切线）
            photometric: true,// 光度测定,是否在渲染缓冲区中存储亮度而不是辐射度。


            skyMaterialVisiable: true, // 是否在天空材质中显示天空
            skyLight: true, // 是否在天空材质中显示天空光照探针
            sunLight: true, // 前向光照

            inscatter: true, //是否使用大气散射 
            transmittance: true,//空气透视


        }

        const atmosphere = pane.addFolder({ title: 'sky', expanded: false });

        atmosphere.addBinding(atmosphereParams, 'intensity', {
            min: 0,
            max: 20,
            step: 0.1,
            label: '曝光强度'
        }).on('change', (e: any) => {
            viewer3d.renderer.getRenderer().toneMappingExposure = e.value;
            viewer3d.renderer.render();
        });


        atmosphere.addBinding(atmosphereParams, 'dayOfYear', { min: 0, max: 364, step: 1, label: "太阳方向角" }).on('change', (e: any) => {
            dayOfYear = e.value;
        });
        atmosphere.addBinding(atmosphereParams, 'timeOfDay', { min: 0, max: 24, step: 0.1, label: "时间" }).on('change', (e: any) => {
            timeOfDay = e.value;
        });

        atmosphere.addBinding(atmosphereParams, 'sun', { label: "太阳" }).on('change', (e: any) => {
            skyMaterial.sun = e.value;
            viewer3d.renderer.render();
        });
        atmosphere.addBinding(atmosphereParams, 'sunLightIntensity', { min: 0, max: 1, step: 0.01, label: "太阳光强度" }).on('change', (e: any) => {
            sunLight.intensity = e.value;
        });

        atmosphere.addBinding(atmosphereParams, 'moon', { label: "月亮" }).on('change', (e: any) => {
            skyMaterial.moon = e.value;
            viewer3d.renderer.render();
        });

        atmosphere.addBinding(atmosphereParams, 'correctAltitude', { label: '海拔校准' }).on('change', (e: any) => {
            skyMaterial.correctAltitude = e.value;
            viewer3d.renderer.render();
        });
        atmosphere.addBinding(atmosphereParams, 'photometric', { label: '辐射度量学' }).on('change', (e: any) => {
            skyMaterial.photometric = e.value;
            viewer3d.renderer.render();
        })

        atmosphere.addBinding(atmosphereParams, 'skyMaterialVisiable', { label: '地球天空' }).on('change', (e: any) => {
            skyMaterial.visible = e.value;
            viewer3d.renderer.render();
        })

        atmosphere.addBinding(atmosphereParams, 'skyLight', { label: '前向天空光探' }).on('change', (e: any) => {
            skyLight.visible = e.value;
            viewer3d.renderer.render();
        })
        atmosphere.addBinding(atmosphereParams, 'sunLight', { label: '前向太阳平行光' }).on('change', (e: any) => {
            sunLight.visible = e.value;
            viewer3d.renderer.render();
        })

        atmosphere.addBinding(atmosphereParams, 'sunLight', { label: '空气透视' }).on('change', (e: any) => {
            aerialPerspective.transmittance = e.value;
        })

        atmosphere.addBinding(atmosphereParams, 'sunLight', { label: '大气散射' }).on('change', (e: any) => {
            aerialPerspective.inscatter = e.value;
        })


    }


    // clouds
    {
        const cloud = {
            cover: 0.4, // 云的覆盖率
            qualityPreset: 'low', // 质量预设
            shapeScale: 0.5, // 云的形状缩放比例
            //render
            resolutionScale: 1.0, // 解析度缩放比例 0.5 1.0 1.5
            temporalUpscale: true, // 是否使用时间上采样,
            lightShafts: true, // 光束
            shapeDetail: true, // 形状细节 (这可以增强云的细节，但计算成本较高)
            turbulence: true, // 纹理细节，增强风感 (这可以增强云的细节，但计算成本较高)
            haze: true, // 雾霾

            //散射
            scatteringCoefficient: 1.0, // 散射系数
            absorptionCoefficient: 0.0, // 吸收系数
            scatterAnisotropy1: 0.7, // 散射各向异性1
            scatterAnisotropy2: -0.2, // 散射各向异性2
            scatterAnisotropyMix: 0.5, // 散射各向异性混合
            skyIrradianceScale: 2.5, // 天空辐照度缩放
            groundIrradianceScale: 0.3, // 地面辐照度缩放
            powderScale: 0.8, // 粉末缩放
            powderExponent: 150, // 粉末指数
            localWeatherVelocity: new Vector2(0.001, 0), // 局部天气速度
            shapeRepeat: new Vector3().setScalar(0.0003), // 云的形状重复
            shapeOffset: new Vector3(),// 云的形状偏移
            shapeDetailRepeat: new Vector3().setScalar(0.0006), // 云的形状细节重复
            shapeDetailOffset: new Vector3(), // 云的形状细节偏移
            shapeVelocity: new Vector3(), // 云的形状速度
            shapeDetailVelocity: new Vector3(), // 云的形状细节速度
            turbulenceRepeat: new Vector2().setScalar(20), // 湍流重复
            turbulenceDisplacement: 350, // 湍流位移


            shadow: {
                cascadeCount: 3, // 阴影级联数量
                mapSize: new Vector2().setScalar(512), // 阴影图中每个级联的分辨率。
                maxFar: null, // 阴影级联的最大距离
                farScale: 1.0, // 阴影级联的远处比例
                splitMode: 'practical', // 阴影级联的分割模式 'uniform' | 'logarithmic' | 'practical' = 'practical'
            },


        }

        const cloudFolder = pane.addFolder({ title: 'clouds', expanded: false });
        cloudFolder.addBinding(cloud, 'cover', { min: 0, max: 1 }).on('change', (e: any) => {
            clouds.coverage = e.value;
            viewer3d.renderer.render();
        });
        // 正确获取 addBlade 返回的 blade 实例并绑定事件
        const qualityBlade = cloudFolder.addBlade({
            view: 'list',
            label: 'quality',
            options: [
                { text: 'low', value: 'low' },
                { text: 'medium', value: 'medium' },
                { text: 'high', value: 'high' },
            ],
            value: cloud.qualityPreset,
        });
        // 兼容tweakpane blade事件绑定
        if (qualityBlade && 'events' in qualityBlade) {
            // @ts-ignore
            qualityBlade.events.on('change', (e: any) => {
                clouds.qualityPreset = e.value;
                viewer3d.renderer.render();
            });
        } else if (qualityBlade && 'on' in qualityBlade) {
            // 某些版本可能有on方法
            // @ts-ignore
            qualityBlade.on('change', (e: any) => {
                clouds.qualityPreset = e.value;
                viewer3d.renderer.render();
            });
        }
    }

    // VegetationPane
    {
        const vegetationFolder = pane.addFolder({ title: 'vegetation', expanded: true });

        vegetationFolder.addButton({ title: '🔄 重新创建植被' }).on('click', () => {
            initVegetation().then(() => viewer3d.render());
        });

        const coreFolder = vegetationFolder.addFolder({ title: '基本指标', expanded: true });
        coreFolder.addBinding(vegetationStatsView, 'instanceCount', { label: '实例总数', readonly: true, view: 'text' });
        coreFolder.addBinding(vegetationStatsView, 'visibleCount', { label: '可见实例', readonly: true, view: 'text' });
        coreFolder.addBinding(vegetationStatsView, 'visibleRatio', {
            label: '可见率',
            readonly: true,
            view: 'text',
            format: (v: number) => `${(v * 100).toFixed(1)}%`,
        });
        coreFolder.addBinding(vegetationStatsView, 'drawCalls', { label: 'Draw Calls', readonly: true, view: 'text' });

        const lodFolder = vegetationFolder.addFolder({ title: 'LOD 分布', expanded: true });
        lodFolder.addBinding(vegetationStatsView, 'lod0Count', { label: 'LOD0 数量', readonly: true, view: 'text' });
        lodFolder.addBinding(vegetationStatsView, 'lod0Ratio', {
            label: 'LOD0 占比',
            readonly: true,
            view: 'text',
            format: (v: number) => `${(v * 100).toFixed(1)}%`,
        });
        lodFolder.addBinding(vegetationStatsView, 'lod2Count', { label: 'Impostor 数量', readonly: true, view: 'text' });
        lodFolder.addBinding(vegetationStatsView, 'lod2Ratio', {
            label: 'Impostor 占比',
            readonly: true,
            view: 'text',
            format: (v: number) => `${(v * 100).toFixed(1)}%`,
        });

        const frameFolder = vegetationFolder.addFolder({ title: '帧时间', expanded: true });
        frameFolder.addBinding(vegetationStatsView, 'lastFrameTimeMs', {
            label: 'Frame Time (ms)',
            readonly: true,
            view: 'text',
            format: (v: number) => v.toFixed(2),
        });
        frameFolder.addBinding(vegetationStatsView, 'fps', {
            label: 'FPS',
            readonly: true,
            view: 'text',
            format: (v: number) => v.toFixed(1),
        });

        const addLayerStatsPane = (key: LayerKey, title: string) => {
            const layerFolder = vegetationFolder.addFolder({ title: `${title} Stats`, expanded: key === 'trees' });
            layerFolder.addBinding(vegetationStatsView.layers[key], 'instanceCount', { label: '实例总数', readonly: true, view: 'text' });
            layerFolder.addBinding(vegetationStatsView.layers[key], 'visibleCount', { label: '可见实例', readonly: true, view: 'text' });
            layerFolder.addBinding(vegetationStatsView.layers[key], 'visibleRatio', {
                label: '可见率',
                readonly: true,
                view: 'text',
                format: (v: number) => `${(v * 100).toFixed(1)}%`,
            });
            layerFolder.addBinding(vegetationStatsView.layers[key], 'drawCalls', { label: 'Draw Calls', readonly: true, view: 'text' });
            layerFolder.addBinding(vegetationStatsView.layers[key], 'lod0Count', { label: 'LOD0 数量', readonly: true, view: 'text' });
            layerFolder.addBinding(vegetationStatsView.layers[key], 'lod0Ratio', {
                label: 'LOD0 占比',
                readonly: true,
                view: 'text',
                format: (v: number) => `${(v * 100).toFixed(1)}%`,
            });
            layerFolder.addBinding(vegetationStatsView.layers[key], 'lod2Count', { label: 'Impostor 数量', readonly: true, view: 'text' });
            layerFolder.addBinding(vegetationStatsView.layers[key], 'lod2Ratio', {
                label: 'Impostor 占比',
                readonly: true,
                view: 'text',
                format: (v: number) => `${(v * 100).toFixed(1)}%`,
            });
        };

        addLayerStatsPane('trees', 'Trees');
        addLayerStatsPane('grass', 'Grass');
        addLayerStatsPane('billboardTrees', 'Billboard Trees');
    }


}










initializeViewer();











