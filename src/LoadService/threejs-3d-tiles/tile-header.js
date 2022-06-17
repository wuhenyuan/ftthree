/*
 * @Author: your name
 * @Date: 2021-04-01 16:17:00
 * @LastEditTime: 2022-06-17 17:08:45
 * @LastEditors: wenrongz 2920356983@qq.com
 * @Description: In User Settings Edit
 * @FilePath: \harp_app\threejs-3d-tiles\tile-header.js
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';
import { loadBatchedModelTile, loadPointTile, loadCmptTile } from './tile-parsers';

const DEBUG = false;

// Create a THREE.Box3 from a 3D Tiles OBB
/**
 * @param box
 */
function createTHREEBoxFromOBB(box) {
  const extent = [box[0] - box[3], box[1] - box[7], box[0] + box[3], box[1] + box[7]];
  const sw = new THREE.Vector3(extent[0], extent[1], box[2] - box[11]);
  const ne = new THREE.Vector3(extent[2], extent[3], box[2] + box[11]);
  return new THREE.Box3(sw, ne);
}

/**
 * @param box
 */
function createTHREEOutlineFromOBB(box) {
  const geom = new THREE.BoxGeometry(box[3] * 2, box[7] * 2, box[11] * 2);
  const edges = new THREE.EdgesGeometry(geom);
  const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x800000 }));
  const trans = new THREE.Matrix4().makeTranslation(box[0], box[1], box[2]);
  line.applyMatrix(trans);
  return line;
}

const uniforms = {
  o_map: { value: null },
  u_color: { value: new THREE.Color('#5b7a8e') },
  u_tcolor: { value: new THREE.Color('#71e1b9') },
  u_r: { value: 0.25 },
  u_length: { value: 800 }, // 扫过区域
  u_max: { value: 32000 }, // 扫过最大值
  u_resolution: {
    value: {
      x: 1920,
      y: 1080
    }
  },
  render_type: { value: 0.0 },
  range: { value: null },
  offset: { value: null },
  time: { value: 0.0 },
  resolution: { value: new THREE.Vector2() },
  heightRange: { value: 80.0 },
  baseHeight: { value: 0.0 },
  u_lightDirection: { value: new THREE.Vector3(1.0, 1.0, 0.0).normalize() },
  map: { value: null }
};

