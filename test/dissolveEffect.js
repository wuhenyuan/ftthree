/*
 * @Description:
 * @Autor: xjh
 * @Date: 2023-03-08 11:45:04
 * @LastEditors: xjh
 * @LastEditTime: 2023-04-26 21:19:47
 */
import * as THREE from 'three';
import { Viewer } from '../src/Viewer';
import GlbLayer from '../src/LoadService/glbLayer';
import createDissolveMaterial from '../src/Util/materials';

let gui;
let phantom;
let isForward = true;
let step = 0;
const params = {
  edgeColor: 0xbde6de,
  scale: 1,
  threshold: 0.0,
  edgeWidth: 0.02,
  edgeBrightness: 2.0
};

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [0, 0],
  height: 9075
});

viewer.cameraControl.camera.position.set(
  0.000588302349270556,
  9075.801162870017,
  0.009060146764983902
);
viewer.cameraControl.controls.target.set(0, 0, 0);

window.viewer = viewer;

/**
 *
 */
function update() {
  if (step >= 1) {
    isForward = false;
  } else if (step <= 0) {
    isForward = true;
  }
  if (isForward) {
    step += 0.005;
  } else {
    step -= 0.005;
  }
  phantom.material.uniforms.threshold.value = step;
  phantom.material.uniforms.edgeColor.value = new THREE.Color(params.edgeColor);
  phantom.material.uniforms.edgeWidth.value = params.edgeWidth;
  phantom.material.uniforms.edgeBrightness.value = params.edgeBrightness;
}

/**
 * @param obj
 */
function onLoad(obj) {
  // viewer.scene.add(obj);
  const { geometry, material } = obj.children[4];
  const shaderMaterial = createDissolveMaterial({
    edgeColor: 0xd27b00,
    edgeWidth: 0.01,
    threshold: 0.1,
    mainMap: material.map,
    noiseTex: `http://10.0.3.10/ftthree/images/test/2.jpg`
  });
  console.log(shaderMaterial);
  phantom = new THREE.Mesh(geometry.clone(), shaderMaterial);
  phantom.scale.set(0.001, 0.001, 0.001);
  viewer.scene.add(phantom);
  viewer.animationManager.regist(''.concat('Dissolve', 'Update_').concat('11'), update.bind(this));
}

/**
 *
 */
function initGUI() {
  gui = new window.dat.GUI();
  gui.addColor(params, 'edgeColor');
  gui.add(params, 'scale', 0.01, 1);
  gui.add(params, 'threshold', 0.0, 1.0).step(0.01);
  gui.add(params, 'edgeWidth', 0.0, 0.06).step(0.01);
  //     gui.add(params, "edgeBrightness", 0.0, 10.0).step(0.1);
}

const glbLayer = new GlbLayer(viewer.renderer);

glbLayer.addGltfModel('http://10.0.3.10/ftthree/model/CS1.glb', 'scene', null, onLoad, null);

initGUI();
