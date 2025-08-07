import { openDB, deleteDB } from 'idb';

const name = 'EditorStorage';
const version = 3.0;
/**
 * https://github.com/jakearchibald/idb#examples
 * indexedDB存储
 */
export default class Storage {
    constructor(storeNames) {
        const scope = this;
        // this.storeName = storeName;
        scope.dbPromise = openDB(name, version, {
            // 新的数据库创建 或者数据库的版本号被更改会被触发
            upgrade(db) {
                console.log('IBD upgrade');
                storeNames.forEach(element => {
                    if ( db.objectStoreNames.contains( element ) === false ) {

                        db.createObjectStore( element );
    
                    }
                });
            },

        });
    }

    async get(key, storeName) {
        return (await this.dbPromise).get(storeName, key);
    }

    async set(key, val, storeName) {
        return (await this.dbPromise).put(storeName, val, key);
    }

    async del(key, storeName) {
        return (await this.dbPromise).delete(storeName, key);
    }

    async clear(storeName) {
        return (await this.dbPromise).clear(storeName);
    }

    async keys(storeName) {
        return (await this.dbPromise).getAllKeys(storeName);
    }

    delDB() {
        deleteDB(name);
    }
}

// 浏览器存储仓库名
export const StoreNames = [`modelStates`, `textureStates`, `modelStatesTwinLine`];

/**
 * @param contentType
 */
export function getStoreName(contentType) {
    let storeName;
    if (contentType === 'model/gltf' || contentType === 'model/gltf-binary' || contentType === 'model/fbx' || contentType === 'model/FBX') {  // MODEL
      // eslint-disable-next-line prefer-destructuring
      storeName = StoreNames[0];
    } else if ( contentType === 'model/gltf-twinLine' || contentType === 'model/gltf-binary-twinLine') {
      // eslint-disable-next-line prefer-destructuring
      storeName = StoreNames[2];
    } else { // img
      // eslint-disable-next-line prefer-destructuring
      storeName = StoreNames[1];
    }

    return storeName;
}
