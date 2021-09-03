// /* eslint-disable no-debugger */
// /* eslint-disable no-unused-vars */
// /* eslint-disable no-param-reassign */
// /* eslint-disable prefer-destructuring */
// /* eslint-disable no-else-return */
// /* eslint-disable array-callback-return */
// /*
//  * @Description:
//  * @Autor: cy
//  * @Date: 2021-05-13 14:34:14
//  * @LastEditors: cy
//  * @LastEditTime: 2021-07-21 11:46:33
//  */
// import * as THREE from "three";
// import TWEEN from "@tweenjs/tween.js";

// export default class GridHeatMap {
//   constructor() {
//     this.center = [0, 0];
//     this.width = 0; // canvas的宽
//     this.height = 0; // canvas的高
//     this.max = 0; // 权重值的最大值
//     this.mesh = null;
//   }

//   getLines(points, isproject = true, spacing = 700) {
//     let max = 0;
//     for (let j = 0; j < points.length; j += 1) {
//       const { pop } = points[j];
//       max = Math.max(max, pop);
//     }
//     const respoint = [];
//     points.forEach(item => {
//       if (isproject) {
//         const o = projection([item.lon, item.lat]);
//         // item.lon = o[0];
//         // item.lat = o[1];
//         respoint.push({
//           lon: o[0],
//           lat: o[1],
//           pop: item.pop
//         });
//       } else {
//         respoint.push({
//           lon: item.lon,
//           lat: item.lat,
//           pop: item.pop
//         });
//       }
//     });
//     respoint.sort((a, b) => {
//       return a.lon - b.lon;
//     });
//     const rowArr = [...respoint];
//     respoint.sort((a, b) => {
//       return a.lat - b.lat;
//     });
//     const columarr = [...respoint];
//     const rows = [];
//     const colums = [];

//     let thisnum = 1;
//     let linarr = [];
//     rowArr.forEach(item => {
//       if (item.lon !== thisnum) {
//         if (linarr.length !== 0) {
//           linarr.sort((a, b) => {
//             return a.lat - b.lat;
//           });
//           const linearr = this.cutLines(linarr, spacing, "lat");
//           linearr.map(line => {
//             rows.push(line);
//           });
//         }
//         linarr = [item];
//       } else {
//         linarr.push(item);
//       }
//       thisnum = item.lon;
//     });
//     columarr.forEach(item => {
//       if (item.lat !== thisnum) {
//         if (linarr.length !== 0) {
//           linarr.sort((a, b) => {
//             return a.lon - b.lon;
//           });
//           const linearr = this.cutLines(linarr, spacing, "lon");
//           linearr.forEach(line => {
//             colums.push(line);
//           });
//         }
//         linarr = [item];
//       } else {
//         linarr.push(item);
//       }
//       thisnum = item.lat;
//     });
//     const lines = [...rows, ...colums];

//     return lines;
//   }

//   /**
//    * @description: 切断距离过远的线条
//    * @param {*} points
//    * @param {*} space
//    * @param {*} lineType
//    * @return {*}
//    * @author: cy
//    */

//   cutLines(points, space, lineType) {
//     const cutPoints = [];
//     points.map((item, index) => {
//       if (index > 1 && item[lineType] - points[index - 1][lineType] > space) {
//         cutPoints.push(index);
//       }
//     });
//     if (cutPoints.length === 0) {
//       return [points];
//     } else {
//       // debugger
//       const lineArr = [];
//       for (let i = 0; i < cutPoints.length + 1; i++) {
//         if (i === cutPoints.length) {
//           lineArr.push(points.slice(cutPoints[i - 1]));
//         } else if (i === 0) {
//           lineArr.push(points.slice(0, cutPoints[i]));
//         } else {
//           lineArr.push(points.slice(cutPoints[i - 1], cutPoints[i]));
//         }
//       }
//       return lineArr;
//     }
//   }

