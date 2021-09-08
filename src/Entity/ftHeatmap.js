/* eslint-disable no-underscore-dangle */
/*
 * @Description:
 * @Autor: cy
 * @Date: 2021-08-31 15:37:28
 * @LastEditors: cy
 * @LastEditTime: 2021-09-08 15:03:21
 */

import Heatmap from 'heatmap.js';
import * as THREE from 'three';

/**
 * @description  生成热力图
 * @returns {Mesh} 根据参数返回热力图
 * @version 1.0.0
 */
class ftHeatMap {
  /**
   *
   * @param {object} obj -参数。包括geojson点集、canvas宽和高，维度、热力图参数、3d热力图高度
   * @returns {Mesh} 返回的热力图mesh
   */

  constructor(obj) {
    const {
      features,
      canvasWidth,
      canvasHeight,
      dimension = '2d',
      heatmapOption,
      meshHeight
    } = obj;
    const heatmapCanvans = document.createElement('div');
    heatmapCanvans.style.display = 'none';
    heatmapCanvans.style.width = `${canvasWidth}px`;
    heatmapCanvans.style.height = `${canvasHeight}px`;
    heatmapCanvans.style.position = 'absolute';
    heatmapCanvans.style.top = '0';
    heatmapCanvans.style.left = '0';
    const app = document.getElementsByTagName('body')[0];
    app.appendChild(heatmapCanvans);
    const points = [];
    // 求最大最小经纬度
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let max = 0;
    for (let j = 0; j < features.length; j += 1) {
      // const { lon, lat, value } = features[j];
      const lon = features[j].coordinates[0];
      const lat = features[j].coordinates[1];
      const { value } = features[j].properties;
      minX = Math.min(minX, lon);
      minY = Math.min(minY, lat);
      maxX = Math.max(maxX, lon);
      maxY = Math.max(maxY, lat);
      max = Math.max(max, value);
    }
    // 计算 width ,heigh
    const width = Math.floor(Math.abs(maxX - minX));
    const height = Math.floor(Math.abs(maxY - minY));
    for (let m = 0; m < features.length; m += 1) {
      const dataItem = {
        lon: features[m].coordinates[0],
        lat: features[m].coordinates[1],
        value: features[m].properties.value
      };
      const point = {
        x: (Math.floor(dataItem.lon - minX) / width) * canvasWidth,
        y: ((this.height - Math.floor(dataItem.lat - minY)) / height) * canvasHeight,
        value: dataItem.value
        // value: 30
      };
      points.push(point);
    }
    let currentMesh;
    if (dimension === '3d') {
      currentMesh = this.creat3DHeatMap(
        points,
        heatmapCanvans,
        width,
        height,
        max,
        heatmapOption,
        meshHeight
      );
    } else {
      currentMesh = this.creatHeatMap(points, heatmapCanvans, width, height, max, heatmapOption);
    }
    app.removeChild(heatmapCanvans);
    return currentMesh;
  }

  // 创建热力图+
  creat3DHeatMap(points, heatmapCanvans, width, height, max, heatmapOption, meshHeight) {
    const data = {
      max,
      min: 0,
      data: points
    };
    // console.log('生成热力图2', document.querySelector('#heatmap-canvas'))
    const heatmapInstance = Heatmap.create({
      container: heatmapCanvans,
      blur: heatmapOption.blur ? heatmapOption.blur : '.8',
      radius: heatmapOption.radius ? heatmapOption.radius : 55,
      valueField: heatmapOption.valueField ? heatmapOption.valueField : 'value',
      gradient: heatmapOption.gradient
        ? heatmapOption.gradient
        : {
            '.1': '#00008B',
            '.25': '#00FF00',
            '.5': '#00FF00',
            '.55': '#FFFF33',
            // '.75': '#FF6600',
            '.8': '#FF3333'
          }
    });
    heatmapInstance.setData(data);
    const texture = new THREE.Texture(heatmapInstance._renderer.canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    const material = new THREE.ShaderMaterial({
      uniforms: {
        heightMap: { value: texture },
        heightRatio: { value: meshHeight || 1000 }
      },
      vertexShader: `
        uniform sampler2D heightMap;
        uniform float heightRatio;
        varying vec2 vUv;
        varying float hValue;
        varying vec3 cl;
        void main() {
			    vUv = uv;
			    vec3 pos = position;
		        cl = texture2D(heightMap, vUv).rgb;
		        hValue = texture2D(heightMap, vUv).r;
		        pos.z = hValue * heightRatio;
		        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos,1.0);
		    }
      `,
      fragmentShader: `
        varying float hValue;
        varying vec3 cl;
        void main() {
          float v = abs(hValue - 1.);
          gl_FragColor = vec4(cl, .8 - v * v) ;
		    }
      `,
      transparent: true
    });
    texture.needsUpdate = true;
    texture.dispose();
    const geometry = new THREE.PlaneBufferGeometry(
      width,
      height,
      // 2
      1e3,
      Math.floor((1e3 / width) * height)
    );
    const mesh = new THREE.Mesh(geometry, material);
    return mesh;
  }

  // 创建热力图+
  creatHeatMap(points, heatmapCanvans, width, height, max, heatmapOption) {
    const mapdata = {
      max,
      min: 0,
      data: points
    };
    let heatmapInstance = null;
    if (this.heatmapInstance) {
      heatmapInstance = this.heatmapInstance;
    } else {
      heatmapInstance = Heatmap.create({
        container: heatmapCanvans,
        blur: heatmapOption.blur ? heatmapOption.blur : '.8',
        radius: heatmapOption.radius ? heatmapOption.radius : 28,
        valueField: heatmapOption.valueField ? heatmapOption.valueField : 'value',
        gradient: heatmapOption.gradient
          ? heatmapOption.gradient
          : {
              '.1': '#00008B',
              '.25': '#00FF00',
              '.5': '#00FF00',
              '.55': '#FFFF33',
              // '.75': '#FF6600',
              '.8': '#FF3333'
            }
      });
      this.heatmapInstance = heatmapInstance;
    }
    heatmapInstance.setData(mapdata);
    this.heatmapInstance.repaint();
    // console.log('生成热力图')
    // eslint-disable-next-line no-underscore-dangle
    const texture = new THREE.Texture(heatmapInstance._renderer.canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 1
    });
    texture.needsUpdate = true;
    texture.dispose();
    const geometry = new THREE.PlaneBufferGeometry(
      width,
      height,
      1e3,
      Math.floor((1e3 / width) * height)
    );
    const mesh = new THREE.Mesh(geometry, material);
    return mesh;
  }
}

export default ftHeatMap;
