/*
 * @Author: ooco 80620808+bigbigbig2@users.noreply.github.com
 * @Date: 2025-07-21 21:56:40
 * @LastEditors: ooco 80620808+bigbigbig2@users.noreply.github.com
 * @LastEditTime: 2025-11-06 12:36:55
 * @FilePath: rainEnv.ts
 * @Description: 
 * 
 * Copyright (c) 2025 by ooco, All Rights Reserved. 
 */


import { Pane } from 'tweakpane';
import Viewer3D from '../../engine/viewer/Viewer3D';
import * as THREE from 'three';
import { Color, GridHelper, Mesh, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, Vector2 } from 'three';
import VegetationSystem, { type VegetationSystemStats } from './src/world/vegetation/VegetationSystem';



let tweakPane: Pane | null = null;
let vegetationPaneInitialized = false;

declare global {
    interface Window {
        __VEGETATION_STATS__?: any;
    }
}


let viewer3DConfig = {
    apiHost: '',
    domElement: 'viewer3d',
    control: 'orbitCtrl',
    navCubeCtrl: false,
    axisGizmoCtrl:true,
   
    source:[
        // {
        //     name: "porsche_911_1975_comp",
        //     type: "gltfModel",
        //     path: "/models/porsche_911_1975_comp.glb"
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
        // EXR环境贴图（用于光照）
        {
            name: "skidpan_hdr",
            type: "exr",
            path: "/enviroment/exr/rain.exr"
        },
        // 高质量背景图片（用于天空盒显示）
        {
            name: "skidpan_bg",
            type: "avif",
            path: "/enviroment/avif/rain.avif"
        }
    ],
    entity:[],
    environment:{
        skybox: true,
        environmentMap: true,
        groundProjection: false  
    },
    EffectComposer:[],
    leftPane:true
}
    
let viewer3d: Viewer3D;
let street_albedo: any;
let street_normal: any;
let groundPlane: Mesh | null = null;
const getTextureByName = (data: any[], name: any) => {
    const item = data.find((element: { name: any; }) => element.name === name);
    return item ? item.value : null;
};



// 草地配置参数（全局）- 固定区域模式
let numGrassBlades = 10000 // 草叶总数量
let fixedAreaCenterX = 0.0 // 固定区域中心X
let fixedAreaCenterY = 0.0 // 固定区域中心Y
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
    console.log("开始初始化Viewer3D...");
    console.log("配置信息:", viewer3DConfig);
 
    viewer3d = new Viewer3D({
        ...viewer3DConfig,
        // useCustomRenderManager: true,
    });
    await viewer3d.init();

    street_albedo = getTextureByName(viewer3d.initSceneSource.textures, 'street_albedo')
    street_normal = getTextureByName(viewer3d.initSceneSource.textures, 'street_normal')
    // viewer3d.renderer.getScene().getObjectByName('porsche_911_1975_comp')?.scale.set(4, 4, 4)
    // viewer3d.renderer.getScene().getObjectByName('build')?.scale.set(5, 5, 5)
    // viewer3d.renderer.getScene().getObjectByName('build')?.position.set(0, 5, 0)
    // viewer3d.renderer.getWebGLRendererInstance().toneMappingExposure = 8;
    viewer3d.orbitCtrl.enableDamping(false);

    initScene()
    initPane(); // 启用控制面板
    await initVegetation()

    // viewer3d.renderer.removeAllLight()
    // viewer3d.renderer.initComposer()
    viewer3d.renderer.registerFrameFunc(animateFunc);
    viewer3d.render()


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
                        count: 50000,
                        radius: 20000,
                        minRadius: 10,
                        seed: 1317,
                        scale: { min: 1.15, max: 1.45 },
                    },
                    lod: {
                        impostorDistance: 1000,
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




const initScene = () => {
    const planeGeometry = new PlaneGeometry(20000, 20000);
    
    // 使用 MeshStandardMaterial 获得更好的渲染效果
    const planeMaterial = new MeshStandardMaterial({
        map: street_albedo,
        normalMap: street_normal,
        normalScale: new Vector2(2, 2),
        side: 2,
        transparent: false,  // 移除透明度设置，避免不必要的混合
        opacity: 1,
        roughness: 1.0,     // 添加粗糙度控制
        metalness: 0.8,     // 添加金属度控制
        envMapIntensity: 1.0  // 添加环境映射强度控制
    });

    // 设置纹理重复 - 调整重复次数以获得合适的纹理密度
    if (street_albedo && street_normal) {
        street_albedo.wrapS = street_albedo.wrapT = RepeatWrapping;
        street_normal.wrapS = street_normal.wrapT = RepeatWrapping;
        // 减少重复次数，让纹理更大更清晰
        street_albedo.repeat.set(2000, 2000);   // 从2000改为200
        street_normal.repeat.set(2000, 2000);   // 从2000改为200
    }

    planeGeometry.computeVertexNormals()
    const plane = new Mesh(planeGeometry, planeMaterial);
    plane.rotateX(Math.PI / 2);
    plane.receiveShadow = true;
    plane.position.y = -3;  // 明确设置地面位置
    groundPlane = plane;   // 保存引用，用于后续控制
    viewer3d.renderer.getScene().add(plane);

    const gridHelper = new GridHelper(20, 20, "teal", "darkgray");
    gridHelper.position.y = -1;  // 将gridHelper移得更远，避免Z-fighting
    viewer3d.renderer.getScene().add(gridHelper);
    viewer3d.setFreeView(gridHelper);
    gridHelper.visible = false
    viewer3d.render()

    //限制相机视角
    viewer3d.orbitCtrl.getOribitControl().maxPolarAngle = Math.PI / 2 - 0.1;  // 最大仰角
    viewer3d.renderer.getScene().environmentIntensity = 0.8;

}




const animateFunc = () => {
    // 检查相机控制是否可用
    if (viewer3d.orbitCtrl && viewer3d.orbitCtrl.getOribitControl) {
        viewer3d.orbitCtrl.getOribitControl().update();
    } else {
        console.warn('⚠️ 相机控制不可用，跳过更新');
    }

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
        }
    }
}



