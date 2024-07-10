/* eslint-disable no-restricted-globals */
import Storage, { getStoreName } from '../Storage';
// import { CommonKnownContentTypes } from '../index';

self.editorStorage = new Storage();

/**
 * @param data
 */
async function fetchFileAndGetBlobs(data) {
  // console.log('-worker-');
  if (!data) return;
  const fileMap = {};
  const [src, IDBStorageEnabled, contentType] = data;
  let status = 200;
  console.log(src);
  const blob = await fetch(src).then((r) => {
    status = r.status; 
    return r.blob()
  }).catch(function() {
    status = 404;
    console.log("Oops, error");
  });

  if (status !== 200) {
    console.log(`status:${status}`, src);
    fileMap.data = {
      url: src,
      size: 0,
      type: blob.type,
    };
  } else {
    const url = URL.createObjectURL(blob);
    fileMap.data = {
      url,
      size: blob.size,
      type: blob.type,
    };
  }

  // const url = URL.createObjectURL(blob);
  // fileMap['data'] = {
  //   url,
  //   size: blob.size,
  //   type: blob.type,
  // };
  

  if (IDBStorageEnabled && status === 200) {
    // 是否启动本地浏览器存储
    const storeName = getStoreName(contentType);
  
    // console.log('storeName', storeName);
    // eslint-disable-next-line no-restricted-globals
    self.editorStorage.set(src, {
      body: blob,
      size: blob.size,
      date: new Date(),
      // title: name
    }, storeName);
    
  }

  // eslint-disable-next-line consistent-return
  return fileMap;
}

self.onmessage = async (e) => {
  try {
    const fileMap = await fetchFileAndGetBlobs(e.data);
    self.postMessage([true, fileMap]);
  } catch (e) {
    self.postMessage([false, e.message]);
  }
  self.storage = undefined;

  self.onmessage = undefined;
};
