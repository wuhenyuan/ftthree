import { MeshStandardMaterial, RepeatWrapping, CanvasTexture, Color, TextureLoader } from 'three';
// import { TGALoader } from 'three/examples/jsm/loaders/TGALoader';
// eslint-disable-next-line import/no-cycle
import RegisterMaterialPlugin from '../materialPlugin';
import defaultFlowMap from '../assets/texture/defaultFlowMap.png';
import level0FoamTexture from '../assets/texture/level0FoamTexture.jpg';
import level1FoamTexture from '../assets/texture/level1FoamTexture.png';
// import snowCoverNoise from '../assets/texture/snowCoverNoise.tga';
// import waterMap from '../assets/texture/waterMap.png';
// import waterNormal from '../assets/texture/waterNormal.jpg';

export default class MeshWaterMaterial extends MeshStandardMaterial {
  constructor(parameters, app) {
    super(parameters);
    this.isMeshWaterMaterial = true;

    const textureLoader = new TextureLoader();
    // const tagLoader = new TGALoader();

    this.defaultFlowMap = textureLoader.load(defaultFlowMap);
    this.level0FoamTexture = textureLoader.load(level0FoamTexture);
    this.level1FoamTexture = textureLoader.load(level1FoamTexture);
    // this.noiseSampler = tagLoader.load(snowCoverNoise);
    // eslint-disable-next-line no-multi-assign
    this.defaultFlowMap.wrapS = RepeatWrapping;
    this.defaultFlowMap.wrapT = RepeatWrapping;
    this.level0FoamTexture.wrapS = RepeatWrapping;
    this.level0FoamTexture.wrapT = RepeatWrapping;
    this.level1FoamTexture.wrapS = RepeatWrapping;
    this.level1FoamTexture.wrapT = RepeatWrapping;
    // this.noiseSampler.wrapS = this.noiseSampler.wrapT = RepeatWrapping;
    this.rainStrength = 0;
    this.secondsSinceCreated = 0;

    // this.map = textureLoader.load(waterMap);
    // this.normalMap = textureLoader.load(waterNormal);
    // this.normalMap.wrapS = RepeatWrapping;
    // this.normalMap.wrapT = RepeatWrapping;
    // this.map.wrapS = RepeatWrapping;
    // this.map.wrapT = RepeatWrapping;
    this.app = app;

    const canvas = document.createElement(`canvas`);
    canvas.width = 32;
    canvas.height = 1;
    this.ctx = canvas.getContext(`2d`);
    this.rampTexture = new CanvasTexture(canvas);

    this.roughness = 0;

    this.setRampColor(0x262627);

    this.metadata = {
      albedoStrength: 1,
      foamWidth: 0,
      glowIntensity: 1,
      waterPluginName: `WaterFlow`
    };

    RegisterMaterialPlugin.register(
      this,
      ['Core', 'ChannelColorStrength', 'WaterFlow', 'WaterRippling', 'Water'],
      app
    );
  }

  setRampColor(color) {
    if (!this.ctx || !color) return;
    this.ctx.clearRect(0, 0, 32, 32);
    const canvasGradient = this.ctx.createLinearGradient(0, 0, 32, 0);
    const gradient = {
      angle: '90',
      colors: [
        {
          color: color.isColor ? color : new Color().set(color),
          position: '0'
        }
      ]
    };

    Object.keys(gradient.colors).forEach(el => {
      const b = gradient.colors[el];
      canvasGradient.addColorStop(b.position / 100, b.color.getStyle());
    });
    this.ctx.fillStyle = canvasGradient;
    this.ctx.fillRect(0, 0, 32, 32);

    this.rampTexture.needsUpdate = true;
  }

  clone() {
    return new this.constructor(this, this.app).copy(this);
  }
}
