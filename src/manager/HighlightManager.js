import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  DoubleSide,
  Mesh,
  RepeatWrapping,
  ShaderMaterial,
  Vector3
} from 'three';
import { mergeBufferGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils';
import { ObjectUtils } from '../utils';

const _size = new Vector3();
const _fallbackTexture = (() => {
  const data = new Uint8Array([255, 255, 255, 255]);
  const texture = new DataTexture(data, 1, 1);
  texture.needsUpdate = true;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  return texture;
})();

const vertexShader = `precision lowp float;
precision lowp int;
#include <fog_pars_vertex>
varying vec2 vUv;
void main() {
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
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
        gl_FragColor.a *= opacity;
        vec3 tex1Color = vec3(texture2D(alphaMap, vUv));
        if(transparent){gl_FragColor.a *= (tex1Color.x*0.2126+tex1Color.y*0.7152+tex1Color.z*0.0722);}
        #include <fog_fragment>
}`;

function createSidePlanes(box, options = {}) {
  const size = _size.copy(box.getSize(new Vector3()));
  if (!size.x || !size.z) {
    return [];
  }
  const { min, max } = box;
  const { top, bottom } = options;

  let bottomY = bottom ?? min.y;
  let topY = top ?? max.y;
  if (topY < bottomY) {
    const temp = topY;
    topY = bottomY;
    bottomY = temp;
  }

  const widthX = Math.max(size.x, Number.EPSILON);
  const heightY = Math.max(topY - bottomY, Number.EPSILON);
  const depthZ = Math.max(size.z, Number.EPSILON);

  const buildFace = (axis, isPositive) => {
    const geometry = new BufferGeometry();
    const positions = new Float32Array(18);
    const normals = new Float32Array(18);
    const uvs = new Float32Array(12);

    const vertices = [];

    if (axis === 'z') {
      const z = isPositive ? max.z : min.z;
      if (isPositive) {
        vertices.push(
          [min.x, bottomY, z],
          [max.x, bottomY, z],
          [max.x, topY, z],
          [min.x, bottomY, z],
          [max.x, topY, z],
          [min.x, topY, z]
        );
      } else {
        vertices.push(
          [min.x, bottomY, z],
          [min.x, topY, z],
          [max.x, topY, z],
          [min.x, bottomY, z],
          [max.x, topY, z],
          [max.x, bottomY, z]
        );
      }
    } else if (axis === 'x') {
      const x = isPositive ? max.x : min.x;
      if (isPositive) {
        vertices.push(
          [x, bottomY, max.z],
          [x, topY, max.z],
          [x, topY, min.z],
          [x, bottomY, max.z],
          [x, topY, min.z],
          [x, bottomY, min.z]
        );
      } else {
        vertices.push(
          [x, bottomY, min.z],
          [x, topY, min.z],
          [x, topY, max.z],
          [x, bottomY, min.z],
          [x, topY, max.z],
          [x, bottomY, max.z]
        );
      }
    } else {
      return null;
    }

    const normalX = axis === 'x' ? (isPositive ? 1 : -1) : 0;
    const normalZ = axis === 'z' ? (isPositive ? 1 : -1) : 0;

    vertices.forEach((vertex, index) => {
      const [vx, vy, vz] = vertex;
      positions[index * 3] = vx;
      positions[index * 3 + 1] = vy;
      positions[index * 3 + 2] = vz;

      let u = 0;
      const v = (vy - bottomY) / heightY;

      if (axis === 'z') {
        const normalized = (vx - min.x) / widthX;
        u = isPositive ? normalized : 1 - normalized;
      } else {
        const normalized = (vz - min.z) / depthZ;
        u = isPositive ? 1 - normalized : normalized;
      }

      uvs[index * 2] = u;
      uvs[index * 2 + 1] = v;
    });

    for (let i = 0; i < 6; i++) {
      normals[i * 3] = normalX;
      normals[i * 3 + 1] = 0;
      normals[i * 3 + 2] = normalZ;
    }

    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new BufferAttribute(normals, 3));
    geometry.setAttribute('uv', new BufferAttribute(uvs, 2));
    return geometry;
  };

  return ['z', 'z', 'x', 'x']
    .map((axis, index) => buildFace(axis, index % 2 === 0))
    .filter(Boolean);
}

