import * as THREE from 'three';
import App from "../src/app/App";



const container = document.querySelector('#app');
const config = {
    environment: {
      clearColor: 0xcccccc,
      lights: [
      //   {
      //     type: 'ambientLight',
      //     intensity: 1,
      //     show: true,
      //     name: '主光源',
      //     color: '0xffffff'
      //   },
        {
          type: 'hemiLight',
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
          color: 0xFFFF00,
          isCastShadow: true,
          distance: 60000000,
          angle: 80,
          position: [10, 10, 10],
          target: [5, 5, 5],
          isFllowCamera: false,
          bias: 0.0001,
          mapSize: [2048,2048],
          radius: 100,
          focus: 1,
          isHelper: true
        },
        {
          type: 'pointLight',
          name: '点光源',
          show: true,
          intensity: 6,
          color: 0x800000,
          isCastShadow: true,
          distance: 60000000,
          angle: 80,
          position: [10, 10, 10],
          target: [5, 5, 5],
          isFllowCamera: false,
          bias: 0.0001,
          mapSize: [2048,2048],
          radius: 100,
          focus: 1,
          isHelper: true
        }
      ]
    },
    attribution: false
  };
const app = new App(container, config);
console.log(app);

app.renderer.setClearColor(0xcccccc);
app.scene.add(new THREE.AxesHelper(10000));
app.scene.add(new THREE.Mesh(new THREE.BoxGeometry(1,1,1), new THREE.MeshBasicMaterial({color: 0xff0000})));

