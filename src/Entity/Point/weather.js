/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 11:08:25
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-02 17:26:56
 * @FilePath: \ftthree\src\Entity\Other\weather.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import * as THREE from 'three';
import Entity from '../entity';
import { extend } from '../../Util/common';
import cloud from '../../assets/texture/cloud.png';
import rain from '../../assets/texture/raindrop5.png';
import snow from '../../assets/texture/snow.png';

/**
 * @description 降雨天气或者降雪天气
 * @returns {Weather} -返回降雨天气或者降雪天气
 * @version 1.0.0
 */
class Weather extends Entity {
  /**
   * @description 粒子特效
   * @param {object} options - 参数
   * @param {string} options.type - 粒子类型
   * @param {number} options.count - 粒子数量
   * @param {number} options.area - 粒子范围
   * @param {number} options.speed - 粒子速度
   * @param {boolean} options.isThunder - 是否打雷
   * @param {boolean} options.isCloud - 是否多云
   * @param {Array} options.position - 粒子位置
   * @param {number} options.size - 粒子大小
   */
  constructor(options) {
    const baseOpt = {
      type: 'rain',
      name: 'rain',
      count: 15000,
      area: 10000,
      speed: 1,
      isThunder: true,
      isCloud: false,
      position: [0, 0, 0],
      size: 15
    };

    const curOpt = { ...baseOpt, ...options };

    super('11234422', curOpt);
    extend(this, curOpt);
    this.addEventListener('entity_add', () => {
      this.add();
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });

    // 纹理对应路径
    this.texturePath = {
      rain,
      snow
    };
  }

  addCloud() {
    this.cloudParticles = [];
    const loader = new THREE.TextureLoader();
    loader.load(cloud, texture => {
      const cloudGeometry = new THREE.PlaneBufferGeometry(this.area, this.area);

      const cloudMaterial = new THREE.MeshLambertMaterial({
        map: texture,
        transparent: true,
        depthTest: false
      });
      for (let i = 0; i < 25; i++) {
        // eslint-disable-next-line no-shadow
        const cloud = new THREE.Mesh(cloudGeometry, cloudMaterial);
        cloud.position.set(
          this.position[0] + Math.random() * this.area - this.area / 2,
          this.position[1] + this.area,
          this.position[2] + Math.random() * this.area - 450
        );
        cloud.rotation.x = 1.16;
        cloud.rotation.y = -0.12;
        cloud.rotation.z = Math.random() * 360;
        cloud.material.opacity = 0.6;
        this.cloudParticles.push(cloud);
        this.entities.push(cloud);
        this.viewer.scene.add(cloud);
      }
    });
  }

  addThunder() {
    this.point = new THREE.PointLight(0xffffff, 30, this.area, 1.7);
    this.point.position.set(
      this.position[0] + 200,
      this.position[1] + this.area,
      this.position[2] + 100
    );
    this.viewer.scene.add(this.point);
    this.entities.push(this.point);
  }

  createGeometry(colorAttr) {
    const rainGeometry = new THREE.BufferGeometry();
    const vertices = [];
    this.positions = [];
    const colors = [];
    const velocities = [];
    for (let i = 0; i < this.count; i++) {
      vertices.push(
        this.position[0] + Math.random() * this.area - this.area / 2,
        this.position[1] + Math.random() * this.area,
        this.position[2] + Math.random() * this.area - this.area / 2
      );
      velocities.push(Math.random() - 0.5 / 3, this.speed + Math.random() / 5);

      // 颜色随机明暗度
      const color = new THREE.Color(colorAttr);
      const asHSL = {};
      color.getHSL(asHSL);
      color.setHSL(asHSL.h, asHSL.s, asHSL.l * Math.random());
      colors.push(color.r, color.g, color.b);
    }
    this.positions = vertices;
    rainGeometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    rainGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    rainGeometry.setAttribute('velocity', new THREE.Float32BufferAttribute(velocities, 2)); // xy两个方向上的偏移量
    return rainGeometry;
  }

  createMaterial(texturePath) {
    const texture = new THREE.TextureLoader().load(texturePath);
    const rainMaterial = new THREE.PointsMaterial({
      color: new THREE.Color(0x535353),
      size: this.size,
      transparent: true,
      opacity: 0.6,
      depthTest: false,
      map: texture,
      vertexColors: true,
      sizeAttenuation: true, // 粒子远小近大
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    rainMaterial.format = THREE.RGBAFormat;
    return rainMaterial;
  }

  addParticle(texturePath) {
    const material = this.createMaterial(texturePath);
    this.geometry = this.createGeometry(0xcccccc);
    this.particle = new THREE.Points(this.geometry, material);
    this.particle.sortParticles = true;
    this.entities.push(this.particle);
    this.viewer.scene.add(this.particle);
  }

  add() {
    this.name += this.createUuid();
    this.viewer.animationManager.regist(
      ''.concat(this.name, 'Update_').concat(this.id),
      this.update.bind(this)
    );
    const texturePath = this.texturePath[this.type];
    switch (this.type) {
      case 'rain':
        if (this.isCloud) this.addCloud();
        if (this.isThunder) this.addThunder();
        this.addParticle(texturePath);
        break;
      case 'snow':
        this.addParticle(texturePath);
        break;
      default:
        break;
    }
  }

  remove() {
    for (let i = 0; i < this.entities.length; i++) {
      this.disposeHierarchy(this.entities[i], this.dispose);
      this.viewer.scene.remove(this.entities[i]);
    }
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }

  update() {
    if (this.type === 'rain') {
      if (this.isCloud) {
        this.cloudParticles.forEach(i => {
          const j = i;
          j.rotation.z -= 0.002;
        });
      }
      if (this.isThunder) {
        if (Math.random() > 0.93 || this.point.power > 100) {
          if (this.point.power < 100)
            this.point.position.set(
              this.position[0] + Math.random() * 400,
              this.position[1] + this.area - 300 + Math.random() * 200,
              this.position[2] + 100
            );
          this.point.power = 50 + Math.random() * 500;
        }
      }
    }
    if (this.type === 'rain' || this.type === 'snow') {
      const postBufferAttr = this.geometry.getAttribute('position');
      const velBufferAttr = this.geometry.getAttribute('velocity');
      for (let i = 0; i < postBufferAttr.count; i++) {
        // let posX = postBufferAttr.getX(i);
        let posY = postBufferAttr.getY(i);

        // const velX = velBufferAttr.getX(i);
        const velY = velBufferAttr.getY(i);

        // posX -= velX;
        posY -= velY;

        // if (posX <= -20 || posX >= 20) velX *= -1;
        if (posY <= 0) posY = this.area;

        // postBufferAttr.setX(i, posX);
        postBufferAttr.setY(i, posY);
        // velBufferAttr.setX(i, velX);
      }
      postBufferAttr.needsUpdate = true;
      velBufferAttr.needsUpdate = true;
    }
  }
}

export default Weather;
