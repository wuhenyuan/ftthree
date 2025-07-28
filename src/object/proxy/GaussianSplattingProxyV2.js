/* eslint-disable no-shadow */
/* eslint-disable no-undef */
/**
 * 新版高斯
 */

import { Box3, Euler, Group } from 'three';
import BaseProxy from './BaseProxy';
import { ProxyMappingType } from '../../enum';

export default class GaussianSplattingProxy extends BaseProxy {
  static type = ProxyMappingType.gaussianSplattingV2;

  constructor(app, params) {
    super(app, params);
    this.isGaussianSplattingV2 = true;
    this.box = new Box3();
    this._url = null; // 服务路径loadSplatData
    this._removed = false;
    this.signRegistUpdate = false;
    this.animationKey = `${this.constructor.type}_Update_${this.uuid.toLocaleUpperCase()}`;
    this.lastRotation = new Euler();
    this.octreeBoxesHelper = new Group();
    this.app.scene.add(this.octreeBoxesHelper);
  }

  async load(d) {
    const { url } = d;
    this._url = url;
    let splatMesh = null; // 这里声明

    if (url) {
      splatMesh = await this.app.loader.load(url);
      if (!splatMesh) {
        throw new Error('Model loading failed.');
      }

      splatMesh
        .buildSplatTree(
          [0.1],
          isUploading => {
            if (!isUploading) {
              console.log('uploading octree indexes...');
            } else {
              console.log('octree indexes uploaded.');
            }
          },
          isBuilding => {
            if (!isBuilding) {
              console.log('building octree...');
            } else {
              console.log('octree built.');
            }
          }
        )
        .then(() => {
          splatMesh.updateMatrixWorld();
          // 八叉树包围盒调试
          // const { matrixWorld } = splatMesh;

          // const { sceneMax, sceneMin } = splatMesh.baseSplatTree?.subTrees[0];
          // const minWorld = new Vector3(sceneMin.x, sceneMin.y, sceneMin.z).applyMatrix4(
          //   matrixWorld
          // );
          // const maxWorld = new Vector3(sceneMax.x, sceneMax.y, sceneMax.z).applyMatrix4(
          //   matrixWorld
          // );

          // function fixBox3MinMax(v1, v2) {
          //   return {
          //     min: new Vector3(Math.min(v1.x, v2.x), Math.min(v1.y, v2.y), Math.min(v1.z, v2.z)),
          //     max: new Vector3(Math.max(v1.x, v2.x), Math.max(v1.y, v2.y), Math.max(v1.z, v2.z))
          //   };
          // }
          // const { min, max } = fixBox3MinMax(minWorld, maxWorld);
          // const box = new Box3(min, max);

          // const helper = new Box3Helper(box, 0xffff00);
          // this.octreeBoxesHelper.add(helper);
        //   splatMesh.baseSplatTree?.subTrees.forEach(SplatSubTree => {
        //     SplatSubTree.nodesWithIndexes.forEach(node => {
        //       const { max, min } = node;
        //       const minWorld = new Vector3(min.x, min.y, min.z).applyMatrix4(matrixWorld);
        //       const maxWorld = new Vector3(max.x, max.y, max.z).applyMatrix4(matrixWorld);
        //       const { min: fixMin, max: fixMax } = fixBox3MinMax(minWorld, maxWorld);
        //       const box = new Box3(
        //         new Vector3(fixMin.x, fixMin.y, fixMin.z),
        //         new Vector3(fixMax.x, fixMax.y, fixMax.z)
        //       );
        //       const helper = new Box3Helper(box, 0xffff00);
        //       // this.octreeBoxesHelper.add(helper);
        //     });
        //   });
        });

      this.node.model = splatMesh;
    }

    return splatMesh;
  }

  /**
   *
   *  序列化方法
   */
  serialize() {}

  async deserialize(data) {
    if (data.url && (data.url !== this.url || !this.node)) {
      this.createNode(data);

      if (this.node) {
        try {
          await this.load({ ...data });

          super.deserialize(data);
          this.resetProperty('position', data);
          this.resetProperty('rotation', data);
          this.resetProperty('scale', data);

          console.log('this.node.model', this.node.model);

          if (this.node.isReady) {
            data.complete?.(this);
          }
        } catch (error) {
          data.error?.(this);
        }
      }
    } else {
      data.error?.(this);
    }
  }

  /**
   * 创建node
   *
   * @param data
   * @param {string} data.type - node类型
   */
  createNode(data) {
    const node = this.objects.createNode(data.type);
    this.node = node;
  }

  update() {}
}
