/*
 * @Description:
 * @Autor: cy
 * @Date: 2021-07-01 14:55:15
 * @LastEditors: cy
 * @LastEditTime: 2021-09-13 16:27:05
 */
import * as THREE from 'three';

export default class lineText {
  /**
   *
   * @param {*} features - 需要绘制的feature数组
   * @param {*} showfield - 要显示字符串的字段名
   * @param {*} fontsize - 字体大小
   * @param {*} fontcolor -字体颜色
   * @param {*} fonturl - 字体文件的地址
   * @returns {Promise} 返回一个返回mesh的promise
   */

  constructor(features, showfield = 'value', fontsize = 10, fontcolor = 'black', fonturl) {
    const obj = {
      features,
      showfield,
      fontsize,
      fontcolor,
      fonturl
    };
    return this.createLineText(obj);
  }

  createLineText(obj) {
    const { features, showfield, fontsize, fontcolor, fonturl } = obj;
    return new Promise((resolve, reject) => {
      try {
        const loader = new THREE.FontLoader();
        loader.load(
          fonturl,
          // 'http://10.0.3.10/smart_city_traffic/mapSources/font/font.typeface.json',
          font => {
            const textgroup = new THREE.Group();
            features.map(data => {
              const text = data.properties[showfield];
              const { coordinates } = data.geometry;
              const basePath = [];

              const path = coordinates.map(coord => {
                const vector3 = new THREE.Vector3(coord[0], coord[1], 0);
                const { x, y, z } = vector3;
                basePath.push(x, y, z);
                return vector3;
              });
              const curve = new THREE.CatmullRomCurve3(path);
              curve.curveType = 'centripetal';
              curve.closed = false;

              const matLite = new THREE.MeshBasicMaterial({
                color: fontcolor,
                transparent: true,
                opacity: 1,
                side: THREE.DoubleSide
              });
              const message = text.split('');

              const line = curve.getSpacedPoints(message.length + 1);
              const positions = this.getWordPosition(line);
              message.forEach((element, index) => {
                const shapes = font.generateShapes(element, fontsize);
                const geometry = new THREE.ShapeGeometry(shapes);
                // geometry.rotateX(Math.PI / 2);
                const textmesh = new THREE.Mesh(geometry, matLite);
                textmesh.position.set(positions[index].x, positions[index].y, positions[index].z);
                textgroup.add(textmesh);
              });
            });

            resolve(textgroup);
          }
        );
      } catch (e) {
        reject(e);
      }
    });
  }

  getWordPosition(line) {
    // 翻转线顺序至从上到下，从左到右
    const startPoint = line[0];
    const endPoint = line[line.length - 1];
    const xArea = startPoint.x - endPoint.x;
    const yArea = startPoint.y - endPoint.y;
    if (Math.abs(xArea) > Math.abs(yArea) || Math.abs(yArea) === 0) {
      if (xArea > 0) {
        line.reverse();
      }
    } else if (Math.abs(xArea) < Math.abs(yArea) || Math.abs(xArea) === 0) {
      if (yArea < 0) {
        line.reverse();
      }
    }
    line.splice(0, 1);
    line.splice(line.length - 1, 1);
    return line;
  }
}