export default class HighlightManager {
  constructor(app) {
    this.app = app;
    this._highlightMesh = null;
    this._highlightMaterial = null;
    this._highlightSpeed = 0;
    this._animationKey = null;
    this._activeProxies = [];
    this._style = {
      color: '#ffffff',
      opacity: 1,
      speed: 0,
      direction: 0,
      map: undefined,
      alphaMap: undefined,
      top: undefined,
      bottom: undefined
    };
  }

  /**
   * @description Update highlight wall style properties.
   * @param {object} [opt={}] - Style overrides.
   * @param {string} [opt.color] - Wall color tint.
   * @param {number} [opt.opacity] - Wall opacity (0-1).
   * @param {number} [opt.speed] - Flow speed.
   * @param {number} [opt.direction] - Flow direction index 0-3.
   * @param {string} [opt.map] - Diffuse map url.
   * @param {string} [opt.alphaMap] - Alpha map url.
   * @param {number} [opt.top] - Global top Y alignment.
   * @param {number} [opt.bottom] - Global bottom Y alignment.
   */
  async setHighlightStyle(opt = {}) {
    const material = this._ensureMaterial();
    const prevStyle = { ...this._style };

    if (opt.color !== undefined) this._style.color = opt.color;
    if (opt.opacity !== undefined) this._style.opacity = opt.opacity;
    if (opt.speed !== undefined) this._style.speed = opt.speed;
    if (opt.direction !== undefined) this._style.direction = opt.direction;
    if (opt.map !== undefined) this._style.map = opt.map;
    if (opt.alphaMap !== undefined) this._style.alphaMap = opt.alphaMap;
    if (opt.top !== undefined) this._style.top = opt.top;
    if (opt.bottom !== undefined) this._style.bottom = opt.bottom;

    if (this._style.color !== prevStyle.color) material.uniforms.color.value.set(this._style.color);
    if (this._style.opacity !== prevStyle.opacity)
      material.uniforms.opacity.value = this._style.opacity;
    if (this._style.direction !== prevStyle.direction)
      material.uniforms.direction.value = this._style.direction;

    if (this._style.map !== prevStyle.map) {
      const mapTexture = this._style.map
        ? await this._loadTexture(this._style.map)
        : _fallbackTexture;
      material.uniforms.map.value = mapTexture;
      material.uniforms.useFallback.value = !this._style.map;
    }

    if (this._style.alphaMap !== prevStyle.alphaMap) {
      const alphaMapTexture = this._style.alphaMap
        ? await this._loadTexture(this._style.alphaMap)
        : _fallbackTexture;
      material.uniforms.alphaMap.value = alphaMapTexture;
      material.uniforms.transparent.value = Boolean(this._style.alphaMap);
    }

    if (this._style.top !== prevStyle.top || this._style.bottom !== prevStyle.bottom) {
      await this._refreshHighlightGeometry();
    }

    this._highlightSpeed = this._style.speed;
  }

  async _loadTexture(url) {
    if (!url) return null;
    const texture = await this.app.loader.load(url);
    if (texture) {
      texture.wrapS = RepeatWrapping;
      texture.wrapT = RepeatWrapping;
      texture.anisotropy = 8;
      texture.needsUpdate = true;
      return texture;
    }
    return _fallbackTexture;
  }

  _ensureMaterial() {
    if (!this._highlightMaterial) {
      this._highlightMaterial = new ShaderMaterial({
        uniforms: {
          time: { value: 0 },
          color: { value: new Color('#ffffff') },
          opacity: { value: 1 },
          repeatX: { value: 1 },
          direction: { value: 0 },
          map: { value: _fallbackTexture },
          alphaMap: { value: _fallbackTexture },
          transparent: { value: false },
          useFallback: { value: true }
        },
        blending: AdditiveBlending,
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        depthTest: true,
        side: DoubleSide
      });
    }
    return this._highlightMaterial;
  }

