/*
 * @Author: your name
 * @Date: 2020-11-16 16:20:02
 * @LastEditTime: 2022-06-23 10:14:52
 * @LastEditors: wenrongz 2920356983@qq.com
 * @Description: In User Settings Edit
 * @FilePath: \3d_bigdata_visualization\src\mapeffects\flowTrailPlaneLine.js
 */

import * as THREE from 'three';
import Entity from '../entity';
import { extend } from '../../Util/common';

class FlowTrailPlaneLine extends Entity {
  /**
   * @description 道路流动线，与道路实线结合使用效果更佳
   * @param {Object} options
   * @param {string} options.name 道路名称
   * @param {number} options.lineWidth 道路宽度
   * @param {boolean} options.isClose 是否闭环
   * @param {show} options.show 是否显示
   * @param {Array} options.path  坐标数组
   * @param {duration} options.duration 动画持续时长
   * @param {HTMLCanvasElement} options.canvas 画布
   */
  constructor(options) {
    const curOpt = { ...options };
    super('flowTrailPlaneLine', curOpt);
    extend(this, curOpt);
    this.O = [0, 0];
    this.ee = [0, 0];
    (this.te = [0, 0]), (this.le = [0, 0]), (this.ae = [0, 0]);
    this.addEventListener('entity_add', () => {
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
      const flowLine = this.createFlowTrailPlaneLine();
      this.entities.push(flowLine);
      this.viewer.scene.add(flowLine);
      this.viewer.animationManager.regist(
        ''.concat(this.name, 'Update_').concat(this.id),
        this.update.bind(this)
      );
    } catch (error) {
      console.log(error);
    }
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.viewer.scene.remove(this.entities[0]);
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }

  createFlowTrailPlaneLine() {
    const { lineWidth, color, isClose, path, duration, colorEnd, num } = this;
    const geometry = this.createLineGeometry(path, isClose);
    const material = this.getLineMaterial(lineWidth, color, colorEnd, num);
    const glowPlaneLine = new THREE.Mesh(geometry, material);
    glowPlaneLine._createTime = new Date().getTime();
    glowPlaneLine.duration = duration;
    glowPlaneLine.overlay = false;
    glowPlaneLine.renderOrder = 20;
    return glowPlaneLine;
  }

  getLineMaterial(lineWidth, color, colorEnd, num) {
    const vertexs = {
      normal_vertex:
        'attribute vec3 facenormal;\r\nvarying vec2 vUv;\r\nuniform float lineWidth;\r\nuniform vec2 resolution;\r\nuniform bool isAdaption;\r\n\r\n#include <fog_pars_vertex>\r\n\r\nvoid main(void) {\r\n  vec4 pos=projectionMatrix * modelViewMatrix * vec4(position, 1.0);\r\n  float pixelWidthRatio = 0.;\r\n  float pixelWidth = 0.;\r\n  if (isAdaption) {\r\n    pixelWidthRatio = 1. / (resolution.x * projectionMatrix[0][0]);\r\n    pixelWidth = pos.w * pixelWidthRatio;\r\n  } else {\r\n    pixelWidthRatio = 1. / 1000.;\r\n    pixelWidth = resolution.x * pixelWidthRatio;\r\n  }\r\n  vUv=uv;\r\n  vec3 real_position=position+normalize(facenormal)*lineWidth*pixelWidth;\r\n  vec4 mvPosition = modelViewMatrix * vec4(real_position, 1.0);\r\n  gl_Position = projectionMatrix * mvPosition;\r\n  #include <fog_vertex>\r\n}\r\n'
    };
    const fragments = {
      flowGlowPlaneLine_fragment:
        'precision highp float;\r\nuniform float visibility;\r\nuniform vec3 color;\r\nuniform vec3 color_end;\r\nuniform float lineWidth;\r\nuniform float time;\r\nuniform float trail_opacity;\r\nuniform float num;\r\nuniform float percent;\r\n\r\n#include <common>\r\n#include <fog_pars_fragment>\r\n\r\nvarying vec2 vUv;\r\n// varying float vCounters;\r\n\r\nvoid main() {\r\n  vec2 uv = vUv;\r\n  vec2 uv2 = uv;\r\n  uv.x *= num;\r\n  uv.x = mod(uv.x - time, 1.);\r\n  uv.x = uv.x * percent - (percent - 1.);\r\n\r\n  float trailOpacity = trail_opacity;\r\n  gl_FragColor = vec4(mix(color, color_end, uv2.x), trailOpacity);\r\n  if (uv.x > trailOpacity) {\r\n    gl_FragColor = vec4(mix(vec3(1., 1., 1.), gl_FragColor.rgb, 1.-uv.x), uv.x);\r\n  }\r\n\r\n  // gl_FragColor.a *= step(vCounters, visibility);\r\n  #include <fog_fragment>\r\n}\r\n'
    };
    const material = new THREE.ShaderMaterial({
      uniforms: {
        resolution: {
          type: 'v2',
          value: new THREE.Vector2(this.canvas.clientWidth, this.canvas.clientHeight)
        },
        lineWidth: {
          type: 'f',
          value: lineWidth
        },
        color: {
          type: 'c',
          value: new THREE.Color(color)
        },
        color_end: {
          type: 'c',
          value: new THREE.Color(colorEnd)
        },
        trail_opacity: { type: 'f', value: 0.15 },
        num: { type: 'f', value: num },
        percent: {
          type: 'f',
          value: 2
        },
        time: { type: 'f', value: 0 },
        isAdaption: {
          type: 'b',
          value: true
        }
      },
      vertexShader: vertexs.normal_vertex,
      fragmentShader: fragments.flowGlowPlaneLine_fragment,
      blending: THREE.AdditiveBlending,
      transparent: !0,
      depthWrite: !1,
      depthTest: !0,
      side: THREE.DoubleSide
      // fog: this.fog,
    });
    return material;
  }

  R(e) {
    for (
      ;
      e.some(function (e) {
        return Array.isArray(e);
      });

    )
      e = [].concat.apply([], e);
    return e;
  }

  T(e, t) {
    const l = t[0];
    const a = t[1];
    let n = l * l + a * a;
    return n > 0 && ((n = 1 / Math.sqrt(n)), (e[0] = t[0] * n), (e[1] = t[1] * n)), e;
  }

  z(e, t, l) {
    return (e[0] = t[0] - l[0]), (e[1] = t[1] - l[1]), e;
  }

  $(e, t, l) {
    return this.z(e, t, l), this.T(e, e), e;
  }

  q(e, t) {
    return this.K(e, -t[1], t[0]), e;
  }

  A(e, t, l) {
    e.push([[t[0], t[1]], l]);
  }

  K(e, t, l) {
    return (e[0] = t), (e[1] = l), e;
  }

  B(e, t) {
    return [e[0] * t, e[1] * t];
  }

  M(e, t, l) {
    return (e[0] = t[0] + l[0]), (e[1] = t[1] + l[1]), e;
  }

  N(e, t) {
    return e[0] * t[0] + e[1] * t[1];
  }

  _(e, t, l, a, n) {
    return (
      this.M(e, l, a),
      this.T(e, e),
      this.K(t, -e[1], e[0]),
      this.K(this.O, -l[1], l[0]),
      n / this.N(t, this.O)
    );
  }

  ne(e, t) {
    let l = null;
    const a = [];
    t && (e = e.slice()).push(e[0]);
    for (var n = e.length, i = 1; i < n; i++) {
      const d = e[i - 1];
      const c = e[i];
      const o = i < e.length - 1 ? e[i + 1] : null;
      if (
        (this.$(this.ee, c, d), l || this.q((l = [0, 0]), this.ee), i === 1 && this.A(a, l, 1), o)
      ) {
        this.$(this.te, o, c);
        const s = this._(this.le, this.ae, this.ee, this.te, 1);
        this.A(a, this.ae, s);
      } else this.q(l, this.ee), this.A(a, l, 1);
    }
    if (e.length > 2 && t) {
      const m = e[n - 2];
      const u = e[0];
      const r = e[1];
      this.$(this.ee, u, m), this.$(this.te, r, u), this.q(l, this.ee);
      const h = this._(this.le, this.ae, this.ee, this.te, 1);
      (a[0][0] = this.ae.slice()),
        (a[n - 1][0] = this.ae.slice()),
        (a[0][1] = h),
        (a[n - 1][1] = h),
        a.pop();
    }
    return a;
  }

  createLineGeometry(t, isClose) {
    isClose && t.push(t[0]);
    for (var l = [], a = 0; a < t.length; a++) {
      const n = t[a];
      l.push([n.x, n.y]);
    }
    for (
      var i = this.ne(isClose ? l.slice(0, -1) : l, isClose),
        d = this.R(l),
        c = [],
        o = [],
        s = [],
        m = [],
        u = 0,
        r = 0;
      u < d.length - 2;
      u += 2, r++
    )
      u === 0
        ? (m[0] = Math.sqrt((d[2] - d[0]) * (d[2] - d[0]) + (d[3] - d[1]) * (d[3] - d[1])))
        : (m[r] =
            m[r - 1] +
            Math.sqrt(
              (d[u + 2] - d[u]) * (d[u + 2] - d[u]) + (d[u + 3] - d[u + 1]) * (d[u + 3] - d[u + 1])
            ));
    const baseUVYLength = m[m.length - 1];
    let h;
    let b;
    const p = c.length;
    const Z = o.length;
    const G = m[0];
    const X = this.B(i[0][0], i[0][1]);
    const y = this.B(i[0][0], -i[0][1]);
    (h = this.B(i[1][0], i[1][1])),
      (b = this.B(i[1][0], -i[1][1])),
      (c[p + 0] = d[0]),
      (c[p + 1] = d[1]),
      (c[p + 2] = 0),
      (s[p + 0] = X[0]),
      (s[p + 1] = X[1]),
      (s[p + 2] = 0),
      (o[Z + 0] = 0),
      (o[Z + 1] = 1),
      (c[p + 3] = d[0]),
      (c[p + 4] = d[1]),
      (c[p + 5] = 0),
      (s[p + 3] = y[0]),
      (s[p + 4] = y[1]),
      (s[p + 5] = 0),
      (o[Z + 2] = 0),
      (o[Z + 3] = 0),
      (c[p + 6] = d[2]),
      (c[p + 7] = d[3]),
      (c[p + 8] = 0),
      (s[p + 6] = b[0]),
      (s[p + 7] = b[1]),
      (s[p + 8] = 0),
      (o[Z + 4] = G / baseUVYLength),
      (o[Z + 5] = 0),
      (c[p + 9] = d[0]),
      (c[p + 10] = d[1]),
      (c[p + 11] = 0),
      (s[p + 9] = X[0]),
      (s[p + 10] = X[1]),
      (s[p + 11] = 0),
      (o[Z + 6] = 0),
      (o[Z + 7] = 1),
      (c[p + 12] = d[2]),
      (c[p + 13] = d[3]),
      (c[p + 14] = 0),
      (s[p + 12] = b[0]),
      (s[p + 13] = b[1]),
      (s[p + 14] = 0),
      (o[Z + 8] = G / baseUVYLength),
      (o[Z + 9] = 0),
      (c[p + 15] = d[2]),
      (c[p + 16] = d[3]),
      (c[p + 17] = 0),
      (s[p + 15] = h[0]),
      (s[p + 16] = h[1]),
      (s[p + 17] = 0),
      (o[Z + 10] = G / baseUVYLength),
      (o[Z + 11] = 1);
    for (let W = 2, L = 1; W < d.length - 2; W += 2, L++) {
      var V;
      var x;
      const v = c.length;
      const Y = o.length;
      const g = W === 0 ? m[0] : m[L];
      (V =
        isClose && W === d.length - 4
          ? this.B(i[0][0], i[0][1])
          : this.B(i[L + 1][0], i[L + 1][1])),
        (x =
          isClose && W === d.length - 4
            ? this.B(i[0][0], -i[0][1])
            : this.B(i[L + 1][0], -i[L + 1][1])),
        (c[v + 0] = d[W]),
        (c[v + 1] = d[W + 1]),
        (c[v + 2] = 0),
        (s[v + 0] = s[v - 3]),
        (s[v + 1] = s[v - 2]),
        (s[v + 2] = 0),
        (o[Y + 0] = o[Y - 2]),
        (o[Y + 1] = o[Y - 1]),
        (c[v + 3] = d[W]),
        (c[v + 4] = d[W + 1]),
        (c[v + 5] = 0),
        (s[v + 3] = s[v - 6]),
        (s[v + 4] = s[v - 5]),
        (s[v + 5] = 0),
        (o[Y + 2] = o[Y - 4]),
        (o[Y + 3] = o[Y - 3]),
        (c[v + 6] = d[W + 2]),
        (c[v + 7] = d[W + 3]),
        (c[v + 8] = 0),
        (s[v + 6] = x[0]),
        (s[v + 7] = x[1]),
        (s[v + 8] = 0),
        (o[Y + 4] = g / baseUVYLength),
        (o[Y + 5] = 0),
        (c[v + 9] = d[W]),
        (c[v + 10] = d[W + 1]),
        (c[v + 11] = 0),
        (s[v + 9] = s[v - 3]),
        (s[v + 10] = s[v - 2]),
        (s[v + 11] = 0),
        (o[Y + 6] = o[Y - 2]),
        (o[Y + 7] = o[Y - 1]),
        (c[v + 12] = d[W + 2]),
        (c[v + 13] = d[W + 3]),
        (c[v + 14] = 0),
        (s[v + 12] = x[0]),
        (s[v + 13] = x[1]),
        (s[v + 14] = 0),
        (o[Y + 8] = g / baseUVYLength),
        (o[Y + 9] = 0),
        (c[v + 15] = d[W + 2]),
        (c[v + 16] = d[W + 3]),
        (c[v + 17] = 0),
        (s[v + 15] = V[0]),
        (s[v + 16] = V[1]),
        (s[v + 17] = 0),
        (o[Y + 10] = g / baseUVYLength),
        (o[Y + 11] = 1);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(c), 3));
    geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(o), 2));
    geometry.setAttribute('facenormal', new THREE.BufferAttribute(new Float32Array(s), 3));
    return geometry;
  }

  update() {
    const currTime = new Date().getTime();
    const time =
      ((currTime -
        // eslint-disable-next-line no-underscore-dangle
        this.entities[0]._createTime) %
        this.entities[0].duration) /
      this.entities[0].duration;
    if (this.entities[0].material && this.entities[0].material.uniforms) {
      this.entities[0].material.uniforms.time.value = time;
    }
  }
}

export default FlowTrailPlaneLine;
