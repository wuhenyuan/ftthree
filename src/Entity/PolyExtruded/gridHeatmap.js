/* eslint-disable no-debugger */
/* eslint-disable no-unused-vars */
/* eslint-disable no-param-reassign */
/* eslint-disable prefer-destructuring */
/* eslint-disable no-else-return */
/* eslint-disable array-callback-return */
/*
 * @Description:
 * @Autor: cy
 * @Date: 2021-05-13 14:34:14
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-23 20:02:36
 */
import * as THREE from 'three';
import TWEEN from '@tweenjs/tween.js';
import Entity from '../entity';
import { extend } from '../../Util/common';
/**
 * @description  生成网格热力图
 * @returns {Group} 根据参数返回网格热力图
 * @version 1.0.0
 */
class GridHeatMap extends Entity {
  /**
   **
   *
   * @description 网格热力图
   * @param {object} opts - 参数
   * @param {Array} opts.data - 需要绘制的数据
   * @param {number} opts.space - 分段数
   * @example
   * ftthree.GridHeatMap({
   * data: [{
   * geometry: {
   * coordinates:[112,23]
   * },
   * properties:{
   * value: 'value'
   * }
   * }],
   * gradient:{
   * '.1': '#00008B',
   * '.25': '#00FF00',
   * '.5': '#00FF00',
   * '.55': '#FFFF33',
   * // '.75': '#FF6600',
   * '.8': '#FF3333'
   * },
   * space:10
   * })
   * @returns {Group} 返回网格group
   */

  constructor(opts) {
    const curOpt = { ...opts };
    super('gridheatmap', curOpt);
    extend(this, curOpt);
    this.addEventListener('entity_add', info => {
      this.group = info.group;
      this.add();
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });
  }

  add() {
    this.id = this.createUuid();
    const { data, gradient, space } = this;
    const gridGroup = this.drawGrid(data, gradient, space);
    this.entities.push(gridGroup);
    this.group.add(gridGroup);
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.group.remove(this.entities[0]);
  }

  static getLines(points, spacing = 700) {
    const respoint = [];
    points.forEach(item => {
      respoint.push({
        lon: item.coordinates[0],
        lat: item.coordinates[1],
        value: item.properties.value
      });
    });
    respoint.sort((a, b) => {
      return a.lon - b.lon;
    });
    const rowArr = [...respoint];
    respoint.sort((a, b) => {
      return a.lat - b.lat;
    });
    const columarr = [...respoint];
    const rows = [];
    const colums = [];

    let thisnum = 1;
    let linarr = [];
    rowArr.forEach(item => {
      if (item.lon !== thisnum) {
        if (linarr.length !== 0) {
          linarr.sort((a, b) => {
            return a.lat - b.lat;
          });
          const linearr = GridHeatMap.cutLines(linarr, spacing, 'lat');
          linearr.map(line => {
            rows.push(line);
          });
        }
        linarr = [item];
      } else {
        linarr.push(item);
      }
      thisnum = item.lon;
    });
    columarr.forEach(item => {
      if (item.lat !== thisnum) {
        if (linarr.length !== 0) {
          linarr.sort((a, b) => {
            return a.lon - b.lon;
          });
          const linearr = GridHeatMap.cutLines(linarr, spacing, 'lon');
          linearr.forEach(line => {
            colums.push(line);
          });
        }
        linarr = [item];
      } else {
        linarr.push(item);
      }
      thisnum = item.lat;
    });
    const lines = [...rows, ...colums];

    return lines;
  }

  // /**
  //  *
  //  * @description 切断距离过远的线条
  //  * @param {*} points -要切断的点
  //  * @param {*} space -切断的距离，一条线上超过这个距离的两个点将被切断
  //  * @param {*} lineType
  //  * @returns {*}
  //  * @author cy
  //  */

  static cutLines(points, space, lineType) {
    const cutPoints = [];
    points.map((item, index) => {
      if (index > 1 && item[lineType] - points[index - 1][lineType] > space) {
        cutPoints.push(index);
      }
    });
    if (cutPoints.length === 0) {
      return [points];
    } else {
      // debugger
      const lineArr = [];
      for (let i = 0; i < cutPoints.length + 1; i++) {
        if (i === cutPoints.length) {
          lineArr.push(points.slice(cutPoints[i - 1]));
        } else if (i === 0) {
          lineArr.push(points.slice(0, cutPoints[i]));
        } else {
          lineArr.push(points.slice(cutPoints[i - 1], cutPoints[i]));
        }
      }
      return lineArr;
    }
  }

