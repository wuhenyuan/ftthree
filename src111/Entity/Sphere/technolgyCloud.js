import {
  Group,
  Mesh,
  Color,
  AdditiveBlending,
  TextureLoader,
  RepeatWrapping,
  ShaderMaterial,
  SphereBufferGeometry
} from 'three';

import Entity from '../entity';

import { extend } from '../../Util/common';
import cloudImg from '../../assets/earth/Earth_Clouds.jpg';

class TechnologyCloud extends Entity {
  /**
   * @description 科技感云
   * @param {object} options - 参数
   *  @param {number} options.radius - 半径
   *  @param {number} options.opacity -  透明度
   *   @param {number} options.xSpeed -  横向速度
   *   @param {number} options.ySpeed - 纵向速度
   *    @param {number} options.number - 数量
   *    @param {string} options.cloudImg - 云层图
   *   @param {string} options.color - 颜色
   */
  constructor(options) {
    const baseOpt = {
      radius: 1500,
      opacity: 0.5,
      xSpeed: 0.1,
      ySpeed: 0.12,
      number: 30,
      cloudImg,
      color: '#4dbced'
    };

    const curOpt = { ...baseOpt, ...options };
    super('technologyCloud', curOpt);

    extend(this, curOpt);
    this.group = new Group();
    this.group.name = curOpt.name;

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
    const geometry = new SphereBufferGeometry(this.radius, 64, 64);
    this.cloudMaterial = this.initMaterial(this.baseConfig);
    const cloud = new Mesh(geometry, this.cloudMaterial);
    cloud.name = this.name + this.id;
    this.group.add(cloud);
    this.viewer.animationManager.regist(
      ''.concat(this.name, 'Update_').concat(this.id),
      this.update.bind(this)
    );
  }

  // eslint-disable-next-line no-shadow
  initMaterial() {
    this.cloudTexture = new TextureLoader().load(cloudImg);
    this.cloudTexture.wrapS = RepeatWrapping;
    this.cloudTexture.wrapT = RepeatWrapping;
    const vertexShader = [
      'varying vec2 vUv;',
      'varying vec3 vVertexWorldPosition;',
      'varying vec3 vVertexNormal;',
      'void main(){',
      ' vUv = uv;',
      ' vVertexNormal = normalize(normalMatrix * normal);',
      ' vVertexWorldPosition  = (modelMatrix * vec4(position, 1.0)).xyz;',
      ' gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
      '}'
    ].join('\n');
    const fragmentShader = [
      'uniform vec3 color;',
      'varying vec2 vUv;',
      'varying vec3 vVertexNormal;',
      'varying vec3 vVertexWorldPosition;',
      'uniform sampler2D cloudTexture;',
      'uniform float  division;',
      'uniform float  coeficient;',
      'uniform float  time;',
      'uniform float  opacity;',
      'uniform float  xSpeed;',
      'uniform float  ySpeed;',
      'uniform float  number;',
      'void main(){',
      ' float uvY = (vUv.y + time * 0.001 * ySpeed) * number;',
      ' float uvYF = floor(uvY);',
      ' bool show = false;',
      ' if( uvY - uvYF < 0.9 ) {',
      '  show = true;',
      ' }',
      ' vec3 worldVertexToCamera= cameraPosition - vVertexWorldPosition;',
      ' vec3 viewCameraToVertex = (viewMatrix * vec4(worldVertexToCamera, 0.0)).xyz;',
      ' viewCameraToVertex  = normalize(viewCameraToVertex);',
      ' float intensity   = coeficient + dot(vVertexNormal, viewCameraToVertex);',
      ' if(intensity > division){ discard;}',
      ' intensity = 1.0 - intensity / division;',
      ' if(show) {',
      '  float offset = 1.0 - abs(uvY - uvYF - 0.45) / 1.2;',
      '  gl_FragColor = vec4(vec3(texture2D(cloudTexture, vec2(vUv.x + time * 0.002 * xSpeed, vUv.y) )) * vec3(color), pow(offset, 3.0) * intensity * opacity);',
      ' } else {',
      '  discard;',
      ' }',
      '}'
    ].join('\n');
    const material = new ShaderMaterial({
      uniforms: {
        division: {
          type: 'f',
          value: Math.sqrt(this.radius * this.radius - 1e6) / this.radius
        },
        coeficient: {
          type: 'f',
          value: 0.002
        },
        time: {
          type: 'f',
          value: 0
        },
        opacity: {
          type: 'f',
          value: this.opacity
        },
        xSpeed: {
          type: 'f',
          value: this.xSpeed
        },
        ySpeed: {
          type: 'f',
          value: this.ySpeed
        },
        number: {
          type: 'f',
          value: this.number
        },
        color: {
          type: 'c',
          value: new Color(this.color)
        },
        cloudTexture: {
          type: 'f',
          value: this.cloudTexture
        },
        fogColor: { type: 'c', value: this.viewer.scene.fog.color },
        fogNear: { type: 'f', value: this.viewer.scene.fog.near },
        fogFar: { type: 'f', value: this.viewer.scene.fog.far }
      },
      blending: AdditiveBlending,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthTest: false,
      fog: true
    });
    return material;
  }

  // 动画更新
  update() {
    if (this.cloudMaterial) {
      this.cloudMaterial.uniforms.time.value += 1;
    }
  }

  // 移除entity
  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.group.remove(this.entities[0]);
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id)); // 移除动画
  }
}

export default TechnologyCloud;
