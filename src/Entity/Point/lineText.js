/*
 * @Description:
 * @Autor: cy
 * @Date: 2021-07-01 14:55:15
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-09-28 16:02:59
 */
import { Group, CatmullRomCurve3, MeshBasicMaterial, DoubleSide, ShapeGeometry, Mesh } from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader';
import Entity from '../entity';
import { extend } from '../../Util/common';

class LineText extends Entity {
  /**
   * @param {object} opts - 参数
   * @param {string} opts.showField - 展示内容
   * @param {number} opts.fontSize - 字体大小
   * @param {string} opts.fontColor - 字体颜色
   * @param {number} opts.fontScale - 字体比例
   * @param {number} opts.fontUrl - 字体路径
   * @example
   * ftthree.LineText({features, showField, fontSize, fontColor, fontScale, fontUrl})
   */

  constructor(obj) {
    const defaultOpt = {
      showField: 'value',
      fontSize: 10,
      fontColor: 'black',
      fontScale: 1,
      fontUrl: ''
    };
    const curOpt = { ...defaultOpt, ...obj };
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
    const gridGroup = this.createLineText();
    gridGroup.then(res => {
      res.position.set(...this.position);
      res.rotation.set(...this.rotation);
      this.entities.push(res);
      this.group.add(res);
    });
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.group.remove(this.entities[0]);
  }

  createLineText() {
    const { paths, fontSize, fontColor, fontScale, fontUrl } = this;
    return new Promise((resolve, reject) => {
      try {
        const loader = new FontLoader();
        loader.load(
          fontUrl,
          // 'http://10.0.3.10/smart_city_traffic/mapSources/font/font.typeface.json',
          font => {
            const textgroup = new Group();
            paths.map(data => {
              const { text, path } = data;
              const curve = new CatmullRomCurve3(path);
              curve.curveType = 'centripetal';
              curve.closed = false;

              const matLite = new MeshBasicMaterial({
                color: fontColor,
                transparent: true,
                opacity: 1,
                side: DoubleSide
              });
              const message = text.split('');

              const line = curve.getSpacedPoints(message.length + 1);
              const positions = this.getWordPosition(line);
              message.forEach((element, index) => {
                const shapes = font.generateShapes(element, fontSize);
                const geometry = new ShapeGeometry(shapes);
                geometry.rotateX(-Math.PI / 2);
                const textmesh = new Mesh(geometry, matLite);
                textmesh.position.set(positions[index].x, positions[index].y, positions[index].z);
                textmesh.scale.set(fontScale, fontScale, fontScale);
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
