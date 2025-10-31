import { _sceneLoadingEvent } from '../events';
import { ObjectUtils } from '../utils';

/**
 * 内存管理
 * 根据状态情况，释放不需要的内存
 */
const MemoryMode = [
  'edit', // 编辑模式
  'preview' // 预览模式
];

export default class MemoryManager {
  constructor(app) {
    this.app = app;

    this.enabled = true;

    // 需要手动释放的attr
    this.disposeAttributes = [
      'normal',
      'uv0',
      'uv',
      'uv1',
      'uv2',
      'color',
      'tangent',
      'atlasmetalrough',
      'uvTransform',
      'mergeid'

    ];

    this.attributes = [];
    this.textures = [];

    // eslint-disable-next-line prefer-destructuring
    this._mode = MemoryMode[0];
    setTimeout(() => {
      this.app.on(
        _sceneLoadingEvent.type,
        res => {
          if (res.progress === 1.0) {
            this.app.off(_sceneLoadingEvent.type, `sceneLoading3`); // 移除事件绑定
            if (this.enabled) {
              setTimeout(() => {
                    this.attributes.forEach(el => {
                      this._releaseAttributeArray(el);
                });
                this.attributes = [];
                // this.app.loader.dispose(false);
                this.app.loader.clearCache();
                this.cleraThreeFileCache();

                this.app.sceneOpts = null;

                if (this.mode === MemoryMode[1]) {
                  // 手工线预览模式销毁sky
                  // this.app.skyManager.dispose();
                  // const { EffectManager } = this.app;
                  // dispose lut
                  // if (EffectManager._lutManager && EffectManager._lutManager._assets) {
                  //   EffectManager._lutManager._assets.forEach(el => {
                  //      if (el?.image?.data) el.image.data = null;
                  //     // 保留当前启用lut 释放闲置lut
                  //     if (
                  //       EffectManager._passes.lutPass &&
                  //       EffectManager._passes.lutPass.effects.length &&
                  //       EffectManager._passes.lutPass.effects[0].lut === el
                  //     ) {
                  //       return;
                  //     }
                  //     el.dispose();
                  //   });
                  // }
                }
              }, 3000);
            }
          }
        },
        'sceneLoading3'
      );
    });
  }

  cleraThreeFileCache() {
    const { files } = this.app.cache;
    Object.keys(files).forEach(key => {
      setTimeout(() => {
        URL.revokeObjectURL(key);
      }, 1000);
    });

    this.app.cache.clear();
  }

  set mode(value) {
    if (MemoryMode.includes(value)) {
      this._mode = value;
    }
  }

  get mode() {
    return this._mode;
  }

  onUpload(object) {
    if (!this.enabled) return;
    object.traverse(obj => {
      // 标记释放了attribute
      obj._signDisposeAttribute = true;
      if (obj.geometry && !obj.geometry.idEmptyGeometry) {
        if (!obj.geometry.boundingSphere && obj.geometry.attributes?.position.itemSize === 3) {
          obj.geometry.computeBoundingSphere();
        }
        if (!obj.geometry.boundingBox && obj.geometry.attributes?.position.itemSize === 3) {
          obj.geometry.computeBoundingBox();
        }
        Object.keys(obj.geometry.attributes).forEach(attr => {
          if (this.disposeAttributes.includes(attr) || attr.startsWith('_')) {
            if (obj.geometry.attributes[attr].isInterleavedBufferAttribute) {
              // 交错缓冲
              this.signUpload(obj.geometry.attributes[attr].data, obj.geometry);
            } else {
              // 普通缓冲
              this.signUpload(obj.geometry.attributes[attr], obj.geometry);
            }
          }
        });

        // 预览模式下
        if (this.mode === MemoryMode[1]) {
          const result = [];
          if (obj.geometry.attributes.position) {
            result.push({
              name: 'position',
              array: obj.geometry.attributes.position.array.buffer,
              type: obj.geometry.attributes.position.array[Symbol.toStringTag],
              normalized: obj.geometry.attributes.position.normalized,
              itemSize: obj.geometry.attributes.position.itemSize
            });

            if (obj.geometry.attributes.position.isInterleavedBufferAttribute) {
              // 交错缓冲
              this.signUpload(obj.geometry.attributes.position.data, obj.geometry);
            } else {
              // 普通缓冲
              this.signUpload(obj.geometry.attributes.position, obj.geometry);
            }
          }

          if (obj.geometry.index) {
            this.signUpload(obj.geometry.index, obj.geometry);

            result.push({
              name: 'index',
              array: obj.geometry.index.array.buffer,
              type: obj.geometry.index.array[Symbol.toStringTag],
              normalized: obj.geometry.index.normalized,
              itemSize: obj.geometry.index.itemSize
            });
          }

          if (obj.geometry.attributes.uv) {
            this.saveUvToResult(result, obj.geometry.attributes);
          }
          // 兼容射线坚持
          this.app.indexdb.setIndexDBResult(obj.geometry.uuid, result, 'attributes');
        } else {
          // 兼容计算切线
          const result = [];
          if (obj.geometry.attributes.uv) {
            this.saveUvToResult(result, obj.geometry.attributes);
          }
          this.app.indexdb.setIndexDBResult(obj.geometry.uuid, result, 'attributes');
        }

        obj.geometry.idEmptyGeometry = true;
      }

      // if (this.mode === MemoryMode[1]) {
      //   if (obj.material && obj.material.isMaterial) {
      //     Maps.forEach(el => {
      //       if (
      //         obj.material[el] &&
      //         obj.material[el].isTexture &&
      //         obj.material[el].image &&
      //         obj.material[el].image.close
      //       ) {
      //         obj.material[el].onUpdate = () => {
      //           if (!obj.material[el]) return;
      //           // setTimeout(() => {
      //           if (obj.material[el].image && obj.material[el].image.close)
      //             obj.material[el].image.close();
      //           console.log(`close image`);
      //           obj.material[el].onUpdate = null;
      //           // }, 500);
      //         };
      //       }
      //     });
      //   }
      // }
    });
  }