const initPane = () => {
    tweakPane = new Pane({
        title: 'configuration',
        expanded:false
    });
    
    tweakPane.element.parentElement!.style.width = '280px'
   
    //viewer
    {

        const viewerFolder = tweakPane.addFolder({ title: 'viewer', expanded: true });



        const rootSceneFolder = viewerFolder.addFolder({ title: 'rootScene', expanded: false });
        const rootSceneParams = {
            backgroundColor: '#000000',
        };

        rootSceneFolder.addBinding(rootSceneParams, 'backgroundColor').on('change', (value) => {
            viewer3d.renderer.getScene().background = new Color(value.value);
            viewer3d.renderer.render()
        });

    }
    
   

    //lightShadow
    {
        const lightShadowPARAMS = {
            directionalLight:true,
            ambientLight: true,
        }


        const lightShadow = tweakPane.addFolder({ title: 'lightShadow', expanded: false });

        lightShadow.addBinding(lightShadowPARAMS, 'directionalLight').on('change', (e:any) => {
            viewer3d.renderer.dirLight.visible = e.value;
            viewer3d.render()
        });
        lightShadow.addBinding(lightShadowPARAMS, 'ambientLight').on('change', (e:any) => {
            viewer3d.renderer.ambientLight.visible = e.value;
            viewer3d.render()
        });


    }


    //helper
    {
        const helperPARAMS = {
            axes: false,
            pointLightHelper:false,
            spotLightHelper:false,
            directionalLightHelper:false,
            hemiLightHelper:false,
        }


        const helper = tweakPane.addFolder({ title: 'helper', expanded: false });
        helper.addBinding(helperPARAMS, 'axes').on('change', (e:any) => {
                viewer3d.renderer.setAxesHelper(e.value)
                viewer3d.render()
        });


        
    }


    //camera
    {
        const cameraPARAMS = {
           autoRotate: false,
        }

        const camera = tweakPane.addFolder({ title: 'camera', expanded: false });

        camera.addBinding(cameraPARAMS, 'autoRotate').on('change', (e:any) => {
            viewer3d.orbitCtrl.getOribitControl().autoRotate = e.value;
            viewer3d.render()
        })
    }

    //ground
    {
        const groundPARAMS = {
            textureRepeat: 200,
            roughness: 0.8,
            metalness: 0.0,
            normalScale: 1.0,
            visible: true
        }

        const ground = tweakPane.addFolder({ title: 'ground', expanded: false });

        ground.addBinding(groundPARAMS, 'textureRepeat', { min: 1, max: 1000, step: 1 }).on('change', (e:any) => {
            if (street_albedo && street_normal) {
                street_albedo.repeat.set(e.value, e.value);
                street_normal.repeat.set(e.value, e.value);
                viewer3d.render()
            }
        });

        ground.addBinding(groundPARAMS, 'roughness', { min: 0, max: 1, step: 0.01 }).on('change', (e:any) => {
            if (groundPlane && groundPlane.material) {
                (groundPlane.material as MeshStandardMaterial).roughness = e.value;
                viewer3d.render()
            }
        });

        ground.addBinding(groundPARAMS, 'metalness', { min: 0, max: 1, step: 0.01 }).on('change', (e:any) => {
            if (groundPlane && groundPlane.material) {
                (groundPlane.material as MeshStandardMaterial).metalness = e.value;
                viewer3d.render()
            }
        });

        ground.addBinding(groundPARAMS, 'normalScale', { min: 0, max: 2, step: 0.01 }).on('change', (e:any) => {
            if (groundPlane && groundPlane.material) {
                (groundPlane.material as MeshStandardMaterial).normalScale.set(e.value, e.value);
                viewer3d.render()
            }
        });

        ground.addBinding(groundPARAMS, 'visible').on('change', (e:any) => {
            if (groundPlane) {
                groundPlane.visible = e.value;
                viewer3d.render()
            }
        });
    }

}

const setupVegetationPane = () => {
    if (!vegetationFeature.enableMetrics) {
        return;
    }
    if (!tweakPane || vegetationPaneInitialized || !vegetationSystem) {
        return;
    }

    vegetationPaneInitialized = true;

    const vegetationFolder = tweakPane.addFolder({ title: 'vegetation', expanded: true });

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

    const frameFolder = vegetationFolder.addFolder({ title: '帧时间', expanded: true});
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
};





initializeViewer();











