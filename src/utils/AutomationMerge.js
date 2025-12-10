/* eslint-disable no-console */
/* eslint-disable no-use-before-define */
import { WorkerPool } from 'three/examples/jsm/utils/WorkerPool';
import {
  FileLoader,
  Float32BufferAttribute,
  CanvasTexture,
  Mesh,
  Group,
  BufferGeometry,
  BufferAttribute,
  Vector3,
  Euler,
  MeshStandardMaterial
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils';
import Box3Mixin from '../object/box/Box3Mixin';
import ObjectUtils from './ObjectUtils';
import PropertiesTexturePhyiscalMaterial from '../materials/PropertiesTexturePhyiscalMaterial';

const m = new MeshStandardMaterial();

export default class AutomationMerge {
  // 线程池
  static workerPool = new WorkerPool();

  // worker路径
  static workerSourceURL = '';

  // worker配置参数
  static workerConfig = null;

  // 开关
  static enabled = true;

  // 初始化
  static initialized = false;

  static maxrectsPackerPending = null;

  static colorCache = {};

  static setWorkerLimit(workerLimit) {
    this.workerPool.setWorkerLimit(workerLimit);

    return this;
  }

  static init(publicPath) {
    if (this.initialized || !this.enabled) return Promise.resolve(null);
    // 贴图合并

    this.setWorkerLimit(Math.max(navigator?.hardwareConcurrency - 4, 4) || 4);

    const jsContent = new FileLoader().loadAsync(
      `${
        publicPath ? `${publicPath}version-test/assets/scene/handmadeLine` : 'public'
      }/worker/maxrects-packer.js`
      // `worker/maxrects-packer.js`
    );

    // three
    const threeJsContent = new FileLoader().loadAsync(
      `${
        publicPath ? `${publicPath}version-test/assets/scene/handmadeLine` : 'public'
      }/worker/three.min.js`
      // `worker/three.min.js`
    );

    // this.createMaterial();

    // 合并类
    const bufferGeometryUtilsJsContent = new FileLoader().loadAsync(
      `${
        publicPath ? `${publicPath}version-test/assets/scene/handmadeLine` : 'public'
      }/worker/BufferGeometryUtils.js`
      // `worker/BufferGeometryUtils.js`
    );

    this.maxrectsPackerPending = Promise.all([
      jsContent,
      threeJsContent,
      bufferGeometryUtilsJsContent
      // eslint-disable-next-line no-shadow
    ]).then(([jsContent, threeJsContent, bufferGeometryUtilsJsContent]) => {
      // const fn = AutomationMerge.WORKER.toString();
      const fn = AutomationMerge.WORKER;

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

  static createMaterial(data, aoMap, renderer) {
    const material = new PropertiesTexturePhyiscalMaterial(
      {
        forceSinglePass: true,
        side: 2,
        aoMap
      },
      data.length
    );
    material._isMergeMaterial = true;

    for (let i = 0; i < data.length; i++) {
      material.setValue(i, 'diffuse', ...data[i].color);
      material.setValue(i, 'emissive', ...data[i].emissive);
      material.setValue(i, 'specularColor', ...data[i].specularColor);
      material.setValue(i, 'roughness', data[i].roughness);
      material.setValue(i, 'metalness', data[i].metalness);
      material.setValue(i, 'ior', data[i].ior);
      material.setValue(i, 'isPhysical', data[i].isPhysical);
      material.setValue(i, 'aoMapIntensity', data[i].aoMapIntensity);
    }

    if (renderer && material.propertiesTex && window.initTexture) renderer.initTexture(material.propertiesTex);

    return material;
  }

  static onBeforeCompile(shader) {
    //   console.log(shader);

    shader.vertexShader = shader.vertexShader.replace(
      'void main() {',
      `
      attribute vec4 uvTransform;
      attribute vec3 atlasmetalrough;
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
          vAtlasMetalRough = atlasmetalrough;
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
  static _execute(object3d, industrialRules, indexdbKey, db) {
    // 无颜色贴图的数据
    let noneMaptransferData = [];
    let aoMap = null;
    // const aoMapChannel = -1;
    // 非共享ao贴图时 移除ao
    let isRetainAo = true;
    let noneMapUserData = [];
    const texturedOrTransparentGeometries = new Map();
    let transferList = [];
    object3d.updateMatrixWorld(true);
    const sides = {};

    // object3d.traverse(el => {
    //   if (el.material) {
    //     el.material.map = null;
    //     el.material.aoMap = null;
    //   }
    // })

    object3d.traverse(el => {
      if (el.isMesh) {
        if (el.material.name.includes('金属_白')) {
          el.material.color.set('#ffffff');
          el.material.metalness = 0;
          el.material.roughness = 1;
          el.material.needsUpdate = true;
        }

        // 关闭顶点颜色
        el.material.vertexColors = false;
        // 删除透射贴图
        if (el.material.transmissionMap) el.material.transmissionMap = null;
        if (el.material.transmission && el.material.transmission > 0) el.material.transmission = 0;
        // 透明材质|带贴图材质
        if ((el.material.transparent && el.material.opacity < 1.0) || el.material._hasMap()) {
          this.deleteAttribute(el.geometry, `color`);
          this.deleteAttribute(el.geometry, `texcoord`);

          const geo = el.geometry.clone().applyMatrix4(el.matrixWorld);
          const cacheKey = this.getMaterialKey(el.material);
          if (!texturedOrTransparentGeometries.has(cacheKey))
            texturedOrTransparentGeometries.set(cacheKey, {
              material: el.material,
              geometries: []
            });
          texturedOrTransparentGeometries.get(cacheKey).geometries.push(geo);

          this.deleteUvAttribute(el.material, geo);

          if (el.material._hasMap() && !geo.hasAttribute(`uv`)) {
            geo.setAttribute(
              'uv',
              new BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2)
            );
          }
        } else if (!el.material.map) {
          this.deleteUvAttribute(el.material, el.geometry);
          // 无贴图对象
          const [transferList2, transferData2] = saveTransferData(
            el.geometry.clone().applyMatrix4(el.matrixWorld)
          );
          // 添加可转换数据
          transferList2.forEach(el2 => {
            if (!transferList.includes(el2)) {
              transferList.push(el2);
            }
          });

          sides[el.material.side] = (el.material.side || 0) + 1;

          // 记录属性贴图信息
          transferData2.color = el.material.color.toArray();
          transferData2.metalness = el.material.metalness;
          transferData2.roughness = el.material.roughness;
          transferData2.emissive = el.material.emissive.toArray();
          if (el.material.isMeshPhysicalMaterial) {
            transferData2.specularColor = el.material.specularColor.toArray();
            transferData2.ior = el.material.ior;
            transferData2.isPhysical = 1;
          } else {
            transferData2.specularColor = [0, 0, 0];
            transferData2.ior = 0;
            transferData2.isPhysical = 0;
          }

          transferData2.mergeid = noneMaptransferData.length;
          transferData2.hasAoMap = false;
          transferData2.aoChannel = -1;
          transferData2.aoMapIntensity = 0;
          // 记录aoMap信息
          if (el.material._hasAoMap()) {
            if (aoMap && aoMap.source.id !== el.material.aoMap.source.id) {
              isRetainAo = false;
            }
            if (!aoMap) {
              aoMap = el.material.aoMap;
            }

            transferData2.hasAoMap = true;
            transferData2.aoChannel = el.material.aoMap.channel;
            transferData2.aoMapIntensity = el.material.aoMapIntensity;
          }

          noneMapUserData.push({
            color: transferData2.color,
            emissive: transferData2.emissive,
            specularColor: transferData2.specularColor,
            roughness: transferData2.roughness,
            metalness: transferData2.metalness,
            ior: transferData2.ior,
            isPhysical: transferData2.isPhysical,
            mergeid: transferData2.mergeid,
            aoMapIntensity: transferData2.aoMapIntensity
          });

          noneMaptransferData.push(transferData2);
        }
      }
    });

    // console.log(sides);
    // // 统计使用何种面渲染
    // let side = 2;
    // if ((sides[2] && sides[0] && (sides[2] < sides[0])) || !sides[2]) {
    //   side = 0;
    // }
    if (!isRetainAo) aoMap = null;

    if (aoMap) {
      const channel = aoMap.channel || 0;
      noneMaptransferData.forEach(el => {
        if (channel === 0 && !el.uv) {
          el.uv = {
            array: new Float32Array(el.position.count * 2).fill(0),
            count: el.position.count,
            itemSize: 2
          };
          if (el.uv1) el.uv = el.vu1;
          el.uv1 = null;
        } else if (!el[`uv${channel}`]) {
          el[`uv${channel}`] = {
            array: new Float32Array(el.position.count * 2).fill(0),
            count: el.position.count,
            itemSize: 2
          };
          if (channel === 1 && el.uv) {
            el.uv1 = el.uv;
            el.uv = null;
          }
        }
      });
    } else {
      noneMaptransferData.forEach(el => {
        el.uv = null;
        el.uv1 = null;
        el.uv2 = null;
        el.uv3 = null;
      });
    }

    const texturedOrTransparentMeshes = [];
    // 透明对象单独合并
    texturedOrTransparentGeometries.forEach(({ geometries, material }) => {
      const geo = mergeGeometries(geometries);
      const mesh = new Mesh(geo, material);
      // 存在规则统一自动化合并后处理，避免后续多次计算boxLocal
      if (industrialRules) {
        mesh._resetOriginal(
          new Vector3().fromArray(industrialRules.position),
          new Euler().fromArray(industrialRules.rotation)
        );
      }
      ObjectUtils.utilsSetBoxLocal(mesh);
      mesh.userData.boxLocal = [mesh.boxLocal.min.toArray(), mesh.boxLocal.max.toArray()];
      texturedOrTransparentMeshes.push(mesh);
    });

    const groupBoxLocal = new Box3Mixin();

    const lodPending = this.workerPool
      .postMessage({ type: 'execute', noneMaptransferData, industrialRules }, transferList)
      .then(res => {
        let transferData2 = res.data.transferData;
        // 绘制贴图+拓宽边界
        const group = new Group();
        if (transferData2) {
          const geometry = createGeometryFromWorkerData(
            transferData2,
            BufferGeometry,
            BufferAttribute
          );

          if (industrialRules) {
            // 标记已经在worker线程处理的模型原点问题
            geometry.sginResetOriginal = true;
          }

          const material = this.createMaterial(noneMaptransferData, aoMap);
          material.name = ObjectUtils.utilsCreateHash();

          const mesh = new Mesh(geometry, material);

          this.saveGeometryUserData(geometry);

          // 保存包围盒信息
          if (transferData2.boxLocal) {
            mesh.boxLocal = new Box3Mixin(
              new Vector3().fromArray(transferData2.boxLocal.min),
              new Vector3().fromArray(transferData2.boxLocal.max)
            );

            mesh.userData.boxLocal = [mesh.boxLocal.min.toArray(), mesh.boxLocal.max.toArray()];
            mesh.userData.mergeProperties = noneMapUserData;
            mesh.userData.hasAoMap = aoMap !== null;
          }

          groupBoxLocal.union(mesh.boxLocal);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          group.add(mesh);
        }

        group.name = 'mergeGroup';
        for (let i = 0; i < texturedOrTransparentMeshes.length; i++) {
          this.saveGeometryUserData(texturedOrTransparentMeshes[i].geometry);
          groupBoxLocal.union(texturedOrTransparentMeshes[i].boxLocal);
          texturedOrTransparentMeshes[i].castShadow = true;
          texturedOrTransparentMeshes[i].receiveShadow = true;
          group.add(texturedOrTransparentMeshes[i]);
        }

        group.boxLocal = groupBoxLocal;
        // eslint-disable-next-line no-const-assign
        transferData2 = null;
        noneMaptransferData = null;
        noneMapUserData = null;
        texturedOrTransparentGeometries.clear();
        transferList = null;

        // 添加标识
        group.userData = {
          signAutomationMerge: true,
          sginResetOriginal: true,
          boxLocal: [group.boxLocal.min.toArray(), group.boxLocal.max.toArray()]
        };

        if (indexdbKey && db) {
          ObjectUtils.utilsGLTFExporter(group, result => {
            // 替换内容
            db.setIndexDBResult(indexdbKey.split('|useWorker=true')[0], result, 'model/gltf');
          });
        }

        return group;
      });
    return lodPending;
  }

  static saveGeometryUserData(geometry) {
    if (!geometry.boundingBox) geometry.computeBoundingBox();
    if (!geometry.boundingSphere) geometry.computeBoundingSphere();

    geometry.userData = {
      boundingBox: [geometry.boundingBox.min.toArray(), geometry.boundingBox.max.toArray()],
      boundingSphere: {
        center: geometry.boundingSphere.center.toArray(),
        radius: geometry.boundingSphere.radius
      }
    };
  }

  static deleteUvAttribute(material, geometry) {
    const channels = [];
    if (material._hasMap()) {
      const { channel } = material.map;
      channels.push(channel);
    }

    if (material._hasAoMap()) {
      const { channel } = material.aoMap;
      channels.push(channel);
    }

    for (let i = 0; i < 4; i++) {
      if (i === 0 && geometry.hasAttribute(`uv`) && !channels.includes(i)) {
        geometry.deleteAttribute(`uv`);
      }
      if (geometry.hasAttribute(`uv${i}`) && !channels.includes(i)) {
        geometry.deleteAttribute(`uv${i}`);
      }
    }
  }

  static deleteAttribute(geometry, attributeName) {
    for (let i = 0; i < 4; i++) {
      if (i === 0 && geometry.hasAttribute(attributeName)) {
        geometry.deleteAttribute(attributeName);
      }
      if (geometry.hasAttribute(`${attributeName}_${i}`)) {
        geometry.deleteAttribute(`${attributeName}_${i}`);
      }
    }
  }

  static resetOnBeforeCompile(material) {
    material._isMergeMaterial = true;
    // material.side = side;
    material.onBeforeCompile = this.onBeforeCompile.bind(material);
  }

  static getMaterialKey(material) {
    const color = material.color ? material.color.getHexString() : 'ffffff';
    const emissive = material.emissive ? material.emissive.getHexString() : '000000';
    const specularColor = material.specularColor ? material.specularColor.getHexString() : '000000';
    const roughness = material.roughness !== undefined ? material.roughness.toFixed(2) : 1;
    const metalness = material.metalness !== undefined ? material.metalness.toFixed(2) : 0;
    const ior = material.ior !== undefined ? material.ior.toFixed(2) : 1;
    // const { side } = material;
    const mapSourceID = material.map ? material.map.source?.id : '-1';
    const aoMapSourceID = material.aoMap ? material.aoMap.source?.id : '-1';
    const transparent = material.transparent ? `t${material.opacity}` : 'f';

    return `${color}_${emissive}_${specularColor}_${roughness}_${metalness}_${ior}_${mapSourceID}_${aoMapSourceID}_${transparent}`;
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
    uv1: true,
    uv2: true,
    index: true,
    uvTransform: true,
    color: true,
    atlasmetalrough: true,
    mergeid: true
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

  if (attributes.uv1 && geometryAttributes.uv1) {
    const attr = geometryAttributes.uv1;
    // eslint-disable-next-line no-param-reassign
    transferData.uv1 = {
      array: attr.array,
      itemSize: attr.itemSize,
      count: attr.count
    };
    transferList.push(attr.array.buffer);
  }

  if (attributes.uv2 && geometryAttributes.uv2) {
    const attr = geometryAttributes.uv2;
    // eslint-disable-next-line no-param-reassign
    transferData.uv2 = {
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

  if (attributes.atlasmetalrough && geometryAttributes.atlasmetalrough) {
    const attr = geometryAttributes.atlasmetalrough;
    // eslint-disable-next-line no-param-reassign
    transferData.atlasmetalrough = {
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

  if (attributes.mergeid && geometryAttributes.mergeid) {
    // eslint-disable-next-line no-param-reassign
    const attr = geometryAttributes.mergeid;
    // eslint-disable-next-line no-param-reassign
    transferData.mergeid = {
      array: attr.array,
      itemSize: attr.itemSize,
      count: attr.count
    };
    transferList.push(attr.array.buffer);
  }

  return [transferList, transferData];
}

/**
 * 添加自定义顶点属性
 *
 * @param geometry
 * @param data
 * @param useAtlasMap
 * @param BufferAttributeConstructor
 */
function addCustomAttributes(geometry, data, useAtlasMap, BufferAttributeConstructor) {
  const { count } = data.position;
  // const colors = new Float32Array(count * 3);
  // const { color } = data;
  // const opacity = data.alpha;

  // for (let i = 0; i < count; i++) {
  //   const idx = i * 3;
  //   // eslint-disable-next-line prefer-destructuring
  //   colors[idx] = color[0];
  //   // eslint-disable-next-line prefer-destructuring
  //   colors[idx + 1] = color[1];
  //   // eslint-disable-next-line prefer-destructuring
  //   colors[idx + 2] = color[2];
  //   colors[idx + 3] = opacity;
  // }

  // eslint-disable-next-line no-undef
  // geometry.setAttribute('color', new BufferAttributeConstructor(colors, 3));

  // if (useAtlasMap) {
  //     geometry.setAttribute("useAtlasMap", new THREE.BufferAttribute(new Float32Array(count).fill(1.0), 1));
  // } else {
  //     geometry.setAttribute("useAtlasMap", new THREE.BufferAttribute(new Float32Array(count).fill(0.0), 1));
  // }

  // const metalness = data.metalness ?? 0.0;
  // const roughness = data.roughness ?? 1.0;
  // const atlasmetalrough = new Float32Array(count * 3);

  // for (let i = 0; i < count; i++) {
  //   const idx = i * 3;
  //   atlasmetalrough[idx] = useAtlasMap ? 1.0 : 0.0; // x: 是否使用贴图
  //   atlasmetalrough[idx + 1] = metalness; // y: 金属度
  //   atlasmetalrough[idx + 2] = roughness; // z: 粗糙度
  // }
  // // eslint-disable-next-line no-undef
  // geometry.setAttribute('atlasmetalrough', new BufferAttributeConstructor(atlasmetalrough, 3));

  // mergeid
  const mergeid = new Float32Array(count * 1);
  mergeid.fill(data.mergeid);
  geometry.setAttribute('mergeid', new BufferAttributeConstructor(mergeid, 1));
}

// 创建Geometry
/**
 * @param data
 * @param BufferGeometryConstructor
 * @param BufferAttributeConstructor
 */
function createGeometryFromWorkerData(data, BufferGeometryConstructor, BufferAttributeConstructor) {
  const geometry = new BufferGeometryConstructor();

  if (data.position) {
    geometry.setAttribute(
      'position',
      new BufferAttributeConstructor(data.position.array, data.position.itemSize)
    );
  }

  if (data.normal) {
    geometry.setAttribute(
      'normal',
      new BufferAttributeConstructor(data.normal.array, data.normal.itemSize)
    );
  }

  if (data.uv) {
    geometry.setAttribute('uv', new BufferAttributeConstructor(data.uv.array, data.uv.itemSize));
  }

  if (data.uv1) {
    geometry.setAttribute('uv1', new BufferAttributeConstructor(data.uv1.array, data.uv1.itemSize));
  }

  if (data.uv2) {
    geometry.setAttribute('uv2', new BufferAttributeConstructor(data.uv2.array, data.uv2.itemSize));
  }

  // if (data.uvTransform) {
  //   geometry.setAttribute(
  //     'uvTransform',
  //     new BufferAttributeConstructor(data.uvTransform.array, data.uvTransform.itemSize)
  //   );
  // }

  // if (data.color) {
  //   geometry.setAttribute(
  //     'color',
  //     new BufferAttributeConstructor(data.color.array, data.color.itemSize)
  //   );
  // }

  // if (data.atlasmetalrough) {
  //   geometry.setAttribute(
  //     'atlasmetalrough',
  //     new BufferAttributeConstructor(data.atlasmetalrough.array, data.atlasmetalrough.itemSize)
  //   );
  // }

  if (data.index) {
    geometry.setIndex(new BufferAttributeConstructor(data.index.array, data.index.itemSize));
  }

  if (data.mergeid) {
    geometry.setAttribute(
      'mergeid',
      new BufferAttributeConstructor(data.mergeid.array, data.mergeid.itemSize)
    );
  }

  return geometry;
}

// worker任务
AutomationMerge.WORKER = `function () {
  Object.assign(self, {
    BufferGeometry: THREE.BufferGeometry,
    BufferAttribute: THREE.BufferAttribute,
    Mesh: THREE.Mesh,
    Vector3: THREE.Vector3,
    Box3: THREE.Box3,
    Matrix4: THREE.Matrix4,
    Euler: THREE.Euler
  });

  // eslint-disable-next-line no-restricted-globals
  self.addEventListener('message', function (e) {
    const message = e.data;
    // eslint-disable-next-line default-case
    switch (message.type) {
      case 'init':
        // console.log('init');
        break;
      case 'execute':
        const { input, transferData, noneMaptransferData, industrialRules } = message;
        // const packer = new MaxRectsPacker.MaxRectsPacker(4096 * 2, 4096 * 2, 16);
        // packer.addArray(input);

        const geometries = [];
        // let data;
        // if (packer.bins.length) {
        //   data = packer.bins[0].rects.map(r => {
        //     const obj = { x: r.x, y: r.y, width: r.width, height: r.height, id: r.id };
        //     const geoData = transferData[r.id];
        //     for (let i = 0; i < geoData.length; i++) {
        //       addUVTransform(geoData[i], r, packer.bins[0].width, packer.bins[0].height);

        //       const geo = createGeometryFromWorkerData(
        //         geoData[i],
        //         self.BufferGeometry,
        //         self.BufferAttribute
        //       );
        //       addCustomAttributes(geo, geoData[i], true, self.BufferAttribute);
        //       geometries.push(geo);
        //     }
        //     return obj;
        //   });
        // }

        for (let i = 0; i < noneMaptransferData.length; i++) {
          const geoData = noneMaptransferData[i];

          const geo = createGeometryFromWorkerData(
            geoData,
            self.BufferGeometry,
            self.BufferAttribute
          );
          addCustomAttributes(geo, geoData, false, self.BufferAttribute);

          geometries.push(geo);
        }

        // eslint-disable-next-line no-case-declarations
        let transferList2;
        let transferData2;
        if (geometries.length) {
          [transferList2, transferData2] = merge(geometries, industrialRules);
        }

        postMessage(
          {
            // packingRects: data,
            transferData: transferData2
            // atlasWidth: packer.bins[0] ? packer.bins[0].width : 0,
            // atlasHeight: packer.bins[0] ? packer.bins[0].height : 0
          },
          transferList2
        );
        break;
      case 'error':
        break;
    }
  });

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

  function merge(geometries, industrialRules) {
    const mergeGeo = mergeGeometries(geometries);

    if (industrialRules && industrialRules.rotation && industrialRules.position) {
      const mesh = new self.Mesh(mergeGeo);
      // mesh.rotation.set(...industrialRules.rotation);
      _resetOriginal(
        mesh,
        new self.Vector3().fromArray(industrialRules.position),
        new Euler().fromArray(industrialRules.rotation)
      );
    }

    const boxLocal = new Box3().setFromBufferAttribute(mergeGeo.attributes.position);
    const [transferList, transferData] = saveTransferData(mergeGeo);
    transferData.boxLocal = {
      min: boxLocal.min.toArray(),
      max: boxLocal.max.toArray()
    };
    return [transferList, transferData];
  }

  function _resetOriginal(object, point, rotation) {
    object.updateMatrixWorld(true);
    let m4;
    object.traverse(el => {
      if (el.geometry && !el.geometry.sginResetOriginal) {
        m4 = el.matrixWorld;
        if (rotation) {
          m4 = utilsMultiplies(m4, new Matrix4().makeRotationFromEuler(rotation));
        }

        el.geometry.applyMatrix4(m4);

        el.geometry.translate(-point.x, -point.y, -point.z);

        el.geometry.applyMatrix4(el.matrixWorld.clone().invert());
        el.geometry.computeBoundingBox();
        el.geometry.computeBoundingSphere();

        el.geometry.sginResetOriginal = true;
      }

      el.boxLocal = null;
    });

    return object;
  }

  function utilsMultiply(matrix1, matrix2, target) {
    const _target = target || new Matrix4();
    _target.multiplyMatrices(matrix2, matrix1);
    return _target;
  }

  function utilsMultiplies() {
    const result = new Matrix4();
    if (arguments[0] && arguments[0].length) {
      const count = arguments[0].length;
      if (count >= 2) {
        this.utilsMultiply(arguments[0][0], arguments[0][1], result);

        for (let i = 2; i < count; i++) result.multiplyMatrices(arguments[0][i], result);
      }
    } else {
      const count = arguments.length;

      if (count >= 2) {
        this.utilsMultiply(arguments[0], arguments[1], result);

        for (let i = 2; i < count; i++) result.multiplyMatrices(arguments[i], result);
      }
    }

    return result;
  }
}`;
