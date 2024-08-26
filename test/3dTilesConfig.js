export default {
  environment: {
    publishQuality: {
      // 发布质量
      type: 'medium', // custom,medium,high,low,original
      resolution: 'original', // 'original', 'high', 'medium' 'low'
      effect: 'none', // 'original', 'none'
      shadow: 'medium', // 'original', 'high','medium'  'low' 'none'
      texture: 'medium' // 'original','high', 'medium'  'low'
    },
    performance: {
      type: 'instance',
      num: 5
    },
    lightIconVisible: true,
    background: {
      type: 'color',
      // value:
      //   'http://10.0.3.243:60034/version-test/scene/13325/2e72a2ab-df9b-4dd6-98af-5230b5549c30.png',
      backgroundRotationY: 0
    },
    lights: [
      {
        index: '4dd07431-99e4-4dd8-9393-073c52705685',
        tabsName: '灯光1',
        show: true,
        type: 'directionalLight',
        intensity: 1,
        color: 'rgba(255,255,255,1.00)',
        skyColor: 'rgba(255,255,255,1)',
        groundColor: 'rgba(255,255,255,1)',
        distance: 3000,
        rotateY: -45,
        rotateX: -45,
        angle: 60,
        position: [-1500, 2121.320343559643, 1500],
        shadowArea: 100,
        target: [0, 0, 0],
        isFllowCamera: false,
        isCastShadow: true,
        bias: -0.0001,
        mapSize: [2048, 2048],
        radius: 100,
        focus: 1,
        isHelper: false,
        specular: 'rgba(255,255,255,1.00)',
        id: '4dd07431-99e4-4dd8-9393-073c52705685',
        visible: true,
        scope: 100,
        castShadow: true,
        camera: {
          near: 1,
          far: 6000
        }
      },
      {
        id: '43635eb4-3d1e-4023-8ab3-8a32f6dacdd1',
        type: 'ambientLight',
        visible: true,
        intensity: 0.1,
        color: 'rgba(255,255,255,1.00)'
      }
    ],
    fog: {
      enable: false,
      color: 'rgba(210,210,210,1)',
      near: 1,
      far: 10000,
      disabledHeight: true,
      fogBottom: 0,
      fogTop: 3000,
      isDefault: true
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
      exposure: 1,
      outputEncoding: 3001,
      outputColorSpace: 'srgb'
    },
    postProcessing: {
      enabled: true,
      ssrEnabled: false,
      ssrOpacity: 0.8,
      ssrDistance: 0,
      ssrThickness: 0,
      gtaoEnabled: false,
      gtaoRadius: 0.25,
      gtaoIntensity: 1,
      dofEnabled: false,
      dofFocus: 50,
      dofAperture: 0.025,
      dofMaxblur: 0.01,
      unrealBloomEnabled: false,
      bloomStrength: 0.6,
      bloomRadius: 0.7,
      bloomThreshold: 0.7,
      globalUnrealBloomEnabled: false,
      globalBloomStrength: 0.3,
      globalBloomRadius: 0.7,
      globalBloomThreshold: 0.7,
      colorCorrectEnabled: false,
      colorExposure: 0,
      colorBrightness: 0,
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
      flowColor: 'rgba(255,255,255,1.00)',
      flowPosition: [0, 0, 0],
      flowSpeed: 0.5,
      flowMaxRadius: 5000,
      outlineEnabled: false,
      gammaEnabled: false
    },
    spaceEffect: [],
    camera: {
      autoRotate: false,
      fov: 45,
      distanceMin: 1,
      distanceMax: 3000,
      viewDistanceMin: 1,
      viewDistanceMax: 5000,
      inclinationAngleMin: -90,
      inclinationAngleMax: 90,
      rotationAngleLimited: false,
      rotationAngleMin: -180,
      rotationAngleMax: 180,
      positionCenter: [0, 0, 0],
      positionMin: [-1000, -1000, -1000],
      positionMax: [1000, 1000, 1000],
      position: [[450, 465, 410]],
      target: [[0, 0, 0]],
      flyTime: [1.5],
      flyInterval: 0,
      dollySpeed: 0.5,
      truckSpeed: 1,
      polarRotateSpeed: 1,
      azimuthRotateSpeed: 1,
      dampingFactor: 0.5,
      draggingDampingFactor: 0.25
    },
    envMap: {
      type: 'hdr', //  neutral || exr || hdr || png ||jpg || jpeg || none
      path: 'http://10.0.3.243:60034/version-test/scene/13325/baae6855-9fb0-4fc8-b420-ac15d818e6f4.hdr',
      environmentIntensity: 0.5,
      environmentRotationY: 0
    },
    postprocessing: {
      postEffect: {
        enable: true,
        ssr: {
          enable: false,
          opacity: 0.8,
          maxDistance: 0,
          thickness: 0
        },
        ssao: {
          enable: false,
          radius: 1,
          intensity: 0,
          samples: 0
        },
        gtao: {
          enable: false,
          radius: 0.25,
          intensity: 1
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
          enable: false,
          strength: 0.3,
          radius: 0.7,
          threshold: 0.7
        },
        colorCorrect: {
          enable: false,
          exposure: 0,
          brightness: 0,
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
          color: 'rgba(255,255,255,1.00)',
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
  models: [],
  tileSets: [
    // {
    //   index: "倾斜摄影",
    //   type: "tileSet",
    //   visible: true,
    //   name:"倾斜摄影",
    //   id:"倾斜摄影",
    //   url: "https://easyv.assets.dtstack.com/components/static-image/obliquePhotography/dayanta2/tileset.json",
    //   size: 1,
    //   position: [
    //       0,
    //       50,
    //       0
    //   ],
    //   errorTarget: 10
    // }
  ],
  icons: [],
  layers: [],
  effects: [],
  group: [],
  publicPath: 'http://10.0.3.243:60034/',
  sceneVersionId: 4
};
