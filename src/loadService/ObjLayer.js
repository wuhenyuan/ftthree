import { LoadingManager, FileLoader } from 'three';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader';
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader';
import JSZip from 'jszip';

const BINARY_EXTENSIONS = new Set([
  'png',
  'jpg',
  'jpeg',
  'bmp',
  'gif',
  'webp',
  'tga',
  'ktx',
  'ktx2',
  'dds',
  'tif',
  'tiff',
  'exr',
  'hdr',
  'mp4',
  'webm'
]);

const MIME_TYPE_MAP = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  bmp: 'image/bmp',
  gif: 'image/gif',
  webp: 'image/webp',
  tga: 'image/x-tga',
  ktx: 'image/ktx',
  ktx2: 'image/ktx2',
  dds: 'image/vnd.ms-dds',
  tif: 'image/tiff',
  tiff: 'image/tiff',
  exr: 'image/aces',
  hdr: 'image/vnd.radiance',
  mp4: 'video/mp4',
  webm: 'video/webm'
};

const TEXTURE_MAP_FIELDS = [
  'map_kd',
  'map_Kd',
  'map_ka',
  'map_Ka',
  'map_ks',
  'map_Ks',
  'map_ns',
  'map_Ns',
  'map_bump',
  'bump',
  'map_d',
  'map_opacity',
  'map_tr',
  'map_disp',
  'disp',
  'map_Pr',
  'map_Prism',
  'map_Pm',
  'map_Ps',
  'map_Ke',
  'map_emissive',
  'map_refl',
  'refl'
];

const COLOR_FIELDS = ['kd', 'ka', 'ks', 'ke'];

function normalizePath(input = '') {
  const decoded = decodeURI(input);
  const replaced = decoded.replace(/\\/g, '/');
  const segments = [];
  replaced
    .split('/')
    .filter(segment => segment.length > 0)
    .forEach(segment => {
      if (segment === '.') return;
      if (segment === '..') {
        segments.pop();
        return;
      }
      segments.push(segment);
    });
  return segments.join('/').toLowerCase();
}

function getExtension(name = '') {
  const normalized = name.split('?')[0].split('#')[0];
  const [, extension = ''] = normalized.match(/\.([^.]+)$/) || [];
  return extension.toLowerCase();
}

function resolveRelativePath(baseFile = '', relativePath = '') {
  const trimmedRelative = (relativePath || '').trim();
  if (!trimmedRelative) return '';

  const sanitizedRelative = trimmedRelative.replace(/\\/g, '/');
  // Absolute paths (e.g. http://) bypass resolution but still normalize for lookup
  if (/^[a-zA-Z]+:\/\//.test(sanitizedRelative)) {
    return normalizePath(sanitizedRelative);
  }

  const normalizedBase = normalizePath(baseFile);
  if (!normalizedBase) {
    return normalizePath(sanitizedRelative);
  }

  const baseSegments = normalizedBase.split('/');
  baseSegments.pop();
  const combined = [...baseSegments.filter(Boolean), sanitizedRelative].join('/');
  return normalizePath(combined);
}

/**
 * @description obj 模型图层
 */
class ObjLayer {
  constructor(manager) {
    this.initLoader(manager);
  }

  initLoader(manager) {
    const MANAGER = manager || new LoadingManager();
    MANAGER.onLoad = () => console.log('OBJ Loading complete!');
    MANAGER.onError = url => console.error(`Error loading OBJ file: ${url}`);
    this.objLoader = new OBJLoader(MANAGER);
    this.zipLoader = new FileLoader(MANAGER);
    this.zipLoader.setResponseType('arraybuffer');
  }

  /**
   * @description 加载 OBJ 模型
   * @param {string} url - obj 文件地址
   * @param {Function} params.onLoad - 模型加载完成回调
   * @param {Function} params.onProgress - 模型加载进程回调
   * @param {Function} params.onError - 模型加载失败回调
   * @returns {Promise}
   */
  addObjModelAsync(url, params = {}) {
    return new Promise(resolve => {
      this.objLoader.load(
        url,
        object => {
          const payload = {
            scene: object,
            animations: []
          };
          params.onLoad?.(payload);
          resolve(payload);
        },
        params.onProgress,
        error => {
          console.error(error);
          params.onError?.(error);
        }
      );
    });
  }

