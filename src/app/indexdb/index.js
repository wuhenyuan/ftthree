import FileLoaderWorker from "./worker/FileLoader.worker";
import { getStoreName } from '../storage';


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
    mp3: 'audio/mpeg'
  };

  export default class  project {

    constructor() {
     console.log();
    }

    // async resolveMedia(url, index, name) {
    //     // const absoluteUrl = new URL(url, window.location).href;
    
    //     const absoluteUrl = this.getAccessibleUrl(url);
    
    //     const cacheKey = `${absoluteUrl}|${index}`;
    
    //     if (resolveMediaCache.has(cacheKey)) return resolveMediaCache.get(cacheKey);
    
    //     const request = (async () => {
    //       const accessibleUrl = absoluteUrl;
    
    //       const contentType = guessContentType(accessibleUrl);
    
    //       if (
    //         contentType === CommonKnownContentTypes.gltf || contentType === CommonKnownContentTypes.glb ||
    //         contentType === CommonKnownContentTypes.fbx || contentType === CommonKnownContentTypes.FBX
    //         ) {
            
    //         const dbCache = await this.editor.editorStorage.get(accessibleUrl, 'modelStates');
    //         console.log(dbCache);
    //         if (dbCache && dbCache.body) {
    //           const url1 = URL.createObjectURL(dbCache.body);
    //           return { accessibleUrl: url1, contentType, size: dbCache.size };
    //         }
    //         const files = await this.getFilesFromWorker(accessibleUrl, this.editor.IDBStorageEnabled, name, contentType);
    //         console.log(accessibleUrl);
    //         console.log(files.data.url);
    //         return { accessibleUrl: files.data.url, contentType, size: files.data.size };
    //       }
    
    //       return { accessibleUrl, contentType };
    //     })();
    
    //     resolveMediaCache.set(cacheKey, request);
    
    //     return request;
    //     // if (url.startsWith('http')) return { accessibleUrl: url };
    //     // return { accessibleUrl: this.publicPath + url };
    //   }
    




  }


  





