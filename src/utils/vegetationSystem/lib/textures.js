import * as THREE from 'three';

const isNode = typeof window === 'undefined';

const assetUrl = (relativePath) => new URL(relativePath, import.meta.url).href;

let birchAo, birchColor, birchNormal, birchRoughness;
let oakAo, oakColor, oakNormal, oakRoughness;
let pineAo, pineColor, pineNormal, pineRoughness;
let willowAo, willowColor, willowNormal, willowRoughness;
let ashLeaves, aspenLeaves, oakLeaves, pineLeaves;

if (!isNode) {
  birchAo = assetUrl('./assets/bark/birch_ao_1k.jpg');
  birchColor = assetUrl('./assets/bark/birch_color_1k.jpg');
  birchNormal = assetUrl('./assets/bark/birch_normal_1k.jpg');
  birchRoughness = assetUrl('./assets/bark/birch_roughness_1k.jpg');

  oakAo = assetUrl('./assets/bark/oak_ao_1k.jpg');
  oakColor = assetUrl('./assets/bark/oak_color_1k.jpg');
  oakNormal = assetUrl('./assets/bark/oak_normal_1k.jpg');
  oakRoughness = assetUrl('./assets/bark/oak_roughness_1k.jpg');

  pineAo = assetUrl('./assets/bark/pine_ao_1k.jpg');
  pineColor = assetUrl('./assets/bark/pine_color_1k.jpg');
  pineNormal = assetUrl('./assets/bark/pine_normal_1k.jpg');
  pineRoughness = assetUrl('./assets/bark/pine_roughness_1k.jpg');

  willowAo = assetUrl('./assets/bark/willow_ao_1k.jpg');
  willowColor = assetUrl('./assets/bark/willow_color_1k.jpg');
  willowNormal = assetUrl('./assets/bark/willow_normal_1k.jpg');
  willowRoughness = assetUrl('./assets/bark/willow_roughness_1k.jpg');

  ashLeaves = assetUrl('./assets/leaves/ash_color.png');
  aspenLeaves = assetUrl('./assets/leaves/aspen_color.png');
  oakLeaves = assetUrl('./assets/leaves/oak_color.png');
  pineLeaves = assetUrl('./assets/leaves/pine_color.png');
} else {
  birchAo = './assets/bark/birch_ao_1k.jpg';
  birchColor = './assets/bark/birch_color_1k.jpg';
  birchNormal = './assets/bark/birch_normal_1k.jpg';
  birchRoughness = './assets/bark/birch_roughness_1k.jpg';

  oakAo = './assets/bark/oak_ao_1k.jpg';
  oakColor = './assets/bark/oak_color_1k.jpg';
  oakNormal = './assets/bark/oak_normal_1k.jpg';
  oakRoughness = './assets/bark/oak_roughness_1k.jpg';

  pineAo = './assets/bark/pine_ao_1k.jpg';
  pineColor = './assets/bark/pine_color_1k.jpg';
  pineNormal = './assets/bark/pine_normal_1k.jpg';
  pineRoughness = './assets/bark/pine_roughness_1k.jpg';

  willowAo = './assets/bark/willow_ao_1k.jpg';
  willowColor = './assets/bark/willow_color_1k.jpg';
  willowNormal = './assets/bark/willow_normal_1k.jpg';
  willowRoughness = './assets/bark/willow_roughness_1k.jpg';

  ashLeaves = './assets/leaves/ash_color.png';
  aspenLeaves = './assets/leaves/aspen_color.png';
  oakLeaves = './assets/leaves/oak_color.png';
  pineLeaves = './assets/leaves/pine_color.png';
}

const textureLoader = isNode ? null : new THREE.TextureLoader();
const placeholderTexture = new THREE.Texture();
placeholderTexture.matrix = new THREE.Matrix3();
placeholderTexture.channel = 0;
placeholderTexture.name = 'placeholder';

/**
 * Gets a bark texture for the specified bark type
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
 * @param {string} leafType 
 * @returns 
 */
export function getLeafTexture(leafType) {
  return textures.leaves[leafType];
}

/**
 * 
 * @param {string} url Path to texture
 * @param {THREE.Vector2} scale Scale of the texture repeat
 * @param {boolean} srgb Set to true to set texture color space to SRGB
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

  if (texture.channel == null) {
    texture.channel = 0;
    texture.needsUpdate = true;
  }

  if (!texture.matrix) {
    texture.matrix = new THREE.Matrix3();
    texture.needsUpdate = true;
  }

  return texture;
};

const textures = {
  "bark": {
    "birch": {
      "ao": loadTexture(birchAo, false),
      "color": loadTexture(birchColor),
      "normal": loadTexture(birchNormal, false),
      "roughness": loadTexture(birchRoughness, false),
    },
    "oak": {
      "ao": loadTexture(oakAo, false),
      "color": loadTexture(oakColor),
      "normal": loadTexture(oakNormal, false),
      "roughness": loadTexture(oakRoughness, false),
    },
    "pine": {
      "ao": loadTexture(pineAo, false),
      "color": loadTexture(pineColor),
      "normal": loadTexture(pineNormal, false),
      "roughness": loadTexture(pineRoughness, false),
    },
    "willow": {
      "ao": loadTexture(willowAo, false),
      "color": loadTexture(willowColor),
      "normal": loadTexture(willowNormal, false),
      "roughness": loadTexture(willowRoughness, false),
    }
  },
  "leaves": {
    "ash": loadTexture(ashLeaves),
    "aspen": loadTexture(aspenLeaves),
    "oak": loadTexture(oakLeaves),
    "pine": loadTexture(pineLeaves)
  }
};