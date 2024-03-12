import * as THREE from 'three';
import App from '../src/app/App';

const container = document.querySelector('#app');
const config = {
  environment: {
    clearColor: 0xcccccc,
    lights: [
      {
        type: 'ambientLight',
        intensity: 1,
        name: '主光源',
        color: '0xffffff',
        id: 123123123,
        visible: true
      }
      // {
      //   type: 'hemiLight',
      //   name: '灯光1',
      //   intensity: 1,
      //   show: true,
      //   isHelper: true,
      //   skyColor: 0xffffff,
      //   groundColor: 0x888888
      // }
      // {
      //   type: 'spotLight',
      //   name: '聚光灯',
      //   show: true,
      //   intensity: 6,
      //   color: 0xffff00,
      //   isCastShadow: true,
      //   distance: 60000000,
      //   angle: 80,
      //   position: [10, 10, 10],
      //   target: [5, 5, 5],
      //   isFllowCamera: false,
      //   bias: 0.0001,
      //   mapSize: [2048, 2048],
      //   radius: 100,
      //   focus: 1,
      //   isHelper: true
      // },
      // {
      //   type: 'pointLight',
      //   name: '点光源',
      //   show: true,
      //   intensity: 6,
      //   color: 0x800000,
      //   isCastShadow: true,
      //   distance: 60000000,
      //   angle: 80,
      //   position: [10, 10, 10],
      //   target: [5, 5, 5],
      //   isFllowCamera: false,
      //   bias: 0.0001,
      //   mapSize: [2048, 2048],
      //   radius: 100,
      //   focus: 1,
      //   isHelper: true
      // }
    ]
  },
  models: [
    {
      url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/7/SM_car_28.glb',
      position: [145.43278673711075, 0, 184.54000544282252],
      rotation: [0, 45, 0],
      scale: [1, 1, 1],
      renderOrder: 1,
      castShadow: false,
      receiveShadow: false,
      visible: true,
      type: 'model',
      name: '公交车1',
      id: 0,
      children: [
        {
          position: [0, 15, 0],
          rotation: [0, 0, 0],
          scale: [0.1, 0.1, 0.1],
          renderOrder: 10,
          castShadow: false,
          receiveShadow: false,
          visible: true,
          name: 'SM_car_28',
          id: 4,
          style: {
            map: null,
            envMapIntensity: 1.234,
            bumpScale: 4.321,
            normalXScale: 0.2,
            normalYScale: 0.25,
            emissive: 'red',
            emissiveIntensity: '1.11',
            side: 'back',
            fog: false,
            mapRepeatX: '1.2',
            mapRepeatY: '1.25',
            mapWrapX: 'mirror'
          }
        }
      ]
    },
    {
      url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/22/SM_JZ_13.glb',
      position: [-96.7950596604753, 1.45519149031062e-13, -306.18875689045785],
      rotation: [0, 60, 0],
      scale: [2, 2, 2],
      renderOrder: 2,
      castShadow: true,
      receiveShadow: true,
      visible: true,
      type: 'model',
      name: '企事业单位05',
      id: 1,
      children: [
        {
          position: [0, 0, 0],
          rotation: [0, 0, 0],
          scale: [1, 1, 1],
          renderOrder: 10,
          castShadow: false,
          receiveShadow: false,
          visible: true,
          name: '4x05_1',
          id: 11,
        },
        {
          position: [0, 0, 0],
          rotation: [0, 0, 0],
          scale: [1, 1, 1],
          renderOrder: 10,
          castShadow: false,
          receiveShadow: false,
          visible: true,
          name: '4x05_2',
          id: 12
        }
      ]
    },
    {
      url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/22/SM_JZ_11.glb',
      position: [-288.0218055177693, 1.45519149031062e-13, 232.91858526049094],
      rotation: [0, 90, 0],
      scale: [3, 3, 3],
      renderOrder: 3,
      castShadow: true,
      receiveShadow: false,
      visible: true,
      type: 'model',
      name: '企事业单位03',
      id: 2
    },
    {
      url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/24/ground.glb',
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: [3, 3, 3],
      renderOrder: 3,
      castShadow: true,
      receiveShadow: false,
      visible: true,
      type: 'model',
      name: '网格地面1',
      id: 3
    }
  ],
  attribution: false
};
const app = new App(container, config);
console.log(app);

app.renderer.setClearColor(0xcccccc);
app.scene.add(new THREE.AxesHelper(10000));
app.scene.add(
  new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xff0000 }))
);

app.camera.position = [385.97713421752456, 165.38775329187808, 605.067697268616];
