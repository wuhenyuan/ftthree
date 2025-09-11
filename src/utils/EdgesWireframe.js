import { EdgesGeometry, LineSegments, MeshLambertMaterial } from 'three';
import ObjectUtils from './ObjectUtils';
// eslint-disable-next-line import/no-cycle
import { Layers } from '../enum';
import BaseUtils from './BaseUtils';

export default class EdgesWireframe {
  //   static edges = [];

  static create(object, params) {
    if (object && object.isObject3D) {
      const objs = ObjectUtils.utilsGetObjects(object, o => {
        return o.isMesh;
      });

      objs.forEach(el => {
        if (!el._edges) {
          let edgesGeometry;
          if (!el.geometry._edgesGeometry) {
            edgesGeometry = new EdgesGeometry(el.geometry);
            el.geometry._edgesGeometry = edgesGeometry;
          } else {
            edgesGeometry = el.geometry._edgesGeometry;
          }

          let lineMaterial;
          if (!el.material._lineMaterial) {
            lineMaterial = new MeshLambertMaterial({
              polygonOffset: true,
              polygonOffsetFactor: -1,
            });

            el.material._lineMaterial = lineMaterial;
          } else {
            lineMaterial = el.material._lineMaterial;
          }

          const line = new LineSegments(edgesGeometry, lineMaterial);

          ObjectUtils.utilsSetLayers(line, Layers.ignoreRaycast);
          line.isEdges = true;
          line.ignoreRaycast = true; // 射线跳过
          line.ignoreTraverse = true; // 遍历跳过
          el._edges = line;
          el.add(line);
          el.material.polygonOffset = true;
          el.material.polygonOffsetFactor = 0.01;
          if (el._default && el._default !== el.material) {
            el._default.polygonOffset = true;
            el._default.polygonOffsetFactor = 0.01;
          }
        }

        this.update(el, params);
      });
    }
  }

  static update(object, params = { visible: false }) {
    if (object._edges) {
      if (BaseUtils.isValid(params.color)) object._edges.material.color.set(params.color);
      if (BaseUtils.isValid(params.opacity)) object._edges.material.opacity = params.opacity;

      // 设置自发光颜色
      if (BaseUtils.isValid(params.emissive)) {
        if (typeof params.emissive === 'string' || typeof params.emissive === 'number') {
          object._edges.material.emissive.setHex(params.emissive);
        } else if (params.emissive.isColor) {
          object._edges.material.emissive.copy(params.emissive);
        }
      }

      // 设置自发光强度
      if (BaseUtils.isValid(params.emissiveIntensity)) {
        object._edges.material.emissiveIntensity = params.emissiveIntensity;
      }

      const needsUpdate = !object._edges.material.transparent;
      object._edges.material.transparent = object._edges.material.opacity < 1.0;
      if (object._edges.material.transparent && needsUpdate)
        object._edges.material.needsUpdate = true;
      object._edges.visible = !!params.visible;
    }
  }
}
