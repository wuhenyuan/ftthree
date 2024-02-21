import {
  Group,
  TextureLoader,
  Object3D,
  SphereGeometry
} from 'three';
import { Lensflare, LensflareElement } from 'three/examples/jsm/objects/Lensflare';
import AmbientLightNode from '../Object/Light/AmbientLightNode';
import HemisphereLightNode from '../Object/Light/HemisphereLightNode';
import PointLightNode from '../Object/Light/PointLightNode';
import SpotLightNode from '../Object/Light/SpotLightNode';
import DirectionalLightNode from '../Object/Light/DirectionalLightNode';
import { castShadow, shadowCastingLightsFirst } from '../Object/Light/LightUtils';
import LightHash from '../Object/Light/LightHash';
import mathTool from '../Utils/MathTool';
import lensflare0 from '../assets/lensflare/lensflare0.png';
import lensflare3 from '../assets/lensflare/lensflare3.png';

// import { VolumeLight, VolumeLightRenderer } from '../light/index';

/**
 * 环境光	均匀照亮整个场景
 * 半球光	天空颜色和地板颜色之间的渐变光，照亮整个场景
 * 定向光	相互平行的太阳光线，无论位置如何，都具有无限范围
 * 点光源	无限小灯笼，从其位置向各个方向照明
 * 聚光灯	手电筒，锥形从亮到暗
 * 矩形区域光	摄影棚灯
 * 性能成本  AmbientLight < HemisphereLight < DirectionalLight < PointLight < SpotLight < RectAreaLight
 */
class LightManager {
  /**
   * @param app
   * @description 光源调节管理
   */
  constructor(app) {
    this.app = app;
    const { scene } = app;
    this.group = new Group();
    this.group.name = 'lightLayer';
    this.lensflare = this.addLensFlare(1);
    scene.add(this.group);
    this.version = 0;

    /**
     * @description 灯光数组
     */
    this.lights = []; // Data caches


    this.ambient = new Float32Array([0, 0, 0]);
    this.hemisphere = [];
    this.directional = [];
    this.directionalShadow = [];
    this.directionalShadowMap = [];
    this.directionalShadowDepthMap = [];
    this.directionalShadowMatrix = new Float32Array(0);
    this.point = [];
    this.pointShadow = [];
    this.pointShadowMap = [];
    this.pointShadowMatrix = new Float32Array(0);
    this.spot = [];
    this.spotShadow = [];
    this.spotShadowMap = [];
    this.spotShadowDepthMap = [];
    this.spotShadowMatrix = new Float32Array(0); // Status
    this.useAmbient = false;
    this.hemisNum = 0;
    this.directsNum = 0;
    this.pointsNum = 0;
    this.spotsNum = 0;
    this.directShadowNum = 0;
    this.pointShadowNum = 0;
    this.spotShadowNum = 0;
    this.totalNum = 0;
    this.shadowsNum = 0; // Hash
    this.hash = new LightHash();

    // 太阳光
    this.sunLight = [];
    this.sunHelper = [];
    this.shadowHelper = [];
    this.sunList = 0;
    this.sunlightDpi = [];
    this.pointLight = [];
  }

  begin() {
    this.totalNum = 0;
    this.shadowsNum = 0;
  }

  push(light) {
    this.lights[this.totalNum++] = light;
    if (castShadow(light)) {
      this.shadowsNum++;
    }
  }

  end(sceneData) {
    this.lights.length = this.totalNum;
    this.lights.sort(shadowCastingLightsFirst);
    this._setupCache(sceneData);
    this.hash.update(this);
    this.version++;
  }

  /**
   * @description 初始化灯光参数
   * @param {Array} lights - 灯光参数
   */
  initLights(lights) {
    for (let i = 0; i < lights.length; i++) {
      const light = lights[i];
      switch (light.type) {
        case 'ambientLight':
          this.addAmbientLight(light);
          break;
        case 'hemisphereLight':
        case 'hemiLight':
          this.addHemisphereLight(light);
          break;
        case 'spotLight':
          this.addSpotLight(light);
          break;
        case 'pointLight':
          this.addPointLight(light);
          break;
        case 'sunLight':
        case 'directionalLight':
          this.addSunLight(light);
          break;
        case 'lensFlare':
          this.lensflare = this.addLensFlare(light.size);
          this.lensFlareSW(light);
          break;
        case 'volumeLight':
          // this.addVolumeLight(light);
          break;
        default:
          break;
      }
    }
  }

