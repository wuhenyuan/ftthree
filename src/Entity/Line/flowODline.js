/*
 * @Author: your name
 * @Date: 2020-12-30 11:49:12
 * @LastEditTime: 2023-05-30 16:40:22
 * @LastEditors: cy
 * @Description: In User Settings Edit
 * @FilePath: \3d_bigdata_visualization\src\mapeffects\flowGlowParabolaLine.js
 */

import * as THREE from 'three';
import Entity from '../entity';
import { extend } from '../../Util/common';
// 流动OD发光线
class FlowODLine extends Entity {
  /**
   *
   * @param {object} options - 参数
   * @param {HTMLCanvasElement} options.canvas - 画布
   * @param {number} options.lineWidth - 线宽
   * @param {string} options.color - 线的颜色
   * @param {boolean} options.isClose - 是否闭合
   * @param {array} options.path - 线路经
   * @param {duration} options.duration - 一段动画持续的时间
   * @example
   * ftthree.FlowGlowPlaneLine({canvas,lineWidth, color, isClose, path, duration})
   */

  constructor(options) {
    const curOpt = { ...options };
    super('flowODLine', curOpt);
    extend(this, curOpt);
    this.O = [0, 0];
    this.ee = [0, 0];
    (this.te = [0, 0]), (this.le = [0, 0]), (this.ae = [0, 0]);
    this.addEventListener('entity_add', info => {
      this.group = info.group;
      this.add();
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });
  }

  add() {
    try {
      const { canvas } = this;
      if (!canvas) {
        throw 'canvas not found';
      }

      this.id = this.createUuid();
      const flowLine = this.createFlowGlowPlaneLine();
      this.entities.push(flowLine);
      // this.viewer.scene.add(flowLine);
      this.group.add(flowLine);
      this.viewer.animationManager.regist(
        ''.concat(this.name, 'Update_').concat(this.id),
        this.update.bind(this)
      );
      return flowLine;
    } catch (error) {
      console.log(error);
    }
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.group.remove(this.entities[0]);
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }

  createFlowGlowPlaneLine() {
    // const { lineWidth, color, isClose, path, duration } = this;
    // const geometry = this.createLineGeometry(path, isClose);
    // const material = this.getLineMaterial(lineWidth, color);
    // const glowPlaneLine = new Mesh(geometry, material);
    // glowPlaneLine._createTime = new Date().getTime();
    // glowPlaneLine.duration = duration;
    // glowPlaneLine.overlay = false;
    // glowPlaneLine.renderOrder = 20;
    // return glowPlaneLine;
    const { lineWidth, color, height, path, duration } = this;
    const geometry = this.createLineGeometry(path, height);

    const material = this.getLineMaterial(lineWidth, color);
    const glowPlaneLine = new THREE.Mesh(geometry, material);
    glowPlaneLine.createTime = new Date().getTime();
    glowPlaneLine.duration = duration;
    glowPlaneLine.overlay = false;
    glowPlaneLine.renderOrder = 20;
    return glowPlaneLine;
  }