// 等我重构
const material11 = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vNormal;
      varying vec2 vUv;
      varying vec3 vPosition;
      void main() {
        vUv = uv;
        vNormal = normal;
        vPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position.x, position.y, position.z, 1.0 );
  }`,
  fragmentShader: `
    uniform vec2 u_resolution;
    uniform vec2 range;
    uniform vec2 offset;
    uniform float render_type;
    varying vec3 vNormal;
    varying vec3 vPosition;
    uniform float baseHeight;
    uniform float heightRange;
    uniform float time;
    uniform vec3 u_lightDirection;
    uniform sampler2D map;
    uniform sampler2D o_map;
    varying vec2 vUv;
    float _glowRange = 50.0; // 光环的移动范围(高度)
    vec3 u_lightColor = vec3(1.0, 1.0, 1.0);

    void main() {
          float height = vPosition.z - baseHeight;
          float mars_a11 = fract(time / 120.0) * 3.14159265 * 2.0;
          // float h = height / heightRange + sin(mars_a11) * 0.1;
          float h = height / heightRange;
          // vec4 a_color = vec4(h,h,1.0,h);
          float a11 = 1.0 - pow(min(cos(3.1415926 * h/2.0),1.0-abs(h)),3.0);
          vec4 a_color = vec4(a11,a11,a11*0.8,a11);
          vec3 faceNormal = normalize(vNormal);
          float nDotL = max(dot(u_lightDirection, faceNormal), 0.0);
          vec4 AmbientColor = vec4(u_lightColor, 1.0) * a_color;//环境光
          vec4 diffuseColor = a_color * vec4(u_lightColor, 1.0) * nDotL;//漫反射光的颜色
          // gl_FragColor = a_color;
          // gl_FragColor = a_color * (AmbientColor + diffuseColor) * texture2D(map, vUv);
          // gl_FragColor = a_color * texture2D(map, vUv);
          // gl_FragColor = texture2D(map, vUv);
          // gl_FragColor = texture2D(map, vUv);
          if(render_type == 1.0){
            vec2 vPosition_xy = vec2((vPosition.x + offset.x - 1000.0) / (range.x) ,(vPosition.y + offset.y) / (range.y));
            gl_FragColor = texture2D(map, vPosition_xy);
          }else{
            gl_FragColor = a_color * texture2D(o_map, vUv);
          }


          // gl_FragColor = vec4(uv.x, uv.y, 0.0, 1.0);
          // 动态光环
          // float mars_a13 = fract(time / 360.0);
          // float mars_h = clamp(height / _glowRange, 0.0, 1.0);
          // mars_a13 = abs(mars_a13 - 0.5) * 2.0;
          // float mars_diff = step(0.005, abs(mars_h - mars_a13));
          // gl_FragColor.rgb += gl_FragColor.rgb * (1.0 - mars_diff);

    // varying vec3 vPosition;
    // uniform vec3 u_color;
    // uniform vec3 u_tcolor;
    // uniform float u_r;
    // uniform float u_length;
    // uniform float u_max;
    // float getLeng(float x, float y){
    //     return  sqrt((x-0.0)*(x-0.0)+(y-0.0)*(y-0.0));
    // }
    // void main(){
    //     float uOpacity = 0.3;
    //     vec3 vColor = u_color;
    //     float uLength = getLeng(vPosition.x,vPosition.y);
    //     if ( uLength <= u_r && uLength > u_r - u_length ) {
    //         float op = sin( (u_r - uLength) / u_length ) * 0.6 + 0.3 ;
    //         uOpacity = op;
    //         if( vPosition.z<0.0){
    //             vColor  = u_tcolor * 0.6;
    //         }else{
    //             vColor = u_tcolor;
    //         };
    //     }
    //     gl_FragColor = vec4(vColor,uOpacity);
  }`,
  blending: 1,
  transparent: !0,
  opacity: 1,
  depthWrite: !0,
  depthTest: !0,
  fog: true,
  side: THREE.DoubleSide
});

export default class TileHeader {
  // eslint-disable-next-line max-statements
  constructor(json, resourcePath, styleParams, parentRefine, isRoot) {
    this.loaded = false;
    this.styleParams = styleParams;
    this.resourcePath = resourcePath;
    this.debug = DEBUG;

    this.extent = null;
    this.sw = null;
    this.ne = null;
    this.box = null;
    this.center = null;

    this.createTHREENodes();
    this.boundingVolume = json.boundingVolume;

    const box = this.boundingVolume && this.boundingVolume.box;
    if (box) {
      this.box = createTHREEBoxFromOBB(box);
      if (DEBUG) {
        this.totalContent.add(createTHREEOutlineFromOBB(box));
      }
    }

    this.initTraversal(json, parentRefine, isRoot);
  }

  initTraversal(json, parentRefine, isRoot) {
    this.refine = json.refine ? json.refine.toUpperCase() : parentRefine;
    this.geometricError = json.geometricError;
    this.transform = json.transform;
    if (this.transform && !isRoot) {
      // if not the root tile: apply the transform to the THREE js Group
      // the root tile transform is applied to the camera while rendering
      this.totalContent.applyMatrix(new THREE.Matrix4().fromArray(this.transform));
    }
    this.content = json.content;
    this.children = [];
    if (json.children) {
      for (let i = 0; i < json.children.length; i++) {
        const child = new TileHeader(
          json.children[i],
          this.resourcePath,
          this.styleParams,
          this.refine,
          false
        );
        this.childContent.add(child.totalContent);
        this.children.push(child);
      }
    }
  }

  checkLoad(frustum, cameraPosition) {
    // is this tile visible?
    // if (!frustum.intersectsBox(this.box)) {
    //   this.unload(true);
    //   return;
    // }

    const dist = this.box.distanceToPoint(cameraPosition);

    // console.log(`dist: ${dist}, geometricError: ${this.geometricError}`);
    // are we too far to render this tile?
    if (this.geometricError > 0.0 && dist > this.geometricError * 50.0) {
      this.unload(true);
      return;
    }

    // should we load this tile?
    if (this.refine === 'REPLACE' && dist < this.geometricError * 20.0) {
      this.unload(false);
    } else {
      this.load();
    }

    // should we load its children?
    for (let i = 0; i < this.children.length; i++) {
      if (dist < this.geometricError * 20.0) {
        this.children[i].checkLoad(frustum, cameraPosition);
      } else {
        this.children[i].unload(true);
      }
    }
  }

  unload(includeChildren) {
    this.tileContent.visible = false;
    if (includeChildren) {
      this.childContent.visible = false;
    } else {
      this.childContent.visible = true;
    }
    // TODO: should we also free up memory?
  }

  // eslint-disable-next-line max-statements, complexity
  async load() {
    this.tileContent.visible = true;
    this.childContent.visible = true;
    if (this.loaded) {
      return;
    }
    this.loaded = true;

    if (this.content) {
      let url = this.content.uri ? this.content.uri : this.content.url;
      if (!url) return;
      if (url.substr(0, 4) !== 'http') url = this.resourcePath + url;
      const type = url.slice(-4);
      // console.log('111111', type, url);
      switch (type) {
        case 'json': {
          // child is a tileset json
          /* global */
          const response = await fetch(url);
          const tileset = await response.json;
          // loadTileset(url, this.styleParams);
          this.children.push(tileset.root);
          if (tileset.root) {
            // eslint-disable-next-line max-depth
            if (tileset.root.transform) {
              // the root tile transform of a tileset is normally not applied because
              // it is applied by the camera while rendering. However, in case the tileset
              // is a subset of another tileset, so the root tile transform must be applied
              // to the THREE js group of the root tile.
              tileset.root.totalContent.applyMatrix(
                new THREE.Matrix4().fromArray(tileset.root.transform)
              );
            }
            this.childContent.add(tileset.root.totalContent);
          }
          break;
        }

        case 'pnts': {
          const pointTile = await loadPointTile(url);
          this.createPointNodes(pointTile, this.tileContent);
          break;
        }

        case 'b3dm': {
          const d = await loadBatchedModelTile(url);
          this.createGLTFNodes(d, this.tileContent);
          break;
        }

        case 'i3dm':
          throw new Error('i3dm tiles not yet implemented');

        case 'cmpt':
          loadCmptTile(url);
          break;

        default:
          throw new Error(`invalid tile type: ${type}`);
      }
    }
  }

  // THREE.js instantiation

  createTHREENodes() {
    this.totalContent = new THREE.Group(); // Three JS Object3D Group for this tile and all its children
    this.tileContent = new THREE.Group(); // Three JS Object3D Group for this tile's content
    this.childContent = new THREE.Group(); // Three JS Object3D Group for this tile's children
    this.totalContent.add(this.tileContent);
    this.totalContent.add(this.childContent);
  }

  createPointNodes(d, tileContent) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(d.points, 3));
    const material = new THREE.PointsMaterial();
    material.size = this.styleParams.pointsize !== null ? this.styleParams.pointsize : 1.0;
    if (this.styleParams.color) {
      material.vertexColors = THREE.NoColors;
      material.color = new THREE.Color(this.styleParams.color);
      material.opacity = this.styleParams.opacity !== null ? this.styleParams.opacity : 1.0;
    } else if (d.rgba) {
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(d.rgba, 4));
      material.vertexColors = THREE.VertexColors;
    } else if (d.rgb) {
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(d.rgb, 3));
      material.vertexColors = THREE.VertexColors;
    }
    tileContent.add(new THREE.Points(geometry, material));
    if (d.rtc_center) {
      const c = d.rtc_center;
      tileContent.applyMatrix(new THREE.Matrix4().makeTranslation(c[0], c[1], c[2]));
    }
    tileContent.add(new THREE.Points(geometry, material));
    return tileContent;
  }

  createGLTFNodes(d, tileContent) {
    const loader = new GLTFLoader();
    const workerUrl = `./draco/`;
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(workerUrl);
    dracoLoader.setDecoderConfig({ type: 'js' });
    dracoLoader.preload();
    loader.setDRACOLoader(dracoLoader);
    const rotateX = new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(1, 0, 0), Math.PI / 2);

    tileContent.applyMatrix4(rotateX); // convert from GLTF Y-up to Z-up
    loader.parse(
      d.glbData,
      this.resourcePath,
      gltf => {
        if (this.styleParams.color !== null || this.styleParams.opacity !== null) {
          // const color = new THREE.Color(this.styleParams.color);
          gltf.scene.traverse(child => {
            const childTemp = child;
            if (child instanceof THREE.Mesh) {
              childTemp.castShadow = true; // 产生阴影
              childTemp.receiveShadow = true; // 接受阴影
              childTemp.geometry.computeBoundingBox();
              const { max, min } = childTemp.geometry.boundingBox;
              const offset = new THREE.Vector2(0 - min.x, 0 - min.y);
              const range = new THREE.Vector2(max.x - min.x, max.y - min.y);
              // const { index } = childTemp.geometry;
              // const uvAttribute = childTemp.geometry.getAttribute('uv');
              // for (let i = 0; i < uvAttribute.count; i++) {
              //   const u = uvAttribute.getX(i);
              //   const v = uvAttribute.getY(i);
              //   uvAttribute.setXY(
              //     index.getX(i),
              //     (u + offset.x) / range.x,
              //     (v + offset.y) / range.y
              //   );
              // }
              // uvAttribute.needsUpdate = true;
              uniforms.offset.value = offset;
              uniforms.range.value = range;
              uniforms.o_map.value = childTemp.material.map;
              material11.uniforms = uniforms;
              childTemp.material = material11;
              childTemp.material.opacity = 1.0;
              childTemp.renderOrder = 9;

              // childTemp.material = material22;
              // childTemp.renderOrder = 9;

              // if (this.styleParams.color !== null) childTemp.material.color = color;
              // if (this.styleParams.opacity !== null) {
              //   childTemp.material.opacity = this.styleParams.opacity;
              //   childTemp.material.transparent = this.styleParams.opacity < 1.0;
              // }
            }
          });
        }

        const { children } = gltf.scene;
        for (let i = 0; i < children.length; i++) {
          if (children[i].isObject3D) tileContent.add(children[i]);
        }
        // tileContent.add(gltf.scene);
      },
      e => {
        throw new Error(`error parsing gltf: ${e}`);
      }
    );
    return tileContent;
  }
}
