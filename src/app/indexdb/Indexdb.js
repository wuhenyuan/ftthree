// import FileLoaderWorker from './worker/FileLoader.worker';
import { getStoreName } from './Storage';

const resolveMediaCache = new Map();

export const CommonKnownContentTypes = {
  gltf: 'model/gltf',
  glb: 'model/gltf-binary',
  fbx: 'model/fbx',
  FBX: 'model/FBX',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  svg: 'image/svg',
  pdf: 'application/pdf',
  mp4: 'video/mp4',
  mp3: 'audio/mpeg',
  dxf: 'model/dxf',
  DXF: 'model/DXF',
  splat: 'model/splat',
  ksplat: 'model/ksplat',
  ply: 'model/ply'
};

/**
 * @param url
 */
export function guessContentType(url) {
  const extension = url.split('.').pop();
  // const extension = url.substring(url.lastIndexOf(".") + 1);
  return CommonKnownContentTypes[extension];
}

export default class Indexdb {
  constructor(opts) {
    this.app = opts.app;

    // // 示例使用
    // const blob = new Blob(['Hello, world!'], { type: 'text/plain' });
    // const url = URL.createObjectURL(blob);
    // console.log('Generated URL:', url);
  }

  async resolveMedia(url, name) {
    // const absoluteUrl = new URL(url, window.location).href;

    // const absoluteUrl = this.getAccessibleUrl(url);

    const cacheKey = `${url}`;
    // const cacheKey = index;

    if (resolveMediaCache.has(cacheKey)) return resolveMediaCache.get(cacheKey);

    const request = (async () => {
      const accessibleUrl = url;

      const contentType = guessContentType(accessibleUrl);

      if (contentType === 'model/splat' || contentType === 'model/ksplat') {
        // 特殊处理高斯模型文件
        const dbCache = await this.app.sceneStorage.get(accessibleUrl, this.getDBStoreName(contentType));
        if (dbCache && dbCache.body) {
          // 如果已经缓存，直接返回文件数据
          return {
            accessibleUrl,
            contentType,
            size: dbCache.size,
            data: dbCache.body // 直接返回文件数据
          };
        }

        // 如果没有缓存，下载并存储文件
        const response = await fetch(accessibleUrl);
        if (!response.ok) {
          throw new Error(`Failed to fetch splat file: ${response.statusText}`);
        }

        const arrayBuffer = await response.arrayBuffer();
        const size = arrayBuffer.byteLength;

        if (this.app.IDBStorageEnabled) {
          // 存储原始文件数据到IndexDB
          await this.app.sceneStorage.set(
            accessibleUrl,
            {
              body: arrayBuffer,
              size,
              date: new Date()
            },
            'modelStates'
          );
        }

        // 返回文件数据
        return {
          accessibleUrl,
          contentType,
          size,
          data: arrayBuffer // 直接返回文件数据
        };
      }

      if (
        contentType === CommonKnownContentTypes.gltf ||
        contentType === CommonKnownContentTypes.glb ||
        contentType === CommonKnownContentTypes.fbx ||
        contentType === CommonKnownContentTypes.FBX
      ) {
        const dbCache = await this.app.sceneStorage.get(accessibleUrl, this.getDBStoreName(contentType));
        if (dbCache && dbCache.body) {
          const url1 = URL.createObjectURL(dbCache.body);
          return { accessibleUrl: url1, contentType, size: dbCache.size };
        }
        const files = await this.getFilesFromWorker(
          accessibleUrl,
          this.app.IDBStorageEnabled,
          name,
          contentType
        );
        // console.log(accessibleUrl, 11111111);
        // console.log(files.data.url, 2222222222);
        return { accessibleUrl: files.data.url, contentType, size: files.data.size };
        // eslint-disable-next-line no-else-return
      } else {
        return { accessibleUrl, contentType };
      }
    })();

    resolveMediaCache.set(cacheKey, request);

    return request;
    // if (url.startsWith('http')) return { accessibleUrl: url };
    // return { accessibleUrl: this.publicPath + url };
  }

  getAccessibleUrl(url) {
    if (!url) return;
    // eslint-disable-next-line consistent-return
    if (url.startsWith('http')) return url;
    // return this.publicPath + url;
    // return setMinioUrl(url);
    // return url;
  }

  getFilesFromWorker(src, IDBStorageEnabled, name, contentType) {
    return new Promise(resolve => {
      resolve(this.fetchFileAndGetBlobs([src, IDBStorageEnabled, contentType]));
    });
  }

  async fetchFileAndGetBlobs(data) {
    // console.log('-worker-');
    if (!data) return;
    const fileMap = {};
    const [src, IDBStorageEnabled, contentType] = data;
    let status = 200;
    const blob = await fetch(src)
      .then(r => {
        status = r.status;
        return r.blob();
      })
      // eslint-disable-next-line no-unused-vars
      .catch(function (e) {
        status = 404;
        console.log('Oops, error');
      });

    let url;
    if (status !== 200) {
      console.log(`status:${status}`, src);
      fileMap.data = {
        url: src,
        size: 0,
        type: blob.type
      };
    } else {
      url = URL.createObjectURL(blob);
      fileMap.data = {
        url,
        size: blob.size,
        type: blob.type
      };
    }

    if (IDBStorageEnabled && status === 200) {
       // 是否启动本地浏览器存储
      this.setIndexDBResult(src, blob, contentType);
    }

    // eslint-disable-next-line consistent-return
    return fileMap;
  }

  getDBStoreName(contentType) {
    return getStoreName(contentType);
  }

  setIndexDBResult(key, data, contentType) {
    const storeName = this.getDBStoreName(contentType);
    let record;
    if (data instanceof Blob || Array.isArray(data)) {
      // Blob | Array
      record = {
        body: data,
        size: data.size || data.length,
        date: new Date()
      };
    } else {
      // JSON
      record = {
        body: data.array,
        itemSize: data.itemSize,
        normalized: data.normalized,
        type: data.type,
        size: 1,
        date: new Date()
      };
    }

    this.app.sceneStorage.set(key, record, storeName);
  }

  clear(clearMedia = true) {
    resolveMediaCache.forEach(el => {
      el.then(result => {
        if (!result._signRevoke) {
          result._signRevoke = true;
          setTimeout(() => {
            URL.revokeObjectURL(result.accessibleUrl);
          }, 500);
        }
      });
    });
    if (clearMedia) {
      resolveMediaCache.clear();
    }
    
  }
}
