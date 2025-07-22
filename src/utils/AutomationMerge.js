/* eslint-disable no-console */
/* eslint-disable no-use-before-define */
import { WorkerPool } from 'three/examples/jsm/utils/WorkerPool';
import {
  FileLoader,
  Float32BufferAttribute,
  CanvasTexture,
  MeshStandardMaterial,
  Mesh,
  ClampToEdgeWrapping,
  Group,
  BufferGeometry,
  BufferAttribute,
  NearestFilter
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils';

export default class AutomationMerge {
  static workerPool = new WorkerPool();

  static workerSourceURL = '';

  static workerConfig = null;

  static enabled = true;

  static initialized = false;

  static maxrectsPackerPending = null;

  static colorCache = {};

  static setWorkerLimit(workerLimit) {
    this.workerPool.setWorkerLimit(workerLimit);

    return this;
  }

  static init() {
    if (this.initialized || !this.enabled) return Promise.resolve(null);
    // 贴图合并

    const jsContent = new FileLoader().loadAsync(`${this.app.publicPath ? `${this.app.publicPath}version-test/assets/scene/handmadeLine` : 'public'
      }/worker/maxrects-packer.js`);

    // three
    const threeJsContent = new FileLoader().loadAsync(`${this.app.publicPath ? `${this.app.publicPath}version-test/assets/scene/handmadeLine` : 'public'
      }/worker/three.min.js`);

    this.createMaterial();

    // 合并类
    const bufferGeometryUtilsJsContent = new FileLoader().loadAsync(
      `${this.app.publicPath ? `${this.app.publicPath}version-test/assets/scene/handmadeLine` : 'public'
      }/worker/BufferGeometryUtils.js`
    );

    this.maxrectsPackerPending = Promise.all([
      jsContent,
      threeJsContent,
      bufferGeometryUtilsJsContent
      // eslint-disable-next-line no-shadow
    ]).then(([jsContent, threeJsContent, bufferGeometryUtilsJsContent]) => {
      const fn = AutomationMerge.WORKER.toString();

      const body = [
        '/* saveTransferData */',
        saveTransferData.toString(),
        '/* addCustomAttributes */',
        addCustomAttributes.toString(),
        '/* createGeometryFromWorkerData */',
        createGeometryFromWorkerData.toString(),
        '/* threejs */',
        threeJsContent,
        '/* BufferGeometryUtils */',
        bufferGeometryUtilsJsContent,
        '/* maxrects-packer.js */',
        jsContent,
        '/* worker */',
        fn.substring(fn.indexOf('{') + 1, fn.lastIndexOf('}'))
      ].join('\n');

      this.workerSourceURL = URL.createObjectURL(new Blob([body]));

      this.workerPool.setWorkerCreator(() => {
        const worker = new Worker(this.workerSourceURL);

        worker.postMessage({ type: 'init', config: this.workerConfig });

        return worker;
      });

      this.initialized = true;
    });

    return this.maxrectsPackerPending;
  }

  static createMaterial() {
    if (this.material) return;
    this.material = new MeshStandardMaterial({
      vertexColors: true,
      //   transparent: true,
      forceSinglePass: true
      // side: 2
    });
    this.materialNoneMap = this.material.clone(); // 内置材质修改
  }

  static onBeforeCompile(shader) {
    //   console.log(shader);

    shader.vertexShader = shader.vertexShader.replace(
      'void main() {',
      `
      attribute vec4 uvTransform;
      attribute vec3 atlasMetalRough;
      varying vec4 vUvTransform;
      varying vec3 vAtlasMetalRough;
      void main() {
      `
    );
    shader.vertexShader = shader.vertexShader.replace(
      '#include <uv_vertex>',
      `
      #include <uv_vertex>
      #ifdef USE_MAP
          vUvTransform = uvTransform;
          vAtlasMetalRough = atlasMetalRough;
          // vec2 tiledUv = mod(uv, 1.0);
          // vec2 tiledUv = fract(uv);
          // vMapUv = tiledUv * uvTransform.zw + uvTransform.xy;
          // vMapUv = ( mapTransform * vec3( vMapUv, 1 ) ).xy;
      #endif
      `
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      'void main() {',
      `
      varying vec4 vUvTransform;
      varying vec3 vAtlasMetalRough;
      void main() {
      `
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      '	#include <map_fragment>',
      `
      #ifdef USE_MAP
          if (vAtlasMetalRough.x > 0.5) { 
              vec2 mapUv = vMapUv;
              // float epsilon = 0.00001;
              // vec2 tiledUv = mod(mapUv, 1.0);
              //  vec2 tiledUv = fract(mapUv+0.001);
              vec2 tiledUv = clamp(fract(mapUv), 0.001, 0.999);  // 保留安全边界
              mapUv = tiledUv * vUvTransform.zw + vUvTransform.xy;

              //  // tiledUv = clamp(tiledUv, epsilon, 1.0 - epsilon);
              //  if (tiledUv.x == 0.0) tiledUv.x = 0.001;
              //  if (tiledUv.y == 0.0) tiledUv.y = 0.001;
              // mapUv = tiledUv * vUvTransform.zw + vUvTransform.xy;


              vec4 sampledDiffuseColor = texture2D( map, mapUv );

              #ifdef DECODE_VIDEO_TEXTURE

                  // use inline sRGB decode until browsers properly support SRGB8_ALPHA8 with video textures (#26516)

                  sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );

              #endif

              diffuseColor *= sampledDiffuseColor;
          }
      #endif
      `
    );

    // // 金属度粗糙度
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <metalnessmap_fragment>',
      `
      #include <metalnessmap_fragment>
      metalnessFactor = vAtlasMetalRough.y;
      `
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>',
      `
      #include <roughnessmap_fragment>
      roughnessFactor = vAtlasMetalRough.z;
      `
    );
  }

  // 填充没有贴图的几何体
  static fillTexture(geometry, color) {
    geometry.setAttribute(
      'uv',
      new Float32BufferAttribute(new Array(geometry.attributes.position.count * 2).fill(0.5), 2)
    );

    if (!this.colorCache[color]) {
      const colorCanvas = document.createElement('canvas');
      colorCanvas.width = 10;
      colorCanvas.height = 10;
      const ctx = colorCanvas.getContext('2d');
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 10, 10);
      this.colorCache[color] = new CanvasTexture(colorCanvas);
      this.colorCache[color].isFillTexture = true;
    }

    return this.colorCache[color];
  }

  // 核心执行内容
  static _execute(object3d) {
    const textures = [];
    // 使用贴图的数据
    // eslint-disable-next-line prefer-const
    let transferData = {
      '-1': []
    };
    // 无贴图的数据
    let noneMaptransferData = [];
    const transparentTransferData = new Map();
    let transferList = [];
    object3d.updateMatrixWorld(true);
    object3d.traverse(el => {
      if (el.isMesh) {
        // if (!el.material.map || el.material.map.isFillTexture) {
        //     const texture = this.fillTexture(el.geometry, `#`+el.material.color.getHexString());
        //     el.material.map = texture;
        // }

        // 透明对象处理
        if ((el.material.transparent && el.material.opacity < 1.0) || el.material.map) {
          // if (el.material.transparent && el.material.opacity < 1.0) {
          const geo = el.geometry.clone().applyMatrix4(el.matrixWorld);
          if (!transparentTransferData.has(el.material))
            transparentTransferData.set(el.material, []);
          transparentTransferData.get(el.material).push(geo);
        } else if (!el.material.map) {
          // 无贴图对象
          const [transferList2, transferData2] = saveTransferData(
            el.geometry.clone().applyMatrix4(el.matrixWorld)
          );
          // 避免内存共享的buffer
          transferList2.forEach(el2 => {
            if (!transferList.includes(el2)) {
              transferList.push(el2);
            }
          });

          transferData2.color = el.material.color.toArray();
          transferData2.alpha = el.material.opacity;
          transferData2.metalness = el.material.metalness;
          transferData2.roughness = el.material.roughness;

          noneMaptransferData.push(transferData2);
        }
        // else if (el.material.map) {
        //   // 贴图对象
        //   if (!textures.includes(el.material.map)) {
        //     textures.push(el.material.map);
        //   }
        //   const index = textures.indexOf(el.material.map);
        //   if (!transferData[textures.length - 1]) transferData[index] = [];
        //   const [transferList2, transferData2] = saveTransferData(
        //     el.geometry.clone().applyMatrix4(el.matrixWorld)
        //   );
        //   // 避免内存共享的buffer
        //   transferList2.forEach(el2 => {
        //     if (!transferList.includes(el2)) {
        //       transferList.push(el2);
        //     }
        //   });

        //   transferData2.color = el.material.color.toArray();
        //   transferData2.alpha = el.material.opacity;
        //   transferData2.metalness = el.material.metalness;
        //   transferData2.roughness = el.material.roughness;

        //   transferData[index].push(transferData2);
        // }
      }
    });

    const transparentMeshes = [];
    // 透明对象单独合并
    transparentTransferData.forEach((geos, material) => {
      const geo = mergeGeometries(geos);
      const mesh = new Mesh(geo, material);
      transparentMeshes.push(mesh);
    });

    const input = [];
    const images = [];
    const padding = 8;
    textures.map((tex, idx) => {
      input.push({
        width: tex.image.width + padding * 2,
        height: tex.image.height + padding * 2,
        id: idx
      });
      images.push(tex.image);
    });

    console.log(input, textures);

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    const lodPending = this.workerPool
      .postMessage({ type: 'execute', input, transferData, noneMaptransferData }, transferList)
      .then(res => {
        // eslint-disable-next-line no-shadow
        const { packingRects, atlasWidth, atlasHeight } = res.data;
        let transferData2 = res.data.transferData;
        // console.log(packingRects);

        // 合成大贴图后自动补齐
        ctx.canvas.width = atlasWidth;
        ctx.canvas.height = atlasHeight;

        // packingRects.forEach(rect => {
        //     const img = images[rect.id];
        //     if (!img) return;
        //     ctx.save();
        //     ctx.translate(rect.x, rect.y);
        //     if (rect.rot) {
        //         ctx.rotate(Math.PI / 2);
        //         ctx.drawImage(img, 0, -rect.width, rect.height, rect.width);
        //     } else {
        //         ctx.drawImage(img, 0, 0, rect.width, rect.height);
        //     }
        //     ctx.restore();
        // });
        // ctx.imageSmoothingEnabled = false;
        // 绘制贴图+拓宽边界
        let texture;
        const group = new Group();
        if (packingRects) {
          packingRects.forEach(rect => {
            const img = images[rect.id];
            if (!img) return;

            const x = rect.x + padding;
            const y = rect.y + padding;
            const w = rect.width - padding * 2;
            const h = rect.height - padding * 2;

            // 中心原图
            ctx.drawImage(img, x, y, w, h);

            // 边缘复制像素
            ctx.drawImage(img, 0, 0, padding, h, rect.x, rect.y + padding, padding, h); // left
            ctx.drawImage(
              img,
              w - padding,
              0,
              padding,
              h,
              rect.x + w + padding,
              rect.y + padding,
              padding,
              h
            ); // right
            ctx.drawImage(img, 0, 0, w, padding, rect.x + padding, rect.y, w, padding); // top
            ctx.drawImage(
              img,
              0,
              h - padding,
              w,
              padding,
              rect.x + padding,
              rect.y + padding + h,
              w,
              padding
            ); // bottom

            // 四角
            ctx.drawImage(img, 0, 0, padding, padding, rect.x, rect.y, padding, padding); // top-left
            ctx.drawImage(
              img,
              w - padding,
              0,
              padding,
              padding,
              rect.x + w + padding,
              rect.y,
              padding,
              padding
            ); // top-right
            ctx.drawImage(
              img,
              0,
              h - padding,
              padding,
              padding,
              rect.x,
              rect.y + h + padding,
              padding,
              padding
            ); // bottom-left
            ctx.drawImage(
              img,
              w - padding,
              h - padding,
              padding,
              padding,
              rect.x + w + padding,
              rect.y + h + padding,
              padding,
              padding
            ); // bottom-right
          });

          texture = new CanvasTexture(canvas);

          texture.flipY = textures[0].flipY;
          texture.colorSpace = textures[0].colorSpace;
          // texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
          // eslint-disable-next-line no-multi-assign
          texture.wrapS = texture.wrapT = ClampToEdgeWrapping;

          texture.needsUpdate = true;
          // texture.generateMipmaps = false;
          texture.minFilter = NearestFilter;
          texture.minFilter = NearestFilter;
        }

        if (transferData2) {
          const geometry = createGeometryFromWorkerData(transferData2);

          const material = packingRects ? this.material.clone() : this.materialNoneMap;
          material._isMergeMaterial = true;
          material.onBeforeCompile = this.onBeforeCompile.bind(material);
          const mesh = new Mesh(geometry, material);
          if (packingRects) mesh.material.map = texture;

          group.add(mesh);
        }

        group.name = 'mergeGroup';
        for (let i = 0; i < transparentMeshes.length; i++) {
          group.add(transparentMeshes[i]);
        }

        // eslint-disable-next-line no-const-assign
        transferData2 = null;
        noneMaptransferData = null;
        transparentTransferData.clear();
        transferList = null;

        return group;
      });
    return lodPending;
  }

  static dispose() {
    this.workerPool.dispose();
    this.colorCache = {};
    if (this.workerSourceURL) URL.revokeObjectURL(this.workerSourceURL);
    this.maxrectsPackerPending = null;
  }

  // 强制改成2的次幂尺寸
  static nextPowerOf2(x) {
    // eslint-disable-next-line no-restricted-properties
    return Math.pow(2, Math.ceil(Math.log(x) / Math.log(2)));
  }
}