  addLensFlare(size = 1) {
    const loader = new TextureLoader();
    const texture0 = loader.load(lensflare0);
    const texture1 = loader.load(lensflare3);
    // texture0.encoding = sRGBEncoding;
    // texture1.encoding = sRGBEncoding;
    const lensflare = new Lensflare();
    lensflare.addElement(new LensflareElement(texture0, 600 * size, 0));
    lensflare.addElement(new LensflareElement(texture1, 60 * size, 0.6));
    lensflare.addElement(new LensflareElement(texture1, 70 * size, 0.7));
    lensflare.addElement(new LensflareElement(texture1, 200 * size, 0.9));
    lensflare.addElement(new LensflareElement(texture1, 80 * size, 1));
    lensflare.position.set(0, 2000, 5000);
    return lensflare;
  }

  /**
   * @description 半球光  天空颜色和地板颜色之间的渐变光，照亮整个场景
   * @param {boolean} show - 是否显示
   * @param {string} skyColor - 天空颜色
   * @param {string} groundColor - 地板颜色
   * @param {number} intensity - 强度
   * @param {string} name - 强度
   */
  addHemisphereLight({
    skyColor,
    groundColor,
    intensity,
    isHelper = false,
    name = 'mainLight',
    show = true
  }) {
    const hemiLight = new HemisphereLightNode(
      skyColor || 0xffffff,
      groundColor || 0x888888,
      intensity || 0.2
    );
    hemiLight.isHelper = isHelper;
    hemiLight.show = show;
    if (name) hemiLight.name = name;
    // hemiLight.name = 'hemiLight';
    this.group.add(hemiLight);
  }

  /**
   * @description 环境光 	均匀照亮整个场景
   * @param {object} options -  环境光参数
   * @param {boolean} options.show - 是否开启
   * @param {number} options.intensity - 强度
   * @param {number} options.color - 环境光颜色
   * @param options.name
   * @param {string} options.tabsName - BI环境光名称
   */
  addAmbientLight({ show, intensity, color, name }) {
    const ambientLight = new AmbientLightNode(color); // soft white light
    ambientLight.intensity = intensity;
    if (show !== undefined) ambientLight.show = show;
    if (name) ambientLight.name = name;
    this.group.add(ambientLight);
    this.lights.push(ambientLight);
  }

  /**
   * @description 添加聚光灯  手电筒，锥形从亮到暗
   * @param {object} opts - 聚光灯
   * @param {string} opts.name - 灯名称
   * @param {string} opts.color - 颜色
   * @param {number} opts.intensity - 强度
   * @param {Array} opts.position - 位置
   * @param {boolean} opts.isCastShadow - 是否接受阴影
   * @param {number} opts.distance - 光线从亮到暗的范围
   * @param {boolean} opts.isHelper - 是否开启灯光辅助
   * @param {number} opts.normalBias - 法线阴影偏移
   * @param {number} opts.bias - 阴影偏移
   * @param {Array} opts.target - 目标位置
   * @param {number} opts.mapSize - 阴影质量，默认4096
   * @param {number} opts.angle - 平面，光锥末端的宽度，以弧度为单位
   * @param {number} opts.radius - 阴影半径
   * @param {number} opts.focus -  -聚焦程度
   * @param opts.show
   * @param {number} opts.decay - 灯光衰减程度
   */
  addSpotLight({
    name,
    color,
    intensity,
    position,
    isCastShadow,
    distance,
    isHelper,
    normalBias,
    bias,
    angle,
    target,
    mapSize,
    radius,
    decay = 1,
    focus = 1,
    show
  }) {
    const spotLight = new SpotLightNode(color, intensity);
    spotLight.name = name;
    spotLight.position.set(...position);
    spotLight.angle = mathTool.utilsDegToRad(angle) || 0.68; // 光锥末端的宽度，以弧度为单位
    spotLight.penumbra = 0.62; // 光锥形状边缘的锐度，1 最锐利
    spotLight.decay = 1; // 光线在远处变暗的速度，通常设置为 1 让距离决定光线衰减
    spotLight.distance = distance; // 光线从亮到暗的范围
    spotLight.castShadow = isCastShadow;
    spotLight.show = show;
    spotLight.isHelper = isHelper;
    if (isCastShadow) {
      // eslint-disable-next-line no-param-reassign
      mapSize = this.getLightShadowMapSize(mapSize);
      spotLight.shadow.mapSize.width = mapSize[0] || 2048;
      spotLight.shadow.mapSize.height = mapSize[1] || 2048;
      spotLight.shadow.camera.far = distance || 8192;
      spotLight.shadow.camera.near = Math.max(1, spotLight.shadow.camera.far / 100000);
      spotLight.shadow.camera.updateProjectionMatrix();

      spotLight.shadow.focus = focus;
      // 为解决暗影问题 0.00 <---> 0.05 最好的区间
      spotLight.shadow.bias = bias || 0; // 平面
      spotLight.shadow.normalBias = normalBias || 0; // 圆形表面，缩小受影响的网格，使其不会在自身上投射阴影
      spotLight.shadow.radius = radius || 1;
      spotLight.shadow.decay = decay;
    }
    if (target) {
      // const { x: x1, y: y1, z: z1 } = target;
      const targetObject = new Object3D();
      targetObject.position.set(...target);
      this.group.add(targetObject);
      spotLight.target = targetObject;
    }
    this.group.add(spotLight);
    this.lights.push(spotLight);
  }