  // /**
  //  *
  //  * @description 绘制线
  //  * @param {*} row -线数组
  //  * @param {*} max -最大value值
  //  * @param {*} gradient -颜色分层方案
  //  * @returns {Mesh} 返回线mesh
  //  */

  static drawLine(row, max, gradient) {
    const vertices1 = [];
    const vertices = [];
    const colors = [];
    const geometry = new THREE.BufferGeometry();
    row.forEach(coordinate => {
      const { lon, lat, value } = coordinate;
      vertices.push(lon, value, lat);
      vertices1.push(lon, value, lat);
      colors.push(...GridHeatMap.getColorByValue(value, max, gradient));
    });
    const material = new THREE.LineBasicMaterial({
      linewidth: 200,
      vertexColors: true
      // morphTargets: true
    });
    const vertexShaderReplacements = [
      {
        from: '#include <morphtarget_pars_vertex>',
        to: `
          uniform float morphTargetInfluences[8];
        `
      },
      {
        from: '#include <morphnormal_vertex>',
        to: `
        `
      },
      {
        from: '#include <morphtarget_vertex>',
        to: `
          transformed += (morphTarget0 - position) * morphTargetInfluences[0];
          transformed += (morphTarget1 - position) * morphTargetInfluences[1];
          transformed += (morphTarget2 - position) * morphTargetInfluences[2];
          transformed += (morphTarget3 - position) * morphTargetInfluences[3];
        `
      },
      {
        from: '#include <color_pars_vertex>',
        to: `
          varying vec3 vColor;
          attribute vec3 morphColor0;
          attribute vec3 morphColor1;
          attribute vec3 morphColor2;
          attribute vec3 morphColor3;
        `
      },
      {
        from: '#include <color_vertex>',
        to: `
          vColor.xyz = color * (1.- morphTargetInfluences[0]) +
                       morphColor0 * morphTargetInfluences[0] +
                       morphColor1 * morphTargetInfluences[1] +
                       morphColor2 * morphTargetInfluences[2] +
                       morphColor3 * morphTargetInfluences[3];
        `
      }
    ];
    material.onBeforeCompile = shader => {
      vertexShaderReplacements.forEach(rep => {
        shader.vertexShader = shader.vertexShader.replace(rep.from, rep.to);
      });
    };
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setAttribute('morphColor0', new THREE.Float32BufferAttribute(colors, 3));
    geometry.morphAttributes.position = [];
    geometry.morphAttributes.color = [];
    geometry.morphAttributes.position[0] = new THREE.Float32BufferAttribute(vertices1, 3);
    geometry.morphAttributes.color[0] = new THREE.Float32BufferAttribute(colors, 3);
    const lineMesh = new THREE.Line(geometry, material);
    return lineMesh;
  }

  // /**
  //  * @description 根据值返回颜色
  //  * @param {*} value
  //  * @returns {*} - RGB数组
  //  * @author cy
  //  */

  static getColorByValue(value, max = 100, gradient) {
    const curgradient = gradient || {
      '.1': '#00008B',
      '.25': '#00FF00',
      '.5': '#00FF00',
      '.55': '#FFFF33',
      // '.75': '#FF6600',
      '.8': '#FF3333'
    };

    const keys = Object.keys(curgradient);
    const defaultcolor = new THREE.Color(curgradient[keys[keys.length - 1]]);
    let resColor = [defaultcolor.r, defaultcolor.g, defaultcolor.b];
    keys.reverse().forEach(key => {
      const dotvalue = parseFloat(key) * max;
      if (value < dotvalue) {
        const colors = new THREE.Color(curgradient[key]);
        resColor = [colors.r, colors.g, colors.b];
      }
    });
    return resColor;
  }

  // /**
  //  *
  //  * @param {*} data -绘制数据
  //  * @param {*} gradient -颜色分段方案
  //  */

  drawGrid(data, gradient, space = 10) {
    const lines = GridHeatMap.getLines(data, space);
    let max = 0;
    for (let j = 0; j < data.length; j += 1) {
      const { value } = data[j].properties;
      max = Math.max(max, value);
    }
    this.currentline = lines;
    const lineGroup = new THREE.Group();
    lines.forEach((line, index) => {
      const lineMesh = GridHeatMap.drawLine(line, max, gradient);
      lineMesh.userdata = { lineindex: index };
      // lineMesh.layers.enable(0);
      // lineMesh.layers.set(0);
      lineGroup.add(lineMesh);
    });

    // const lineGroup = this.drawPlane(data)
    return lineGroup;
  }