window.AutomationMerge = AutomationMerge;

// 保存buffer
/**
 * @param geometry
 * @param attributes
 * @param transferData
 * @param transferList
 */
function saveTransferData(
  geometry,
  attributes = {
    position: true,
    normal: true,
    uv: true,
    index: true,
    uvTransform: true,
    color: true,
    atlasMetalRough: true
  },
  transferData = {},
  transferList = []
) {
  const geometryAttributes = geometry.attributes;
  const indexAttr = geometry.index;

  if (attributes.position && geometryAttributes.position) {
    const attr = geometryAttributes.position;
    // eslint-disable-next-line no-param-reassign
    transferData.position = {
      array: attr.array,
      itemSize: attr.itemSize,
      count: attr.count
    };

    // eslint-disable-next-line no-param-reassign
    transferData.weldVertices = !attr.isInterleavedBufferAttribute;
    transferList.push(attr.array.buffer);
  }

  if (attributes.normal && geometryAttributes.normal) {
    const attr = geometryAttributes.normal;
    // eslint-disable-next-line no-param-reassign
    transferData.normal = {
      array: attr.array,
      itemSize: attr.itemSize,
      count: attr.count
    };
    transferList.push(attr.array.buffer);
  }

  if (attributes.uv && geometryAttributes.uv) {
    const attr = geometryAttributes.uv;
    // eslint-disable-next-line no-param-reassign
    transferData.uv = {
      array: attr.array,
      itemSize: attr.itemSize,
      count: attr.count
    };
    transferList.push(attr.array.buffer);
  }

  if (attributes.uvTransform && geometryAttributes.uvTransform) {
    const attr = geometryAttributes.uvTransform;
    // eslint-disable-next-line no-param-reassign
    transferData.uvTransform = {
      array: attr.array,
      itemSize: attr.itemSize,
      count: attr.count
    };
    transferList.push(attr.array.buffer);
  }

  if (attributes.color && geometryAttributes.color) {
    const attr = geometryAttributes.color;
    // eslint-disable-next-line no-param-reassign
    transferData.color = {
      array: attr.array,
      itemSize: attr.itemSize,
      count: attr.count
    };
    transferList.push(attr.array.buffer);
  }

  if (attributes.atlasMetalRough && geometryAttributes.atlasMetalRough) {
    const attr = geometryAttributes.atlasMetalRough;
    // eslint-disable-next-line no-param-reassign
    transferData.atlasMetalRough = {
      array: attr.array,
      itemSize: attr.itemSize,
      count: attr.count
    };
    transferList.push(attr.array.buffer);
  }

  if (attributes.index && indexAttr) {
    // eslint-disable-next-line no-param-reassign
    transferData.index = {
      array: indexAttr.array,
      itemSize: indexAttr.itemSize,
      count: indexAttr.count
    };
    transferList.push(indexAttr.array.buffer);
  }

  return [transferList, transferData];
}

