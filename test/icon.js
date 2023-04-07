/*
 * @Author: oyzy
 * @Date: 2022-12-22 11:02:55
 * @LastEditTime: 2023-01-09 21:56:58
 * @LastEditors: oyzy
 * @Description:
 * @FilePath: \ftthree\test\css3d.js
 */

import { Viewer, SkyUtils } from '../src/Viewer';
import sky1 from './assets/img/8.jpg';
import { GlbLayer } from '../src/LoadService';
import { BiPlatformIcon } from '../src/Entity/Other';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [145.17910991023237, -14.5785643898229],
  height: 300
});

window.viewer = viewer;
// 天空盒
SkyUtils.createSphereSkyBox(5000, sky1).then(sky => {
  viewer.scene.add(sky);
});
const glbLayer = new GlbLayer(viewer.renderer);

glbLayer.addGltfModel(
  'http://10.0.3.10/public/lizhenIOC/glb/zaiju.glb',
  'zhongzhuanzhan',
  null,
  model => {
    viewer.scene.add(model);
  }
);

const sceneList = [
  {
    name: '标牌08',
    title: '标牌08',
    icon: 'icon-bar',
    img: 'http://10.0.3.10/sceneEditor/icon/label/label08.png',
    type: 'icon',
    fileType: 'png',
    category: 'label',
    options: {
      key: 'label08',
      content: '',
      iconContentType: 'icon',
      iconImg:
        'http://10.0.3.243:60034/bi-system/mapScreen/2190/b98da947-9c83-40c7-8cf0-ecdc927d8005.svg',
      innerIconSize: 6,
      innerIconColor: 'rgba(255,255,255,1)',
      fontFamily: 'Source Han Sans CN-Normal, Source Han Sans CN',
      action: 'none',
      boxType: 'copy',
      boxVisible: false,
      interAction: {
        title: '视频弹窗',
        name: '视频弹窗',
        type: 'popover',
        width: 212,
        height: 150,
        widthIcon: 10,
        heightIcon: 10,
        backgroundImage: '/img/example_bg1.c2594130.png',
        paddingX: 12,
        paddingTop: 16,
        paddingBottom: 38,
        closeIcon: '/img/close.85c81fc5.svg',
        topIcon: 4,
        rightIcon: 4,
        fileType: 'mp4',
        src: '/media/monitor.f70dba12.mp4',
        source: 'upload',
        link: '',
        mixBlendMode: 'normal',
        controls: true,
        autoplay: true,
        loop: true,
        muted: true,
        visible: true,
        gaussianBlurShow: false,
        gaussianBlur: 5,
        brightnessShow: false,
        brightness: 100,
        contrastShow: false,
        contrast: 100,
        grayscaleShow: false,
        grayscale: 50,
        hueShow: false,
        hue: 180,
        invertShow: false,
        invert: 50,
        saturateShow: false,
        saturate: 100,
        sepiaShow: false,
        sepia: 50,
        shadowShow: false,
        shadowColor: 'rgba(255, 255, 255, 1)',
        shadowX: 0,
        shadowY: 0,
        shadowFuzzy: 8,
        shadowExtension: 0
      },
      statusIndex: 0,
      cameraAction: {
        position: [0, 1000, 1000],
        target: [0, 1000, 1000],
        flyTime: 1.5
      },
      fontSize: 5,
      iconSize: 'fix',
      basePattern: 'none',
      color: 'rgba(255,255,255,1)',
      textBackground: 'rgba(255,255,255,0)',
      iconBackground: 'rgba(255, 141, 38,1)',
      fontWeight: 'normal',
      fontStyle: 'normal',
      offsetX: 0,
      offsetY: 0.25,
      boxOffsetX: 0,
      boxOffsetY: 3,
      renderOrder: 0,
      isLock: false,
      visible: true,
      castShadow: true,
      receiveShadow: true,
      position: [-2.01, 3.57, 0.91],
      opacity: 1,
      scale: [1, 1, 1],
      rotation: [0, 0, 0],
      index: '4be6e2d9-7187-4b6c-a97e-9c049cb1cb33',
      url: 'http://10.0.3.10/sceneEditor/icon/label/label08.png'
    },
    index: '4be6e2d9-7187-4b6c-a97e-9c049cb1cb33',
    top: 438,
    left: 948,
    loaded: true,
    showSubComponent: false
  }
];

sceneList.forEach(item => {
  const icon = new BiPlatformIcon(item);
  viewer.addEntityLayer([icon.CSS3dBoard], `css3d_${item.name}`);
  // 初始化icon文字/内嵌图标等内容
  icon.initContent();
});
