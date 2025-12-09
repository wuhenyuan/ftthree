/* eslint-disable prefer-const */
/* eslint-disable no-use-before-define */
import * as THREE from 'three';

const isNode = typeof window === 'undefined';

const normalizeBase = base => (base.endsWith('/') ? base : `${base}/`);
const resolveBase = () => {
  if (isNode) {
    return './assets/assets/scene/vegetation/';
  }
  // const win = typeof window !== 'undefined' ? window : {};
  // const publicPath = win?.app?.publicPath ?? win.__VEGETATION_PUBLIC_PATH ?? '';
  const publicPath = 'http://10.0.3.243:60034/';
  if (publicPath && typeof publicPath === 'string') {
    return `${normalizeBase(publicPath)}version-test/assets/scene/vegetation/`;
  }
  return './assets/assets/scene/vegetation/';
};
const assetUrl = relativePath =>
  `${normalizeBase(resolveBase())}${relativePath.replace(/^\/+/, '')}`;

let birchAo;
let birchColor;
let birchNormal;
let birchRoughness;
let oakAo;
let oakColor;
let oakNormal;
let oakRoughness;
let pineAo;
let pineColor;
let pineNormal;
let pineRoughness;
let willowAo;
let willowColor;
let willowNormal;
let willowRoughness;
let ashLeaves;
let aspenLeaves;
let oakLeaves;
let pineLeaves;

birchAo = assetUrl('bark/birch_ao_1k.jpg');
birchColor = assetUrl('bark/birch_color_1k.jpg');
birchNormal = assetUrl('bark/birch_normal_1k.jpg');
birchRoughness = assetUrl('bark/birch_roughness_1k.jpg');

oakAo = assetUrl('bark/oak_ao_1k.jpg');
oakColor = assetUrl('bark/oak_color_1k.jpg');
oakNormal = assetUrl('bark/oak_normal_1k.jpg');
oakRoughness = assetUrl('bark/oak_roughness_1k.jpg');

pineAo = assetUrl('bark/pine_ao_1k.jpg');
pineColor = assetUrl('bark/pine_color_1k.jpg');
pineNormal = assetUrl('bark/pine_normal_1k.jpg');
pineRoughness = assetUrl('bark/pine_roughness_1k.jpg');

willowAo = assetUrl('bark/willow_ao_1k.jpg');
willowColor = assetUrl('bark/willow_color_1k.jpg');
willowNormal = assetUrl('bark/willow_normal_1k.jpg');
willowRoughness = assetUrl('bark/willow_roughness_1k.jpg');

ashLeaves = assetUrl('leaves/ash_color.png');
aspenLeaves = assetUrl('leaves/aspen_color.png');
oakLeaves = assetUrl('leaves/oak_color.png');
pineLeaves = assetUrl('leaves/pine_color.png');

const textureLoader = isNode ? null : new THREE.TextureLoader();
const placeholderTexture = new THREE.DataTexture(
  new Uint8Array([0, 0, 0, 255]),
  1,
  1,
  THREE.RGBAFormat
);
placeholderTexture.colorSpace = THREE.SRGBColorSpace;
placeholderTexture.needsUpdate = true;
placeholderTexture.name = 'placeholder';

/**
 * Gets a bark texture for the specified bark type
 *
 * @param {string} barkType
 * @param {'ao' | 'color' | 'normal' | 'roughness'} fileType
 * @param {THREE.Vector2} scale
 * @returns
 */
export function getBarkTexture(barkType, fileType, scale = { x: 1, y: 1 }) {
  const texture = textures.bark[barkType][fileType];
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.x = scale.x;
  texture.repeat.y = 1 / scale.y;
  return texture;
}

/**
 * Gets the leaf texture for the specified leaf type
 *
 * @param {string} leafType
 * @returns
 */
export function getLeafTexture(leafType) {
  return textures.leaves[leafType];
}

/**
 *
 * @param {string} url -
 * @param {THREE.Vector2} scale - Scale of the texture repeat
 * @param {boolean} srgb - Set to true to set texture color space to SRGB
 * @returns {THREE.Texture}
 */
const loadTexture = (url, srgb = true) => {
  if (isNode || !textureLoader) {
    return placeholderTexture;
  }

  const texture = textureLoader.load(url);
  texture.premultiplyAlpha = true;
  if (srgb) {
    texture.colorSpace = THREE.SRGBColorSpace;
  }

  return texture;
};

const textures = {
  bark: {
    birch: {
      ao: loadTexture(birchAo, false),
      color: loadTexture(birchColor),
      normal: loadTexture(birchNormal, false),
      roughness: loadTexture(birchRoughness, false)
    },
    oak: {
      ao: loadTexture(oakAo, false),
      color: loadTexture(oakColor),
      normal: loadTexture(oakNormal, false),
      roughness: loadTexture(oakRoughness, false)
    },
    pine: {
      ao: loadTexture(pineAo, false),
      color: loadTexture(pineColor),
      normal: loadTexture(pineNormal, false),
      roughness: loadTexture(pineRoughness, false)
    },
    willow: {
      ao: loadTexture(willowAo, false),
      color: loadTexture(willowColor),
      normal: loadTexture(willowNormal, false),
      roughness: loadTexture(willowRoughness, false)
    }
  },
  leaves: {
    ash: loadTexture(ashLeaves),
    aspen: loadTexture(aspenLeaves),
    oak: loadTexture(oakLeaves),
    pine: loadTexture(pineLeaves)
  }
};