/**
 * 添加自定义顶点属性
 *
 * @param geometry
 * @param data
 * @param useAtlasMap
 */
function addCustomAttributes(geometry, data, useAtlasMap) {
  const { count } = data.position;
  const colors = new Float32Array(count * 3);
  const { color } = data;
  const opacity = data.alpha;

  for (let i = 0; i < count; i++) {
    const idx = i * 3;
    // eslint-disable-next-line prefer-destructuring
    colors[idx] = color[0];
    // eslint-disable-next-line prefer-destructuring
    colors[idx + 1] = color[1];
    // eslint-disable-next-line prefer-destructuring
    colors[idx + 2] = color[2];
    colors[idx + 3] = opacity;
  }

  // eslint-disable-next-line no-undef
  geometry.setAttribute('color', new BufferAttribute(colors, 3));

  // if (useAtlasMap) {
  //     geometry.setAttribute("useAtlasMap", new THREE.BufferAttribute(new Float32Array(count).fill(1.0), 1));
  // } else {
  //     geometry.setAttribute("useAtlasMap", new THREE.BufferAttribute(new Float32Array(count).fill(0.0), 1));
  // }

  const metalness = data.metalness ?? 0.0;
  const roughness = data.roughness ?? 1.0;
  const atlasMetalRough = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const idx = i * 3;
    atlasMetalRough[idx] = useAtlasMap ? 1.0 : 0.0; // x: 是否使用贴图
    atlasMetalRough[idx + 1] = metalness; // y: 金属度
    atlasMetalRough[idx + 2] = roughness; // z: 粗糙度
  }
  // eslint-disable-next-line no-undef
  geometry.setAttribute('atlasMetalRough', new BufferAttribute(atlasMetalRough, 3));
}