  getLineMaterial(lineWidth, color) {
    const vertexs = {
      normal_vertex: `#extension GL_OES_standard_derivatives : enable
      precision highp float;
      #include <logdepthbuf_pars_vertex>
      #include <fog_pars_vertex>
      attribute vec3 position;
      attribute vec3 previous;
      attribute vec3 next;
      attribute float side;
      attribute float width;
      attribute vec2 uv;
      attribute float counters;

      uniform mat4 projectionMatrix;
      uniform mat4 modelViewMatrix;
      uniform vec2 resolution;
      uniform float lineWidth;
      uniform float near;
      uniform float far;
      uniform float sizeAttenuation;

      varying vec2 vUv;
      // varying float vCounters;

      vec2 fix( vec4 i, float aspect ) {
        vec2 res = i.xy / i.w;
        res.x *= aspect;
        // vCounters = counters;
        return res;
      }
      void main() {
        float aspect = resolution.x / resolution.y;
        float pixelWidthRatio = 1. / (resolution.x * projectionMatrix[0][0]);
        vUv = uv;

        mat4 m = projectionMatrix * modelViewMatrix;
        vec4 finalPosition = m * vec4( position, 1.0 );
        vec4 prevPos = m * vec4( previous, 1.0 );
        vec4 nextPos = m * vec4( next, 1.0 );

        vec2 currentP = fix( finalPosition, aspect );
        vec2 prevP = fix( prevPos, aspect );
        vec2 nextP = fix( nextPos, aspect );

        float pixelWidth = finalPosition.w * pixelWidthRatio;
        float w = 1.8 * pixelWidth * lineWidth * width;

        if( sizeAttenuation == 1. ) {
          w = 1.8 * lineWidth * width;
        }

        vec2 dir;
        if( nextP == currentP ) dir = normalize( currentP - prevP );
        else if( prevP == currentP ) dir = normalize( nextP - currentP );
        else {
          vec2 dir1 = normalize( currentP - prevP );
          vec2 dir2 = normalize( nextP - currentP );
          dir = normalize( dir1 + dir2 );

          vec2 perp = vec2( -dir1.y, dir1.x );
          vec2 miter = vec2( -dir.y, dir.x );
          //w = clamp( w / dot( miter, perp ), 0., 4. * lineWidth * width );
        }

        //vec2 normal = ( cross( vec3( dir, 0. ), vec3( 0., 0., 1. ) ) ).xy;
        vec2 normal = vec2( -dir.y, dir.x );
        normal.x /= aspect;
        normal *= .5 * w;

        vec4 offset = vec4( normal * side, 0.0, 1.0 );
        finalPosition.xy += offset.xy;

        gl_Position = finalPosition;
        #include <logdepthbuf_vertex>
        vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 );
        #include <fog_vertex>
      }`
    };
    const fragments = {
      flowGlowPlaneLine_fragment: `#extension GL_OES_standard_derivatives : enable
      precision highp float;
      uniform float visibility;
      uniform vec3 color;
      uniform float lineWidth;
      uniform float aspect;
      uniform float time;

      #include <common>
      #include <fog_pars_fragment>

      varying vec2 vUv;
      // varying float vCounters;

      void main() {
        vec2 uv = vUv;
        float deltaY = abs(uv.y - 0.5);
        float spectrum = 0.18 / deltaY;
        uv.x = fract(uv.x - time);

        float opacity = uv.x * 1.25 - 0.01;
        float topUv = 0.5 / aspect;
        float radX = 1. - topUv;
        if (uv.x >= radX) {
          float uvDeltaX = uv.x - radX;
          float x1 = sqrt((1. - deltaY * deltaY / 0.25) * topUv * topUv);
          if (x1 < uv.x - radX) {
            discard;
          }
        }

        float glowPower = 0.1;
        float taperPower = 1.0;
        float glow = glowPower / abs(uv.y - 0.5) - (glowPower / 0.5);

        if (taperPower <= 0.99999) {
          glow *= min(1.0, taperPower / (0.5 - uv.x * 0.5) - (taperPower / 0.5));
        }

        gl_FragColor = vec4(max(vec3(glow - 1.0 + color), color), clamp(0.0, 1.0, glow) * opacity);

        // gl_FragColor.a *= step(vCounters, visibility);
        #include <fog_fragment>
      }
      `
    };
    const uniforms = this.getUniforms(lineWidth, color);
    const material = new THREE.RawShaderMaterial({
      uniforms,
      vertexShader: vertexs.normal_vertex,
      fragmentShader: fragments.flowGlowPlaneLine_fragment,
      blending: THREE.AdditiveBlending,
      depthWrite: !1,
      depthTest: !0,
      transparent: !0,
      side: THREE.DoubleSide,
      fog: false
    });
    return material;
  }