  /**
   *
   * @description 更新网格。如果需要动态变化，需要调用TWEEN库
   * @param {Group} grid -需要更新的网格
   * @param {Array} data -用来更新网格的数据,需要与创建时的数据除了数值value之外其他相同
   * @param {object} gradient -颜色分层对象,默认使用内置的分层
   * @param {boolean} isAnimation -是否动态变化，默认为否
   * @param {number} animationTime -动态变化时间  默认为1000毫秒
   * @param {Function} callback -回调函数，完成修改后调用
   */

  static updateGrid(obj) {
    const {
      gridheatmap,
      data,
      gradient = null,
      space,
      isAnimation = false,
      animationTime = 1000,
      callback = () => {}
    } = obj;
    const mesh = gridheatmap.entities[0];

    // eslint-disable-next-line no-undef
    const lines = GridHeatMap.getLines(data, space);
    let max = 0;
    for (let j = 0; j < data.length; j += 1) {
      const { value } = data[j].properties;
      max = Math.max(max, value);
    }
    mesh.traverse(child => {
      const userdata = child.userdata;
      if (userdata) {
        const lineIndex = userdata.lineindex;
        const vertices = [];
        const colors = [];
        for (let i = 0; i < lines[lineIndex].length; i++) {
          const item = lines[lineIndex][i];
          vertices.push(item.lon, item.value, item.lat);
          colors.push(...GridHeatMap.getColorByValue(item.value, max, gradient));
        }
        child.geometry.deleteAttribute('morphColor0');
        child.geometry.setAttribute('morphColor0', new THREE.Float32BufferAttribute(colors, 3));
        child.geometry.morphAttributes.position = [];
        child.geometry.morphAttributes.position[0] = new THREE.Float32BufferAttribute(vertices, 3);
      }
    });
    if (isAnimation) {
      const tween1 = new TWEEN.Tween({ endPointIndex: 0 })
        .to({ endPointIndex: 1 }, animationTime)
        .onUpdate(iii => {
          // if (iii.endPointIndex % 0.3 === 0) {
          mesh.traverse(child => {
            const userdata = child.userdata;
            if (userdata) {
              child.morphTargetInfluences[0] = iii.endPointIndex;
            }
          });
          // }
        })
        .onComplete(() => {
          mesh.traverse(child => {
            const userdata = child.userdata;
            if (userdata) {
              const lineIndex = userdata.lineindex;
              const vertices = [];
              const colors = [];
              for (let i = 0; i < lines[lineIndex].length; i++) {
                const item = lines[lineIndex][i];
                vertices.push(item.lon, item.lat, item.value);
                colors.push(...GridHeatMap.getColorByValue(item.value, max, gradient));
              }
              child.geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
              child.geometry.setAttribute(
                'position',
                new THREE.Float32BufferAttribute(vertices, 3)
              );
              child.geometry.attributes.position.needsUpdate = true;
              child.geometry.attributes.color.needsUpdate = true;
            }
          });
          gridheatmap.data = data;
          gridheatmap.gradient = gradient;
          gridheatmap.space = space;
          callback();
        });
      tween1.start();
    } else {
      const changePromise = new Promise(() => {
        mesh.traverse(child => {
          const userdata = child.userdata;
          if (userdata) {
            child.morphTargetInfluences[0] = 1;
          }
        });
      });
      changePromise.then(() => {
        mesh.traverse(child => {
          const userdata = child.userdata;
          if (userdata) {
            const lineIndex = userdata.lineindex;
            const vertices = [];
            const colors = [];
            for (let i = 0; i < lines[lineIndex].length; i++) {
              const item = lines[lineIndex][i];
              vertices.push(item.lon, item.lat, item.value);
              colors.push(...GridHeatMap.getColorByValue(item.value, max, gradient));
            }
            child.geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
            child.geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
            child.geometry.attributes.position.needsUpdate = true;
            child.geometry.attributes.color.needsUpdate = true;
          }
        });
        gridheatmap.data = data;
        gridheatmap.gradient = gradient;
        gridheatmap.space = space;
        callback();
      });
    }
  }
}
export default GridHeatMap;
