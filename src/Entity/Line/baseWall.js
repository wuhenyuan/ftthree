/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-15 10:35:35
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-05-11 20:12:44
 */
import {
  BufferGeometry,
  BufferAttribute,
  ShaderMaterial,
  AdditiveBlending,
  DoubleSide,
  Mesh,
  UniformsUtils,
  UniformsLib
} from 'three';
import TWEEN from '@tweenjs/tween.js';
import Entity from '../entity';
import { isNil, extend } from '../../Util/common';

class BaseWall extends Entity {
  constructor(id, options) {
    if (isNil(options.path)) {
      throw new Error('Invalid path when creating Wall.');
    }
    const baseOpt = {
      color: '#ffffff',
      opacity: 1,
      height: 100
    };
    const curOpt = { ...baseOpt, ...options };
    super(id, curOpt);
    extend(this, curOpt);
  }

  createEntity(meshParms = { uniforms: {}, vertexShader: '', fragmentShader: '' }) {
    const { uniforms, vertexShader, fragmentShader } = meshParms;
    const geometry = this.createGeometry();
    const material = new ShaderMaterial({
      // uniforms,
      uniforms: UniformsUtils.merge([UniformsLib.fog, uniforms]),
      vertexShader,
      fragmentShader,
      blending: AdditiveBlending,
      transparent: !0,
      depthWrite: !1,
      depthTest: !0,
      side: DoubleSide,
      fog: true
    });
    const mesh = new Mesh(geometry, material);
    mesh.name = this.name;
    mesh.visible = this.show;
    mesh.renderOrder = this.renderOrder;
    mesh.layers.set(this.layers);
    mesh.parentNode = this;
    mesh.click = this.click;
    mesh.hover = this.hover;
    mesh.position.set(...this.position);
    mesh.scale.set(...this.scale);
    mesh.rotation.set(...this.rotation);
    this.entities.push(mesh);
    this.entityIds.push(mesh.uuid);
    // this.viewer.scene.add(mesh);
    this.group.add(mesh);
    if (this.withEntryAni) {
      mesh.scale.set(this.scale[0], 1e-4, this.scale[2]);
      this.enter();
    }
  }

  createGeometry() {
    const joinLonLat = [];
    const polySub = [];
    this.path.map(position => {
      joinLonLat.push(position.x);
      joinLonLat.push(position.z);
    });
    for (let a = joinLonLat, o = 0, s = 0; o < a.length - 2; o += 2, s++) {
      if (o === 0) {
        polySub[0] = Math.sqrt((a[2] - a[0]) * (a[2] - a[0]) + (a[3] - a[1]) * (a[3] - a[1]));
      } else {
        polySub[s] =
          polySub[s - 1] +
          Math.sqrt(
            (a[o + 2] - a[o]) * (a[o + 2] - a[o]) + (a[o + 3] - a[o + 1]) * (a[o + 3] - a[o + 1])
          );
      }
    }
    const distances = [];
    for (let n = joinLonLat, d = 0, c = 0; d < n.length - 2; d += 2, c++) {
      if (d === 0) {
        distances[0] = Math.sqrt((n[2] - n[0]) * (n[2] - n[0]) + (n[3] - n[1]) * (n[3] - n[1]));
      } else {
        distances[c] =
          distances[c - 1] +
          Math.sqrt(
            (n[d + 2] - n[d]) * (n[d + 2] - n[d]) + (n[d + 3] - n[d + 1]) * (n[d + 3] - n[d + 1])
          );
      }
    }

    const m = distances[distances.length - 1];
    this.trailLength = m;

    const pos = [];
    const uvs = [];
    const polylenth = polySub[polySub.length - 1];
    for (let d = 0, u = pos.length, p = uvs.length; d < this.path.length - 1; d++) {
      const pv1 = this.path[d];
      const pv2 = this.path[d + 1];
      const polyPice = polySub[d];
      pos[u++] = pv1.x;
      pos[u++] = 0;
      pos[u++] = pv1.z;
      uvs[p++] = d === 0 ? 0 : polySub[d - 1] / polylenth;
      uvs[p++] = 0;
      pos[u++] = pv2.x;
      pos[u++] = 0;
      pos[u++] = pv2.z;
      uvs[p++] = polyPice / polylenth;
      uvs[p++] = 0;
      pos[u++] = pv1.x;
      pos[u++] = this.height;
      pos[u++] = pv1.z;
      uvs[p++] = d === 0 ? 0 : polySub[d - 1] / polylenth;
      uvs[p++] = 1;
      pos[u++] = pv1.x;
      pos[u++] = this.height;
      pos[u++] = pv1.z;
      uvs[p++] = d === 0 ? 0 : polySub[d - 1] / polylenth;
      uvs[p++] = 1;
      pos[u++] = pv2.x;
      pos[u++] = 0;
      pos[u++] = pv2.z;
      uvs[p++] = polyPice / polylenth;
      uvs[p++] = 0;
      pos[u++] = pv2.x;
      pos[u++] = this.height;
      pos[u++] = pv2.z;
      uvs[p++] = polyPice / polylenth;
      uvs[p++] = 1;
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
    // 计算边界球体
    geometry.computeBoundingSphere();
    return geometry;
  }

  enter() {
    const self = this;
    const scaleObj = { scaleY: this.entities[0].scale.y };
    let tween = new TWEEN.Tween(scaleObj)
      .to({ scaleY: this.scale[1] }, 1000)
      .onUpdate(() => {
        self.entities[0].scale.y = scaleObj.scaleY;
      })
      .onComplete(() => {
        tween.timeline = null;
        tween.onUpdate = null;
        tween.onComplete = null;
        tween = null;
      });
    tween.start();
  }

  showChange() {
    const self = this;
    const scaleObj = { scaleY: this.entities[0].scale.y };
    if (this.show) {
      this.entities[0].visible = !0;
    }
    let tween = new TWEEN.Tween(scaleObj)
      .to({ scaleY: self.show ? this.scale[1] : 1e-4 }, 1000)
      .onUpdate(() => {
        self.entities[0].scale.y = scaleObj.scaleY;
      })
      .onComplete(() => {
        tween.timeline = null;
        tween.onUpdate = null;
        tween.onComplete = null;
        tween = null;
      });
    tween.start();
  }
}

export default BaseWall;
