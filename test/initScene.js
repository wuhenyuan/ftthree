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
// import config from './config';
import bloomConfig from './bloomConfig';
import MergeHelper from '../src/simplify/MergeHelper';
import InstantiateHelper from '../src/simplify/InstantiateHelper';
import SimplifyUtils from '../src/utils/SimplifyUtils';


const container = document.querySelector('#app');
const stats = new Stats();
stats.domElement.style.position = 'absolute';
stats.domElement.style.top = '0px';
container.appendChild( stats.domElement );



const app = new App(container, bloomConfig);

const update= () => {
  stats.update();
}
app.animationManager.regist(`111stats`, update);

console.log(app);


window.ftApp = app;
window.MergeHelper = new MergeHelper(app.objectManger.modelLayer);
window.InstantiateHelper = new InstantiateHelper(app.objectManger.modelLayer);
window.SimplifyUtils = SimplifyUtils;
// setTimeout(()=>{
//   app.objectManger.modelLayer.traverse((child)=>{
//     if(child.isGroup)  {
//       new MergeHelper(child).merge();
//     }
//   });

  
// },8000);

// // 材质库
// const materialData = {
//   index: '瓷砖地板',
//   url: 'http://10.0.3.243:60034/version-test/scene/12641/676758ba-7389-48be-8685-33f1e440d10d.glb'
// };
// app.create({
//   ...materialData,
//   type: 'material',
//   name: materialData.index,
//   id: materialData.index,
//   visible: true
// });

// // setTimeout(()=>{
// //   app.helperManager.setupBoxHelpers(app.getObjectById('企事业单位01').node);
// // },5000)
