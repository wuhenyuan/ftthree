import { LinearInterpolant, Color } from 'three';

const _color = new Color();

export default class ColorLinearInterpolant extends LinearInterpolant {
  // eslint-disable-next-line no-useless-constructor
  constructor(parameterPositions, sampleValues, sampleSize, resultBuffer) {
    super(parameterPositions, sampleValues, sampleSize, resultBuffer);
    this.colors = {};
  }

  interpolate_(i1, t0, t, t1) {
    const result = this.resultBuffer;
    const values = this.sampleValues;
    const stride = this.valueSize;

    const offset1 = i1 * stride;
    const offset0 = offset1 - stride;

    const weight1 = (t - t0) / (t1 - t0);
    const weight0 = 1 - weight1;

    if (!this.colors[offset0]) {
      const c = values[offset0];
      this.colors[offset0] = _color.set(c).toArray();
    }

    if (!this.colors[offset1]) {
        const c = values[offset1];
        this.colors[offset1] = _color.set(c).toArray();
      }
    
    const color0 = this.colors[offset0];
    const color1 = this.colors[offset1];

    const resultArray = [];
    for (let i = 0; i < 3; i++) {
      resultArray[i] = color0[i] * weight0 + color1[i] * weight1;
    }

    result[0] = `rgb(${ Math.round( resultArray[0] * 255 ) },${ Math.round( resultArray[1] * 255 ) },${ Math.round( resultArray[2] * 255 ) })`

    return result;
  }
}
