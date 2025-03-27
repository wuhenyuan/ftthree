import * as THREE from "three";

import App from '../src/app/App';

window.THREE = THREE;

const container = document.querySelector('#app');

const config = {
  environment: {
    lightIconVisible: true,
    skyBox: {
      skyType: 'sphere',
      type: 'skyBox',
      imageType: 'customize',
      envMapType: 'default',
      texture: 'version-test/scene/16902/538e531f-5570-4be1-ab63-0ed16919bfe5.hdr',
      image: '',
      video: '',
      position: [0, 0, 0],
      rotateY: 60,
      radius: 1000,
      distance: 10000,
      cloudSpeed: 0.02,
      cloudScale: 0.06,
      cloudInt: 0.4,
      skycolor1: 'rgba(51,102,153,1)',
      skycolor2: 'rgba(42,148,255,1)',
      color: 'rgba(210,210,210,1)',
      envSourceUrl: 'version-test/assets/scene/envmap',
      isFollowSkyBox: true,
      environment: '',
      environmentIntensity: 1,
      backgroundRotationY: 0,
      environmentRotationY: 0
    },
    lights: [
      {
        id: '4dd07431-99e4-4dd8-9393-073c52705685',
        type: 'ambientLight',
        visible: true,
        intensity: 0.5,
        color: 'rgba(255,255,255,1)'
      },
      {
        index: 'm0QykVHI-TUQl-40Nh-8sg2-ct1LqVrmqThd',
        tabsName: '灯光2',
        show: true,
        type: 'directionalLight',
        intensity: 4.0,
        color: 'rgba(255,255,255,1)',
        skyColor: 'rgba(255,255,255,1)',
        groundColor: 'rgba(255,255,255,1)',
        distance: 300,
        rotateY: -55,
        rotateX: -75,
        angle: 60,
        position: [-50, 200, 50],
        shadowArea: 25,
        target: [0, 0, 0],
        isFllowCamera: false,
        isCastShadow: true,
        bias: -0.0001,
        mapSize: [8192, 8192],
        radius: 100,
        focus: 1,
        isHelper: false,
        id: 'm0QykVHI-TUQl-40Nh-8sg2-ct1LqVrmqThd',
        visible: true,
        scope: 25,
        castShadow: true,
        camera: {
          near: 1,
          far: 600
        }
      }
    ],
    fog: {
      enable: false,
      color: 'rgba(149,158,168,1)',
      near: 100,
      far: 6000,
      disabledHeight: true,
      fogBottom: 0,
      fogTop: 0,
      isDefault: false
    },
    skyCloud: {
      type: 'sky',
      skyType: 'dynamic',
      cloudType: 1,
      cloudy: 0.52,
      speed: 0.04,
      angle: 0,
      enableSunLight: true,
      enableCloud: true,
      time: 9.5,
      exposure: 1,
      height: 1500,
      thickness: 0.8,
      enabled: false
    },
    renderer: {
      envType: 'neutral',
      envHdr: '',
      shadowEnabled: true,
      toneMapping: 'Linear',
      exposure: 0.75,
      outputEncoding: 3001,
      outputColorSpace: 'srgb'
    },
    postProcessing: {
      enabled: true,
      ssrEnabled: false,
      ssrOpacity: 0.8,
      ssrDistance: 0,
      ssrThickness: 15,
      gtaoEnabled: false,
      gtaoRadius: 0.5,
      gtaoIntensity: 0.8,
      dofEnabled: false,
      dofFocus: 50,
      dofAperture: 0.025,
      dofMaxblur: 0.01,
      unrealBloomEnabled: false,
      bloomStrength: 0.6,
      bloomRadius: 0.7,
      bloomThreshold: 0.7,
      globalUnrealBloomEnabled: true,
      globalBloomStrength: 0.3,
      globalBloomRadius: 0.7,
      globalBloomThreshold: 0.7,
      colorCorrectEnabled: false,
      colorExposure: 0.16,
      colorBrightness: 0.5,
      colorContrast: 0,
      colorSaturation: 0,
      coloTemperature: 0,
      colorTint: 0,
      colorHue: 0,
      lutEnabled: false,
      lutIntensity: 1,
      lutType: 'Lenox 340',
      lutUrl: 'version-test/assets/scene/lut',
      antiAliasingType: 'MSAA',
      smaaEnabled: false,
      fxaaEnabled: false,
      msaaEnabled: true,
      samples: 4,
      flowEnabled: false,
      flowIntensity: 1,
      flowColor: 'rgba(255,255,255,1)',
      flowPosition: [0, 0, 0],
      flowSpeed: 0.5,
      flowMaxRadius: 5000,
      godRayEnable: false,
      godRayBlurriness: 1,
      godRayDensity: 0.96,
      godRayDecay: 0.98,
      godRayWeight: 0.3,
      godRayExposure: 0.54,
      godRayClampMax: 1,
      godRaySamples: 32,
      godRayColor: 'rgba(255,221,170,1)',
      godRayOpacity: 1,
      godRayRadius: 40,
      godRayResolutionScale: 0.5,
      godRayPosition: [1500, 150, 1500],
      outlineEnabled: true,
      gammaEnabled: true,
      ssaoEnabled: true,
      ssaoRadius: 9,
      ssaoMinDistance: 0.001,
      ssaoMaxDistance: 10
    },
    spaceEffect: [
      {
        show: true,
        type: 'skyFlyLine',
        tabsName: '特效1',
        index: 'azj75bsy-NzVS-4LIm-8LLK-WnaS3c6pd9Wq',
        position: [0, 0, 0],
        count: 2,
        bounds: [0, 0, 2000, 2000],
        maxHeight: 200,
        minHeight: 0,
        scale: 0,
        speed: 10,
        color: {
          type: 'linear-gradient',
          angle: '0',
          colors: [
            {
              color: 'rgba(0, 200, 255, 1)',
              per: 30
            },
            {
              color: 'rgba(200, 0, 255, 1)',
              per: 70
            }
          ]
        },
        opacity: 100,
        imgurl: 'http://10.0.3.243:60034/version-test/assets/scene/textures/line.png',
        height: 0,
        lineNum: 0,
        center: [-800, 0, -800],
        name: 'azj75bsy-NzVS-4LIm-8LLK-WnaS3c6pd9Wq',
        id: 'azj75bsy-NzVS-4LIm-8LLK-WnaS3c6pd9Wq',
        visible: true
      }
    ],
    camera: {
      autoRotate: false,
      viewLimitEnable: true,
      fov: 45,
      distanceMin: 1,
      distanceMax: 15000,
      viewDistanceMin: 1,
      viewDistanceMax: 10000,
      inclinationAngleMin: -90,
      inclinationAngleMax: 90,
      rotationAngleLimited: false,
      rotationAngleMin: -180,
      rotationAngleMax: 180,
      positionCenter: [0, 0, 0],
      positionMin: [-1000, -1000, -1000],
      positionMax: [1000, 1000, 1000],
      position: [-7.697005736389884, 86.73853243957589, 60.86581866863196],
      target: [0.8315451051318, -3.5135559466290476e-15, -0.080618876047376],
      flyTime: [1.5],
      flyInterval: 0,
      dollySpeed: 0.05,
      truckSpeed: 1,
      polarRotateSpeed: 1,
      azimuthRotateSpeed: 1,
      dampingFactor: 0.5,
      draggingDampingFactor: 0.25
    },
    publishQuality: {
      resolution: 'orignal',
      effect: 'none',
      shadow: 'medium',
      texture: 'medium',
      mergeType: 'merge',
      num: 10
    },
    performance: {
      type: 'none',
      num: 5
    },
    animation: {
      keyframes: []
    },
    background: {
      type: 'skyBox',
      value: './img/星空球2.jpg',
      backgroundRotationY: 0
    },
    envMap: {
      type: 'jpg',
      path: './img/星空球2.jpg',
      environmentIntensity: 1,
      environmentRotationY: 0
    },
    postprocessing: {
      postEffect: {
        enable: true,
        ssr: {
          enable: false,
          opacity: 0.8,
          maxDistance: 0,
          thickness: 15
        },
        ssao: {
          enable: true,
          radius: 9,
          intensity: 0,
          samples: 0
        },
        gtao: {
          enable: false,
          radius: 0.5,
          intensity: 0.8
        },
        dof: {
          enable: false,
          focalDistance: 0.5,
          quality: 1
        },
        bloom: {
          enable: false,
          strength: 0.6,
          radius: 0.7,
          threshold: 0.7
        },
        globalBloom: {
          enable: true,
          strength: 0.3,
          radius: 0.7,
          threshold: 0.7
        },
        godRay: {
          enable: false,
          blurriness: 1,
          resolutionScale: 0.5,
          radius: 40,
          density: 0.96,
          decay: 0.98,
          weight: 0.3,
          exposure: 0.54,
          clampMax: 1,
          opacity: 1,
          samples: 32,
          color: 'rgba(255,221,170,1)',
          position: [1500, 150, 1500]
        },
        colorCorrect: {
          enable: false,
          exposure: 0.16,
          brightness: 0.5,
          contrast: 0,
          saturation: 0,
          temperature: 0,
          tint: 0,
          hue: 0
        },
        lut: {
          enable: false,
          intensity: 1,
          type: 'Lenox 340',
          url: 'http://10.0.3.243:60034/version-test/assets/scene/lut'
        },
        smaa: {
          enable: false
        },
        fxaa: {
          enable: false
        },
        msaa: {
          enable: true,
          samples: 4
        },
        flow: {
          enable: false,
          intensity: 1,
          color: 'rgba(255,255,255,1)',
          position: [0, 0, 0],
          speed: 0.5,
          maxRadius: 5000
        },
        gamma: {
          enable: false
        },
        distort: {
          enable: false,
          intensity: 1
        },
        edgeBlur: {
          enable: false,
          opacity: 1,
          resolution: 1024,
          scale: 0.01
        },
        outline: {
          enable: false,
          strength: 0.3,
          edgeGlow: 0.1,
          edgeThickness: 0.2,
          pulsePeriod: 0,
          visColor: 16750080,
          hidColor: 2821376
        }
      }
    }
  },
  tileSets: [],
  projectVideo: [],
  texts: [],
  icons: [],
  guassians: [],
  models: [
    {
      icon: 'icon-link',
      img: 'version-test/assets/publicResource/publicModel/modelImage/24/ground.png',
      type: 'model',
      id: '网格地面1',
      index: '网格地面1',
      name: '网格地面1',
      title: '网格地面1',
      path: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/24/ground.glb',
      loaded: true,
      objId: 145492,
      showSubComponent: false,
      scaleLock: true,
      isLock: false,
      visible: true,
      renderOrder: 0,
      isBloom: false,
      flow: false,
      isReset: false,
      modelCenterType: 'default',
      animation: false,
      isRotate: false,
      pathAnimation: false,
      isLoop: false,
      pathIndex: '',
      animationSpeed: 1,
      pathAnimationSpeed: 1,
      animationList: [],
      loopMode: 'round',
      delayPlayTime: 0,
      castShadow: true,
      receiveShadow: true,
      children: [
        {
          name: 'pPlane1',
          zIndex: 1,
          isLock: false,
          type: 'common',
          visible: true,
          castShadow: true,
          receiveShadow: true,
          renderOrder: 0,
          index: 'daa63534-360f-482d-a2a2-77484f9a654d',
          id: 'daa63534-360f-482d-a2a2-77484f9a654d',
          isReset: false,
          animation: false,
          isLoop: false,
          position: [0, 0, 0],
          rotation: [0, 0, 0],
          scale: [0.009999999776482582, 0.009999999776482582, 0.009999999776482582],
          material: 'lambert2',
          children: [],
          style: {
            0: 'n',
            1: 'o',
            2: 'r',
            3: 'm',
            4: 'a',
            5: 'l',
            map: 'default',
            name: 'lambert2',
            polygonOffsetFactor: 0,
            polygonOffsetUnits: 0,
            metalness: 0,
            side: 'front',
            forceSinglePass: false,
            fog: true,
            envMapIntensity: 5,
            bumpMapScale: 1,
            normalMapScale: 1,
            transparent: false,
            opacity: 1,
            roughness: 0,
            aoMapIntensity: 1,
            emissiveIntensity: 1,
            color: '#ffffff',
            depthType: 'normal',
            depthWrite: true,
            depthTest: true,
            mapIntensity: 1,
            materialType: 'MeshStandardMaterial',
            alpha: 1,
            emissive: '#000000',
            textureType: 'normalMap',
            reflectType: 'environment',
            ScreenSpaceReflection: false,
            repeatType: 'RepeatWrapping',
            wireframe: false,
            wireframeColor: '#ffffff',
            wireframeOpacity: 1,
            envMap: [],
            index: 'c1xrPiGr-PzPg-44bU-874X-usIPmV430mNd',
            normalXScale: 1,
            normalYScale: 1,
            xMapAnimationFactor: 0,
            yMapAnimationFactor: 0,
            mapWrapX: 'repeat',
            mapWrapY: 'repeat',
            mapRepeatX: 1,
            mapRepeatY: 1,
            mapOffsetX: 0,
            mapOffsetY: 0,
            mapRotation: 0,
            resolution: 2048,
            mixStrength: 3
          },
          styleType: 'Mirror',
          glow: false
        }
      ],
      position: [0, 0, 0],
      opacity: 1,
      uvMap: [],
      scale: [0.1, 0.1, 0.1],
      rotation: [0, 0, 0],
      envmapUrl: [],
      isFloorCutting: false,
      floors: [],
      displayMode: '网格地面1',
      hoverShow: false,
      hoverMode: {
        outlineShow: true,
        outlineIntensity: 10,
        outlineColor: 'rgba(18, 114, 249, 1)'
      },
      perspectiveModeOption: {
        display: false,
        color: 'rgba(15,78,240,1)',
        opacity: 0.2,
        time1: 0,
        time2: 0
      },
      url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/24/ground.glb',
      animationShow: true,
      selectToShowAnimation: []
    }

    // {
    //   id: '组',
    //   index: '组',
    //   name: '组',
    //   type: 'industrialGroup',
    //   position: [10, 0, 0],
    //   scale: [1, 1, 1],
    //   rotation: [0, 0, 0],
    //   children: [
    //     {
    //       // icon: 'icon-link',
    //       // img: 'version-test/assets/publicResource/publicModel/modelImage/24/belt.png',
    //       type: 'industrialModel',
    //       id: '皮带线侧边桌2',
    //       index: '皮带线侧边桌2',
    //       name: '皮带线侧边桌2',
    //       title: '皮带线侧边桌',
    //       url: '/models/glb/皮带线侧边桌.glb',
    //       useInstance: true,
    //       parent: '组',
    //       moveType: 0,
    //       visible: true,
    //       position: [0, 0, -0.78],
    //       scale: [1, 1, 1],
    //       rotation: [0, 0, 0]
    //     },
    //     {
    //       // icon: 'icon-link',
    //       // img: 'version-test/assets/publicResource/publicModel/modelImage/24/belt.png',
    //       type: 'industrialModel',
    //       id: '皮带线侧边桌1',
    //       index: '皮带线侧边桌1',
    //       name: '皮带线侧边桌1',
    //       title: '皮带线侧边桌1',
    //       url: '/models/glb/皮带线侧边桌.glb',
    //       useInstance: true,
    //       visible: true,
    //       parent: '组',
    //       moveType: 0,
    //       position: [0, 0, 0.55],
    //       scale: [1, 1, 1],
    //       rotation: [0, 0, 0]
    //     }
    //   ]
    // },
    // {
    //   id: '皮带线侧边桌12',
    //   index: '皮带线侧边桌12',
    //   name: '皮带线侧边桌12',
    //   type: 'industrialModel',
    //   url: '/models/glb/皮带线侧边桌.glb',
    //   useInstance: true,
    //   position: [0, 0, 12.55],
    //   scale: [1, 1, 1],
    //   rotation: [0, 0, 0],
    //   visible: true
    //   // children: [
    //   //   {
    //   //     // icon: 'icon-link',
    //   //     // img: 'version-test/assets/publicResource/publicModel/modelImage/24/belt.png',
    //   //     type: 'industrialModel',
    //   //     id: '皮带线侧边桌12',
    //   //     index: '皮带线侧边桌12',
    //   //     name: '皮带线侧边桌12',
    //   //     title: '皮带线侧边桌12',
    //   //     url: '/models/glb/皮带线侧边桌.glb',
    //   //     useInstance: true,
    //   //     visible: true,
    //   //     parent: '组',
    //   //     moveType: 0,
    //   //     position: [0, 0, 2.55],
    //   //     scale: [1, 1, 1],
    //   //     rotation: [0, 0, 0]
    //   //   }
    //   // ]
    // }
  ],
  group: [],
  publicPath: 'http://10.0.3.243:60034/',
  sceneVersionId: 4,
  loading: null
};