  /**
   * @description Merge side faces of target objects into a single animated highlight wall mesh.
   * @param {Array|object} [proxies=[]] - Proxy instances or single proxy to highlight.
   * @returns {Promise<Mesh|null>} Highlight mesh or null when nothing highlighted.
   */
  async setObjectsHighLight(proxies = []) {
    if (!Array.isArray(proxies)) proxies = [proxies];
    const valid = proxies.filter(Boolean);
    if (!valid.length) {
      this._activeProxies = [];
      this.clearObjectsHighLight();
      return null;
    }

    this._activeProxies = valid.slice();

    const material = this._ensureMaterial();
    const proxyIds = this._activeProxies.map(proxy => proxy?.id).filter(Boolean);
    const proxyKey = proxyIds.slice().sort().join('|');

    if (this._activeProxyKey === proxyKey && this._highlightMesh) {
      this._highlightMesh.visible = true;
      this._highlightSpeed = this._style.speed;
      if (!this._animationKey) {
        this._animationKey = 'HighlightManager_Update';
        this.app.animationManager.regist(this._animationKey, this.update.bind(this));
      }
      return this._highlightMesh;
    }

    const mergedGeometry = this._createMergedGeometry(this._activeProxies);
    if (!mergedGeometry) {
      this.clearObjectsHighLight();
      return null;
    }

    if (!this._highlightMesh) {
      this._highlightMesh = new Mesh(mergedGeometry, material);
      this._highlightMesh.name = 'HighlightMergedMesh';
      this.app.scene.add(this._highlightMesh);
    } else {
      this._highlightMesh.geometry.dispose();
      this._highlightMesh.geometry = mergedGeometry;
      this._highlightMesh.visible = true;
    }

    this._highlightSpeed = this._style.speed;

    this._activeProxyKey = proxyKey;

    if (!this._animationKey) {
      this._animationKey = 'HighlightManager_Update';
      this.app.animationManager.regist(this._animationKey, this.update.bind(this));
    }

    return this._highlightMesh;
  }

  /**
   * @description Advance highlight shader animation each frame.
   * @returns {void}
   */
  update() {
    if (!this._highlightMesh || !this._highlightMesh.visible || !this._highlightMaterial) return;
    this._highlightMaterial.uniforms.time.value += (this._highlightSpeed || 0) * 0.01;
  }

  clearObjectsHighLight() {
    if (this._highlightMesh) {
      this._highlightMesh.visible = false;
      if (this._highlightMesh.geometry) {
        this._highlightMesh.geometry.dispose();
        this._highlightMesh.geometry = new BufferGeometry();
      }
    }

    this._activeProxyKey = null;
    if (this._animationKey) {
      this.app.animationManager.unload(this._animationKey);
      this._animationKey = null;
    }
  }

  dispose() {
    if (this._highlightMesh) {
      this.app.scene.remove(this._highlightMesh);
      this._highlightMesh?.geometry.dispose();
      if (this._highlightMaterial) {
        this._highlightMaterial.dispose();
        if (this._highlightMaterial.uniforms.map.value)
          this._highlightMaterial.uniforms.map.value.dispose();
        if (this._highlightMaterial.uniforms.alphaMap.value)
          this._highlightMaterial.uniforms.alphaMap.value.dispose();
      }
     
      this._highlightMesh = null;
    }
    this._highlightMaterial = null;
    if (this._animationKey) {
      this.app.animationManager.unload(this._animationKey);
      this._animationKey = null;
    }
    this._activeProxyKey = null;
  }

  async _refreshHighlightGeometry() {
    if (!this._activeProxies.length || !this._highlightMesh) return;
    const mergedGeometry = this._createMergedGeometry(this._activeProxies);
    if (mergedGeometry) {
      this._highlightMesh.geometry.dispose();
      this._highlightMesh.geometry = mergedGeometry;
    }
  }

  _createMergedGeometry(proxies) {
    const planeGeometries = [];
    proxies.forEach(proxy => {
      const node = proxy?.node;
      if (!node) return;

      const target = node.proxyGroup || node;
      target.updateMatrixWorld(true);
      if (!target.boxLocal || target.boxLocal.isEmpty()) {
        ObjectUtils.utilsSetBoxLocal(target);
      }
      const box = target.boxLocal.clone().applyMatrix4(target.matrixWorld);
      if (!box.isEmpty()) {
        const planes = createSidePlanes(box, {
          top: this._style.top,
          bottom: this._style.bottom
        });
        const merged = mergeBufferGeometries(planes, true);
        if (merged) planeGeometries.push(merged);
      }
    });

    if (!planeGeometries.length) {
      return null;
    }

    return mergeBufferGeometries(planeGeometries, true);
  }
}
