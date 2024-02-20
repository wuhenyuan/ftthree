/*
 * @Author: error: error: git config user.name & please set dead value or install git && error: git config user.email & please set dead value or install git & please set dead value or install git
 * @Date: 2024-02-18 10:51:41
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-20 15:49:53
 * @FilePath: \ftthree\test\initScene1.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { BoxGeometry, Mesh, MeshBasicMaterial } from "three";
import App from "../src/App/app";


const container = document.querySelector('#app');

const config = {environment:{
    clearColor:0xcccccc
},attribution:false};

const app = new App(container,config);

console.log(app);

const mesh = new Mesh(new BoxGeometry(1,1,1,1),new MeshBasicMaterial({color: 0x00ff00}));
app.scene.add(mesh);






