const colorUtils = {
  convertColorToRgbString: color => {
    // Assuming color is an array of RGB values
    return `rgb(${color[0]}, ${color[1]}, ${color[2]})`;
  },

  convertColorToOpacity: (color, opacity) => {
    // Assuming color is an array of RGB values and opacity is a number between 0 and 1
    return `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${opacity})`;
  },
  addColors: (e, t) => {
    const result = [];
    for (let i = 0; i < e.length; i++) {
      result.push(e[i] + t[i]);
    }
    return result;
  },

  subtractColors: (e, t) => {
    const result = [];
    for (let i = 0; i < e.length; i++) {
      result.push(e[i] - t[i]);
    }
    return result;
  },

  scaleColor: (e, t) => {
    const result = [];
    for (let i = 0; i < e.length; i++) {
      result.push(e[i] * t);
    }
    return result;
  }
};

export default class ColorRange {

  static ParseColor(color) {
    // Assuming color is a string in the format "#RRGGBB"
    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);
    return [r, g, b];
  }


  static CreateColorInterpolator(startColor, endColor) {
    // Assuming startColor and endColor are arrays of RGB values
    return t => {
      return [
        startColor[0] + (endColor[0] - startColor[0]) * t,
        startColor[1] + (endColor[1] - startColor[1]) * t,
        startColor[2] + (endColor[2] - startColor[2]) * t
      ];
    };
  }
}
