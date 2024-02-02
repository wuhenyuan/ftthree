/*
 * @Description:
 * @Autor: cy
 * @Date: 2021-11-01 16:48:39
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-23 18:57:46
 */
import * as THREE from 'three';
import { MeshLine, MeshLineMaterial } from 'three.meshline';
import Entity from '../entity';
import { extend } from '../../Util/common';
import linePng from '../../assets/texture/line11.png';

class TextureLine extends Entity {
  /**
   * @param {object} opts - 参数
   * @param {Array} opts.path - 路径
   * @param {number} opts.opacity - 透明度
   * @param {string} opts.textureUrl - 纹理贴图路径
   * @param {number} opts.textureDistance - 纹理间隔距离
   * @param {number} opts.lineWidth - 线宽度
   * @example
   * fthree.TextureLine({ path,opacity,textureUrl,textureDistance,lineWidth})
   */

  constructor(opts) {
    const defaultOpt = {
      path: [],
      opacity: 1,
      textureUrl: linePng,
      textureDistance: 50,
      lineWidth: 20
    };
    const curOpt = { ...defaultOpt, ...opts };
    super('textureLine', curOpt);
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
    const LineMesh = this.createTextureLine();
    this.entities.push(LineMesh);
    this.group.add(LineMesh);
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.group.remove(this.entities[0]);
  }

  createTextureLine() {
    const { path, textureDistance, textureUrl, opacity = 1, lineWidth = 30 } = this;
    const vector = [];
    const curve = new THREE.CatmullRomCurve3(path);
    const linelength = curve.getLength();
    const splitnum = linelength / textureDistance;
    const resultPointlist = curve.getSpacedPoints(splitnum);
    resultPointlist.forEach(point => {
      vector.push(point.x, point.y, point.z);
    });
    const resolution = new THREE.Vector2(
      this.viewer.canvas.clientWidth,
      this.viewer.canvas.clientHeight
    );
    const subwaymeshline = new MeshLine();
    const geometry = this.createLineGeometry(path);
    subwaymeshline.setGeometry(geometry);
    const texture = new THREE.TextureLoader().load(textureUrl);
    // texture1500.offset = new THREE.Vector2(0.3, 1);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.encoding = THREE.sRGBEncoding;
    const lineMaterial = new MeshLineMaterial({
      map: texture,
      useMap: true,
      opacity,
      lineWidth,
      depthWrite: true,
      depthTest: false,
      sizeAttenuation: false,
      resolution,
      side: THREE.DoubleSide,
      repeat: new THREE.Vector2(splitnum, 1)
    });
    lineMaterial.blending = THREE.AdditiveBlending;
    const TextureLineMesh = new THREE.Mesh(subwaymeshline, lineMaterial);

    return TextureLineMesh;
  }

  createLineGeometry(path) {
    const vectors = [];
    path.forEach(point => {
      vectors.push(point.x, point.y, point.z);
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(vectors), 3));
    return geometry;
  }
}

export default TextureLine;
