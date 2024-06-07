/*
 * @Author: error: error: git config user.name & please set dead value or install git && error: git config user.email & please set dead value or install git & please set dead value or install git
 * @Date: 2024-02-18 10:51:41
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-20 15:49:53
 * @FilePath: \ftthree\test\initScene1.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
// eslint-disable-next-line import/no-unresolved
import App from '../src/App/App';

const container = document.querySelector('#app');

const config = {
  environment: {
    renderer: {
      exposure: 0.8,
      clearColor: 0x000000,
      toneMapping: 'Linear',
      shadowEnabled: true,
      outputColorSpace: 'srgb-linear'
    },
    background: {
      type: 'image',
      value: 'http://10.0.3.243:60034/version-test/assets/scene/skyBox/lightsky.jpg'
    },
    envMap: {
      type: 'hdr', // neutral || exr || hdr || png ||jpg || jpeg || none
      path: 'http://10.0.3.243:60034/version-test/scene/11797/49971791-5ce5-49db-a4b2-78bac853fe60.hdr'
    },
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
        intensity: 0.2,
        name: '主光源',
        color: 'rgba(255,255,255,1)',
        id: 123123123,
        visible: true
      },
      {
        type: 'spotLight',
        name: '灯光2',
        intensity: 10,
        visible: true,
        isHelper: true,
        id: 1111111,
        distance: 10,
        penumbra: 0.1,
        decay: 2,
        bias: -0.000125,
        focus: 1,
        normalbias: 0,
        color: 'rgba(255,255,255,1)',
        mapSize: [2048, 2048],
        position: [0, 10, 0],
        isCastShadow: true
      },
      {
        type: 'pointLight',
        name: '灯光1',
        intensity: 1,
        visible: true,
        isHelper: true,
        id: 33333333,
        color: 'rgba(255,255,0,1)',
        mapSize: [2048, 2048],
        position: [145.43278673711075, 50, 184.54000544282252],
        distance: 10,
        bias: -0.000125,
        focus: 1,
        normalbias: 0,
        isCastShadow: true,
        decay: 1
      }
    ],
    postprocessing: {
      postEffect: {
        // If enable post effects.
        enable: true, // Configuration about bloom post effect
        bloom: {
          // If enable bloom
          enable: true, // Intensity of bloom
          strength: 1,
          radius: 0.5,
          threshold: 0.0
        }, // Configuration about screen space ambient occulusion
        globalBloom: {
          enable: false,
          strength: 1,
          radius: 1,
          threshold: 0.1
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
          enable: true,
          opacity: 0.3,
          thickness: 0.1,
          maxDistance: 10
        },
        ssao: {
          enable: true,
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
          enable: true
        },
        fxaa: {
          enable: false,
          samples: 16,
          minEdgeThreshold: 0.1,
          maxEdgeThreshold: 1,
          subpixelQuality: 1
        },
        msaa: {
          enable: true,
          samples: 8
        },
        outline: {
          enable: false,
          strength: 10,
          pulsePeriod: 0,
          visColor: 0xff9600,
          hidColor: 0x2b0d00
        },
        flow: {
          enable: true,
          intensity: 1,
          color: 0x3e706a,
          position: [0, 0, 0]
        }
      }
    }
  },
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
      objId: 48386,
      coordType: 0,
      scaleLock: false,
      isLock: false,
      visible: true,
      renderOrder: 0,
      isBloom: false,
      modelCenterType: 'default',
      animation: false,
      isRotate: false,
      pathAnimation: false,
      isLoop: false,
      pathIndex: '',
      animationSpeed: 1,
      loopMode: 'round',
      delayPlayTime: 0,
      castShadow: true,
      receiveShadow: true,
      children: [
        {
          name: 'pPlane1',
          zIndex: 1,
          isLock: false,
          type: 'Mesh',
          visible: true,
          castShadow: true,
          receiveShadow: true,
          renderOrder: 0,
          index: '1OaW6t4t-O0Md-4JJH-8rsb-fe9PX3fm7blf',
          id: '1OaW6t4t-O0Md-4JJH-8rsb-fe9PX3fm7blf',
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
            fog: true,
            envMapIntensity: 1,
            transparent: false,
            opacity: 1,
            roughness: 1,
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
            textureType: 'bumpMap',
            reflectType: 'environment',
            ScreenSpaceReflection: false,
            repeatType: 'RepeatWrapping',
            envMap: [],
            xMapAnimationFactor: 0,
            yMapAnimationFactor: 0,
            wrapS: 'repeat',
            wrapT: 'repeat',
            mapRepeatX: 1,
            mapRepeatY: 1,
            mapOffsetX: 0,
            mapOffsetY: 0,
            mapRotation: 0
          },
          styleType: 'Standard',
          glow: true,
          disableSSR: true,
          flow: true
        }
      ],
      position: [0, 0, 0],
      opacity: 1,
      uvMap: [],
      scale: [1, 1, 1],
      rotation: [0, 0, 0],
      envmapUrl: [],
      isFloorCutting: false,
      floors: [],
      displayMode: '网格地面1',
      hoverShow: false,
      hoverMode: {
        outlineShow: true,
        outlineIntensity: 1,
        outlineColor: 'rgba(255, 255, 255, 1)'
      },
      url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/24/ground.glb'
    }
    // {
    //   icon: 'icon-link',
    //   img: 'version-test/assets/publicResource/publicModel/modelImage/24/ground.png',
    //   type: 'model',
    //   id: '网格地面1',
    //   index: '网格地面1',
    //   name: '山体',
    //   title: '网格地面1',
    //   path: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/24/ground.glb',
    //   loaded: true,
    //   objId: 48386,
    //   coordType: 0,
    //   scaleLock: false,
    //   isLock: false,
    //   visible: true,
    //   renderOrder: 0,
    //   isBloom: false,
    //   modelCenterType: 'default',
    //   animation: false,
    //   isRotate: false,
    //   pathAnimation: false,
    //   isLoop: false,
    //   pathIndex: '',
    //   animationSpeed: 1,
    //   loopMode: 'round',
    //   delayPlayTime: 0,
    //   castShadow: true,
    //   receiveShadow: true,
    //   children: [
    //     {
    //       name: 'pPlane1',
    //       zIndex: 1,
    //       isLock: false,
    //       type: 'Mesh',
    //       visible: true,
    //       castShadow: true,
    //       receiveShadow: true,
    //       renderOrder: 0,
    //       index: '1OaW6t4t-O0Md-4JJH-8rsb-fe9PX3fm7blf',
    //       id: '1OaW6t4t-O0Md-4JJH-8rsb-fe9PX3fm7blf',
    //       isReset: false,
    //       animation: false,
    //       isLoop: false,
    //       position: [0, 0, 0],
    //       rotation: [0, 0, 0],
    //       scale: [0.009999999776482582, 0.009999999776482582, 0.009999999776482582],
    //       material: 'lambert2',
    //       children: [],
    //       style: {
    //         0: 'n',
    //         1: 'o',
    //         2: 'r',
    //         3: 'm',
    //         4: 'a',
    //         5: 'l',
    //         map: 'default',
    //         name: 'lambert2',
    //         polygonOffsetFactor: 0,
    //         polygonOffsetUnits: 0,
    //         metalness: 0,
    //         side: 'front',
    //         fog: true,
    //         envMapIntensity: 1,
    //         transparent: false,
    //         opacity: 1,
    //         roughness: 1,
    //         aoMapIntensity: 1,
    //         emissiveIntensity: 1,
    //         color: '#ffffff',
    //         depthType: 'normal',
    //         depthWrite: true,
    //         depthTest: true,
    //         mapIntensity: 1,
    //         materialType: 'MeshStandardMaterial',
    //         alpha: 1,
    //         emissive: '#000000',
    //         textureType: 'bumpMap',
    //         reflectType: 'environment',
    //         ScreenSpaceReflection: false,
    //         repeatType: 'RepeatWrapping',
    //         envMap: [],
    //         xMapAnimationFactor: 0,
    //         yMapAnimationFactor: 0,
    //         wrapS: 'repeat',
    //         wrapT: 'repeat',
    //         mapRepeatX: 1,
    //         mapRepeatY: 1,
    //         mapOffsetX: 0,
    //         mapOffsetY: 0,
    //         mapRotation: 0
    //       },
    //       styleType: 'Standard',
    //       glow: true,
    //       flow:true,
    //     }
    //   ],
    //   position: [0, 0, 0],
    //   opacity: 1,
    //   uvMap: [],
    //   scale: [10, 10, 10],
    //   rotation: [0, 0, 0],
    //   envmapUrl: [],
    //   isFloorCutting: false,
    //   floors: [],
    //   displayMode: '网格地面1',
    //   hoverShow: false,
    //   hoverMode: {
    //     outlineShow: true,
    //     outlineIntensity: 1,
    //     outlineColor: 'rgba(255, 255, 255, 1)'
    //   },
    //   url: 'http://10.0.3.243:60034/version-test/scene/12455/512e89b2-e148-4017-aa20-44c71299ee2d.glb'
    // },
    // {
    //   url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/7/SM_car_28.glb',
    //   position: [145.43278673711075, 0, 184.54000544282252],
    //   rotation: [0, 45, 0],
    //   scale: [1, 1, 1],
    //   renderOrder: 1,
    //   castShadow: false,
    //   receiveShadow: false,
    //   visible: true,
    //   type: 'model',
    //   name: '公交车1',
    //   id: 0,
    //   children: [
    //     {
    //       position: [0, 15, 0],
    //       rotation: [0, 0, 0],
    //       scale: [0.1, 0.1, 0.1],
    //       renderOrder: 10,
    //       castShadow: false,
    //       receiveShadow: false,
    //       visible: true,
    //       name: 'SM_car_28',
    //       id: 4,
    //       glow: true,
    //       style: {
    //         // map: null,
    //         // envMapIntensity: 1.234,
    //         // bumpScale: 4.321,
    //         // normalXScale: 0.2,
    //         // normalYScale: 0.25,
    //         // emissive: 'red',
    //         // emissiveIntensity: '1.11',
    //         // side: 'front',
    //         // fog: false,
    //         // mapRepeatX: '1.2',
    //         // mapRepeatY: '1.25',
    //         // mapWrapX: 'mirror'
    //       },
    //       styleType: 'Standard',
    //       flow:true,
    //     }
    //   ]
    // }
  ],
  icons: [
    {
      icon: 'icon-bar',
      img: 'version-test/assets/publicResource/publicIcon/3/point03.png',
      type: 'icon',
      id: '点3',
      index: '点3',
      name: '点3',
      title: '点3',
      path: 'version-test/assets/publicResource/publicIcon/3/point03.png',
      loaded: true,
      left: 818,
      top: 145,
      objId: 48390,
      showSubComponent: false,
      coordType: 0,
      action: 'none',
      scaleLock: false,
      isLock: false,
      visible: true,
      position: [-38.56, 0, -127.19],
      scale: [1, 1, 1],
      rotation: [0, 0, 0],
      isOriginalSize: false,
      iconSize: 'fix',
      followCamera: 'all',
      originPoint: 'center',
      mapboxShow: false,
      interAction: {
        type: 'popover',
        width: 212,
        height: 150,
        widthIcon: 10,
        heightIcon: 10,
        backgroundImage: 'version-test/assets/scene/icon/example_bg1.png',
        paddingX: 12,
        paddingTop: 16,
        paddingBottom: 38,
        closeIcon: 'version-test/assets/scene/icon/close.svg',
        topIcon: 4,
        rightIcon: 4,
        videoBoxShow: false,
        closeShow: false,
        fileType: 'mp4',
        src: '/frontopBI/media/monitor.856838cb.mp4',
        source: 'upload',
        link: '',
        mixBlendMode: 'normal',
        controls: true,
        autoplay: true,
        loop: true,
        muted: true,
        visible: true
      },
      statusIndex: 0,
      cameraAction: {
        position: [0, 1000, 1000],
        target: [0, 1000, 1000],
        flyTime: 1.5
      },
      hoverShow: false,
      hoverMode: {
        highLightUrl: '',
        fontSize: 5,
        fontFamily: 'Source Han Sans CN-Normal, Source Han Sans CN',
        color: 'rgba(255, 255, 255, 1)',
        textBackground: 'rgba(255, 255, 255, 0)',
        fontWeight: 'normal',
        fontStyle: 'normal'
      },
      activeShow: false,
      activeMode: {
        highLightUrl: '',
        fontSize: 5,
        fontFamily: 'Source Han Sans CN-Normal, Source Han Sans CN',
        color: 'rgba(255, 255, 255, 1)',
        textBackground: 'rgba(255, 255, 255, 0)',
        fontWeight: 'normal',
        fontStyle: 'normal'
      },
      content: '',
      fontSize: 5,
      fontFamily: 'Source Han Sans CN-Normal, Source Han Sans CN',
      color: 'rgba(255,255,255,1.00)',
      textBackground: 'rgba(255,255,255,0.00)',
      fontWeight: 'normal',
      fontStyle: 'normal',
      iconContentType: 'text',
      iconImg: '',
      innerIconSize: 4,
      innerIconColor: 'rgba(255, 255, 255, 1)',
      offsetX: 0,
      offsetY: 1.5,
      mapBoxShow: false,
      boxOffsetX: 0,
      boxOffsetY: 1.5,
      url: 'version-test/assets/publicResource/publicIcon/3/point03.png',
      displayMode: '点3',
      style: {
        background:
          'http://10.0.3.243:60034/version-test/assets/publicResource/publicIcon/3/point03.png',
        fontStyle: 'normal',
        fontWeight: 'normal',
        fontFamily: 'Source Han Sans CN-Normal, Source Han Sans CN',
        textBackground: 'rgba(255,255,255,0.00)',
        size: 5,
        color: 'rgba(255,255,255,1.00)',
        offsetX: 0,
        offsetY: 1.5,
        text: ''
      },
      sizeAttenuation: false,
      center: 'center'
    },
    {
      icon: 'icon-bar',
      img: 'version-test/assets/publicResource/publicIcon/3/point01.png',
      type: 'icon',
      id: '点1',
      index: '点1',
      name: '点1',
      title: '点1',
      path: 'version-test/assets/publicResource/publicIcon/3/point01.png',
      loaded: true,
      left: 1088,
      top: 92,
      objId: 48389,
      showSubComponent: false,
      coordType: 0,
      action: 'none',
      scaleLock: false,
      isLock: false,
      visible: true,
      position: [26.9, 0, -183.79],
      scale: [1, 1, 1],
      rotation: [0, 0, 0],
      isOriginalSize: false,
      iconSize: 'fix',
      followCamera: 'all',
      originPoint: 'center',
      mapboxShow: false,
      interAction: {
        type: 'popover',
        width: 212,
        height: 150,
        widthIcon: 10,
        heightIcon: 10,
        backgroundImage: 'version-test/assets/scene/icon/example_bg1.png',
        paddingX: 12,
        paddingTop: 16,
        paddingBottom: 38,
        closeIcon: 'version-test/assets/scene/icon/close.svg',
        topIcon: 4,
        rightIcon: 4,
        videoBoxShow: false,
        closeShow: false,
        fileType: 'mp4',
        src: '/frontopBI/media/monitor.856838cb.mp4',
        source: 'upload',
        link: '',
        mixBlendMode: 'normal',
        controls: true,
        autoplay: true,
        loop: true,
        muted: true,
        visible: true
      },
      statusIndex: 0,
      cameraAction: {
        position: [0, 1000, 1000],
        target: [0, 1000, 1000],
        flyTime: 1.5
      },
      hoverShow: false,
      hoverMode: {
        highLightUrl: '',
        fontSize: 5,
        fontFamily: 'Source Han Sans CN-Normal, Source Han Sans CN',
        color: 'rgba(255, 255, 255, 1)',
        textBackground: 'rgba(255, 255, 255, 0)',
        fontWeight: 'normal',
        fontStyle: 'normal'
      },
      activeShow: false,
      activeMode: {
        highLightUrl: '',
        fontSize: 5,
        fontFamily: 'Source Han Sans CN-Normal, Source Han Sans CN',
        color: 'rgba(255, 255, 255, 1)',
        textBackground: 'rgba(255, 255, 255, 0)',
        fontWeight: 'normal',
        fontStyle: 'normal'
      },
      content: '',
      fontSize: 5,
      fontFamily: 'Source Han Sans CN-Normal, Source Han Sans CN',
      color: 'rgba(255,255,255,1.00)',
      textBackground: 'rgba(255,255,255,0.00)',
      fontWeight: 'normal',
      fontStyle: 'normal',
      iconContentType: 'text',
      iconImg: '',
      innerIconSize: 4,
      innerIconColor: 'rgba(255, 255, 255, 1)',
      offsetX: 0,
      offsetY: 1.5,
      mapBoxShow: false,
      boxOffsetX: 0,
      boxOffsetY: 1.5,
      url: 'version-test/assets/publicResource/publicIcon/3/point01.png',
      displayMode: '点1',
      style: {
        background:
          'http://10.0.3.243:60034/version-test/assets/publicResource/publicIcon/3/point01.png',
        fontStyle: 'normal',
        fontWeight: 'normal',
        fontFamily: 'Source Han Sans CN-Normal, Source Han Sans CN',
        textBackground: 'rgba(255,255,255,0.00)',
        size: 5,
        color: 'rgba(255,255,255,1.00)',
        offsetX: 0,
        offsetY: 1.5,
        text: ''
      },
      sizeAttenuation: false,
      center: 'center'
    }
  ],
  layers: [],
  effects: [
    {
      id: '围墙',
      type: 'repeatWall',
      index: '围墙',
      name: '围墙',
      title: '围墙',
      img: 'version-test/assets/scene/cover/repeatWall.png',
      loaded: true,

      height: 20,
      facePosition: 1,
      faceColor: 'rgba(255,255,255,1)',
      faceType: 'version-test/assets/scene/faceArea/gradient01.jpg',
      faceMap: 'http://10.0.3.243:60034/version-test/assets/scene/fillArea/gradient01.jpg',
      faceAlphaMap: 'http://10.0.3.243:60034/version-test/assets/scene/fillArea/gradient01.jpg',
      faceRepeat: 1,
      isClosure: false,
      faceOpacity: 0.5,
      mapType: 'version-test/assets/scene/repeatWall/arrow01.jpg',
      glow: true,
      alphaMap: 'http://10.0.3.243:60034/version-test/assets/scene/repeatWall/gradient01.jpg',
      map: 'http://10.0.3.243:60034/version-test/assets/scene/repeatWall/arrow01.jpg',
      direction: 2,
      path: [-78.8, 0, -82.6, 13.04, 0, 112.8, 73.49, 0, 82.15, -1.8, 0, -103.31, -78.8, 0, -82.6],
      color: 'rgba(20,209,245,1)',
      speed: 0.5,
      polygonOffset: 0,
      key: '围墙',
      isLock: false,
      visible: true,
      paintStatus: true,
      position: [-176.90512831795326, 0.01, 57.887802282600326],

      objId: 44604,
      showSubComponent: false
    }
  ],
  group: [],
  attribution: false
};

const app = new App(container, config);

console.log(app);

window.ftApp = app;

// 材质库
const materialData = {
  index: '瓷砖地板',
  url: 'http://10.0.3.243:60034/version-test/scene/12641/676758ba-7389-48be-8685-33f1e440d10d.glb'
};
app.create({
  ...materialData,
  type: 'material',
  name: materialData.index,
  id: materialData.index,
  visible: true
});

// setTimeout(()=>{
//   app.helperManager.setupBoxHelpers(app.getObjectById('企事业单位01').node);
// },5000)
