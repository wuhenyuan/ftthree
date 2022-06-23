/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-06-11 10:31:16
 * @LastEditors: xjh
 * @LastEditTime: 2022-06-21 10:02:03
 * @FilePath: \ftthree\src\LoadService\tile3dLayer.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import * as THREE from 'three';
import { Tiles3DLoader } from '@loaders.gl/3d-tiles';
import { load } from '@loaders.gl/core';
import { WebMercatorViewport } from '@deck.gl/core';
import THREETileset from './threejs-3d-tiles/three-tileset';

/**
 * @description 3dtile图层加载
 * @param {Viewer}viewer -场景类
 * @param {object}opts -图层加载参数
 * @param {string}opts.url - 图层加载路径
 * @param {object}opts.styleParams - 图层加载样式
 */
class Tile3dLayer {
  constructor(viewer, options) {
    this.options = { ...options };
    this.tilesets = [];
    this.isLoadTileset = false;
    this.backgroundMesh = null;
    this.jhHeatMapMesh = null;
    this.tileMeshType = 0.0;
    this.clock = new THREE.Clock();
    Object.assign(this, viewer);
    this.animationManager.regist(
      ''.concat(this.options.name, 'Update_').concat(this.id),
      this.update.bind(this)
    );
    this.add3dtiles(this.options);
  }

  /**
   * @description  房屋面的3dtiles加载
   * @param {string} url - 图层加载参数
   * @param {object} styleParams - 图层加载路径
   * @param {*} position - 图层加载样式
   */
  async add3dtiles(styleParams) {
    const { url } = styleParams;
    let { position, rotation, scale, renderOrder } = styleParams;
    const response = await fetch(url);
    const json = await response.json();
    const tilesetJson = await load(url, Tiles3DLoader);
    const tileset = new THREETileset(json, styleParams, url, tilesetJson);
    // fbx23dtiles

    position = position || [0, 0, 0];
    rotation = rotation || [0, 0, 0];
    scale = scale || [1, 1, 1];
    renderOrder = renderOrder || 1;
    tileset.root.totalContent.scale.set(...scale);
    tileset.root.totalContent.position.set(...position);
    tileset.root.totalContent.rotation.set(...rotation);
    // tileset.root.totalContent.scale.set(1.085, 1, 1.085);
    // tileset.root.totalContent.position.set(-3850, -1900, 1100);
    tileset.root.totalContent.overlay = true;
    tileset.root.totalContent.renderOrder = renderOrder;

    // tileset.root.totalContent.rotateY(Math.PI);
    // tileset.root.totalContent.rotateZ(-Math.PI);
    // tileset.root.totalContent.rotateX(Math.PI / 2);
    this.scene.add(tileset.root.totalContent);
    this.tilesets.push(tileset);
  }

  /**
   * @description: 隐藏房屋白膜
   * @param visible
   * @param {*}
   * @returns {*}
   */
  toggleTilesets(visible) {
    this.tilesets.map(tileset => {
      // eslint-disable-next-line no-param-reassign
      tileset.root.totalContent.visible = visible;
    });
  }

  update() {
    // const delta = this.clock.getDelta();
    const frustum = new THREE.Frustum();
    frustum.setFromProjectionMatrix(
      new THREE.Matrix4().multiplyMatrices(
        this.camera.projectionMatrix,
        this.camera.matrixWorldInverse
      )
    );
    const viewport = new WebMercatorViewport({
      pitch: 0,
      width: this.canvas.clientWidth,
      height: this.canvas.clientHeight,
      longitude: 0,
      latitude: 0,
      zoom: 0,
      bearing: 0
    });
    if (!this.isLoadTileset) {
      // let offset = null;
      // let range = null;
      // if (this.backgroundMesh) {
      //   this.backgroundMesh.geometry.computeBoundingBox();
      //   const { max, min } = this.backgroundMesh.geometry.boundingBox;
      //   offset = new THREE.Vector2(0 - min.x, 0 - min.y);
      //   range = new THREE.Vector2(max.x - min.x, max.y - min.y);
      // }

      this.tilesets.map(tileset => {
        tileset.update(frustum, new THREE.Vector3(), viewport);
      });
    }
  }

  destroy() {
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }
}

export default Tile3dLayer;
