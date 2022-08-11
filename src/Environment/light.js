import * as THREE from 'three';
/**
 * 环境光	均匀照亮整个场景
 *半球光	天空颜色和地板颜色之间的渐变光，照亮整个场景
 *定向光	相互平行的太阳光线，无论位置如何，都具有无限范围
 *点光源	无限小灯笼，从其位置向各个方向照明
 *聚光灯	手电筒，锥形从亮到暗
 *矩形区域光	摄影棚灯
 * 性能成本  AmbientLight < HemisphereLight < DirectionalLight < PointLight < SpotLight < RectAreaLight
 */
export default class LightsController {
  constructor(opts) {
    this.options = { ...opts };
    this.scene = this.options.scene;
    this.lightGroup = new THREE.Group();
    this.lightGroup.name = 'lightGroup';
    this.scene.add(this.lightGroup);
    this.initLights();
  }

  /**
   * 模拟环境光
   *
   * @param {*} skyColor - 天空颜色
   * @param {*} groundColor - 地板颜色
   * @param {*} intensity - 强度
   */
  addHemisphereLight(skyColor, groundColor, intensity) {
    const hemiLight = new THREE.HemisphereLight(skyColor, groundColor, intensity);
    hemiLight.name = 'hemiLight';
    this.lightGroup.add(hemiLight);
  }

  addAmientLight({ visible, intensity, color }) {
    const ambientLight = new THREE.AmbientLight(color); // soft white light
    ambientLight.name = 'ambientLight';
    ambientLight.intensity = intensity;
    ambientLight.visible = visible;
    this.lightGroup.add(ambientLight);
  }

  /**
   * 聚光灯参数
   *
   * @param {*} name - 灯名称
   * @param {*} color - 颜色
   * @param {*} intensity - 强度
   * @param {*} position - 位置
   * @param {*} isCastShadow - 是否接受阴影
   * @param {*} distance - 光线从亮到暗的范围
   * @param {*} isHelper - 是否开启灯光辅助
   * @param {*} normalBias - 圆形表面，缩小受影响的网格，使其不会在自身上投射阴影  0.00 <---> 0.05 最好的区间
   * @param {*} bias - 平面，0.00 <---> 0.05 最好的区间
   * @param {*} angle - 平面，光锥末端的宽度，以弧度为单位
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
    angle
  }) {
    const { x, y, z } = position;
    const spotLight = new THREE.SpotLight(color, intensity);
    spotLight.name = name;
    spotLight.position.set(x, y, z);
    spotLight.angle = angle || 0.68; // 光锥末端的宽度，以弧度为单位
    spotLight.penumbra = 0.62; // 光锥形状边缘的锐度，1 最锐利
    spotLight.decay = 1; // 光线在远处变暗的速度，通常设置为 1 让距离决定光线衰减
    spotLight.distance = distance; // 光线从亮到暗的范围
    spotLight.castShadow = isCastShadow;
    if (isCastShadow) {
      spotLight.shadow.mapSize.width = 4096;
      spotLight.shadow.mapSize.height = 4096;
      spotLight.shadow.camera.near = 60;
      spotLight.shadow.camera.far = distance;
      spotLight.shadow.focus = 0.2;
      // 为解决暗影问题 0.00 <---> 0.05 最好的区间
      spotLight.shadow.bias = bias || spotLight.shadow.bias; // 平面
      spotLight.shadow.normalBias = normalBias || spotLight.shadow.normalBias; // 圆形表面，缩小受影响的网格，使其不会在自身上投射阴影
    }
    if (isHelper) {
      const spotLightHelper = new THREE.SpotLightHelper(spotLight);
      this.lightGroup.add(spotLightHelper);
    }
    this.lightGroup.add(spotLight);
  }

  addPointLight({ name, intensity, distance, color, position, isCastShadow, isHelper }) {
    const { x, y, z } = position;
    const pointLight = new THREE.PointLight(color, intensity, distance);
    pointLight.name = name;
    pointLight.position.set(x, y, z);
    pointLight.castShadow = isCastShadow;
    if (isHelper) {
      const pointLightHelper = new THREE.PointLightHelper(pointLight, distance);
      this.lightGroup.add(pointLightHelper);
    }
    this.lightGroup.add(pointLight);
  }

  addDirectionalLight({ name, intensity, color, position, isCastShadow, isHelper }) {
    const { x, y, z } = position;
    const directionalLight = new THREE.DirectionalLight(color, intensity);
    directionalLight.name = name;
    directionalLight.position.set(x, y, z);
    directionalLight.castShadow = isCastShadow;
    if (isHelper) {
      const directionalLightHelper = new THREE.DirectionalLightHelper(directionalLight, 1000);
      this.lightGroup.add(directionalLightHelper);
    }
    this.lightGroup.add(directionalLight);
  }

  initLights() {
    this.options.data.map(light => {
      switch (light.type) {
        case 'amientLight':
          this.addAmientLight(light);
          break;
        case 'hemiLight':
          this.addHemisphereLight(light);
          break;
        case 'spotLight':
          this.addSpotLight(light);
          break;
        case 'pointLight':
          this.addPointLight(light);
          break;
        case 'directionalLight':
          this.addDirectionalLight(light);
          break;
        default:
          break;
      }
      return light;
    });
  }

  reload(lightsConfig) {
    this.options.data = lightsConfig;
    this.initLights();
  }

  clear() {
    this.lightGroup.clear();
  }
}