  getUniforms(lineWidth, color) {
    return THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        map: { type: 't', value: null },
        useMap: { type: 'f', value: 0 },
        alphaMap: { type: 'f', value: null },
        useAlphaMap: { type: 'f', value: 0 },
        resolution: {
          type: 'v2',
          value: new THREE.Vector2(this.canvas.clientWidth, this.canvas.clientHeight)
        },
        sizeAttenuation: {
          type: 'f',
          value: 0
        },
        near: { type: 'f', value: 1 },
        far: { type: 'f', value: 1 },
        dashArray: { type: 'f', value: 0 },
        dashOffset: { type: 'f', value: 0 },
        dashRatio: { type: 'f', value: 0.5 },
        useDash: { type: 'f', value: 0 },
        visibility: { type: 'f', value: 1 },
        alphaTest: { type: 'f', value: 0 },
        lineWidth: {
          type: 'f',
          value: lineWidth
        },
        color: {
          type: 'c',
          value: new THREE.Color(color)
        },
        time: { type: 'f', value: 0 },
        aspect: { type: 'f', value: 1e3 }
      }
    ]);
  }

  createLineGeometry(e, height) {
    // e[0] = new THREE.Vector3(e[0][0], e[0][1], 0);
    // e[1] = new THREE.Vector3(e[1][0], e[1][1], 0);
    //  const t = this.getParabolaLine(e[0], e[1], height, 64);
    const t = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(e[0][0], 50, e[0][1]),
      new THREE.Vector3((e[0][0] + e[1][0]) / 2, height + 50, (e[0][1] + e[1][1]) / 2),
      new THREE.Vector3(e[1][0], 50, e[1][1])
    );
    const points = t.getPoints(50);
    const points2 = [];
    for (let i = 0; i < points.length; i++) {
      const point = new THREE.Vector3(points[i].x, points[i].y, points[i].z);
      points2.push(point);
    }
    points.filter(point => {
      return new THREE.Vector3(point.x, point.y, point.z);
    });
    const l = new BX();
    const a = new THREE.BufferGeometry();
    return (a.vertices = points2), l.setGeometry(a), l.geometry;
  }

  createStraightLineGeometry(e) {
    e[0] = new THREE.Vector3(e[0][0], e[0][2], e[0][1]);
    e[1] = new THREE.Vector3(e[1][0], e[1][2], e[1][1]);
    const t = [e[0], e[1]];
    const l = new BX();
    const a = new THREE.BufferGeometry();
    return (a.vertices = t), l.setGeometry(a), l.geometry;
  }

  getParabolaLine(e, t, l, a) {
    return this.D({ pt1: e, pt2: t, height: l, num: a });
  }

  D(e) {
    const t = e.height;
    const l =
      Math.abs(e.pt1.x - e.pt2.x) > Math.abs(e.pt1.y - e.pt2.y)
        ? Math.abs(e.pt1.x - e.pt2.x)
        : Math.abs(e.pt1.y - e.pt2.y);
    const a = e.num && e.num > 50 ? e.num : 50;
    const n = [];
    let i = l / a;
    if (Math.abs(e.pt1.x - e.pt2.x) > Math.abs(e.pt1.y - e.pt2.y)) {
      const d = (e.pt2.y - e.pt1.y) / a;
      e.pt1.x - e.pt2.x > 0 && (i = -i);
      for (let c = 0; c < a; c++) {
        const o = t - (4 * Math.pow(-0.5 * l + Math.abs(i) * c, 2) * t) / Math.pow(l, 2);
        const s = e.pt1.x + i * c;
        const m = e.pt1.y + d * c;
        n.push(new THREE.Vector3(s, m, o));
      }
    } else {
      const u = (e.pt2.x - e.pt1.x) / a;
      e.pt1.y - e.pt2.y > 0 && (i = -i);
      for (let r = 0; r < a; r++) {
        const h = t - (4 * Math.pow(-0.5 * l + Math.abs(i) * r, 2) * t) / Math.pow(l, 2);
        const b = e.pt1.x + u * r;
        const p = e.pt1.y + i * r;
        n.push(new THREE.Vector3(b, p, h));
      }
    }
    return (
      n.push(
        new THREE.Vector3(e.pt2.x, e.pt2.y, t - (4 * Math.pow(-0.5 * l, 2) * t) / Math.pow(l, 2))
      ),
      n
    );
  }

  update() {
    this.entities[0].material.uniforms.time.value += this.entities[0].duration;
  }
}

const C = function (e, t) {
  if (!(e instanceof t)) throw new TypeError('Cannot call a class as a function');
};
function F(e, t) {
  for (let l = 0; l < t.length; l++) {
    const a = t[l];
    (a.enumerable = a.enumerable || !1),
      (a.configurable = !0),
      'value' in a && (a.writable = !0),
      Object.defineProperty(e, a.key, a);
  }
}
const f = function (e, t, l) {
  return t && F(e.prototype, t), l && F(e, l), e;
};

