/*
 * @Description:
 * @Autor: xjh
 * @Date: 2023-09-11 16:18:14
 * @LastEditors: error: error: git config user.name & please set dead value or install git && error: git config user.email & please set dead value or install git & please set dead value or install git
 * @LastEditTime: 2024-02-18 11:59:39
 */
/* eslint-disable no-underscore-dangle */
import { Vector2, Vector3 } from 'three';
import { Viewer } from '../src111/Viewer';
import { GlbLayer } from '../src111/LoadService';
// eslint-disable-next-line import/extensions, import/no-named-as-default, import/no-named-as-default-member
import Sky from '../src111/SkyCloud';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [-41.038608673861745, -127.25969155939423],
  height: 10000,
  backColor: '#001326'
});

window.viewer = viewer;

viewer.camera.far = 10000000;
viewer.ambientLight.intensity = 2;

const glbLayer = new GlbLayer(viewer.renderer);
glbLayer.addGltfModel(
  `http://10.0.3.10/smart_factory/glb/A5.glb`,
  'changqu',
  null,
  model => {
    viewer.scene.add(model);
    model.scale.set(5, 5, 5);
  },
  false
);

const config = {
  type: 'sky',
  skyType: 'dynamic', // 动态云
  cloudType: 1, // 0: 高层云 1: 双层云 2：积云 3：积雨云
  cloudy: 0.52, // 云层密度 范围[0, 1]
  speed: 0.04, // 速度 风速 范围[0, 1]
  angle: 0, // 风向角度 范围[0, 360]
  enableSunLight: true, // 是否启用太阳光
  enableCloud: true, // 是否启用云效果
  time: 9.5, // 时间（单位时） 范围[0, 24]
  exposure: 1, // 曝光等级
  height: 1500, // 云层高度
  thickness: 0.8 // 云厚度 范围[0, 10]
};

const update = () => {
  const scaleFactor = 10000.0; // 缩放因子
  window.sky.cloud.cloudType = config.cloudType;
  window.sky.cloud.useAdvancedProperties = false;
  window.sky.cloud.cloudy = config.cloudy;
  window.sky.cloud.globalWindSpeed = config.speed * scaleFactor;
  window.sky.cloud.verticalShapeWindSpeed = 400.0; // 垂直形状速度
  window.sky.cloud.verticalErosionWindSpeed = 100.0; // 垂直侵蚀速度
  window.sky.cloud.windDirection = new Vector2(
    Math.cos((config.angle / 180) * Math.PI),
    -Math.sin((config.angle / 180) * Math.PI)
  );

  window.sky.sunLight.visible = !!config.enableSunLight;

  window.sky.sunLight.lookAt(new Vector3());
  if (config.enableCloud) {
    if (config.skyType === 'dynamic') {
      window.sky.type = Sky.SKY_DYNAMIC;
      window.sky.cloud.setEnabled(true);
    }
  } else {
    window.sky.cloud.setEnabled(false);
  }

  window.sky.dayTime = config.time;
  window.sky.autoSun = false;
  window.sky.numLightSteps = 12;

  window.sky.exposure = config.exposure;

  window.sky.lowestCloudAltitude = config.height;
  window.sky.cloudThickness = config.thickness * scaleFactor;
};

setTimeout(() => {
  const sky = new Sky(
    viewer.renderer,
    viewer.scene,
    viewer.camera,
    `http://10.0.3.10/ftthree/skyTextures/`
  );
  window.sky = sky;
  viewer.scene.add(sky._skyMesh);
  viewer.scene.add(sky.cloud._cloudMesh);
  update();
  const size = viewer.renderer.getSize(new Vector2());
  window.sky.resize(size.x, size.y);
  viewer.animationManager.regist(''.concat('skyCloud', 'Update_').concat(123123), () => {
    window.sky.cameraTarget.copy(viewer.cameraControl.controls.target);
    window.sky.render();
  });
}, 1000);