//   /**
//    * @description: 绘制线
//    * @param {*} row
//    * @return {*}
//    * @author: cy
//    */
//   drawLine(row) {
//     const vertices1 = [];
//     const vertices = [];
//     const colors = [];
//     const geometry = new THREE.BufferGeometry();
//     row.forEach(coordinate => {
//       const { lon, lat, pop } = coordinate;
//       vertices.push(lon, lat, pop);
//       vertices1.push(lon, lat, pop);
//       colors.push(...this.getColorByValue(pop));
//     });
//     const material = new THREE.LineBasicMaterial({
//       linewidth: 200,
//       vertexColors: true,
//       morphTargets: true
//     });
//     const vertexShaderReplacements = [
//       {
//         from: "#include <morphtarget_pars_vertex>",
//         to: `
//           uniform float morphTargetInfluences[8];
//         `
//       },
//       {
//         from: "#include <morphnormal_vertex>",
//         to: `
//         `
//       },
//       {
//         from: "#include <morphtarget_vertex>",
//         to: `
//           transformed += (morphTarget0 - position) * morphTargetInfluences[0];
//           transformed += (morphTarget1 - position) * morphTargetInfluences[1];
//           transformed += (morphTarget2 - position) * morphTargetInfluences[2];
//           transformed += (morphTarget3 - position) * morphTargetInfluences[3];
//         `
//       },
//       {
//         from: "#include <color_pars_vertex>",
//         to: `
//           varying vec3 vColor;
//           attribute vec3 morphColor0;
//           attribute vec3 morphColor1;
//           attribute vec3 morphColor2;
//           attribute vec3 morphColor3;
//         `
//       },
//       {
//         from: "#include <color_vertex>",
//         to: `
//           vColor.xyz = color * (1.- morphTargetInfluences[0]) +
//                        morphColor0 * morphTargetInfluences[0] +
//                        morphColor1 * morphTargetInfluences[1] +
//                        morphColor2 * morphTargetInfluences[2] +
//                        morphColor3 * morphTargetInfluences[3];
//         `
//       }
//     ];
//     material.onBeforeCompile = shader => {
//       vertexShaderReplacements.forEach(rep => {
//         shader.vertexShader = shader.vertexShader.replace(rep.from, rep.to);
//       });
//     };
//     geometry.setAttribute(
//       "position",
//       new THREE.Float32BufferAttribute(vertices, 3)
//     );
//     geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
//     geometry.setAttribute(
//       "morphColor0",
//       new THREE.Float32BufferAttribute(colors, 3)
//     );
//     geometry.morphAttributes.position = [];
//     geometry.morphAttributes.color = [];
//     geometry.morphAttributes.position[0] = new THREE.Float32BufferAttribute(
//       vertices1,
//       3
//     );
//     geometry.morphAttributes.color[0] = new THREE.Float32BufferAttribute(
//       colors,
//       3
//     );
//     const lineMesh = new THREE.Line(geometry, material);
//     return lineMesh;
//   }

//   /**
//    * @description: 根据值返回颜色
//    * @param {*} value
//    * @return {*}
//    * @author: cy
//    */
//   getColorByValue(value) {
//     const colors = [
//       new THREE.Color(`rgb( 35, 100, 120)`),
//       new THREE.Color(`rgb( 0, 128, 0)`),
//       new THREE.Color(`rgb( 171, 190, 52)`),
//       new THREE.Color(`rgb( 193,166,17)`),
//       new THREE.Color(`rgb( 214, 96, 53)`),
//       new THREE.Color(`rgb( 234, 57, 45)`),
//       new THREE.Color(`rgb( 234, 57, 45)`)
//     ];
//     const tvalue = Number(value);
//     if (tvalue < 17) {
//       return [colors[0].r, colors[0].g, colors[0].b];
//     } else if (tvalue <= 400) {
//       return [colors[1].r, colors[1].g, colors[1].b];
//     } else if (tvalue < 750) {
//       return [colors[2].r, colors[2].g, colors[2].b];
//     } else if (tvalue < 1300) {
//       return [colors[3].r, colors[3].g, colors[3].b];
//     } else if (tvalue < 3000) {
//       return [colors[4].r, colors[4].g, colors[4].b];
//     } else if (tvalue < 3500) {
//       return [colors[5].r, colors[5].g, colors[5].b];
//     } else {
//       return [colors[6].r, colors[6].g, colors[6].b];
//     }
//   }

//   /**
//    * @description: 线段插值
//    * @param {*} line
//    * @return {*}
//    * @author: cy
//    */
//   lineInterpolation(line, issaveold = true) {
//     // const res = line.reduce((pre, cur, index, arr) => {
//     //   if (index === 0) {
//     //     if (issaveold) pre.push(cur)
//     //   } else {
//     //     const InterpolationLine = JSON.parse(JSON.stringify(arr[index - 1]))
//     //     InterpolationLine.gridid = `${cur.gridid}-1`
//     //     InterpolationLine.districtid = cur.districtid
//     //     InterpolationLine.lat = (cur.lat + arr[index - 1].lat) / 2
//     //     InterpolationLine.lon = (cur.lon + arr[index - 1].lon) / 2
//     //     InterpolationLine.pop = (cur.pop + arr[index - 1].pop) / 2
//     //     pre.push(InterpolationLine)
//     //     if (issaveold) pre.push(cur)
//     //   }
//     //   return pre
//     // }, [])

