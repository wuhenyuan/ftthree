/*
 * @Author: error: error: git config user.name & please set dead value or install git && error: git config user.email & please set dead value or install git & please set dead value or install git
 * @Date: 2024-02-18 10:51:41
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-20 15:49:53
 * @FilePath: \ftthree\test\initScene1.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
// eslint-disable-next-line import/no-unresolved
import Stats from 'three/addons/libs/stats.module';
// eslint-disable-next-line import/no-unresolved
import App from '../src/App/App';
import { ObjectUtils } from '../src/utils';
import config from './config/csmConfig';
import { MeshStandardMaterial, AmbientLight, PointLight, AnimationMixer } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader';
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader';
// import config from './config';
// import bloomConfig from './bloomConfig';
// import MergeHelper from '../src/simplify/MergeHelper';
// import InstantiateHelper from '../src/simplify/InstantiateHelper';
// import SimplifyUtils from '../src/utils/SimplifyUtils';

const container = document.querySelector('#app');
const stats = new Stats();
stats.domElement.style.position = 'absolute';
stats.domElement.style.top = '0px';
container.appendChild(stats.domElement);

const app = new App(container, config);

const update = () => {
  stats.update();
};
app.animationManager.regist(`111stats`, update);

app.camera.position = [-756.6972129922343, 476.5921116086616, 1.2564983764455482];
app.camera.target = [-42.0532081840795, -1.537961098290139e-14, -6.6835901853671515];
console.log(app);

window.ftApp = app;

const guiConfig = {
  isUseCSM: false, // 全球风速 0-50
  fade: true, // 全球风向 0-360度
  lightMargin: 100, // 天气选择 snow/rain/null

  // 下雨相关设置
  lightNear: 1, // 雨量大小 0-10
  lightFar: 5000, // 积雨大小 0-1
  shadowFar: 1000, // 闪电频率 0-1

  // 下雪相关设置
  lambda: 0.1, // 雪量大小 0-10
  isHelper: false
};

const gui = new dat.GUI({});
gui
  .add(guiConfig, 'isUseCSM')
  .name('csm')
  .onChange(value => {
    light.isUseCSM = value;
  });

gui
  .add(guiConfig, 'fade')
  .name('fade')
  .onChange(value => {
    light.fade = value;
  });

gui
  .add(guiConfig, 'lightMargin', 0, 1000)
  .name('lightMargin')
  .onChange(value => {
    light.lightMargin = value;
  });

gui
  .add(guiConfig, 'lightFar', 0, 5000)
  .name('lightFar')
  .onChange(value => {
    light.lightFar = value;
  });

gui
  .add(guiConfig, 'shadowFar', 0, 2000)
  .name('shadowFar')
  .onChange(value => {
    light.shadowFar = value;
  });

gui
  .add(guiConfig, 'lambda', 0, 1)
  .name('lambda')
  .onChange(value => {
    light.lambda = value;
  });

gui
  .add(guiConfig, 'isHelper')
  .name('isHelper')
  .onChange(value => {
    light.isHelper = value;
  });

const options = {
  icon: 'icon-link',
  img: 'version-test/assets/publicResource/publicModel/modelImage/19/SM_JZ_53.png',
  type: 'model',
  options: {
    scaleLock: true,
    isLock: false,
    visible: true,
    renderOrder: 0,
    isBloom: false,
    isAO: true,
    disableBloomOcclusion: false,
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
    children: [],
    position: [0, 0, 0],
    opacity: 1,
    uvMap: [],
    scale: [100, 100, 100],
    rotation: [0, 0, 0],
    envmapUrl: [],
    isFloorCutting: false,
    floors: [],
    displayMode: '1',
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
    rulerHelper: {
      enable: false,
      lineColor: 'rgb(255, 255, 255)',
      textColor: 'rgb(255, 255, 255)',
      fontSize: 1,
      fontHeight: 0.5,
      subLineLength: 1,
      faceCamera: false
    },
    index: '1',
    url: 'version-test/4db019c0-a3d2-4bcb-98e8-2541e30b5e60.zip'
  },
  id: '1',
  index: '1',
  name: '1',
  title: '居民楼47',
  path: 'version-test/4db019c0-a3d2-4bcb-98e8-2541e30b5e60.zip',
  loaded: false,
  objId: 342189,
  scaleLock: true,
  isLock: false,
  visible: true,
  renderOrder: 0,
  isBloom: false,
  isAO: true,
  disableBloomOcclusion: false,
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
  children: [],
  opacity: 1,
  uvMap: [],
  scale: [100, 100, 100],
  rotation: [0, 90, 0],
  position: [0, 40, 0],
  envmapUrl: [],
  isFloorCutting: false,
  floors: [],
  displayMode: '1',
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
  rulerHelper: {
    enable: false,
    lineColor: 'rgb(255, 255, 255)',
    textColor: 'rgb(255, 255, 255)',
    fontSize: 1,
    fontHeight: 0.5,
    subLineLength: 1,
    faceCamera: false
  },
  url: 'http://10.0.3.243:60034/version-test/4db019c0-a3d2-4bcb-98e8-2541e30b5e60.zip',
  style: {
    background: 'http://10.0.3.243:60034/version-test/4db019c0-a3d2-4bcb-98e8-2541e30b5e60.zip'
  }
};

options.complete = () => {
  console.log('loading 1 compelte');
  // app.getObjectById('1').node;
  app.getObjectById('1').focus();
  const mesh = app.getObjectById('1').node.children[0].children[0];
  // mesh.setScalar(100);
  // mesh.position.x = 300;
  const material = new MeshStandardMaterial({ color: '#ffffff' });
  const materials = mesh.material;
  materials.forEach(ml => {
    // ml.map = null;
    // ml.color.set(255, 255, 255);
    ml.needsUpdate = true;
  });
  // mesh.material = material;
};

app.create(options);

const loadChessGLB = async () => {
  const loader = new GLTFLoader().setPath('test/glb/');
  const gltf = await loader.loadAsync('chess_polycam_glb.glb');
  const { scene: chessScene, animations } = gltf;
  chessScene.position.set(0, 0, 0);
  chessScene.scale.set(1000, 1000, 1000);
  app.scene.add(chessScene);
  if (animations?.length) {
    const mixer = new AnimationMixer(chessScene);
    animations.forEach(clip => mixer.clipAction(clip).play());
    app.animationManager.regist('chess_glb_mixer', () => mixer.update(app.clock.delta));
  }
  // app.focus(chessScene);
};

const ambientLight = new AmbientLight(0xffffff);
app.scene.add(ambientLight);

// const pointLight = new PointLight(0xffffff, 15);
// app.scene.add(pointLight);

const loadMale02 = () => {
  const onProgress = xhr => {
    if (xhr.lengthComputable) {
      const percentComplete = (xhr.loaded / xhr.total) * 100;
      console.log(`${percentComplete.toFixed(2)}% downloaded`);
    }
  };

  new MTLLoader().setPath('test/obj/male02/').load('male02.mtl', materials => {
    materials.preload();

    new OBJLoader()
      .setMaterials(materials)
      .setPath('test/obj/male02/')
      .load(
        'male02.obj',
        object => {
          object.position.y = -0.95;
          // object.scale.setScalar(0.01);
          object.position.x = 20;
          app.scene.add(object);
        },
        onProgress
      );
  });
};

const loadMale02Zip = async () => {
  try {
    const { scene: objScene } = await app.loader.load('test/obj/male02.zip');
    objScene.position.set(-20, 0, 0);
    // objScene.scale.setScalar(0.01);
    app.scene.add(objScene);
  } catch (error) {
    console.error('Failed to load male02.zip', error);
  }
};

const loadbugatti = () => {
  const onProgress = xhr => {
    if (xhr.lengthComputable) {
      const percentComplete = (xhr.loaded / xhr.total) * 100;
      console.log(`${percentComplete.toFixed(2)}% downloaded`);
    }
  };

  new MTLLoader().setPath('test/obj/bugatti/').load('bugatti.mtl', materials => {
    materials.preload();

    new OBJLoader()
      .setMaterials(materials)
      .setPath('test/obj/bugatti/')
      .load(
        'bugatti.obj',
        object => {
          object.position.y = -0.95;
          // object.scale.setScalar(0.01);
          // object.scale.setScalar(100);
          object.position.x = 20;
          app.scene.add(object);
        },
        onProgress
      );
  });
};

const loadbugattiZip = async () => {
  try {
    const { scene: objScene } = await app.loader.load('test/obj/bugatti.zip');
    objScene.position.set(-20, 0, 0);
    // objScene.scale.setScalar(0.01);
    app.scene.add(objScene);
  } catch (error) {
    console.error('Failed to load male02.zip', error);
  }
};

const loadLiberty = () => {
  const onProgress = xhr => {
    if (xhr.lengthComputable) {
      const percentComplete = (xhr.loaded / xhr.total) * 100;
      console.log(`${percentComplete.toFixed(2)}% downloaded`);
    }
  };

  new MTLLoader().setPath('test/obj/LibertyStatue2/').load('LibertStatue.mtl', materials => {
    materials.preload();

    new OBJLoader()
      .setMaterials(materials)
      .setPath('test/obj/LibertyStatue2/')
      .load(
        'LibertStatue.obj',
        object => {
          // object.scale.setScalar(100);
          object.position.y = -1.5;
          // object.scale.setScalar(0.01);
          object.position.x = 0;
          app.scene.add(object);
        },
        onProgress
      );
  });
};

const loadLibertyZip = async () => {
  try {
    const { scene: objScene } = await app.loader.load('test/obj/LibertyStatue.zip');
    objScene.position.set(-20, 0, 0);
    objScene.scale.setScalar(100);
    // objScene.scale.setScalar(0.01);
    app.scene.add(objScene);
  } catch (error) {
    console.error('Failed to load male02.zip', error);
  }
};

loadChessGLB();
// loadMale02();
// loadMale02Zip();
// loadLiberty();
// loadLibertyZip();
// loadbugatti();
// loadbugattiZip();
