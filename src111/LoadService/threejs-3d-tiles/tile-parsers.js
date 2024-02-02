/*
 * @Author: your name
 * @Date: 2021-04-01 16:17:12
 * @LastEditTime: 2021-05-12 14:15:58
 * @LastEditors: xjh
 * @Description: In User Settings Edit
 * @FilePath: \harp_app\threejs-3d-tiles\tile-parsers.js
 */
import { load } from '@loaders.gl/core';
import { Tiles3DLoader } from '@loaders.gl/3d-tiles';

/**
 * @param url
 */
export async function loadPointTile(url) {
  const content = await load(url, Tiles3DLoader);

  const tile = {
    rtc_center: content.rtcCenter, // eslint-disable-line camelcase
    points: content.attributes.positions
  };
  const { colors } = content.attributes;
  if (colors && colors.size === 3) {
    tile.rgb = colors.value;
  }
  if (colors && colors.size === 4) {
    tile.rgba = colors.value;
  }

  return tile;
}

/**
 * @param url
 */
export async function loadBatchedModelTile(url) {
  const content = await load(url, Tiles3DLoader, {
    '3d-tiles': {
      loadGLTF: false
    },
    decompress: true
  });
  const tile = {};
  tile.glbData = content.gltfArrayBuffer;
  return tile;
}

/**
 * @param url
 */
export async function loadCmptTile(url) {
  const content = await load(url, Tiles3DLoader);
  console.log(content.tiles.length);
  const tile = {};
  // if (content) tile.glbData = content.gltfArrayBuffer;
  return tile;
}