  /**
   * @description 获取BI mapSize
   * @param mapSize
   * @param {number|string|Array} opts.mapSize - 阴影质量
   */
  getLightShadowMapSize(mapSize) {
    if (typeof mapSize === 'string' && mapSize.includes(',')) {
      // eslint-disable-next-line no-param-reassign
      mapSize = mapSize.split(',').map(Number);
    } else if (typeof mapSize === 'number') {
      // eslint-disable-next-line no-param-reassign
      mapSize = [mapSize, mapSize];
    } else if (mapSize === undefined) {
      // eslint-disable-next-line no-param-reassign
      mapSize = [2048, 2048];
    }
    return mapSize;
  }

  /**
   * @description 添加点光源 无限小灯笼，从其位置向各个方向照明
   * @param {object} opts - 点光源参数
   * @param {string} opts.name - 灯名称
   * @param {string} opts.color - 颜色
   * @param {number} opts.intensity - 强度
   * @param {Array} opts.position - 位置
   * @param {boolean} opts.isCastShadow - 是否接受阴影
   * @param {number} opts.distance - 光线从亮到暗的范围
   * @param {boolean} opts.isHelper - 是否开启灯光辅助
   * @param {number|string|Array} opts.mapSize - 阴影质量
   * @param {number} opts.normalBias - 法线阴影偏移
   * @param {number} opts.bias - 阴影偏移
   * @param {number} opts.radius - 阴影半径
   * @param {boolean}opts.isFllowCamera - 是否跟随相机,默认为false
   * @param {boolean}opts.show - 是否显示
   */
  addPointLight({
    name,
    intensity,
    distance,
    color,
    position,
    isCastShadow,
    isHelper,
    mapSize,
    bias,
    normalBias,
    radius,
    isFllowCamera = false,
    show = true
  }) {
    const pointLight = new PointLightNode(color, intensity, distance);
    pointLight.name = name;
    pointLight.position.set(...position);
    pointLight.castShadow = isCastShadow;
    pointLight.show = show;
    if (isCastShadow) {
      // eslint-disable-next-line no-param-reassign
      mapSize = this.getLightShadowMapSize(mapSize);
      pointLight.shadow.mapSize.width = mapSize[0] || 2048;
      pointLight.shadow.mapSize.height = mapSize[1] || 2048;
      pointLight.shadow.camera.near = 60;
      pointLight.shadow.camera.far = distance || 8192;
      // 为解决暗影问题 0.00 <---> 0.05 最好的区间
      pointLight.shadow.bias = bias || 0; // 平面
      pointLight.shadow.normalBias = normalBias || 0; // 圆形表面，缩小受影响的网格，使其不会在自身上投射阴影
      pointLight.shadow.radius = radius || 1;
    }
    pointLight.isHelper = isHelper;
    this.group.add(pointLight);
    this.lights.push(pointLight);
    // 设置点光源跟随相机
    this.setPointLightFllowCamera(pointLight, isFllowCamera);
  }