// 创建Geometry
/**
 * @param data
 */
function createGeometryFromWorkerData(data) {
  const geometry = new BufferGeometry();

  if (data.position) {
    geometry.setAttribute(
      'position',
      new BufferAttribute(data.position.array, data.position.itemSize)
    );
  }

  if (data.normal) {
    geometry.setAttribute('normal', new BufferAttribute(data.normal.array, data.normal.itemSize));
  }

  if (data.uv) {
    geometry.setAttribute('uv', new BufferAttribute(data.uv.array, data.uv.itemSize));
  }

  if (data.uvTransform) {
    geometry.setAttribute(
      'uvTransform',
      new BufferAttribute(data.uvTransform.array, data.uvTransform.itemSize)
    );
  }

  if (data.color) {
    geometry.setAttribute('color', new BufferAttribute(data.color.array, data.color.itemSize));
  }

  if (data.atlasMetalRough) {
    geometry.setAttribute(
      'atlasMetalRough',
      new BufferAttribute(data.atlasMetalRough.array, data.atlasMetalRough.itemSize)
    );
  }

  if (data.index) {
    geometry.setIndex(new BufferAttribute(data.index.array, data.index.itemSize));
  }

  return geometry;
}

// worker任务
AutomationMerge.WORKER = function () {
  // eslint-disable-next-line no-restricted-globals
  self.addEventListener('message', function (e) {
    const message = e.data;

    // 空间赋值兼容主线程和子线程的调用统一
    // eslint-disable-next-line no-undef, no-restricted-globals
    Object.assign(self, {
      BufferGeometry: THREE.BufferGeometry,
      BufferAttribute: THREE.BufferAttribute
    });

    // eslint-disable-next-line default-case
    switch (message.type) {
      case 'init':
        // console.log('init');
        break;
      case 'execute':
        // eslint-disable-next-line no-case-declarations
        const { input, transferData, noneMaptransferData } = message;
        // eslint-disable-next-line no-undef, no-case-declarations
        const packer = new MaxRectsPacker.MaxRectsPacker(4096 * 2, 4096 * 2, 16);
        // console.log(transferData);
        packer.addArray(input);
        // console.log(packer, input);

        // eslint-disable-next-line no-case-declarations
        const geometries = [];
        // eslint-disable-next-line no-case-declarations
        let data;
        if (packer.bins.length) {
          data = packer.bins[0].rects.map(r => {
            const obj = { x: r.x, y: r.y, width: r.width, height: r.height, id: r.id };
            const geoData = transferData[r.id];
            for (let i = 0; i < geoData.length; i++) {
              addUVTransform(geoData[i], r, packer.bins[0].width, packer.bins[0].height);

              const geo = createGeometryFromWorkerData(geoData[i]);
              addCustomAttributes(geo, geoData[i], true);
              geometries.push(geo);
            }
            return obj;
          });
        }

        // noneMap Data
        for (let i = 0; i < noneMaptransferData.length; i++) {
          const geoData = noneMaptransferData[i];
          if (packer.bins.length) {
            addUVTransform(geoData);
          } else {
            // 避免有uv和无uv的合并报错
            geoData.uv = null;
          }

          const geo = createGeometryFromWorkerData(geoData);
          addCustomAttributes(geo, geoData, false);
          // 兼容没有uv的几何体与有uv几何体合并
          if (!geo.hasAttribute(`uv`) && packer.bins.length) {
            geo.setAttribute(
              'uv',
              new BufferAttribute(new Float32Array(geoData.position.count * 2).fill(0.0), 2)
            );
          }

          geometries.push(geo);
        }

        // eslint-disable-next-line no-case-declarations
        let transferList2; let transferData2;
        if (geometries.length) {
          [transferList2, transferData2] = merge(geometries);
        }

        postMessage(
          {
            packingRects: data,
            transferData: transferData2,
            atlasWidth: packer.bins[0] ? packer.bins[0].width : 0,
            atlasHeight: packer.bins[0] ? packer.bins[0].height : 0
          },
          transferList2
        );
        break;
      case 'error':
        break;
    }
  });

  // 添加uvOffset uvScale
  /**
   * @param geometryData
   * @param rect
   * @param atlasWidth
   * @param atlasHeight
   */
  function addUVTransform(geometryData, rect, atlasWidth, atlasHeight) {
    const vertexCount = geometryData.position.count;
    const array = new Float32Array(vertexCount * 4);
    if (!rect) {
      // eslint-disable-next-line no-param-reassign
      geometryData.uvTransform = {
        array,
        itemSize: 4,
        count: vertexCount
      };
      return;
    }

    const padding = 8;
    const uScale = (rect.width - 2 * padding) / atlasWidth;
    const vScale = (rect.height - 2 * padding) / atlasHeight;

    const uOffset = (rect.x + padding) / atlasWidth;
    const vOffset = (rect.y + padding) / atlasHeight;

    for (let i = 0; i < vertexCount; i++) {
      const baseIndex = i * 4;
      // array[baseIndex + 0] = uScale;
      // array[baseIndex + 1] = vScale;
      // array[baseIndex + 2] = uOffset;
      // array[baseIndex + 3] = vOffset;

      array[baseIndex + 0] = uOffset;
      array[baseIndex + 1] = vOffset;
      array[baseIndex + 2] = uScale;
      array[baseIndex + 3] = vScale;
    }

    // eslint-disable-next-line no-param-reassign
    geometryData.uvTransform = {
      array,
      itemSize: 4,
      count: vertexCount
    };
  }

  /**
   * 几何体合并
   *
   * @param geometries
   */
  function merge(geometries) {
    const mergeGeo = mergeGeometries(geometries);
    return saveTransferData(mergeGeo);
  }
};
