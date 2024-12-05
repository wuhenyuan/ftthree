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
import config from './baseConfig';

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

console.log(app);

window.wall = app.create({
  id: '围墙',
  type: 'circularRepeatWall',
  index: '围墙',
  name: '围墙',
  title: '围墙',
  img: 'version-test/assets/scene/cover/repeatWall.png',
  loaded: true,
  objId: 169127,
  showSubComponent: false,
  lineType: 'circularRepeatWall',
  height: 20,
  facePosition: 0,
  faceColor: 'rgba(255, 255, 255, 1)',
  faceType: 'version-test/assets/scene/fillArea/gradient01.jpg',
  texture: '',
  faceAlphaMap: 'http://10.0.3.243:60034/version-test/assets/scene/repeatWall/gradient01.jpg',
  faceRepeat: 1,
  isClosure: false,
  faceOpacity: 0.5,
  mapType: 'version-test/assets/scene/repeatWall/arrow01.jpg',
  alphaMap: 'http://10.0.3.243:60034/version-test/assets/scene/repeatWall/gradient01.jpg',
  map: 'http://10.0.3.243:60034/version-test/assets/scene/repeatWall/arrow01.jpg',
  direction: 2,
  faceCamera: false,
  path: [
    -33.88, 0, 5.88, -31.96, 0, -45.9, 32.06, 0, -21.45, 30.75, 0, 44.4, -8.34, 0, 35.9, -33.88, 0,
    5.88
  ],
  color: 'rgba(20,209,245,1)',
  speed: 0.5,
  polygonOffset: 0,
  isLock: false,
  visible: true,
  paintStatus: true,
  position: [-47.07815151289266, 0, 2.21682507540036],
  radius: 10,
  glow: false,
  faceMap: 'http://10.0.3.243:60034/version-test/assets/scene/fillArea/gradient01.jpg'
});
