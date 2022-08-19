/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 11:08:25
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-19 16:52:03
 * @FilePath: \ftthree\src\Entity\Other\weather.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import * as THREE from 'three';
import Entity from '../entity';
import { extend } from '../../Util/common';
import cloud from '../../assets/texture/cloud.png';
import rain from '../../assets/texture/raindrop5.png';
import snow1 from '../../assets/texture/snowflake1.png';
import snow2 from '../../assets/texture/snowflake2.png';
import snow3 from '../../assets/texture/snowflake3.png';
import snow4 from '../../assets/texture/snowflake4.png';
import snow5 from '../../assets/texture/snowflake5.png';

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
   * @param {number} options.sizeAttenuation - 粒子是否近大远小  (雪)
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
      position: [0, 200, 0],
      size: 15,
      sizeAttenuation: false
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
      // rain,
      snow: [snow1, snow2, snow3, snow4, snow5]
    };
    this.time = 0;
    this.clock = new THREE.Clock();
    this.isUpdate = false;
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
          this.position[1],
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
    this.point.position.set(this.position[0] + 200, this.position[1], this.position[2] + 100);
    this.viewer.scene.add(this.point);
    this.entities.push(this.point);
  }

  createGeometry(colorAttr, typeNum) {
    // 通过自定义几何体设置粒子位置
    const geoms = [];
    for (let k = 0; k < typeNum; k++) {
      const geometry = new THREE.BufferGeometry();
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
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geometry.setAttribute('velocity', new THREE.Float32BufferAttribute(velocities, 2)); // xy两个方向上的偏移量
      geoms.push(geometry);
    }

    return geoms;
  }

  createMaterial(texturePath, typeNum) {
    // 使用图片纹理材质
    const materials = [];
    for (let i = 0; i < typeNum; i++) {
      const texture = new THREE.TextureLoader().load(texturePath[i]);
      const material = new THREE.PointsMaterial({
        size: this.size,
        map: texture, // 纹理
        transparent: true, // 透明
        opacity: 0.6, // 透明度
        depthTest: false, // 可以去掉texture的黑色背景
        blending: THREE.AdditiveBlending, // 融合模式
        sizeAttenuation: this.sizeAttenuation // 粒子远小近大
      });
      // material.map.offset = new THREE.Vector2((1 / typeNum) * i, 0);
      // material.map.repeat = new THREE.Vector2(1 / typeNum, 1);
      materials.push(material);
    }
    return materials;
  }

  addParticle(texturePath, typeNum) {
    this.geometrys = this.createGeometry(0xcccccc, typeNum);
    const materials = this.createMaterial(texturePath, typeNum);
    // 点云
    const clouds = [];
    for (let i = 0; i < typeNum; i++) {
      const points = new THREE.Points(this.geometrys[i], materials[i]);
      clouds.push(points);
      this.viewer.scene.add(points);
    }
  }

  createRainGeometry() {
    // 创建包围盒设置范围
    const box = new THREE.Box3(
      new THREE.Vector3(
        this.position[0] - this.area,
        -this.position[1],
        this.position[2] - this.area
      ),
      new THREE.Vector3(
        this.position[0] + this.area,
        this.position[1],
        this.position[2] + this.area
      )
    );
    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    const normals = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i < this.count; i++) {
      const pos = new THREE.Vector3();
      pos.x = Math.random() * (box.max.x - box.min.x) + box.min.x;
      pos.y = Math.random() * (box.max.y - box.min.y) + box.min.y;
      pos.z = Math.random() * (box.max.z - box.min.z) + box.min.z;
      //  const height = (box.max.y - box.min.y) / this.size;
      const height = this.size;
      const width = height / 50;

      vertices.push(
        pos.x + width,
        pos.y + height / 2,
        pos.z,
        pos.x - width,
        pos.y + height / 2,
        pos.z,
        pos.x - width,
        pos.y - height / 2,
        pos.z,
        pos.x + width,
        pos.y - height / 2,
        pos.z
      );

      normals.push(
        pos.x,
        pos.y,
        pos.z,
        pos.x,
        pos.y,
        pos.z,
        pos.x,
        pos.y,
        pos.z,
        pos.x,
        pos.y,
        pos.z
      );

      uvs.push(1, 1, 0, 1, 0, 0, 1, 0);

      indices.push(i * 4 + 0, i * 4 + 1, i * 4 + 2, i * 4 + 0, i * 4 + 2, i * 4 + 3);
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(vertices), 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(normals), 3));
    geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uvs), 2));
    geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(indices), 1));

    return geometry;
  }

  createRainMaterial() {
    const material = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.8,
      map: new THREE.TextureLoader().load(rain),
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending
    });
    material.format = THREE.RGBAFormat;

    material.onBeforeCompile = shader => {
      const getFoot = `
          uniform float top;
          uniform float bottom;
          uniform float time;
          #include <common>
          float angle(float x, float y){
            return atan(y, x);
          }
          vec2 getFoot(vec2 camera,vec2 normal,vec2 pos){
              vec2 position;

              float distanceLen = distance(pos, normal);

              float a = angle(camera.x - normal.x, camera.y - normal.y);

              if(pos.x > normal.x){
                a -= 0.785; 
              }
              else{
                a += 0.785; 
              }

              position.x = cos(a) * distanceLen;
              position.y = sin(a) * distanceLen;
              
              return position + normal;
          }
          `;
      const beginVertex = `
          vec2 foot = getFoot(vec2(cameraPosition.x, cameraPosition.z),  vec2(normal.x, normal.z), vec2(position.x, position.z));
          float height = top-bottom;
          float y = normal.y - bottom - height*time;
          if(y < 0.0) y += height;
          float ratio = (1.0 - y /height) * (1.0 - y /height);
          y = height * (1.0 - ratio);
          y += bottom;
          y += position.y - normal.y;
          vec3 transformed = vec3( foot.x, y, foot.y );
          // vec3 transformed = vec3( position );
          `;
      // eslint-disable-next-line no-param-reassign
      shader.vertexShader = shader.vertexShader.replace('#include <common>', getFoot);
      // eslint-disable-next-line no-param-reassign
      shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', beginVertex);

      // eslint-disable-next-line no-param-reassign
      shader.uniforms.cameraPosition = {
        value: new THREE.Vector3(0, 200, 0)
      };
      // eslint-disable-next-line no-param-reassign
      shader.uniforms.top = {
        value: this.position[1]
      };
      // eslint-disable-next-line no-param-reassign
      shader.uniforms.bottom = {
        value: -this.position[1]
      };
      // eslint-disable-next-line no-param-reassign
      shader.uniforms.time = {
        value: 0
      };
      material.uniforms = shader.uniforms;
    };
    return material;
  }

  addRain() {
    this.rainGeometry = this.createRainGeometry();
    this.material = this.createRainMaterial();
    const mesh = new THREE.Mesh(this.rainGeometry, this.material);
    this.entities.push(mesh);
    this.viewer.scene.add(mesh);
  }

  add() {
    this.id = this.createUuid();
    this.viewer.animationManager.regist(
      ''.concat(this.name, 'Update_').concat(this.id),
      this.update.bind(this)
    );
    const texturePath = this.texturePath[this.type];
    switch (this.type) {
      case 'rain':
        if (this.isCloud) this.addCloud();
        if (this.isThunder) this.addThunder();
        this.addRain();
        break;
      case 'snow':
        this.addParticle(texturePath, 5);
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

  updateGeometry(geometry) {
    // 创建包围盒设置范围
    const box = new THREE.Box3(
      new THREE.Vector3(
        this.position[0] - this.area,
        -this.position[1],
        this.position[2] - this.area
      ),
      new THREE.Vector3(
        this.position[0] + this.area,
        this.position[1] + this.area,
        this.position[2] + this.area
      )
    );
    const vertices = [];
    const normals = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i < this.count; i++) {
      const pos = new THREE.Vector3();
      pos.x = Math.random() * (box.max.x - box.min.x) + box.min.x;
      pos.y = Math.random() * (box.max.y - box.min.y) + box.min.y;
      pos.z = Math.random() * (box.max.z - box.min.z) + box.min.z;
      //  const height = (box.max.y - box.min.y) / this.size;
      const height = this.size;
      const width = height / 50;

      vertices.push(
        pos.x + width,
        pos.y + height / 2,
        pos.z,
        pos.x - width,
        pos.y + height / 2,
        pos.z,
        pos.x - width,
        pos.y - height / 2,
        pos.z,
        pos.x + width,
        pos.y - height / 2,
        pos.z
      );

      normals.push(
        pos.x,
        pos.y,
        pos.z,
        pos.x,
        pos.y,
        pos.z,
        pos.x,
        pos.y,
        pos.z,
        pos.x,
        pos.y,
        pos.z
      );

      uvs.push(1, 1, 0, 1, 0, 0, 1, 0);

      indices.push(i * 4 + 0, i * 4 + 1, i * 4 + 2, i * 4 + 0, i * 4 + 2, i * 4 + 3);
    }

    // eslint-disable-next-line no-param-reassign
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(vertices), 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(normals), 3));
    geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uvs), 2));
    geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(indices), 1));
    // eslint-disable-next-line no-param-reassign
    geometry.needsUpdate = true;
    this.isUpdate = !this.isUpdate;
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
              this.position[1] - 300 + Math.random() * 200,
              this.position[2] + 100
            );
          this.point.power = 50 + Math.random() * 500;
        }
      }

      if (this.isUpdate) {
        this.updateGeometry(this.rainGeometry);
      }

      this.time = (this.time + this.clock.getDelta() * this.speed) % 1;

      this.material.cameraPosition = this.viewer.camera.position;

      if (this.material.uniforms) {
        this.material.uniforms.cameraPosition.value = this.viewer.camera.position;
        this.material.uniforms.time.value = this.time;
      }
    }
    if (this.type === 'snow') {
      this.geometrys.forEach(points => {
        const postBufferAttr = points.getAttribute('position');
        const velBufferAttr = points.getAttribute('velocity');
        for (let i = 0; i < postBufferAttr.count; i++) {
          let posX = postBufferAttr.getX(i);
          let posY = postBufferAttr.getY(i);

          let velX = velBufferAttr.getX(i);
          const velY = velBufferAttr.getY(i);

          posX -= velX;
          posY -= velY;

          if (posX <= -20 || posX >= 20) velX *= -1;
          if (posY <= 0) posY = this.area;

          postBufferAttr.setX(i, posX);
          postBufferAttr.setY(i, posY);
          velBufferAttr.setX(i, velX);
        }
        postBufferAttr.needsUpdate = true;
        velBufferAttr.needsUpdate = true;
      });
    }
  }
}

export default Weather;