const BX = (function () {
  function e() {
    C(this, e),
      (this.positions = []),
      (this.previous = []),
      (this.next = []),
      (this.side = []),
      (this.width = []),
      (this.indices_array = []),
      (this.uvs = []),
      (this.counters = []),
      (this.geometry = new THREE.BufferGeometry()),
      (this.widthCallback = null),
      (this.matrixWorld = new THREE.Matrix4());
  }
  return (
    f(e, [
      {
        key: 'setMatrixWorld',
        value(e) {
          this.matrixWorld = e;
        }
      },
      {
        key: 'setGeometry',
        value(e, t) {
          if (
            ((this.widthCallback = t),
            (this.positions = []),
            (this.counters = []),
            e instanceof THREE.BufferGeometry)
          )
            for (let l = 0; l < e.vertices.length; l++) {
              const a = e.vertices[l];
              const n = l / e.vertices.length;
              this.positions.push(a.x, a.y, a.z),
                this.positions.push(a.x, a.y, a.z),
                this.counters.push(n),
                this.counters.push(n);
            }
          if ((THREE.BufferGeometry, e instanceof Float32Array || e instanceof Array))
            for (let i = 0; i < e.length; i += 3) {
              const d = i / e.length;
              this.positions.push(e[i], e[i + 1], e[i + 2]),
                this.positions.push(e[i], e[i + 1], e[i + 2]),
                this.counters.push(d),
                this.counters.push(d);
            }
          this.process();
        }
      },
      {
        key: 'compareV3',
        value(e, t) {
          const l = 6 * e;
          const a = 6 * t;
          return (
            this.positions[l] === this.positions[a] &&
            this.positions[l + 1] === this.positions[a + 1] &&
            this.positions[l + 2] === this.positions[a + 2]
          );
        }
      },
      {
        key: 'copyV3',
        value(e) {
          const t = 6 * e;
          return [this.positions[t], this.positions[t + 1], this.positions[t + 2]];
        }
      },
      {
        key: 'process',
        value() {
          let e;
          let t;
          const l = this.positions.length / 6;
          (this.previous = []),
            (this.next = []),
            (this.side = []),
            (this.width = []),
            (this.indices_array = []),
            (this.uvs = []);
          for (let a = 0; a < l; a++) this.side.push(1), this.side.push(-1);
          for (let n = 0; n < l; n++)
            (e = this.widthCallback ? this.widthCallback(n / (l - 1)) : 1),
              this.width.push(e),
              this.width.push(e);
          for (let i = 0; i < l; i++) this.uvs.push(i / (l - 1), 0), this.uvs.push(i / (l - 1), 1);
          (t = this.compareV3(0, l - 1) ? this.copyV3(l - 2) : this.copyV3(0)),
            this.previous.push(t[0], t[1], t[2]),
            this.previous.push(t[0], t[1], t[2]);
          for (let d = 0; d < l - 1; d++)
            (t = this.copyV3(d)),
              this.previous.push(t[0], t[1], t[2]),
              this.previous.push(t[0], t[1], t[2]);
          for (let c = 1; c < l; c++)
            (t = this.copyV3(c)),
              this.next.push(t[0], t[1], t[2]),
              this.next.push(t[0], t[1], t[2]);
          (t = this.compareV3(l - 1, 0) ? this.copyV3(1) : this.copyV3(l - 1)),
            this.next.push(t[0], t[1], t[2]),
            this.next.push(t[0], t[1], t[2]);
          for (let o = 0; o < l - 1; o++) {
            const s = 2 * o;
            this.indices_array.push(s, s + 1, s + 2), this.indices_array.push(s + 2, s + 1, s + 3);
          }
          this.attributes
            ? (this.attributes.position.copyArray(new Float32Array(this.positions)),
              (this.attributes.position.needsUpdate = !0),
              this.attributes.previous.copyArray(new Float32Array(this.previous)),
              (this.attributes.previous.needsUpdate = !0),
              this.attributes.next.copyArray(new Float32Array(this.next)),
              (this.attributes.next.needsUpdate = !0),
              this.attributes.side.copyArray(new Float32Array(this.side)),
              (this.attributes.side.needsUpdate = !0),
              this.attributes.width.copyArray(new Float32Array(this.width)),
              (this.attributes.width.needsUpdate = !0),
              this.attributes.uv.copyArray(new Float32Array(this.uvs)),
              (this.attributes.uv.needsUpdate = !0),
              this.attributes.index.copyArray(new Uint16Array(this.indices_array)),
              (this.attributes.index.needsUpdate = !0))
            : (this.attributes = {
                position: new THREE.BufferAttribute(new Float32Array(this.positions), 3),
                previous: new THREE.BufferAttribute(new Float32Array(this.previous), 3),
                next: new THREE.BufferAttribute(new Float32Array(this.next), 3),
                side: new THREE.BufferAttribute(new Float32Array(this.side), 1),
                width: new THREE.BufferAttribute(new Float32Array(this.width), 1),
                uv: new THREE.BufferAttribute(new Float32Array(this.uvs), 2),
                index: new THREE.BufferAttribute(new Uint16Array(this.indices_array), 1),
                counters: new THREE.BufferAttribute(new Float32Array(this.counters), 1)
              }),
            this.geometry.setAttribute('position', this.attributes.position),
            this.geometry.setAttribute('previous', this.attributes.previous),
            this.geometry.setAttribute('next', this.attributes.next),
            this.geometry.setAttribute('side', this.attributes.side),
            this.geometry.setAttribute('width', this.attributes.width),
            this.geometry.setAttribute('uv', this.attributes.uv),
            this.geometry.setAttribute('counters', this.attributes.counters),
            this.geometry.setIndex(this.attributes.index);
        }
      }
    ]),
    e
  );
})();

export default FlowODLine;