const models = [
  // `public/models/glb/典籍电脑.glb`,
  `/models/glb/皮带线侧边桌.glb`,
  `public/models/glb/棉签.glb`,
  `public/models/glb/刷枪.glb`,
  `public/models/glb/典籍电脑2.glb`,
  `public/models/glb/电动起.glb`,
  `public/models/glb/跨桥.glb`,
  `public/models/glb/垃圾盒.glb`,
  `public/models/glb/离子风扇.glb`,
  `public/models/glb/螺丝盒.glb`,
  `public/models/glb/镊子.glb`,
  `public/models/glb/物料放置区.glb`,
  `public/models/glb/小物料盒.glb`,
  `public/models/glb/治工具摆放成品模型.glb`,
  `public/models/glb/ME治具设备.glb`,
  `public/models/glb/NG螺丝盒.glb`,
  `public/models/glb/WIP放置区.glb`
];

/**
 *
 */
function createDOM() {
  const sourceDom = document.createElement('div');
  sourceDom.setAttribute('id', 'source');
  sourceDom.style.width = '360px'; // 左侧栏的宽度
  sourceDom.style.height = '100%';
  sourceDom.style.overflowY = 'scroll'; // 启用垂直滚动条
  sourceDom.style.display = 'flex';
  sourceDom.style.flexWrap = 'wrap'; // 允许换行
  sourceDom.style.justifyContent = 'flex-start'; // 左对齐
  sourceDom.style.alignItems = 'flex-start'; // 顶部对齐
  sourceDom.style.backgroundColor = 'rgba(232, 232, 232, 0.9)';
  sourceDom.style.position = 'absolute';
  sourceDom.style.zIndex = '9999';
  sourceDom.style.top = '0';
  sourceDom.style.left = '0';
  sourceDom.style.cursor = 'pointer'; // 鼠标移入时显示手型
  document.body.appendChild(sourceDom);

  sourceDom.addEventListener('contextmenu', event => {
    event.preventDefault(); // 阻止默认右键菜单
  });

  models.forEach((model, index) => {
    const modelDom = document.createElement('div');
    modelDom.setAttribute('class', 'model');
    // modelDom.setAttribute('index', index);
    modelDom.style.width = '165px'; // 固定宽度
    modelDom.style.height = 'auto'; // 自动高度
    modelDom.style.boxSizing = 'border-box'; // 包括padding和border在内计算宽度
    modelDom.style.padding = '5px'; // 添加一些内边距
    modelDom.style.margin = '5px'; // 添加一些外边距
    modelDom.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
    modelDom.style.borderRadius = '10px'; // 圆角边框
    modelDom.style.border = '2px solid #ccc'; // 默认边框颜色
    modelDom.style.transition = 'border-color 0.3s'; // 边框颜色过渡效果

    // 提取文件名
    const fileName = model.split('/').pop().split('.')[0];

    // 创建图片元素
    const img = document.createElement('img');
    img.src = `./models/glb/img/${fileName}.jpeg`;
    img.style.width = '100%';
    img.style.height = '100%';
    img.style.borderRadius = '10px';
    img.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.2)'; // 添加阴影效果
    img.setAttribute('path', model);
    img.setAttribute('type', index);
    img.setAttribute('name', fileName);

    img.setAttribute('draggable', true);

    let dragStart = false;
    let currImg;
    img.addEventListener('dragstart', event => {
      dragStart = true;
      app.industrialModelInputManager.prepare({ url: event.target.getAttribute(`path`),  moveType: event.target.getAttribute(`type`)});
    });

    app.domElement.addEventListener('dragover', event => {
      event.preventDefault();
    });

    // 处理 drop 事件
    app.domElement.addEventListener('drop', event => {
      event.preventDefault();
      if (dragStart) {
        const path = event.dataTransfer.getData('text/plain');
        console.log('拖拽结束，图片路径:', path);
        dragStart = false;
        app.industrialModelInputManager.loadModel({
          url: img.getAttribute('path'),
          name: img.getAttribute('name'),
          moveType: img.getAttribute(`type`),
          event
        });

        // 在这里添加你的逻辑，例如将图片添加到画布上
        // app.industrialModelInputManager.loadModelStart(path, event.target.getAttribute('name'));
      }
    });

    // img.addEventListener('dragend', event => {
    //   if (dragStart) {
    //     console.log('拖拽结束', event.target.getAttribute('path'));
    //     dragStart = false;

    //     app.industrialModelInputManager.loadModelStart(
    //       event.target.getAttribute('path'),
    //       event.target.getAttribute('name')
    //     );
    //     // app.industrialModelInputManager.loadModelEnd();
    //   }

    // });

    // img.addEventListener('pointerup', event => {
    //   if (event.button !== 0) return;
    //   app.industrialModelInputManager.loadModel(
    //     event.target.getAttribute('path'),
    //     event.target.getAttribute('name'),
    //     event.target.getAttribute(`type`)
    //   );
    // });

    // document.addEventListener('pointerup', event => {
    //   if (dragStart) {
    //     console.log('拖拽结束', event.target.getAttribute('path'));
    //     dragStart = false;

    //     app.industrialModelInputManager.loadModel(
    //       event.target.getAttribute('path'),
    //       event.target.getAttribute('name'),
    //       event.target.getAttribute(`type`)
    //     );
    //     // app.industrialModelInputManager.loadModelEnd();
    //   }
    // });

    // 创建标签元素
    const label = document.createElement('span');
    label.innerText = fileName; // 使用文件名作为标签内容
    label.style.display = 'block';
    label.style.width = '100%';
    label.style.textAlign = 'center';
    label.style.marginTop = '5px';
    label.style.color = '#ffffff'; // 标签文字颜色
    label.style.fontSize = '14px';

    // 将图片和标签添加到 modelDom
    modelDom.appendChild(img);
    modelDom.appendChild(label);
    sourceDom.appendChild(modelDom);

    // 添加鼠标移入和移出事件
    modelDom.addEventListener('mouseenter', () => {
      modelDom.style.borderColor = '#FFB904'; // 鼠标移入时边框颜色
    });

    modelDom.addEventListener('mouseleave', () => {
      modelDom.style.borderColor = '#ccc'; // 鼠标移出时恢复默认边框颜色
    });
  });

  // 添加自定义滚动条样式
  const style = document.createElement('style');
  style.innerHTML = `
  #source::-webkit-scrollbar {
    width: 3px; /* 滚动条宽度 */
  }
  #source::-webkit-scrollbar-thumb {
    background-color: rgba(0, 0, 0, 0.5); /* 滚动条颜色 */
    border-radius: 2px; /* 滚动条圆角 */
  }
  #source::-webkit-scrollbar-track {
    background-color: rgba(255, 255, 255, 0.1); /* 滚动条轨道颜色 */
  }
`;
  document.head.appendChild(style);
}

