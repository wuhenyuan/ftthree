/*
 * @Description:
 * @Autor: cy
 * @Date: 2021-09-17 16:03:23
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-10-10 11:49:52
 */
/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-10 17:58:21
 * @LastEditors: xjh
 * @LastEditTime: 2021-09-13 16:57:04
 */
import {
  Group,
  Mesh,
  PlaneBufferGeometry,
  TextureLoader,
  RepeatWrapping,
  MeshBasicMaterial,
  AdditiveBlending,
  DoubleSide
} from 'three';
import Entity from '../entity';
import { extend } from '../../Util/common';

class SkyFlyLine extends Entity {
  constructor(options) {
    const curOpt = { ...options };
    super('SkyFlyLine', curOpt);
    extend(this, curOpt);
    this.addEventListener('entity_add', () => {
      this.add();
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });
  }

  add() {
    this.id = this.createUuid();
    const { bounds, lineNum, height, center } = this;
    this.viewer.animationManager.regist(
      ''.concat(this.name, 'Update_').concat(this.id),
      this.update.bind(this)
    );
    const lineGroup = new Group();
    const geometry = this.getGeometry();
    const material = this.getMaterial();
    for (let i = 0; i < lineNum; i++) {
      const [x1, y1, x2, y2] = bounds;
      const positionx = this.randomNum(x1, x2, 6);
      const positiony = this.randomNum(y1, y2, 6);
      const mesh = new Mesh(geometry, material);
      // mesh.rotation.set(-Math.PI / 2, -Math.PI / 2, -Math.PI / 2);
      // mesh.position.set(-(position[1] + geoOffset.y), height, -(position[0] + geoOffset.x));  //相机y轴
      mesh.rotation.set(0, Math.PI / 2, Math.PI / 2);
      mesh.position.set(positionx, positiony, height);
      mesh.material.map.offset.y = 100;
      lineGroup.add(mesh);
    }
    lineGroup.position.set(center.x, center.y, center.z);
    this.entities.push(lineGroup);
    this.viewer.scene.add(lineGroup);
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.viewer.scene.remove(this.entities[0]);
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }

  update() {
    const curItem = this.entities[0];
    for (let i = 0; i < curItem.children.length; i++) {
      const timeL = new Date().getTime() * 0.0002;
      curItem.children[i].material.map.offset.y =
        -(timeL * curItem.children[i].material.map.repeat.y) % 1;
    }
  }

  getGeometry() {
    const geometry = new PlaneBufferGeometry(200, 100000);
    return geometry;
    // return geometry;
  }

  randomNum(minNum, maxNum, decimalNum) {
    // 获取指定范围内的随机数, decimalNum指小数保留多少位
    let max = 0;
    let min = 0;
    if (minNum <= maxNum) {
      min = minNum;
      max = maxNum;
    } else {
      min = maxNum;
      max = minNum;
    }
    switch (arguments.length) {
      case 1:
        return Math.floor(Math.random() * (max + 1));
      case 2:
        return Math.floor(Math.random() * (max - min + 1) + min);
      case 3:
        return Number((Math.random() * (max - min) + min).toFixed(decimalNum));
      default:
        return Math.random();
    }
  }

  getMaterial() {
    const { imgurl } = this;
    const texture = new TextureLoader().load(imgurl);
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.repeat.set(1, 3);
    const material = new MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthTest: false,
      blending: AdditiveBlending,
      side: DoubleSide
    });
    return material;
  }
}

export default SkyFlyLine;
