import * as THREE from 'three';
import App from "../src/app/app";



const container = document.querySelector('#app');
const app = new App(container, {environment:{
    clearColor:'#ffffff'
},attribution:false});
console.log(app);

app.renderer.setClearColor(0xcccccc);
app.scene.add(new THREE.AxesHelper(10000));
app.scene.add(new THREE.Mesh(new THREE.BoxGeometry(1,1,1), new THREE.MeshBasicMaterial({color: 0xff0000})));