  /**
   * @description 设置点光源跟随相机
   * @param {THREE.Light} light -点光源
   * @param {boolean} enabled - 是否跟随
   */
  setPointLightFllowCamera(light, enabled) {
    const anName = 'pointLight';
    this.app.animationManager.unload(anName.concat('Update_', '11'));
    this.app.animationManager.regist(anName.concat('Update_', '11'), this.update.bind(this));
    if (enabled) {
      const i = this.pointLight.indexOf(light);
      if (i === -1) this.pointLight.push(light);
    } else {
      const i = this.pointLight.indexOf(light);
      if (i > -1) this.pointLight.splice(i, 1);
    }
  }

  update() {
    for (let i = 0; i < this.pointLight.length; i++) {
      const pointLight = this.pointLight[i];
      pointLight.position.copy(this.app.camera.position);
      // pointLight.scale.copy(this.appcamera.scale);
    }
  }

  /**
   * @description 主光源
   * @param {number} param0 -主光源参数
   * @param {number}param0.name - 主光源名称
   * @param {number}param0.intensity -  -主光源强度
   * @param {number}param0.color - 主光源颜色
   * @param {number}param0.isCastShadow - 是否投射阴影
   * @param {number}param0.isHelper - 是否开启辅助线开关
   * @param {number}param0.near - 阴影近平面
   * @param {number}param0.far - 阴影远平面
   * @param {number}param0.bias - 主光源阴影偏移
   * @param {number}param0.definition - 主光源阴影清晰度  2048默认
   * @param {number}param0.scope - 主光源阴影范围 默认2048
   * @param {Array}param0.position - 主光源坐标数组
   * @param {Array} param0.target - 目标位置
   * @param {Array|string} param0.mapSize - 阴影贴图尺寸
   * @param {number} param0.radius - 阴影半径
   * @param {number} param0.focus - 阴影采样参数
   * @param {boolean} param0.show - 是否显示
   */
  addSunLight({
    name,
    intensity = 1,
    color = '#ffffff',
    isCastShadow,
    isHelper,
    near = 1,
    far = 2000,
    bias = 0,
    definition = 2048,
    scope = 2048,
    position = [],
    target,
    mapSize = 2048,
    radius = 2,
    focus = 1,
    show = true
  }) {
    this.sunLight[this.sunList] = new DirectionalLightNode(color || 0xffffff, intensity);
    this.sunLight[this.sunList].name = name;
    this.sunLight[this.sunList].position.set(...position);
    this.sunLight[this.sunList].castShadow = isCastShadow || false;
    // eslint-disable-next-line no-param-reassign
    mapSize = this.getLightShadowMapSize(mapSize);
    this.sunLight[this.sunList].shadow.mapSize.width = mapSize ? mapSize[0] : definition || 2048;
    this.sunLight[this.sunList].shadow.mapSize.height = mapSize ? mapSize[1] : definition || 2048;
    this.sunLight[this.sunList].shadow.camera.near = near || 1;
    this.sunLight[this.sunList].shadow.camera.far = far || 2000;
    this.sunLight[this.sunList].shadow.bias = bias || -0.000125; // 阴影偏移
    const d = scope || 2048;
    this.sunLight[this.sunList].shadow.camera.left = -d;
    this.sunLight[this.sunList].shadow.camera.right = d;
    this.sunLight[this.sunList].shadow.camera.top = d;
    this.sunLight[this.sunList].shadow.camera.bottom = -d;
    this.sunLight[this.sunList].shadow.radius = radius;
    this.sunLight[this.sunList].shadow.focus = focus;
    this.sunLight[this.sunList].show = show;
    this.group.add(this.sunLight[this.sunList]);
    this.lights.push(this.sunLight[this.sunList]);
    this.sunLight[this.sunList].isHelper = isHelper;
    if (target) {
      // const { x: x1, y: y1, z: z1 } = target;
      const targetObject = new Object3D();
      targetObject.position.set(...target);
      this.group.add(targetObject);
      this.sunLight[this.sunList].target = targetObject;
    }
    this.sunlightDpi[this.sunList] = 0;

    this.sunList++;
  }

