import { openDB, deleteDB } from 'idb';

const name = 'EditorStorage';
const version = 3.1;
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

/**
 * @param contentType
 */
export function getStoreName(contentType) {
    let storeName;
    if (contentType === 'model/gltf' || contentType === 'model/gltf-binary' || contentType === 'model/fbx' || contentType === 'model/FBX') {  // MODEL
      storeName = 'modelStates';
    } else { // img
      storeName = 'textureStates';
    }

    return storeName;
}
