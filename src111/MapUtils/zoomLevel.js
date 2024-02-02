/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-06-15 14:50:48
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-07-20 15:53:06
 */
import * as THREE from 'three';

const mapOptions = {
  focalLength: 1483.6378065054962,
  minZoomLevel: 1,
  maxZoomLevel: 20,
  EQUATORIAL_CIRCUMFERENCE: 40075016.68557849
};

/**
 * @param zoomLevel
 */
function snapToCeilingZoomLevel(zoomLevel) {
  const eps = 1e-6;
  const ceiling = Math.ceil(zoomLevel);
  return ceiling - zoomLevel < eps ? ceiling : zoomLevel;
}

/**
 * @param distance
 */
function calculateZoomLevelFromDistance(distance) {
  const tileSize = (256 * distance) / mapOptions.focalLength;
  const zoomLevel = THREE.MathUtils.clamp(
    Math.log2(mapOptions.EQUATORIAL_CIRCUMFERENCE / tileSize),
    mapOptions.minZoomLevel,
    mapOptions.maxZoomLevel
  );
  return snapToCeilingZoomLevel(zoomLevel);
}



const viewerPoint2Zoom = [
  { zoomLevel: 2, height: 10123000 },
  { zoomLevel: 3, height: 7123000 },
  { zoomLevel: 4, height: 6321000 },
  { zoomLevel: 5, height: 5522000 },
  { zoomLevel: 6, height: 3436000 },
  { zoomLevel: 7, height: 539000 },
  { zoomLevel: 8, height: 305000 },
  { zoomLevel: 9, height: 180000 },
  { zoomLevel: 10, height: 133000 },
  { zoomLevel: 11, height: 100000 },
  { zoomLevel: 12, height: 76500 },
  { zoomLevel: 13, height: 58200 },
  { zoomLevel: 14, height: 23500 },
  { zoomLevel: 15, height: 9600 },
  { zoomLevel: 16, height: 4000 },
  { zoomLevel: 17, height: 2000 },
  { zoomLevel: 18, height: 1700 },
  { zoomLevel: 19, height: 1500 },
  { zoomLevel: 20, height: 1000 }
];

/**
 * @param height
 */
function calculateZoomLevelFromHeight(height) {
  return viewerPoint2Zoom.filter(item => item.height < height)[0];
}

/**
 * @param distance
 */
export function getTargetAndDistance(distance) {
  return calculateZoomLevelFromDistance(distance);
}

/**
 * @param height
 */
export function getZoomLevelByCameraHeight(height) {
  return calculateZoomLevelFromHeight(height);
}
