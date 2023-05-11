/* eslint-disable no-underscore-dangle */
/*
 * @Description:
 * @Autor: cy
 * @Date: 2021-08-31 15:37:28
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-23 19:37:54
 */

import Heatmap from 'heatmap.js';
import * as THREE from 'three';
import Entity from '../entity';
import { extend } from '../../Util/common';
/**
 * @description  生成热力图
 * @returns {Mesh} 根据参数返回热力图
 * @version 1.0.0
 */

class ftHeatMap extends Entity {
  /**
   *
   * @param {object} opts -参数。包括geojson点集、canvas宽和高，维度、热力图参数、3d热力图高度
   * @param {Array} opts.features -geojson点集
   * @param {number} opts.canvasWidth -canvas宽
   * @param {number} opts.canvasHeight -canvas高
   * @param {string} opts.dimension -维度  '2d'
   * @param {object} opts.heatmapOption -热力图参数
   * @param {object} opts.height - 3D热力图高度
   * @example 
   * ftthree.ftHeatMap({
      features,
      canvasWidth,
      canvasHeight,
      dimension,
      heatmapOption,
      height
    })
   * @returns {fthree.Mesh} 返回的热力图对象
   */

  constructor(opts) {
    const curOpt = { ...opts };
    super('ftheatmap', curOpt);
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
    const {
      features,
      canvasWidth,
      canvasHeight,
      center = [0, 0, 0],
      dimension = '2d',
      heatmapOption,
      height
    } = this;
    const heatmapCanvans = document.createElement('div');
    heatmapCanvans.style.width = `${canvasWidth}px`;
    heatmapCanvans.style.height = `${canvasHeight}px`;
    heatmapCanvans.style.display = 'none';
    heatmapCanvans.style.position = 'absolute';
    heatmapCanvans.style.top = '0';
    heatmapCanvans.style.left = '0';
    const app = document.querySelector(`body`);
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
    const height1 = Math.floor(Math.abs(maxY - minY));
    for (let m = 0; m < features.length; m += 1) {
      const dataItem = {
        lon: features[m].coordinates[0],
        lat: features[m].coordinates[1],
        value: features[m].properties.value
      };
      const point = {
        x: (Math.floor(dataItem.lon - minX) / width) * canvasWidth,
        y: ((height1 - Math.floor(dataItem.lat - minY)) / height1) * canvasHeight,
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
        height1,
        max,
        heatmapOption,
        height
      );
    } else {
      currentMesh = this.creatHeatMap(points, heatmapCanvans, width, height1, max, heatmapOption);
    }
    currentMesh.position.set(...center);
    // app.removeChild(heatmapCanvans);
    this.entities.push(currentMesh);
    this.group.add(currentMesh);
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.group.remove(this.entities[0]);
  }

  // 创建热力图+
  creat3DHeatMap(points, heatmapCanvans, width, height, max, heatmapOption, meshHeight) {
    const heatmapdata = {
      max,
      min: 0,
      data: points
    };
    const heatmapInstance = Heatmap.create({
      container: heatmapCanvans,
      blur: heatmapOption ? heatmapOption.blur : '.8',
      radius: heatmapOption ? heatmapOption.radius : 28,
      valueField: heatmapOption ? heatmapOption.valueField : 'value',
      gradient: heatmapOption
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
    heatmapInstance.setData(heatmapdata);
    const texture = new THREE.Texture(heatmapInstance._renderer.canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    const material = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: {
        heightMap: { value: texture },
        heightRatio: { value: meshHeight || 1000 },
        fogColor: { type: 'c', value: this.viewer.scene.fog.color },
        fogNear: { type: 'f', value: this.viewer.scene.fog.near },
        fogFar: { type: 'f', value: this.viewer.scene.fog.far }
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
      transparent: true,
      fog: true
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
    mesh.rotateX(Math.PI / 2);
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
    const config = {
      container: heatmapCanvans,
      blur: heatmapOption ? heatmapOption.blur : '.8',
      radius: heatmapOption ? heatmapOption.radius : 28,
      valueField: heatmapOption ? heatmapOption.valueField : 'value',
      gradient: heatmapOption
        ? heatmapOption.gradient
        : {
            '.1': '#00008B',
            '.25': '#00FF00',
            '.5': '#00FF00',
            '.55': '#FFFF33',
            // '.75': '#FF6600',
            '.8': '#FF3333'
          }
    };
    heatmapInstance = Heatmap.create(config);

    heatmapInstance.setData(mapdata);

    heatmapInstance.repaint();
    // eslint-disable-next-line no-underscore-dangle
    const texture = new THREE.Texture(heatmapInstance._renderer.canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.encoding = THREE.sRGBEncoding;
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      side: THREE.DoubleSide,
      // color: new THREE.Color('#00ff00'),
      transparent: true,
      opacity: 1
    });
    texture.needsUpdate = true;
    texture.dispose();
    const geometry = new THREE.PlaneGeometry(width, height);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotateX(Math.PI / 2);
    return mesh;
  }
}

export default ftHeatMap;