  async addObjZipModelAsync(url, params = {}) {
    const { onLoad, onProgress, onError } = params;
    const cleanupUrls = [];

    const loadArrayBuffer = () =>
      new Promise((resolve, reject) => {
        // 使用 three 的 FileLoader 下载 ZIP（以 ArrayBuffer 形式）
        this.zipLoader.load(
          url,
          data => resolve(data),
          event => {
            onProgress?.(event);
          },
          err => reject(err)
        );
      });

    const revokeAll = () => {
      // 统一释放通过 URL.createObjectURL 创建的临时资源
      cleanupUrls.forEach(objectUrl => {
        URL.revokeObjectURL(objectUrl);
      });
      cleanupUrls.length = 0;
    };

    try {
      // 解压 ZIP 文件内容
      const arrayBuffer = await loadArrayBuffer();
      const zip = await JSZip.loadAsync(arrayBuffer);

      // 过滤并规范化 ZIP 内的所有文件条目
      const zipEntries = new Map();
      Object.keys(zip.files).forEach(name => {
        const entry = zip.files[name];
        if (!entry.dir) {
          zipEntries.set(normalizePath(name), entry);
        }
      });

      if (!zipEntries.size) {
        throw new Error('Zip archive is empty.');
      }

      // 找到 ZIP 中的 OBJ 文件
      const objEntryTuple = Array.from(zipEntries.entries()).find(
        ([, entry]) => getExtension(entry.name) === 'obj'
      );
      if (!objEntryTuple) {
        throw new Error('No OBJ file found inside zip.');
      }

      const [, objEntry] = objEntryTuple;
      const normalizedObjPath = normalizePath(objEntry.name);
      const objDirPath = normalizedObjPath.replace(/\/[^/]*$/, '');
      // 读取 OBJ 文本内容
      const objContent = await objEntry.async('string');

      // 扫描 OBJ 中的 mtllib 指令，解析所有引用的 MTL 相对路径
      const discoverMtlPaths = () => {
        const mtllibRegex = /^\s*mtllib\s+(.+)$/i;
        return objContent
          .split(/\r?\n/)
          .map(line => line.match(mtllibRegex))
          .filter(Boolean)
          .flatMap(match => match[1].split(/\s+/).filter(Boolean))
          .map(path => resolveRelativePath(normalizedObjPath, path));
      };

      const mtlPaths = discoverMtlPaths();
      const uniqueMtlPaths = Array.from(new Set(mtlPaths));

      let materialsCreator;
      if (uniqueMtlPaths.length) {
        // 解析全部 MTL，收集材质信息
        const mtlLoader = new MTLLoader(this.objLoader.manager);
        // eslint-disable-next-line no-restricted-syntax
        for (const mtlPath of uniqueMtlPaths) {
          const mtlEntry = zipEntries.get(mtlPath);
          if (!mtlEntry) continue;

          // eslint-disable-next-line no-await-in-loop
          const mtlContent = await mtlEntry.async('string');
          const partialCreator = mtlLoader.parse(mtlContent, './');
          partialCreator.baseUrl = '';

          Object.values(partialCreator.materialsInfo || {}).forEach(materialInfo => {
            COLOR_FIELDS.forEach(field => {
              const value = materialInfo[field];
              if (!Array.isArray(value)) return;
              const max = Math.max(...value);
              if (max <= 1) return;
              materialInfo[field] = value.map(component => component / 255);
            });
          });

          // 遍历材质中引用的贴图字段，将 ZIP 内的贴图转成可访问的 ObjectURL
          const inlineTextureTasks = [];
          Object.values(partialCreator.materialsInfo || {}).forEach(materialInfo => {
            TEXTURE_MAP_FIELDS.forEach(field => {
              const value = materialInfo[field];
              if (!value) return;
              const resolvedTexturePath = resolveRelativePath(mtlEntry.name, value);
              const lowerExtension = getExtension(resolvedTexturePath);
              if (!zipEntries.has(resolvedTexturePath) || !BINARY_EXTENSIONS.has(lowerExtension))
                return;

              inlineTextureTasks.push(
                (async () => {
                  const textureEntry = zipEntries.get(resolvedTexturePath);
                  const textureBuffer = await textureEntry.async('arraybuffer');
                  const mimeType = MIME_TYPE_MAP[lowerExtension] || 'application/octet-stream';
                  const blob = new Blob([textureBuffer], { type: mimeType });
                  const objectUrl = URL.createObjectURL(blob);
                  cleanupUrls.push(objectUrl);
                  materialInfo[field] = objectUrl;
                })()
              );
            });
          });

          await Promise.all(inlineTextureTasks);
          partialCreator.preload();

          if (!materialsCreator) {
            materialsCreator = partialCreator;
          } else {
            Object.assign(materialsCreator.materialsInfo, partialCreator.materialsInfo);
            Object.assign(materialsCreator.materials, partialCreator.materials);
          }
        }
      }

      // 临时替换 OBJLoader 的材质集合
      const previousMaterials = this.objLoader.materials;
      if (materialsCreator) {
        this.objLoader.setMaterials(materialsCreator);
      }

      // 使用 OBJLoader 解析最终的对象
      const object = this.objLoader.parse(objContent);
      if (materialsCreator) {
        this.objLoader.setMaterials(previousMaterials || null);
      }

      // 把清理方法挂在返回对象的 userData 上，方便外部释放 ObjectURL
      object.userData = object.userData || {};
      object.userData.__zipObjectUrls = cleanupUrls.slice();
      object.userData.disposeZipResources = () => {
        revokeAll();
      };

      const payload = {
        scene: object,
        animations: []
      };

      // 回调通知加载完成
      onLoad?.(payload);
      return payload;
    } catch (error) {
      // 发生异常时清理资源并透传错误
      revokeAll();
      console.error(error);
      onError?.(error);
      throw error;
    }
  }

  dispose() {
    this.__isDisposed = true;
  }
}

export default ObjLayer;