config.loading = function (res) {
  if (res.progress === 1) {
    const node = app.getObjectById(`daa63534-360f-482d-a2a2-77484f9a654d`);
    node.node.material.map.anisotropy = 16;
    node.node.material.map.needsUpdate = true;
    createDOM();

    app.camera.screenSpacePanning = true;
    app.CSS3DRenderer.domElement.style.display = 'none';

    app.getObjectById(`m0QykVHI-TUQl-40Nh-8sg2-ct1LqVrmqThd`).shadowIntensity = 0.6;

    app.on(`clickSelected`, res => {
      console.log(111, res);
      if (res && res.object) {
        console.log(res);
        // app.industrialModelController.attach(res.object);
      }
    });
  }
};

const app = new App(container, config);
console.log(app);

app.renderer.setClearColor(0xe8e8e8);
app.scene.add(new THREE.AxesHelper(10000));

// app.industrialModelInputManager.enabled = false;
app.transform.mainControls.enabled = false;

window.setControl = index => {
  const id = index === 0 ? '组' : '组1';
  app.transform.attach(app.getObjectById(id));
  app.helperManager.setupBoxHelpers(app.getObjectById(id).node);
};

const config1 = {
  id: '产线',
  index: '产线',
  name: '产线',
  type: 'industrialGroup',
  position: [0, 0, 0],
  scale: [1, 1, 1],
  rotation: [0, 0, 0],
  children: [
    {
      id: '产线-外壳-143',
      index: '外壳-143',
      name: '外壳-143',
      title: '外壳',
      img: 'version-test/assets/publicResource/publicModel/modelImage/2126/1754173a-ae6f-4655-b1a4-b1b63468d2c7.png',
      path: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/f6c3b338-b3b8-4877-9357-9cceacf5477e.glb',
      type: 'industrialModel',
      loaded: true,
      objId: 1419,
      showSubComponent: false,
      visible: true,
      position: [47.17831214039191, 5.281396140363773e-7, -9.406754207886724],
      scale: [1, 1, 1],
      rotation: [0, 0, 0],
      url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/f6c3b338-b3b8-4877-9357-9cceacf5477e.glb',
      moveType: 0,
      useInstance: true
    },
    // {
    //   id: '产线-外壳-143',
    //   index: '产线-外壳-143',
    //   name: '产线-外壳-143',
    //   title: '产线-外壳-143',
    //   img: 'version-test/assets/publicResource/publicModel/modelImage/2126/1ad192c4-caec-46a6-937e-0e901c6ecd71.jpeg',
    //   path: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/f6c3b338-b3b8-4877-9357-9cceacf5477e.glb',
    //   type: 'industrialModel',
    //   loaded: true,
    //   objId: 1074,
    //   showSubComponent: false,
    //   visible: true,
    //   position: [-19.157754322955624, 1.510858681407798e-12, 0.4993870686051636],
    //   scale: [1, 1, 1],
    //   rotation: [0, 0, 0],
    //   url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb',
    //   moveType: 1,
    //   useInstance: true
    // },
    // {
    //   id: '产线-外壳-1431',
    //   index: '产线-外壳-143',
    //   name: '产线-外壳-143',
    //   title: '产线-外壳-143',
    //   img: 'version-test/assets/publicResource/publicModel/modelImage/2126/1ad192c4-caec-46a6-937e-0e901c6ecd71.jpeg',
    //   path: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb',
    //   type: 'industrialModel',
    //   loaded: true,
    //   objId: 1074,
    //   showSubComponent: false,
    //   visible: true,
    //   position: [-29.157754322955624, 1.510858681407798e-12, 0.4993870686051636],
    //   scale: [1, 1, 1],
    //   rotation: [0, 0, 0],
    //   url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb',
    //   moveType: 1,
    //   useInstance: true
    // },
    {
      id: '产线-皮带线侧边桌',
      index: '皮带线侧边桌',
      name: '皮带线侧边桌',
      title: '皮带线侧边桌',
      img: 'version-test/assets/publicResource/publicModel/modelImage/2126/1ad192c4-caec-46a6-937e-0e901c6ecd71.jpeg',
      path: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb',
      type: 'industrialModel',
      loaded: true,
      objId: 1074,
      showSubComponent: false,
      visible: true,
      position: [-9.157754322955624, 1.510858681407798e-12, 0.4993870686051636],
      scale: [1, 1, 1],
      rotation: [0, 0, 0],
      url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/3c839992-d14e-4d30-b184-1811ce3e2908.glb',
      moveType: 0,
      useInstance: true
    }
  ]
};

window.addFun = () => {
  app.create(config1);
};

// app.create(config1);
