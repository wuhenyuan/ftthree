import {
  Vector3,
  MeshBasicMaterial,
  Mesh,
  PlaneGeometry,
  Texture,
  LinearFilter,
  sRGBEncoding,
  DoubleSide,
  UniformsUtils,
  UniformsLib,
  ShaderMaterial,
  Color
} from 'three';
import Heatmap from 'heatmap.js';
import Box3Mixin from '../../box/Box3Mixin';
import BaseNode from '../BaseNode';

const vertexShader = `
        uniform sampler2D heightMap;
        uniform float heightRatio;
        varying vec2 vUv;
        varying float hValue;
        varying vec3 cl;
        void main() {
			    vUv = uv;
			    vec3 pos = position;
		        cl = texture2D(heightMap, vUv).rgb;
		        hValue = texture2D(heightMap, vUv).r;
		        pos.z = hValue * heightRatio;
		        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos,1.0);
		    }
      `;

const fragmentShader = `
        varying float hValue;
        varying vec3 cl;
        void main() {
          float v = abs(hValue - 1.);
          gl_FragColor = vec4(cl, .8 - v * v) ;
		    }
      `;

const colorSpace = {
  '.1': '#00008B',
  '.25': '#00FF00',
  '.5': '#00FF00',
  '.55': '#FFFF33',
  // '.75': '#FF6600',
  '.8': '#FF3333'
};

const _tempBox3 = new Box3Mixin();
const _tempSize = new Vector3();

export default class BasicHeatMapNode extends BaseNode {
  static type = 'BasicHeatMap';

  constructor(...args) {
    super(...args);
    this.isBasicHeatMapNode = true;
    this.isEntityNode = true;
    this._basicHeatMap = null;
  }

  get basicHeatMap() {
    return this._basicHeatMap;
  }

  set basicHeatMap(value) {
    this._basicHeatMap = value;
    if (value) {
      this.add(value);
      this._isReady = true;
    }
  }

  getSize(path) {
    _tempBox3.setFromPoints([new Vector3().fromArray(path, 0), new Vector3().fromArray(path, 3)]);
    _tempBox3.getSize(_tempSize);
    return _tempSize;
  }

  get2DMesh(texture, width, height) {
    const material = new MeshBasicMaterial({
      map: texture,
      // side: DoubleSide,
      // color: new Color('#00ff00'),
      transparent: true,
      opacity: 1
    });
    const geometry = new PlaneGeometry(width, height);
    return { material, geometry };
  }

  get3DMesh(uniforms, width, height) {
    const material = new ShaderMaterial({
      side: DoubleSide,
      uniforms: UniformsUtils.merge([UniformsLib.fog, uniforms]),
      vertexShader,
      fragmentShader,
      transparent: true,
      fog: true
    });
    const geometry = new PlaneGeometry(width, height, 1e3, Math.floor((1e3 / width) * height));
    return { material, geometry };
  }

  createHeatMap({
    points,
    heatmapCanvans,
    boundaryHeight: width,
    boundaryHeight: height,
    max,
    heatmapOption,
    height: meshHeight,
    dimension,
    // valueMax,
    // valueMin,
    // colorMax,
    // colorMin,
    // alpha
  }) {
    const heatMapData = {
      max,
      min: 0,
      data: points
    };
    const heatmapInstance = Heatmap.create({
      container: heatmapCanvans,
      blur: heatmapOption ? heatmapOption.blur : '.8',
      radius: heatmapOption ? heatmapOption.radius : 28,
      valueField: heatmapOption ? heatmapOption.valueField : 'value',
      gradient: heatmapOption ? heatmapOption.gradient : colorSpace
    });
    heatmapInstance.setData(heatMapData);
    heatmapInstance.repaint();
    this.heatmapInstance = heatmapInstance;
    const texture = new Texture(heatmapInstance._renderer.canvas);
    texture.minFilter = LinearFilter;
    texture.magFilter = LinearFilter;
    texture.encoding = sRGBEncoding;
    if (dimension === '2d') {
      const { material, geometry } = this.get2DMesh(texture, width, height);
      texture.needsUpdate = true;
      texture.dispose();
      this.basicHeatMap = new Mesh(geometry, material);
    } else {
      const uniforms = {
        heightMap: { value: texture },
        heightRatio: { value: meshHeight }
      };
      const { material, geometry } = this.get3DMesh(uniforms, width, height);
      texture.needsUpdate = true;
      texture.dispose();
      this.basicHeatMap = new Mesh(geometry, material);
    }
  }

  updateHeatMap() {
    const heatMapData = {
      max: this.valueMax,
      min: this.valueMin,
      data: this.points
    };
    this.heatmapInstance.setData(heatMapData);
    this.heatmapInstance.repaint();
    this.updateTexture();
  }

  updateTexture() {
    if (this._basicHeatMap) {
      const texture = new Texture(this.heatmapInstance._renderer.canvas);
      texture.minFilter = LinearFilter;
      texture.magFilter = LinearFilter;
      texture.encoding = sRGBEncoding;
      texture.needsUpdate = true;
      this._basicHeatMap.material.uniforms.heightMap.value = texture;
    }
  }

  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 反序列化方法
   *
   * @param data
   */
  deserialize(data) {
    super.deserialize(data);
  }
}