  saveUvToResult(result, attributes) {
    result.push({
      name: 'uv',
      array: attributes.uv.array.buffer,
      type: attributes.uv.array[Symbol.toStringTag],
      normalized: attributes.uv.normalized,
      itemSize: attributes.uv.itemSize
    });
  }

  signUpload(buffer, geometry) {
    buffer.onUpload(() => {
      if (this.app.sceneInitializing) {
        ObjectUtils.utilsArrayAddNode(this.attributes, buffer);
      } else {
        this._releaseAttributeArray(buffer);
      }
      geometry._signUpload = true;
    });
  }

  resetAttributes(object, force, onCompleted) {
    if (!this.enabled) return;
    if (this.mode !== MemoryMode[1] && !force) return;
    if (object._signResetAttributes) return;
    object._signResetAttributes = true;
    // eslint-disable-next-line consistent-return
    object.traverse(async obj => {
      if (!obj._signDisposeAttribute) return;
      obj._signDisposeAttribute = false;
      if (obj.geometry && obj.geometry.idEmptyGeometry && obj.geometry._signUpload) {
        if (obj.geometry.attributes.position.array.length) {
          obj.geometry.attributes.position.onUpload(() => {});
          obj.geometry.index.onUpload(() => {});
        }
        const dbCache = await this.app.sceneStorage.get(
          obj.geometry.uuid,
          this.app.indexdb.getDBStoreName('attributes')
        );
        if (dbCache && dbCache.body) {
          // eslint-disable-next-line no-eval
          dbCache.body.forEach(el => {
            if (el.name === 'position') {
              const TypedArray = this.getTypedArray(el.type);
              const array = new TypedArray(el.array);
              obj.geometry.attributes.position.array = array;
              obj.geometry.attributes.position.onUpload(() => {});
            }

            if (el.name === 'index') {
              const TypedArray = this.getTypedArray(el.type);
              const array = new TypedArray(el.array);
              obj.geometry.index.array = array;
              obj.geometry.index.onUpload(() => {});
            }

            if (el.name === 'uv') {
              const TypedArray = this.getTypedArray(el.type);
              const array = new TypedArray(el.array);
              obj.geometry.attributes.uv.array = array;
              obj.geometry.attributes.uv.onUpload(() => {});
            }
          });
          obj.geometry.computeBoundsTree();

          // 恢复后出发完成时间
          if (onCompleted) {
            onCompleted();
          }
        }

        obj.geometry.idEmptyGeometry = false;
      }
    });
  }

  // eslint-disable-next-line consistent-return
  getTypedArray(type) {
    if (type === `Int8Array`) {
      return Int8Array;
    }
    if (type === `Uint8Array`) {
      return Uint8Array;
    }
    if (type === `Int16Array`) {
      return Int16Array;
    }
    if (type === `Uint16Array`) {
      return Uint16Array;
    }
    if (type === `Uint32Array`) {
      return Uint32Array;
    }
    if (type === `Float32Array`) {
      return Float32Array;
    }
  }

  _releaseAttributeArray(buffer) {
    if (!buffer) return;
    const target = buffer;
    const { array } = target;
    if (!array) {
      target.array = array;
      return;
    }

    if (ArrayBuffer.isView(array)) {
      const ArrayType = array.constructor;
      target.array = new ArrayType(0);
    } else {
      target.array = [];
    }
  }

  dispose() {
    // 每次刷新清除顶点缓存
    this.app.sceneStorage.clear(`modelAttributes`);
  }
}