  /**
   * @description 太阳光晕
   * @param {object} param0 - 太阳光晕
   * @param {boolean} param0.isLensflare - 太阳光晕开关
   * @param {number} param0.lensDistance -太阳光晕距离
   */
  lensFlareSW({ isLensflare, lensDistance }) {
    this.isLensflare = isLensflare;
    this.lensDistance = lensDistance;
    if (isLensflare) {
      this.group.add(this.lensflare);
      this.lights.push(this.lensDistance);
      if (this.sunLight[0] === undefined) {
        this.lensflare.position.x = 0 * lensDistance;
        this.lensflare.position.y = 4000 * lensDistance;
        this.lensflare.position.z = 10000 * lensDistance;
      } else {
        this.lensflare.position.x = this.sunLight[0].position.x * 10 * lensDistance;
        this.lensflare.position.y = this.sunLight[0].position.y * 4 * lensDistance;
        this.lensflare.position.z = this.sunLight[0].position.z * 10 * lensDistance;
      }
    }
  }

  // eslint-disable-next-line consistent-return
  utilsForMaterial(materials, callback) {
    if (!callback || !materials) return false;
    if (Array.isArray(materials)) {
      materials.forEach((mat, i) => {
        callback(mat, i);
      });
    } else {
      callback(materials);
    }
  }


  /**
   * @description 批量更新灯光
   * @param {Array} lights - 灯光数组
   */
  updateLights(lights) {
    for(let i = 0; i<lights.length;i++) {
      const lightOpts = lights[i];
      const light = this.scene.getObjectById(lightOpts.index);
      if(light) {
        if(lightOpts.show ===  undefined) {
          lightOpts.show = true;
        } 
        if(lightOpts.focus === undefined) {
          lightOpts.focus = 1.0;
        }
        if(lightOpts.show) {
          let position;
          // let target;
          switch (light.type) {
            case 'DirectionalLight':
            case 'PointLight':
            case 'SpotLight':
              this.setLightShadowMapSize(light, lightOpts);
              light.shadow.bias = lightOpts.bias; // 阴影偏移
              light.shadow.radius = lightOpts.radius;
              light.castShadow = !!lightOpts.isCastShadow;
              if (light.target) light.target.position.set(...lightOpts.target);
              if (light.isDirectionalLight) {
                this.updateLightPosition(light, lightOpts);
                position = this.getLightPositionAndDisitance(light.BIData).pos.toArray();
              // eslint-disable-next-line no-unused-vars
              } else position = lightOpts.position;
              // 更新点光源辅助线尺寸
              if (light.isPointLight && light.helpers && light.helpers.length) {
                const lastGeometry = light.helpers[0].geometry;
                light.helpers[0].geometry = new SphereGeometry(lightOpts.distance, 4, 2);
                lastGeometry.dispose();
              }
             
              // 点光源设置跟随相机
              if (light.type === 'PointLight') {
                this.lights.setPointLightFllowCamera(light, lightOpts.isFllowCamera);
                if(lightOpts.isFllowCamera)this.deselectObject();  // 移除选中状态
              }
              break;
            case 'HemisphereLight':
              if (lightOpts.skyColor) light.color.set(lightOpts.skyColor);
              break;
              default:
                break;
              
          }

          // if(light.show) {
             

          // }
        }
      }
    }

  }


  /**
   * @param opts
   * @description 更新灯光辅助线
   */
  updateLightHelpers(opts) {
    const light = this.scene.getObjectById(opts.index);
    if(light.helpers)  {
      if (light.target) light.target.updateMatrixWorld(true);
      if (light.isDirectionalLight && !light.castShadow) {
        light.updateMatrixWorld(true);
        light.shadow.updateMatrices(light);
      }
      light.helpers.forEach((el2) => {
        // eslint-disable-next-line no-unused-expressions
        el2.visible && el2.update && el2.update();
      });
    }

  }



  reload(lightsConfig) {
    this.options.data = lightsConfig;
    this.initLights();
  }

  clear() {
    this.group.traverse((child)=>{
      child.dispose();
    });
    this.group.clear();
    this.lights = [];
    this.sunLight = [];
    this.sunHelper = [];
    this.shadowHelper = [];
    this.sunList = 0;
    this.sunlightDpi = [];
    this.isLensflare = false;
    this.lensDistance = 1;
    this.pointLight = [];
    const name = 'pointLight';
    if (this.vlRender) this.vlRender.dispose();
    this.app.animationManager.unload(''.concat(name, 'Update_').concat('11'));
  }
}

export default LightManager;
