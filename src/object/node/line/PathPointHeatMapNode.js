import { MeshLine, MeshLineMaterial } from 'three.meshline';
import { Mesh, Color, Vector2, Clock, DoubleSide, BufferGeometry, BufferAttribute } from 'three';
import LineNode from '../LineNode';

export default class PathPointHeatMapNode extends LineNode {
  static type = 'PathPointHeatMap';

  /**
   * @description 路径点热力图
   * @param {string} name - 图层名字
   * @param {...any} args
   * @param {number} width - 线宽度
   * @returns
   */
  constructor(...args) {
    super(...args);
    this.isPathPointHeatMap = true;
    this._spriteline = null;
    this.points = [];
    this.vertexColors = [];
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

  generateExtendedColors(path, valueMin, valueMax, colorMin, colorMax) {
    const colorStart = new Color(colorMin);
    const colorEnd = new Color(colorMax);
    const valueRange = valueMax - valueMin;

    const colors = [];

    path.forEach(point => {
      const { value } = point;

      // 插值颜色计算
      const t = Math.max(0, Math.min(1, (value - valueMin) / valueRange));
      const interpolatedColor = colorStart.clone().lerp(colorEnd, t);

      // 每个点需要生成两组颜色值，确保与 positions 的双倍点数匹配
      for (let i = 0; i < 2; i++) {
        colors.push(interpolatedColor.r, interpolatedColor.g, interpolatedColor.b);
      }
    });

    return colors;
  }

  getTemGeometry(path, valueMin, valueMax, colorMin, colorMax) {
    const geometry = new BufferGeometry();

    const positions = [];

    path.forEach(point => {
      const { posittion } = point;
      positions.push(...posittion);
    });
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
    this.points = positions;
    this.vertexColors = this.generateExtendedColors(path, valueMin, valueMax, colorMin, colorMax);
    return geometry;
  }

  initMaterial(value) {
    const { width, polygonOffset, polygonOffsetUnits, polygonOffsetFactor } = value;
    this.lineMaterial = new MeshLineMaterial({
      useMap: false,
      opacity: 1,
      dashArray: 0,
      dashOffset: 0,
      dashRatio: 0.5,
      lineWidth: width,
      depthWrite: false,
      depthTest: false,
      transparent: true,
      sizeAttenuation: false,
      resolution: this.resolution,
      side: DoubleSide,
      polygonOffset: polygonOffset || 0,
      polygonOffsetUnits: polygonOffsetUnits || 0,
      polygonOffsetFactor: polygonOffsetFactor || 0
    });

    this.lineMaterial.onBeforeCompile = shader => {
      shader.vertexShader = shader.vertexShader.replace(
        'uniform vec3 color;',
        `
        attribute vec3 color;
        `
      );

      shader.fragmentShader = `
          #ifdef USE_FOG
            uniform vec3 fogColor;
            varying float vFogDepth;
            #ifdef FOG_EXP2
              uniform float fogDensity;
            #else
              uniform float fogNear;
              uniform float fogFar;
            #endif
          #endif
          #if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
            uniform float logDepthBufFC;
            varying float vFragDepth;
            varying float vIsPerspective;
          #endif

          uniform sampler2D map;
          uniform sampler2D alphaMap;
          uniform float useMap;
          uniform float useAlphaMap;
          uniform float useDash;
          uniform float dashArray;
          uniform float dashOffset;
          uniform float dashRatio;
          uniform float visibility;
          uniform float alphaTest;
          uniform vec2 repeat;

          varying vec2 vUV;
          varying vec4 vColor;
          varying float vCounters;

          void main() {

          // #if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
          //   gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
          // #endif

              vec4 c = vColor;
              // if( useMap == 1. ){
              //     vec4 mapTexel = texture2D( map, vUV * repeat ); c *= mapTexel;  c.a *= (( mapTexel.r + mapTexel.g + mapTexel.b ) / 3.0 );
              // }
              // if( useAlphaMap == 1. ) c.a *= texture2D( alphaMap, vUV * repeat ).a;
              // if( c.a < alphaTest ) discard;
              // if( useDash == 1. ){
              //     c.a *= ceil(mod(vCounters + dashOffset, dashArray) - (dashArray * dashRatio));
              // }
              gl_FragColor = c;
              // gl_FragColor.a *= step(vCounters, visibility);

          // #ifdef USE_FOG
          //   #ifdef FOG_EXP2
          //     float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
          //   #else
          //     float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
          //   #endif
          //   gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
          // #endif
          }
      `;
    };
  }

  get resolution() {
    return this._resolution;
  }

  set resolution(value) {
    this._resolution = new Vector2(...value);
  }

  get style() {
    return this._style;
  }

  set style(value) {
    this._style = value;

    if (!this.line) {
      this.initMaterial(value);
      const meshLine = new MeshLine();
      meshLine.setGeometry(
        this.getTemGeometry(
          value.path,
          value.valueMin,
          value.valueMax,
          value.colorMin,
          value.colorMax
        )
      );
      meshLine.geometry.setAttribute(
        'color',
        new BufferAttribute(new Float32Array(this.vertexColors), 3)
      );
      this.line = new Mesh(meshLine.geometry, this.lineMaterial);
      this._lineGeometry = this.line.geometry;
      this.line.clock = new Clock();
    }
  }
}
