import { Color, Mesh } from 'three';
import WallNode from '../WallNode';

const vertexShader = `precision lowp float;
    precision lowp int;
    #include <fog_pars_vertex>
    varying vec2 vUv;
    void main() {
    vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 );
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    #include <fog_vertex>
    }`;

const fragmentShader = `precision lowp float;
    precision lowp int;
    #include <fog_pars_fragment>
    uniform float time;
    uniform sampler2D map;
    uniform sampler2D alphaMap;
    uniform float opacity;
    uniform float repeatX;
    uniform float direction;
    uniform vec3 color;
    uniform bool transparent;
    varying vec2 vUv;

    void main() {
        vec2 uv = vUv;
        uv.x *= repeatX;
        if(direction == 0.){gl_FragColor=texture2D(map, vec2(uv.x, (uv.y - time)));}
        else if(direction==1.){gl_FragColor = texture2D(map, vec2((uv.x + time), uv.y));}
        else if(direction==2.){gl_FragColor = texture2D(map, vec2((uv.x - time), uv.y));}
        else if(direction==3.){gl_FragColor = texture2D(map, vec2(uv.x, (uv.y + time)));}
        gl_FragColor.rgb *= color;
        // gl_FragColor.a *= opacity;
        vec3 tex1Color = vec3(texture2D(alphaMap, vUv));
        if(transparent){gl_FragColor.a *= (tex1Color.x*0.2126+tex1Color.y*0.7152+tex1Color.z*0.0722);}
        #include <fog_fragment>
    }`;

export default class RepeatWallNode extends WallNode {
  static type = 'RepeatWall';

  /**
   * @description 重复贴图围墙
   * @param {object} options - 参数
   * @param {string} options.name - 围墙名称
   * @param {string} options.color - 围墙颜色
   * @param {Array} options.path - 围墙路径
   * @param {string} options.map - 围墙贴图
   * @param {number} options.speed - 围墙速度
   * @param {number} options.height - 围墙高度
   * @param {number} options.alphaMap - 透明贴图
   * @param {number} options.direction - 围墙方向 0-向上 1-向左 2-向右 3-向下
   * @param {number} options.facePosition - 围墙顶面或者底面，或者无   top 1 bottom -1 none 0
   * @param {string} options.topMap - 围墙顶部或者顶面的颜色
   * @param {number} options.faceOpacity - 围墙顶面透明度
   * @param {...any} args
   * @param {number} options.repeat - 贴图重复次数
   */
  constructor(...args) {
    super(...args);
    this.isRepeatWallNode = true;
    this._repeatWall = null;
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

  createWall(style) {
    if (!this.wall) {
      const { color, opacity, map, transparent, alphaMap, direction } = style;
      const uniforms = {
        time: { type: 'f', value: 0 },
        color: {
          type: 'c',
          value: new Color(color)
        },
        opacity: { type: 'f', value: opacity || 1 },
        map: { type: 't', value: map },
        repeatX: { type: 'f', value: 1 },
        direction: { type: 'f', value: direction },
        alphaMap: { type: 't', value: alphaMap },
        transparent: { type: 'b', value: transparent || true }
      };

      const material = this.initMaterial({
        uniforms,
        vertexShader,
        fragmentShader
      });
      const geometry = this.createGeometry();
      this.wall = new Mesh(geometry, material);
    }
  }
}
