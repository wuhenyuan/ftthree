/*
 * @Description:
 * @Autor: cy
 * @Date: 2021-07-01 14:55:15
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-06-29 16:46:28
 */
import * as THREE from 'three';
import Entity from '../entity';
import { extend } from '../../Util/common';

class LineText extends Entity {
  /**
   * @param {object} obj - 参数
   * @example
   * LineText({features, showfield, fontsize, fontcolor, fontscale, fonturl})
   */

  constructor(obj) {
    const defaultOpt = {
      showfield: 'value',
      fontsize: 10,
      fontcolor: 'black',
      fontscale: 1
    };
    const curOpt = { ...defaultOpt, ...obj };
    super('ftheatmap', curOpt);
    extend(this, curOpt);
    this.addEventListener('entity_add', () => {
      this.add();
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });
  }

  add() {
    this.name += this.createUuid();
    const gridGroup = this.createLineText();
    gridGroup.then(res => {
      res.position.set(...this.position);
      res.rotation.set(...this.rotation);
      this.entities.push(res);
      this.viewer.scene.add(res);
    });
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.viewer.scene.remove(this.entities[0]);
  }

  createLineText() {
    const { paths, fontsize, fontcolor, fontscale, fonturl } = this;
    return new Promise((resolve, reject) => {
      try {
        const loader = new THREE.FontLoader();
        loader.load(
          fonturl,
          // 'http://10.0.3.10/smart_city_traffic/mapSources/font/font.typeface.json',
          font => {
            const textgroup = new THREE.Group();
            paths.map(data => {
              const { text, path } = data;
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
                geometry.rotateX(-Math.PI / 2);
                const textmesh = new THREE.Mesh(geometry, matLite);
                textmesh.position.set(positions[index].x, positions[index].y, positions[index].z);
                textmesh.scale.set(fontscale, fontscale, fontscale);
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

export default LineText;
