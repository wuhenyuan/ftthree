import { LoadingManager, TextureLoader, LinearFilter, ClampToEdgeWrapping } from 'three';
import {
  LUT3dlLoader,
  LUTCubeLoader,
  LookupTexture,
  LUT3DEffect,
  BlendFunction
} from 'postprocessing';
import { Luts } from '../enum';

class LUTEffect {
  constructor(opts, renderer) {
    this._renderer = renderer;
    this._assets = new Map();
    const loadingManager = new LoadingManager();
    const lut3dlLoader = new LUT3dlLoader(loadingManager);
    const lutCubeLoader = new LUTCubeLoader(loadingManager);
    const textureLoader = new TextureLoader(loadingManager);

    const lutNeutral2 = LookupTexture.createNeutral(2);
    lutNeutral2.name = 'neutral-2';
    this._assets.set(lutNeutral2.name, lutNeutral2);

    const lutNeutral4 = LookupTexture.createNeutral(4);
    lutNeutral4.name = 'neutral-4';
    this._assets.set(lutNeutral4.name, lutNeutral4);

    const lutNeutral8 = LookupTexture.createNeutral(8);
    lutNeutral8.name = 'neutral-8';
    this._assets.set(lutNeutral8.name, lutNeutral8);
    return new Promise((resolve, reject) => {
      loadingManager.onLoad = () => resolve(this._assets);
      loadingManager.onError = url => reject(new Error(`Failed to load ${url}`));

      // eslint-disable-next-line no-restricted-syntax
      for (const entry of Luts) {
        if (entry[1] === null) {
          continue;
        } else if (/.3dl$/im.test(entry[1])) {
          lut3dlLoader.load(`${opts.baseURI}img/textures/lut/${entry[1]}`, t => {
            const lut = t;
            // eslint-disable-next-line prefer-destructuring
            lut.name = entry[0];
            this._assets.set(entry[0], t);
          });
        } else if (/.cube$/im.test(entry[1])) {
          lutCubeLoader.load(`${document.baseURI}img/textures/lut/${entry[1]}`, t => {
            const lut = t;
            // eslint-disable-next-line prefer-destructuring
            lut.name = entry[0];
            this._assets.set(entry[0], t);
          });
        } else {
          // eslint-disable-next-line no-loop-func
          textureLoader.load(`${document.baseURI}img/textures/lut/${entry[1]}`, t => {
            const lut = t;
            // eslint-disable-next-line prefer-destructuring
            lut.name = entry[0];
            lut.generateMipmaps = false;
            lut.minFilter = LinearFilter;
            lut.magFilter = LinearFilter;
            lut.wrapS = ClampToEdgeWrapping;
            lut.wrapT = ClampToEdgeWrapping;
            lut.flipY = false;
            this._assets.set(entry[0], t);
          });
        }
      }
    });
    this.initLutPass(opts);
  }

  initLutPass(opts) {
    const lut = LookupTexture.from(this._assets.get(opts.type));
    this.effect = this._renderer.capabilities.isWebGL2
      ? new LUT3DEffect(lut)
      : new LUT3DEffect(lut.convertToUint8().toDataTexture());
    this.effect.blendMode.blendFunction = BlendFunction.ADD;
    return this.effect;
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

  get Type() {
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
