/*
 * @Author: error: error: git config user.name & please set dead value or install git && error: git config user.email & please set dead value or install git & please set dead value or install git
 * @Date: 2024-02-18 10:51:41
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-20 15:49:53
 * @FilePath: \ftthree\test\initScene1.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { BoxGeometry, Mesh, MeshBasicMaterial } from 'three';
import App from '../src/App/App';

const container = document.querySelector('#app');

const config = {
  environment: {
    clearColor: 0xcccccc,
    lights: [
      {
        type: 'ambientLight',
        intensity: 1,
        show: true,
        name: '主光源',
        color: '0xffffff'
      },
      {
        type: 'hemisphereLight',
        name: '灯光1',
        intensity: 1,
        show: true,
        isHelper: true,
        skyColor: 0xffffff,
        groundColor: 0x888888,
      },
      {
        type: 'spotLight',
        name: '聚光灯',
        show: true,
        intensity: 6,
        color: 0xffffff,
        isCastShadow: true,
        distance: 60000000,
        angle: 80,
        position: [2342784.98, 4017095.96, 7591928.12],
        target: [970060.86, 854713.12, 2058658.81],
        isFllowCamera: false,
        bias: 0.0001,
        mapSize: [2048,2048],
        radius: 100,
        focus: 1,
        isHelper: false
      },
      {
        type: 'pointLight',
        name: '点光源',
        show: true,
        intensity: 6,
        color: 0xffffff,
        isCastShadow: true,
        distance: 60000000,
        angle: 80,
        position: [2342784.98, 4017095.96, 7591928.12],
        target: [970060.86, 854713.12, 2058658.81],
        isFllowCamera: false,
        bias: 0.0001,
        mapSize: [2048,2048],
        radius: 100,
        focus: 1,
        isHelper: false
      }
    ]
  },
  attribution: false
};

const app = new App(container, config);

console.log(app);

const mesh = new Mesh(new BoxGeometry(1, 1, 1, 1), new MeshBasicMaterial({ color: 0x00ff00 }));
app.scene.add(mesh);
