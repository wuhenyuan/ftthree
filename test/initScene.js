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
import config from './biconfig';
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

console.log(app);

window.ftApp = app;

// const data = {
//   index: '虎丘-高斯溅射模型',
//   name: '虎丘-高斯溅射模型',
//   position: [0, 100, 0],
//   rotation: [0, 0, 0],
//   scale: [1, 1, 1]
// };

// app.create({
//   ...data,
//   type: 'guassianSplat',
//   // type: 'model',
//   name: data.index,
//   id: data.index,
//   visible: true,
//   url: 'http://10.0.3.10/guassianModel/huqiu.splat'
// });
