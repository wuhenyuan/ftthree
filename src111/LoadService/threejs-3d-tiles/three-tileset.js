/*
 * @Author: your name
 * @Date: 2021-04-01 16:16:38
 * @LastEditTime: 2022-06-11 17:06:12
 * @LastEditors: wenrongz 2920356983@qq.com
 * @Description: In User Settings Edit
 * @FilePath: \harp_app\threejs-3d-tiles\three-tileset.js
 */
import * as THREE from 'three';
import { Tileset3D } from '@loaders.gl/tiles';
import TileHeader from './tile-header';

export default class THREETileset {
  constructor(json, styleParams, url, Tiles3DLoader) {
    this.url = url;
    this.version = json.asset.version;
    this.geometricError = json.geometricError;
    this.gltfUpAxis = 'Y';
    this.refine = json.refine ? json.refine.toUpperCase() : 'ADD';
    this.root = null;

    const resourcePath = THREE.LoaderUtils.extractUrlBase(url);
    this.root = new TileHeader(json.root, resourcePath, styleParams, this.refine, true);
    this.tileset = new Tileset3D(Tiles3DLoader, url, {
      onTileLoad: tile => console.log('Load', tile), // eslint-disable-line
      onTileUnload: tile => console.log('Unload', tile) // eslint-disable-line
    });
  }

  update(frustum, cameraPosition, viewport) {
    this.root.checkLoad(frustum, cameraPosition);
    this.tileset.update(viewport);
  }
}
