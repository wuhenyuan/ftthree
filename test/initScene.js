/*
 * @Author: error: error: git config user.name & please set dead value or install git && error: git config user.email & please set dead value or install git & please set dead value or install git
 * @Date: 2024-02-18 10:51:41
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-20 15:49:53
 * @FilePath: \ftthree\test\initScene1.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { BoxGeometry, Mesh, MeshStandardMaterial} from 'three';
// eslint-disable-next-line import/no-unresolved
import App from '../src/App/App';

const container = document.querySelector('#app');

const config = {
  environment: {
    renderer: {
      exposure: 0.8,
      clearColor: 0x000000,
      toneMapping: 'ACESFilmic',
      shadowEnabled: true
    },
    background: 'http://10.0.3.243:60034/version-test/assets/scene/skyBox/lightsky.jpg', // rgb(255,0,0) || '#FFFFFF' || 0Xffffff
    envMap: {
      type: 'hdr', //  neutral || exr || hdr || png ||jpg || jpeg || none
      path: 'http://10.0.3.243:60034/version-test/scene/11569/fdc75308-9e5a-4f0a-86d4-b64639bff262.hdr'
    },
    // background:'rgb(255,255,0)',
    fog: {
      enable: true,
      color: 0xadd8e6,
      near: 1,
      far: 2,
      disabledHeight: true,
      fogBottom: 0,
      fogTop: 300,
      isDefault: true
    },
    lights: [
      {
        type: 'ambientLight',
        intensity: 10,
        show: true,
        name: '主光源',
        color: 0xffffff
      },
      {
        type: 'hemiLight',
        name: '灯光1',
        intensity: 1,
        show: true,
        isHelper: true,
        skyColor: 0xffffff,
        groundColor: 0x888888
      },
      {
        type: 'spotLight',
        name: '聚光灯',
        show: true,
        intensity: 6,
        color: 0xffff00,
        isCastShadow: true,
        distance: 60000000,
        angle: 80,
        position: [10, 10, 10],
        target: [5, 5, 5],
        isFllowCamera: false,
        bias: 0.0001,
        mapSize: [2048, 2048],
        radius: 100,
        focus: 1,
        isHelper: true
      }
      // {
      //   type: 'pointLight',
      //   name: '点光源',
      //   show: true,
      //   intensity: 6,
      //   color: 0xFFB6C1,
      //   isCastShadow: true,
      //   distance: 60,
      //   position: [10, 10, 10],
      //   isFllowCamera: false,
      //   bias: 0.0001,
      //   mapSize: [2048, 2048],
      //   radius: 100,
      //   isHelper: true,
      //   normalBias:0.001
      // }
    ]
  },
  attribution: false
};

const app = new App(container, config);

console.log(app);

window.ftApp = app;

const mesh = new Mesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ color: 0x00ff00 }));
mesh.rotateX(-Math.PI / 2);
app.scene.add(mesh);


const mesh1 = new Mesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ color: 0x00ff00 }));
mesh1.position.set(2,2,2);
mesh1.rotateX(-Math.PI / 2);
app.scene.add(mesh1);
