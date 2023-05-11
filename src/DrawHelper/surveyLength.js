// import {
//   Raycaster,
//   Vector2,
//   // SphereGeometry,
//   // Mesh,
//   // MeshBasicMaterial,
//   //  BufferGeometry,
//   // LineSegments,
//   // LineDashedMaterial,
//   Vector3
//   // LineBasicMaterial,
// } from 'three';

// class SurveyLength {
//   constructor(viewer) {
//     // const lineId = 0;
//     // let drawingLine = false;
//     // const markers = {}; // {1:[],2:[]}
//     // const textDoms = {};
//     // const pointsDom = {};
//     this.isActive = false;
//     this.raycaster = new Raycaster();
//     // 吃onst intersects;
//     this.mouse = new Vector2();
//     this.viewer = viewer;
//   }

//   WorldtoScreenPosition(pos) {
//     const worldVector = new Vector3(pos.x, pos.y, pos.z);
//     const standardVector = worldVector.project(this.viewer.camera);
//     const widthHalf = this.viewer.canvas.width / 2;
//     const heightHalf = this.viewer.canvas.height / 2;
//     return {
//       x: Math.round(standardVector.x * widthHalf + widthHalf),
//       y: Math.round(-standardVector.y * heightHalf + heightHalf),
//       z: 1
//     };
//   }

//   onDocumentMouseMove(event) {
//     event.preventDefault();
//     mouse.x = (event.clientX / renderer.domElement.offsetWidth) * 2 - 1;
//     mouse.y = -(event.clientY / renderer.domElement.offsetHeight) * 2 + 1;
//     if (drawingLine) {
//       raycaster.setFromCamera(mouse, camera);
//       intersects = raycaster.intersectObjects(scene.children);
//       if (intersects.length === 0) return;
//       const line = markers[lineId][2];
//       line.computeLineDistances();
//       updateLinePoint(line, intersects[0].point, 3);
//     }
//   }

//   draggablePoint(el, id) {
//     let timeId = null;
//     const index = pointsDom[id].findIndex(item => item === el);
//     const line = markers[id][2];
//     el.addEventListener('mousedown', e => {
//       timeId = setTimeout(() => {
//         console.log('长按');
//         changeMaterial(line);
//         // 变虚线
//         timeId = null;
//         // 长按监听移动
//         document.addEventListener('mousemove', handlePointMove);
//       }, 100);
//       document.addEventListener('mouseup', handlePointUp);
//     });
//     /**
//      *
//      */
//     function handlePointMove() {
//       // 打出射线
//       raycaster.setFromCamera(mouse, camera);
//       intersects = raycaster.intersectObjects(scene.children);
//       // 排除含有lineId的物体
//       intersects = intersects.filter(item => !('lineId' in item.object));
//       if (intersects.length === 0) return;
//       // 变更线段两端点的位置
//       const arrayStart = index && 3;
//       updateLinePoint(line, intersects[0].point, arrayStart);
//     }

//     /**
//      *
//      */
//     function handlePointUp() {
//       if (timeId) {
//         console.log('点击');
//         clearTimeout(timeId);
//         timeId = null;
//       } else {
//         changeMaterial(line);
//       }
//       document.removeEventListener('mouseup', handlePointUp);
//       document.removeEventListener('mousemove', handlePointMove);
//     }
//   }

// //   changeMaterial(object3d) {
// //     // const temp = object3d.oldMaterial;
// //     // object3d.oldMaterial = object3d.material;
// //     // object3d.material = temp;
// //   }

//   updateLinePoint(line, point, arrayIndex) {
//     const positions = line.geometry.attributes.position.array;
//     positions[arrayIndex] = point.x;
//     positions[arrayIndex + 1] = point.y;
//     positions[arrayIndex + 2] = point.z;
//     line.geometry.attributes.position.needsUpdate = true;
//   }

//   resizeRendererToDisplaySize(renderer) {
//     const canvas = renderer.domElement;
//     const width = canvas.clientWidth;
//     const height = canvas.clientHeight;
//     const needResize = canvas.width !== width || canvas.height !== height;
//     if (needResize) {
//       renderer.setSize(width, height, false);
//     }
//     return needResize;
//   }
// }

// export default SurveyLength;
