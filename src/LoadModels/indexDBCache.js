import decryptModel from '../Util/decryptModel';

const indexDB = window.indexedDB || window.webkitIndexedDB || window.mozIndexedDB;

class IndexDBCache {
  constructor(callback, dbversion) {
    this.db = null;
    this.transaction = null;
    this.request = null;
    this.cacheTableName = 'modalcache';
    this.dbversion = dbversion || 1;
    this.initDB(callback);
  }

  initDB(callback) {
    this.request = indexDB.open(`cacheModel_${this.dbversion}`, this.dbversion);
    this.request.onsuccess = () => {
      this.db = this.request.result;
      console.log('success db');
      if (typeof callback === 'function') callback();
    };
    this.request.onerror = () => {
      console.log('indexdb初始化失败');
      if (typeof callback === 'function') callback();
    };
    this.request.onupgradeneeded = () => {
      console.log('upgradeneeded');
      const db = this.request.result;
      // console.log('dfsdfs');
      const store = db.createObjectStore(this.cacheTableName, { keyPath: 'id' });
      store.createIndex('INDEX_ID', 'id', { unique: true });
    };
  }

  loadNetSource(url) {
    return new Promise((resolve, reject) => {
      fetch(url).then(res => {
        if (res.status === 200) {
          res.blob().then(blob => {
            const transaction = this.db.transaction(this.cacheTableName, 'readwrite');
            const store = transaction.objectStore(this.cacheTableName);
            const storeReq = store.add({ id: url, blob });
            storeReq.onerror = () => {
              console.log('缓存失败');
              reject(url);
            };
            storeReq.onsuccess = () => {
              console.log(`创建${url}缓存成功`);
              resolve(blob);
            };
          });
        } else {
          console.log('未找到缓存资源');
          reject(url);
        }
      });
    });
  }

  cacheModel(url) {
    return new Promise(resolve => {
      const transaction = this.db.transaction(this.cacheTableName, 'readwrite');
      const store = transaction.objectStore(this.cacheTableName);
      const response = store.get(url);
      response.onsuccess = async () => {
        if (!response.result) {
          this.loadNetSource(url)
            .then(blob => {
              decryptModel(url, blob).then(newBlob =>{
                const newUrl = URL.createObjectURL(newBlob);
                resolve(newUrl);
              });
            })
            .catch(() => {
              resolve(url);
            });
          return;
        }
        decryptModel(url, response.result.blob).then(newBlob =>{
          const newUrl = URL.createObjectURL(newBlob);
          resolve(newUrl);
        });;
      };
      response.onerror = () => {
        resolve(url);
      };
    });
  }

  deleteModel(url) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(this.cacheTableName, 'readwrite');
      const store = transaction.objectStore(this.cacheTableName);
      const response = store.get(url);
      response.onsuccess = () => {
        console.log('删除成功');
        resolve('删除成功');
      };
      response.onerror = event => {
        console.log('删除失败');
        reject(event);
      };
    });
  }
}

export default IndexDBCache;
