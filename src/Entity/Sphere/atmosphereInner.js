import { Group, SphereGeometry, Mesh, Color, ShaderMaterial, NormalBlending } from 'three';

import Entity from '../entity';

import { extend } from '../../Util/common';

class AtmosphereInner extends Entity {
  /**
   * @description 大气层内
   * @param {object} options -参数
   *  @param {number} options.height - 高度
   *  @param {string} options.color - 颜色
   *  @param {number} options.opacity - 透明度
   */
  constructor(options) {
    const baseOpt = {
      name: 'atmosphereInner',
      height: 150,
      color: '#3DB7F8',
      opacity: 1
    };

    const curOpt = { ...baseOpt, ...options };
    super('atmosphereInner', curOpt);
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
    const inRadius = 1e3 + this.height;
    const material = this.initMaterial(this.opacity, this.color, inRadius);
    const geometry = new SphereGeometry(inRadius, 64, 64);
    const glowOutMesh = new Mesh(geometry, material.materialGlowOut);
    glowOutMesh.name = `${this.name}1${this.id}`;
    const glowMesh = new Mesh(geometry, material.materialGlow);
    glowOutMesh.name = `${this.name}2${this.id}`;
    this.group.add(glowOutMesh);
    this.group.add(glowMesh);
  }

  initMaterial(opacity, color, inRadius) {
    const vertexShader = [
      'varying vec3 vVertexWorldPosition;',
      'varying vec3 vVertexNormal;',
      'varying vec4 vFragColor;',
      'void main(){',
      ' vVertexNormal = normalize(normalMatrix * normal);',
      ' vVertexWorldPosition  = (modelMatrix * vec4(position, 1.0)).xyz;',
      ' // set gl_Position',
      ' gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
      '}'
    ].join('\n');
    const fragmentShader = [
      'uniform vec3 glowColor;',
      'uniform float  division;',
      'uniform float  coeficient;',
      'uniform float  opacity;',
      'uniform float  power;',
      'uniform float  scale;',
      'varying vec3 vVertexNormal;',
      'varying vec3 vVertexWorldPosition;',
      'varying vec4 vFragColor;',
      'void main(){',
      ' vec3 worldVertexToCamera= cameraPosition - vVertexWorldPosition;',
      ' vec3 viewCameraToVertex = (viewMatrix * vec4(worldVertexToCamera, 0.0)).xyz;',
      ' viewCameraToVertex  = normalize(viewCameraToVertex);',
      ' float intensity   = coeficient + dot(vVertexNormal, viewCameraToVertex);',
      ' if(intensity < division){ discard;}',
      ' intensity = intensity / division * scale;',
      ' intensity = pow(intensity, power);',
      ' gl_FragColor = vec4(glowColor, opacity*(1.0 - intensity));',
      '}'
    ].join('\n');
    const materialGlowOut = new ShaderMaterial({
      uniforms: {
        division: {
          type: 'f',
          value: Math.sqrt(inRadius * inRadius - 1e6) / inRadius
        },
        coeficient: {
          type: 'f',
          value: 1e-4
        },
        power: {
          type: 'f',
          value: 5
        },
        scale: {
          type: 'f',
          value: 0.85
        },
        glowColor: {
          type: 'c',
          value: new Color(color)
        },
        opacity: {
          type: 'f',
          value: opacity
        },
        fogColor: { type: 'c', value: this.viewer.scene.fog.color },
        fogNear: { type: 'f', value: this.viewer.scene.fog.near },
        fogFar: { type: 'f', value: this.viewer.scene.fog.far }
      },
      vertexShader,
      fragmentShader,
      blending: NormalBlending,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      fog: true
    });
    const materialGlow = new ShaderMaterial({
      uniforms: {
        division: {
          type: 'f',
          value: Math.sqrt(this.inRadius * this.inRadius - 1e6) / this.inRadius
        },
        coeficient: {
          type: 'f',
          value: 1e-4
        },
        power: {
          type: 'f',
          value: 25
        },
        scale: {
          type: 'f',
          value: 1
        },
        glowColor: {
          type: 'c',
          value: new Color(color)
        },
        opacity: {
          type: 'f',
          value: opacity
        },
        fogColor: { type: 'c', value: this.viewer.scene.fog.color },
        fogNear: { type: 'f', value: this.viewer.scene.fog.near },
        fogFar: { type: 'f', value: this.viewer.scene.fog.far }
      },
      vertexShader,
      fragmentShader,
      blending: NormalBlending,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      fog: true
    });

    const material = {
      materialGlow,
      materialGlowOut
    };
    return material;
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.group.remove(this.entities[0]);
  }
}

export default AtmosphereInner;
