/* eslint-disable no-underscore-dangle */
/*
 * @Description:
 * @Autor: cy
 * @Date: 2021-08-31 15:37:28
 * @LastEditors: cy
 * @LastEditTime: 2023-05-25 09:27:22
 */

import Heatmap from 'heatmap.js';
import * as THREE from 'three';
import Entity from '../entity';
import { extend } from '../../Util/common';
// import pointpic from '../../assets/map/point.png';

/**
 * @description  生成热力图
 * @returns {Mesh} 根据参数返回热力图
 * @version 1.0.0
 */

class ftPointHeatMap extends Entity {
  /**
   *
   * @param {object} opts -参数。包括geojson点集、canvas宽和高，维度、热力图参数、3d热力图高度
   * @param {Array} opts.features -geojson点集
   * @param {number} opts.canvasWidth -canvas宽
   * @param {number} opts.canvasHeight -canvas高
   * @param {object} opts.heatmapOption -热力图参数
   * @param {number} opts.pointRadius -点热力点的半径
   * @param {number} opts.pointInterval -点之间的间隔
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
    super('ftpointheatmap', curOpt);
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
    const { features, center = [0, 0, 0], heatmapOption, pointRadius, pointInterval } = this;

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
    const heatmapCanvans = document.createElement('div');
    heatmapCanvans.style.width = `2000px`;
    heatmapCanvans.style.height = `${(height1 / width) * 2000}px`;
    heatmapCanvans.style.display = 'none';
    heatmapCanvans.style.position = 'absolute';
    heatmapCanvans.style.top = '0';
    heatmapCanvans.style.left = '0';
    const app = document.querySelector(`body`);
    app.appendChild(heatmapCanvans);
    for (let m = 0; m < features.length; m += 1) {
      const dataItem = {
        lon: features[m].coordinates[0],
        lat: features[m].coordinates[1],
        value: features[m].properties.value
      };
      const point = {
        x: (Math.floor(dataItem.lon - minX) / width) * 2000,
        y: ((height1 - Math.floor(dataItem.lat - minY)) / height1) * ((height1 / width) * 2000),
        value: dataItem.value
        // value: 30
      };
      points.push(point);
    }

    this.creatSciHeatMap(
      points,
      heatmapCanvans,
      width,
      height1,
      max,
      heatmapOption,
      pointRadius,
      pointInterval
    ).then(res => {
      res.position.set(...center);
      // app.removeChild(heatmapCanvans);
      this.entities.push(res);
      this.group.add(res);
    });
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.group.remove(this.entities[0]);
  }

  // 创建热力图+
  creatSciHeatMap(
    points,
    heatmapCanvans,
    width,
    height,
    max,
    heatmapOption,
    pointRadius,
    pointInterval
  ) {
    return new Promise(resolve => {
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
      heatmapInstance.repaint();
      const ancherCanvas = heatmapInstance._renderer.canvas;
      const anchorcontext = ancherCanvas.getContext('2d');
      const data = anchorcontext.getImageData(0, 0, ancherCanvas.width, ancherCanvas.height);
      this.drawTexture(ancherCanvas, data, pointRadius, pointInterval).then(res => {
        const texture = new THREE.Texture(res);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(1, 1);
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
        resolve(mesh);
      });
    });

    // const texture = new THREE.Texture(heatmapInstance._renderer.canvas);
  }

  drawTexture(ancherCanvas, data, pointRadius, pointInterval) {
    return new Promise(resolve => {
      // const img = new Image();
      // img.src = pointpic;
      // img.onload = () => {
      // const paintCanvas = document.createElement('canvas');
      // paintCanvas.width = 20;
      // paintCanvas.height = 20;
      const resultCanvas = document.createElement('canvas');
      resultCanvas.width = ancherCanvas.width;
      resultCanvas.height = ancherCanvas.height;
      // const pointxt = paintCanvas.getContext('2d');

      const resultxt = resultCanvas.getContext('2d');
      const dLength = data.data.length;
      const radius = pointRadius;
      const interval = pointInterval;
      let cury = interval;
      for (let i = 0; i < dLength; i += 4 * interval) {
        // 位置坐标
        const x = (i / 4) % ancherCanvas.width;
        const y = (i / 4 - x) / ancherCanvas.width;
        if (y === cury) {
          resultxt.fillStyle = `rgba(${data.data[i]},${data.data[i + 1]},${data.data[i + 2]},0.1)`;
          resultxt.fillRect(x - interval / 2, y - interval / 2, interval, interval);
          const grad = resultxt.createRadialGradient(x, y, 0, x, y, radius); // 创建一个渐变色线性对象
          grad.addColorStop(
            0,
            `rgba(${data.data[i]},${data.data[i + 1]},${data.data[i + 2]},${data.data[i + 3]})`
          ); // 定义渐变色颜色
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          resultxt.fillStyle = grad;
          resultxt.fillRect(x - radius, y - radius, radius * 2, radius * 2);
          // pointxt.clearRect(0, 0, 20,20);
          // pointxt.drawImage(img, 0, 0,20,20);
          // const pointdata = pointxt.getImageData(0, 0, img.width, img.height);
          // for (let index = 0; index < pointdata.data.length; index += 4) {
          //   // eslint-disable-next-line operator-assignment
          //   pointdata.data[index] = parseInt((data.data[i] / 255) * pointdata.data[index], 10);
          //   pointdata.data[index + 1] = parseInt(
          //     (data.data[i + 1] / 255) * pointdata.data[index + 1],
          //     10
          //   );
          //   pointdata.data[index + 2] = parseInt(
          //     (data.data[i + 2] / 255) * pointdata.data[index + 2],
          //     10
          //   );
          // }
          // pointxt.putImageData(pointdata, 0, 0);
          // const newimg = new Image();
          // newimg.src = paintCanvas.toDataURL('image/png');
          // resultxt.drawImage(paintCanvas, x - 5, y - 5, 12, 12);
        } else if (y - cury === 1) {
          cury += interval;
        }
      }
      resolve(resultCanvas);
      // };
    });
  }

  static getInterval(interval, value) {
    let bili = 1;
    const subsection = {
      0.22: 1.4,
      0.14: 2.2,
      0.1: 3.4,
      0.05: 4.8,
      0.03: 10,
      0.015: 19
    };
    const keys = Object.keys(subsection);
    keys.forEach(key => {
      if (value < parseFloat(key) || value > 1 - parseFloat(key)) {
        bili = subsection[key];
      }
    });
    return parseInt(interval * bili, 10);
  }
}

export default ftPointHeatMap;
