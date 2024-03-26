// import { LoadingManager, TextureLoader, LinearFilter, ClampToEdgeWrapping } from 'three';
import {
  // LUT3dlLoader,
  LUTCubeLoader,
  LookupTexture,
  LUT3DEffect,
  BlendFunction
} from 'postprocessing';
import { LoadingManager } from 'three';
import { Luts } from '../enum';

class LUTEffect {
  constructor(opts, renderer) {
    this._renderer = renderer;
    this._assets = new Map();
    this.loadingManager = new LoadingManager();
    this.loadLuts(opts);
    this.effect = null;
    this.loadingManager.onProgress = (url,total) => {
        if(total=== Object.keys(Luts).length) {
            this._type = opts.type;
            this.effect = this._renderer.capabilities.isWebGL2
              ? new LUT3DEffect(this._assets.get(opts.type))
              : new LUT3DEffect(this._assets.get(opts.type).convertToUint8().toDataTexture());
            this.effect.blendMode.blendFunction = BlendFunction.NORMAL;
            this.effect.name = 'lut';
            this.effect.enabled= opts.enable;
        }
        
    };
    return this.effect;
  }

  loadLuts(opts) {
    const lutCubeLoader = new LUTCubeLoader(this.loadingManager);
    return new Promise((resolve, reject) => {
      // this.loadingManager.onLoad = () => resolve(this._assets);
      this.loadingManager.onError = url => reject(new Error(`Failed to load ${url}`));
      Object.keys(Luts).forEach(name => {
        lutCubeLoader.load(`${opts.url}/${name}.CUBE`, result => {
          this._assets.set(name, result);
        });
      });

     
    });
  }

  set type(value) {
    this._type = value;
    const original = this._assets.get(value);
    const lut = original instanceof LookupTexture ? original : LookupTexture.from(original);
    const promise = Promise.resolve(LookupTexture.from(original));

    promise
      .then(lutMap => {
        this.effect.lut.dispose();
        if (this._renderer.capabilities.isWebGL2) {
          if (this._renderer.getContext().getExtension('OES_texture_float_linear') === null) {
            console.log('Linear float filtering not supported, converting to Uint8');
            lut.convertToUint8();
          }
          this.effect.lut = lutMap;
        } else {
          this.effect.lut = lut.convertToUint8().toDataTexture();
        }
      })
      .catch(error => console.error(error));
  }

  get type() {
    return this._type;
  }

  // 0-1
  set intensity(value) {
    this.effect.blendMode.opacity.value = value;
  }

  get intensity() {
    return this.effect.blendMode.opacity.value;
  }
}

export default LUTEffect;
