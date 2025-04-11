import { LinearInterpolant, Color } from 'three';

const _color = new Color();

const _pattern = /rgb\(\s*(-?\d{1,3})\s*,\s*(-?\d{1,3})\s*,\s*(-?\d{1,3})\s*\)/;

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

    // const alpha = values[offset0 + 3] * weight0 + values[offset1 + 3] * weight1;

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

    const colorArray = [];
    const c = ['r', 'g', 'b'];
    let flag = false;
    for (let i = 0; i < 3; i++) {
      colorArray[i] = color0[i] * weight0 + color1[i] * weight1;
      if (colorArray[i] < 0) {
        colorArray[c[i]] = true;
        colorArray[i] = Math.abs(colorArray[i]);
        flag = true;
      }
      // if (colorArray[i] > 1) {
      //   colorArray[i] = 1;
      // }
    }

    // _color.set(...colorArray);

    // result[0] = _color.getStyle();

    // 默认透明度为1
    const rbgaStirng = `rgba(${Math.round(colorArray[0] * 255)},${Math.round(
      colorArray[1] * 255
    )},${Math.round(colorArray[2] * 255)},1)`;

    result[0] = rbgaStirng;

    if (flag) {
      this._transform(colorArray, result);
    }
    // console.log(result[0]);

    return result;
  }

  _transform(colorArray, result) {
    const newColorString = result[0].replace(
      /rgb\(\s*(-?\d{1,3})\s*,\s*(-?\d{1,3})\s*,\s*(-?\d{1,3})\s*\)/,
      // (match, r, g, b) => `rgb(${colorArray.r ? -colorArray[0] * 255 : r}, ${colorArray.g ? -colorArray[1] * 255 : g}, ${colorArray.b ? -colorArray[2] * 255 : b})`
      (match, r, g, b) =>
        `rgb(${colorArray.r ? -r : r}, ${colorArray.g ? -g : g}, ${colorArray.b ? -b : b})`
    );

    result[0] = newColorString;
  }
}
