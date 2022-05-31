import * as THREE from 'three';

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
   * @param {*} group - 管理灯的组
   * @param {*} name - 灯名称
   * @param {*} color - 颜色
   * @param {*} intensity - 强度
   * @param {*} position - 位置
   * @param {*} isCastShadow - 是否接受阴影
   */
  addSpotLight({ name, color, intensity, position, isCastShadow, distance, isHelper }) {
    const { x, y, z } = position;
    const spotLight = new THREE.SpotLight(color, intensity);
    spotLight.name = name;
    spotLight.position.set(x, y, z);
    spotLight.angle = 0.68;
    spotLight.penumbra = 0.62;
    spotLight.decay = 2;
    spotLight.distance = distance;
    spotLight.castShadow = isCastShadow;
    if (isCastShadow) {
      spotLight.shadow.mapSize.width = 4096;
      spotLight.shadow.mapSize.height = 4096;
      spotLight.shadow.camera.near = 60;
      spotLight.shadow.camera.far = distance;
      spotLight.shadow.focus = 0.2;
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