//     const res = [];
//     for (let i = 0; i < line.length; i++) {
//       if (i === 0) {
//         res.push(line[i]);
//       } else {
//         const deepCopyLine = JSON.parse(JSON.stringify(line[i - 1]));
//         deepCopyLine.gridid = `${line[i].gridid}-1`;
//         deepCopyLine.districtid = line[i].districtid;
//         deepCopyLine.lat = (line[i].lat + line[i - 1].lat) / 2;
//         deepCopyLine.lon = (line[i].lon + line[i - 1].lon) / 2;
//         deepCopyLine.pop = (line[i].pop + line[i - 1].pop) / 2;
//         res.push(deepCopyLine);
//         res.push(line[i]);
//       }
//     }

//     return res;
//   }

//   /**
//    * @description: 获取插值点
//    * @param {*} line
//    * @return {*}
//    * @author: cy
//    */
//   PointInterpolation(lines) {
//     const respoints = [];
//     lines.map(item => {
//       respoints.push(...this.lineInterpolation(this.lineInterpolation(item)));
//     });
//     const newdata = [];

//     const n = respoints.length;
//     for (let i = 0; i < n; i++) {
//       let hs = true;
//       for (let j = i + 1; j < n; j++) {
//         if (
//           respoints[i].lat === respoints[j].lat &&
//           respoints[i].lon === respoints[j].lon
//         ) {
//           hs = false;
//           break;
//         }
//       }
//       if (hs) newdata.push(respoints[i]);
//     }
//     return newdata;
//   }

//   /**
//    * @description: 绘制网格
//    * @param {*} data
//    * @return {*}
//    * @author: cy
//    */
//   drawGrip(data) {
//     const lines = this.getLines(data, true);
//     // const points = this.PointInterpolation(lines)
//     // // const content = JSON.stringify(points)
//     // // const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
//     // // saveAs(blob, 'hello world.txt')
//     // const reslines = this.getLines(points, false)
//     this.currentline = lines;
//     const lineGroup = new THREE.Group();
//     lines.forEach((line, index) => {
//       const lineMesh = this.drawLine(line);
//       lineMesh.userdata = { lineindex: index };
//       // lineMesh.layers.enable(0);
//       // lineMesh.layers.set(0);
//       lineGroup.add(lineMesh);
//     });

//     // const lineGroup = this.drawPlane(data)
//     return lineGroup;
//   }

//   /**
//    * @description: 根据数据更新原网格
//    * @param {*} grid
//    * @param {*} data
//    * @return {*}
//    * @author: cy
//    */
//   updateGrid(grid, data, callback = () => {}) {
//     const lines = this.getLines(data, true);
//     // const points = this.PointInterpolation(lines);

//     // const reslines = this.getLines(points, false);
//     const currentline = this.currentline;
//     grid.traverse(child => {
//       const userdata = child.userdata;
//       if (userdata) {
//         const lineIndex = userdata.lineindex;
//         const vertices = [];
//         const colors = [];
//         for (let i = 0; i < lines[lineIndex].length; i++) {
//           const item = lines[lineIndex][i];
//           vertices.push(item.lon, item.lat, item.pop);
//           colors.push(...this.getColorByValue(item.pop));
//         }
//         child.geometry.deleteAttribute("morphColor0");
//         child.geometry.setAttribute(
//           "morphColor0",
//           new THREE.Float32BufferAttribute(colors, 3)
//         );
//         child.geometry.morphAttributes.position = [];
//         child.geometry.morphAttributes.position[0] = new THREE.Float32BufferAttribute(
//           vertices,
//           3
//         );
//       }
//     });
//     const tween1 = new TWEEN.Tween({ endPointIndex: 0 })
//       .to({ endPointIndex: 1 }, 1000)
//       .onUpdate(iii => {
//         // if (iii.endPointIndex % 0.3 === 0) {
//         grid.traverse(child => {
//           const userdata = child.userdata;
//           if (userdata) {
//             child.morphTargetInfluences[0] = iii.endPointIndex;
//           }
//         });
//         // }
//       })
//       .onComplete(() => {
//         grid.traverse(child => {
//           const userdata = child.userdata;
//           if (userdata) {
//             const lineIndex = userdata.lineindex;
//             const vertices = [];
//             const colors = [];
//             for (let i = 0; i < lines[lineIndex].length; i++) {
//               const item = lines[lineIndex][i];
//               vertices.push(item.lon, item.lat, item.pop);
//               colors.push(...this.getColorByValue(item.pop));
//             }
//             child.geometry.setAttribute(
//               "color",
//               new THREE.Float32BufferAttribute(colors, 3)
//             );
//             child.geometry.setAttribute(
//               "position",
//               new THREE.Float32BufferAttribute(vertices, 3)
//             );
//             child.geometry.attributes.position.needsUpdate = true;
//             child.geometry.attributes.color.needsUpdate = true;
//           }
//         });
//         callback();
//       });
//     tween1.start();
//   }
// }
