/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 11:08:25
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-23 19:44:56
 * @FilePath: \ftthree\src\Entity\Other\weather.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import {
  Mesh,
  // Vector3,
  Clock,
  PlaneGeometry,
  // MeshBasicMaterial,
  ShaderMaterial,
  AdditiveBlending,
  TextureLoader,
  MeshLambertMaterial,
  PointLight,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Points
  // Box3,
  // BufferAttribute
  // RGBAFormat
} from 'three';
import BaseNode from '../BaseNode';
import cloud from '../../../assets/texture/cloud.png';
import rain from '../../../assets/texture/raindrop5.png';
import snow1 from '../../../assets/texture/snowflake1.png';
import snow2 from '../../../assets/texture/snowflake2.png';
import snow3 from '../../../assets/texture/snowflake3.png';
import snow4 from '../../../assets/texture/snowflake4.png';
import snow5 from '../../../assets/texture/snowflake5.png';

/**
 * @description 降雨天气或者降雪天气
 * @returns {Weather} -返回降雨天气或者降雪天气
 * @version 1.0.0
 */
export default class WeatherNode extends BaseNode {
  static type = 'Weather';

  /**
   * @description 天气——雨、雪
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
    super(curOpt);

    this._position = curOpt.position;

    this.count = curOpt.count;
    this.area = curOpt.area;
    this.speed = curOpt.speed;
    this.size = curOpt.size;
    this.sizeAttenuation = curOpt.sizeAttenuation;
    this.isThunder = curOpt.isThunder;
    this.isCloud = curOpt.isCloud;

    // Initialize wind direction and strength
    this.windX = options.windX || 0.1; // 默认X方向的风强度
    this.windZ = options.windZ || 0.05; // 默认Z方向的风强度
    this.windSpeed = options.windSpeed || 1; // 默认风速
    // 纹理对应路径
    this.texturePath = {
      // rain,
      snow: [snow1, snow2, snow3, snow4, snow5]
    };
    this._position = curOpt.position;
    this.time = 0;
    this.clock = new Clock();
    this.isUpdate = false;
    this.isSpaceEffectNode = true; // 标识
  }

  addCloud() {
    this.cloudParticles = [];
    const loader = new TextureLoader();
    loader.load(cloud, texture => {
      const cloudGeometry = new PlaneGeometry(this.area, this.area);

      const cloudMaterial = new MeshLambertMaterial({
        map: texture,
        transparent: true,
        depthTest: false
      });
      for (let i = 0; i < 25; i++) {
        // eslint-disable-next-line no-shadow
        const cloud = new Mesh(cloudGeometry, cloudMaterial);
        cloud.position.set(
          this._position[0] + Math.random() * this.area - this.area / 2,
          this._position[1] + 1500,
          this._position[2] + Math.random() * this.area - 450
        );
        cloud.rotation.x = 1.57;
        cloud.rotation.y = -0.12;
        cloud.rotation.z = Math.random() * 360;
        cloud.material.opacity = 0.6;
        this.cloudParticles.push(cloud);
        this.add(cloud);
        // this.entities.push(cloud);
        // this.group.add(cloud);
      }
    });
  }

  addThunder() {
    this.point = new PointLight(0xffffff, 30, this.area, 0.5);
    this.point.position.set(this._position[0] + 200, this._position[1], this._position[2] + 100);
    this.add(this.point);
    // this.group.add(this.point);
    // this.entities.push(this.point);
  }

  createGeometry(colorAttr, typeNum) {
    const geoms = [];
    for (let k = 0; k < typeNum; k++) {
      const geometry = new BufferGeometry();
      const vertices = [];
      const colors = [];
      const sizes = [];
      const velocities = [];
      for (let i = 0; i < this.count; i++) {
        vertices.push(
          this._position[0] + Math.random() * this.area - this.area / 2,
          this._position[1] + Math.random() * this.area,
          this._position[2] + Math.random() * this.area - this.area / 2
        );
        sizes.push(this.size); // 为每个粒子设置尺寸

        if (this.speed === 0) velocities.push(0, 0, 0);
        else {
          velocities.push(
            (Math.random() - 0.5) / 3,
            -(this.speed + Math.random() / 5),
            (Math.random() - 0.5) / 3
          ); // 确保速度向下
        }

        const color = new Color(colorAttr);
        const asHSL = {};
        color.getHSL(asHSL);
        color.setHSL(asHSL.h, asHSL.s, asHSL.l * Math.random());
        colors.push(color.r, color.g, color.b);
      }
      geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
      geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
      geometry.setAttribute('size', new Float32BufferAttribute(sizes, 1)); // 添加尺寸属性
      geometry.setAttribute('velocity', new Float32BufferAttribute(velocities, 3)); // 确保速度有三个分量
      geoms.push(geometry);
    }
    return geoms;
  }

  createMaterial(texturePath, typeNum) {
    const materials = [];
    for (let i = 0; i < typeNum; i++) {
      const texture = new TextureLoader().load(texturePath[i]);
      const material = new ShaderMaterial({
        uniforms: {
          pointTexture: { value: texture },
          opacity: { value: 0.8 },
          size: { value: 10 }
        },
        vertexShader: `
          uniform float opacity;
          attribute float size;
          attribute vec3 color;
          varying vec3 vColor;
          varying float vOpacity;
          void main() {
            vColor = color;
            vOpacity = opacity;
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = size * (500.0 / -mvPosition.z); // Increase size
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          uniform sampler2D pointTexture;
          varying vec3 vColor;
          varying float vOpacity;
          void main() {
            vec4 textureColor = texture2D(pointTexture, gl_PointCoord);
            if (textureColor.a < 0.5) discard; // Discard pixels with low alpha
            gl_FragColor = vec4(vColor, vOpacity) * textureColor;
          }
        `,
        blending: AdditiveBlending,
        depthTest: false,
        transparent: true
      });
      material.alphaTest = 0.5;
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
      const points = new Points(this.geometrys[i], materials[i]);
      clouds.push(points);
      this.add(points);
      // this.group.add(points);
    }
  }

  createRainGeometry() {
    const geometry = new BufferGeometry();
    const vertices = [];
    const sizes = [];
    const velocities = [];
    const colors = [];
    for (let i = 0; i < this.count; i++) {
      const x = this._position[0] + Math.random() * this.area - this.area / 2;
      const y = this._position[1] + Math.random() * 500;
      const z = this._position[2] + Math.random() * this.area - this.area / 2;
      vertices.push(x, y, z);
      sizes.push(this.size * 0.5); // Make raindrops thinner
      velocities.push(0, -this.speed * (2 + Math.random()), 0); // Increase speed
      // Add random color for each raindrop
      const color = new Color(0xaaaaaa);
      colors.push(color.r, color.g, color.b);
    }
    geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('size', new Float32BufferAttribute(sizes, 1));
    geometry.setAttribute('customColor', new Float32BufferAttribute(colors, 3));
    geometry.setAttribute('velocity', new Float32BufferAttribute(velocities, 3));

    return geometry;
  }

  createRainMaterial(opacity) {
    const texture = new TextureLoader().load(rain);
    const material = new ShaderMaterial({
      uniforms: {
        pointTexture: { value: texture },
        opacity: { value: opacity },
        time: { value: 0 }
      },
      vertexShader: `
      uniform float time;
      uniform float opacity;
      attribute float size;
      attribute vec3 customColor;
      varying vec3 vColor;
      varying float vOpacity;
      varying vec2 vUv;
  
      // Simplex noise function
      vec3 mod289(vec3 x) {
        return x - floor(x * (1.0 / 289.0)) * 289.0;
      }
  
      vec4 mod289(vec4 x) {
        return x - floor(x * (1.0 / 289.0)) * 289.0;
      }
  
      vec4 permute(vec4 x) {
        return mod289(((x*34.0)+1.0)*x);
      }
  
      vec4 taylorInvSqrt(vec4 r) {
        return 1.79284291400159 - 0.85373472095314 * r;
      }
  
      vec3 fade(vec3 t) {
        return t*t*t*(t*(t*6.0-15.0)+10.0);
      }
  
      float noise(vec3 P) {
        vec3 i0 = mod289(floor(P)), i1 = mod289(i0 + vec3(1.0));
        vec3 f0 = fract(P), f1 = f0 - vec3(1.0);
        vec4 v = vec4(i0.xy, i1.xy);
        vec4 ixy = permute(permute(v.xyxy) + v.zwzw);
        vec4 gx0 = ixy * (1.0 / 7.0);
        vec4 gy0 = fract(floor(gx0) * (1.0 / 7.0)) - 0.5;
        gx0 = fract(gx0);
        vec4 gz0 = vec4(0.5) - abs(gx0) - abs(gy0);
        vec4 sz0 = step(gz0, vec4(0.0));
        gx0 -= sz0 * (step(0.0, gx0) - 0.5);
        gy0 -= sz0 * (step(0.0, gy0) - 0.5);
        vec3 g0 = vec3(gx0.x, gy0.x, gz0.x);
        vec3 g1 = vec3(gx0.y, gy0.y, gz0.y);
        vec3 g2 = vec3(gx0.z, gy0.z, gz0.z);
        vec3 g3 = vec3(gx0.w, gy0.w, gz0.w);
        vec4 norm = taylorInvSqrt(vec4(dot(g0, g0), dot(g1, g1), dot(g2, g2), dot(g3, g3)));
        g0 *= norm.x;
        g1 *= norm.y;
        g2 *= norm.z;
        g3 *= norm.w;
        vec4 m = max(0.6 - vec4(dot(f0, f0), dot(f1, f1), dot(f0, f0), dot(f1, f1)), 0.0);
        m = m * m;
        return 42.0 * dot(m*m, vec4(dot(g0, f0), dot(g1, f1), dot(g2, f0), dot(g3, f1)));
      }
  
      void main() {
        vColor = customColor;
        vOpacity = opacity;
        vec3 pos = position;
  
        // Apply noise to the horizontal position only
        pos.x += noise(vec3(position.x * 0.1, position.y * 0.1, time * 0.1)) * 0.5;
        pos.z += noise(vec3(position.z * 0.1, position.x * 0.1, time * 0.1)) * 0.5;
  
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = size * (300.0 / -mvPosition.z) * 2.0;
        gl_Position = projectionMatrix * mvPosition;
        vUv = uv;
      }
    `,
      fragmentShader: `
      uniform sampler2D pointTexture;
      uniform float time;
      varying vec3 vColor;
      varying float vOpacity;
      varying vec2 vUv;
      void main() {
        vec2 uv = gl_PointCoord;
        uv.y += time * 0.1;
        vec4 textureColor = texture2D(pointTexture, uv);
        vec4 color = vec4(vColor, vOpacity) * textureColor;
        color.rgb *= color.a;
        gl_FragColor = color;
      }
    `,
      blending: AdditiveBlending,
      depthTest: false,
      transparent: true
    });

    return material;
  }

  addRain() {
    const geometry = this.createRainGeometry();
    const material = this.createRainMaterial(0.7); // Pass the desired opacity value
    this.rain = new Points(geometry, material);
    this.rain.isRainDrop = true; // 添加 isRainDrop 属性
    this.add(this.rain);
    // this.entities.push(mesh);
    // this.group.add(mesh);
  }

  updateGeometry(geometry) {
    const positions = geometry.attributes.position.array;
    const velocities = geometry.attributes.velocity.array;
    const { count } = geometry.attributes.position;

    for (let i = 0; i < count; i++) {
      const index = i * 3;
      let x = positions[index];
      let y = positions[index + 1];
      let z = positions[index + 2];

      let velocityY = velocities[index + 1];

      y += velocityY;

      if (y < 0) {
        y = this._position[1] + Math.random() * 500;
        x = this._position[0] + Math.random() * this.area - this.area / 2;
        z = this._position[2] + Math.random() * this.area - this.area / 2;
        velocityY = -this.speed * (2 + Math.random());
      }

      positions[index] = x;
      positions[index + 1] = y;
      positions[index + 2] = z;
      velocities[index + 1] = velocityY;
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.velocity.needsUpdate = true;
  }

  update() {
    if (this.type === 'rain') {
      const delta = this.clock.getDelta();
      this.rain.material.uniforms.time.value += delta;

      const positions = this.rain.geometry.attributes.position.array;
      const velocities = this.rain.geometry.attributes.velocity.array;
      const { count } = this.rain.geometry.attributes.position;

      for (let i = 0; i < count; i++) {
        const index = i * 3;
        let x = positions[index];
        let y = positions[index + 1];
        let z = positions[index + 2];

        let velocityY = velocities[index + 1];

        y += velocityY * 200 * delta;
        x += (this.windX + (Math.random() - 0.5) * 0.5) * delta * this.windSpeed;
        z += (this.windZ + (Math.random() - 0.5) * 0.5) * delta * this.windSpeed;

        if (y < 0) {
          y = this._position[1] + Math.random() * 100;
          x = this._position[0] + Math.random() * this.area - this.area / 2;
          z = this._position[2] + Math.random() * this.area - this.area / 2;
          velocityY = -Math.random() * 10 - 5;
        }

        positions[index] = x;
        positions[index + 1] = y;
        positions[index + 2] = z;
        velocities[i * 2 + 1] = velocityY;
      }

      this.rain.geometry.attributes.position.needsUpdate = true;
      this.rain.geometry.attributes.velocity.needsUpdate = true;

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
              this._position[0] + Math.random() * 400,
              this._position[1] + 200 + Math.random() * 200,
              this._position[2] + 100
            );
          this.point.power = 50 + Math.random() * 500;
        }
      }
    }
    if (this.type === 'snow') {
      this.geometrys.forEach(points => {
        const postBufferAttr = points.getAttribute('position');
        const velBufferAttr = points.getAttribute('velocity');
        for (let i = 0; i < postBufferAttr.count; i++) {
          let posX = postBufferAttr.getX(i);
          let posY = postBufferAttr.getY(i);
          let posZ = postBufferAttr.getZ(i);

          const velX = velBufferAttr.getX(i);
          const velY = velBufferAttr.getY(i);
          const velZ = velBufferAttr.getZ(i);

          // 根据速度更新位置
          posX += velX;
          posY += velY;
          posZ += velZ;

          // 如果粒子超出边界，重置位置
          if (posY < 0) {
            posY = this._position[1] + Math.random() * this.area;
            posX = this._position[0] + Math.random() * this.area - this.area / 2;
            posZ = this._position[2] + Math.random() * this.area - this.area / 2;
          }

          // 更新属性
          postBufferAttr.setXYZ(i, posX, posY, posZ);
        }
        postBufferAttr.needsUpdate = true;
      });
    }
  }
}
