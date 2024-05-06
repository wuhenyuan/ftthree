import BaseStyle from './BaseStyle';

export default class IconStyle extends BaseStyle {
  static type = 'LightIcon'; // 样式类型

  constructor(object) {
    super(object);
    this._background = null; // 背景
    // text
    this._text = null; // 文本内容
    this._fontStyle = null;
    this._fontWeight = null;
    this._fontFamily = null;
    this._textBackground = null; // 文本背景
    // svg
    this._svg = null; // svg资源路径

    // public
    this._size = null; // 文本或者svg尺寸
    this._color = null; // 文本或者svg颜色
    this._offsetX = null; // 文本或者svgX轴偏移
    this._offsetY = null; // 文本或者svgY轴偏移
  }

  reset(data) {
    super.reset(data);
    this.resetProperties(['background'], data);
    if (data.svg) {
      this.setSvgContent(data);
    } else if (this.node.imgDom) {
      this.node.imgDom.style.visibility = 'hidden';
    }
    if (data.text) {
      this.setTextContent(data);
    } else if (this.node.txtDom) {
      this.node.txtDom.style.visibility = 'hidden';
    }
  }

  /**
   * @description 设置/获取图标背景贴图
   * @param {string} value - 背景贴图资源路径
   */
  set background(value) {
    if (this.node) {
      if (this._background === value) return;
      this._background = value;
      this.node.setBackground(value);
    }
  }

  get background() {
    return this._background;
  }

  /**
   * @description 设置/获取文本内容，与svg内容互斥
   * @param {string} value - 文本内容
   */
  set text(value) {
    if (this.node) {
      if (this._text === value) return;
      this.setTextContent({
        text: value
      });
    }
  }

  get text() {
    return this._text;
  }

  /**
   * @description 设置/获取定义字体的风格, 默认值'normal'
   * @param {string} value - 字体的风格
   */
  set fontStyle(value) {
    if (this.node) {
      if (this._fontStyle === value) return;
      this.setTextContent({
        fontStyle: value
      });
    }
  }

  get fontStyle() {
    return this._fontStyle;
  }

  /**
   * @description 设置/获取设置字体的粗细, 默认值'normal'
   * @param {string} value - 字体的粗细
   */
  set fontWeight(value) {
    if (this.node) {
      if (this._fontWeight === value) return;
      this.setTextContent({
        fontWeight: value
      });
    }
  }

  get fontWeight() {
    return this._fontWeight;
  }

  /**
   * @description 设置/获取字体系列, 默认值'Source Han Sans CN-Normal, Source Han Sans CN'
   * @param {string} value - 字体系列
   */
  set fontFamily(value) {
    if (this.node) {
      if (this._fontFamily === value) return;
      this.setTextContent({
        fontFamily: value
      });
    }
  }

  get fontFamily() {
    return this._fontFamily;
  }

  /**
   * @description 设置文本背景颜色, 默认值rgba(210,210,210,0.25)
   * @param {string} value - 文本背景颜色
   */
  set textBackground(value) {
    if (this.node) {
      if (this._textBackground === value) return;
      this.setTextContent({
        textBackground: value
      });
    }
  }

  get textBackground() {
    return this._textBackground;
  }

  /**
   * @description 设置/获取svg，与文本内容互斥
   * @param {string} value - svg资源路径
   */
  set svg(value) {
    if (this.node) {
      if (this._svg === value) return;
      this.setSvgContent({
        svg: value
      });
    }
  }

  get svg() {
    return this._svg;
  }

  setContentProps(property, value) {
    if (value !== undefined) this[`_${property}`] = value;
  }

  /**
   * @description 设置/获取文本或者svg尺寸，需设置过text或者svg才有效果
   * @param {string} value - 文本或者svg尺寸， 范围1-20
   */
  set size(value) {
    if (this.node) {
      if (this._size === value) return;
      if (this.svg)
        this.setSvgContent({
          size: value
        });
      if (this.text)
        this.setTextContent({
          size: value
        });
    }
  }

  get size() {
    return this._size;
  }

  /**
   * @description 设置/获取文本或者svg颜色，需设置过text或者svg才有效果
   * @param {string} value - 文本或者svg颜色
   */
  set color(value) {
    if (this.node) {
      if (this._color === value) return;
      if (this.svg)
        this.setSvgContent({
          color: value
        });
      if (this.text)
        this.setTextContent({
          color: value
        });
    }
  }

  get color() {
    return this._color;
  }

  /**
   * @description 设置/获取文本或者svg X轴的偏移值，需设置过text或者svg才有效果
   * @param {string} value - X轴的偏移值
   */
  set offsetX(value) {
    if (this.node) {
      if (this._offsetX === value) return;
      if (this.svg)
        this.setSvgContent({
          offsetX: value
        });
      if (this.text)
        this.setTextContent({
          offsetX: value
        });
    }
  }

  get offsetX() {
    return this._offsetX;
  }

  /**
   * @description 设置/获取文本或者svg Y轴的偏移值，需设置过text或者svg才有效果
   * @param {string} value - Y轴的偏移值
   */
  set offsetY(value) {
    if (this.node) {
      if (this._offsetY === value) return;
      if (this.svg)
        this.setSvgContent({
          offsetY: value
        });
      if (this.text)
        this.setTextContent({
          offsetY: value
        });
    }
  }

  get offsetY() {
    return this._offsetY;
  }

  /**
   * @description 设置图标的文本内容，如果设置了图片内容会被文本内容替代
   * @param {object} params - 参数列表
   * @param {number} params.text - 文本内容
   * @param {number} params.size - 字体尺寸, 默认值6, 范围1-20
   * @param {string} params.color - 字体颜色, 默认值#000
   * @param {string} params.textBackground - 背景颜色, 默认值rgba(210,210,210,0.25)
   * @param {string} params.fontStyle - 定义字体的风格, 默认值'normal'
   * @param {string|number} params.fontWeight - 设置字体的粗细, 默认值'normal'
   * @param {string} params.fontFamily - 设置字体系列, 默认值'Source Han Sans CN-Normal, Source Han Sans CN'
   * @param {string} params.offsetX - 文本X轴的偏移量,默认值0
   * @param {string} params.offsetY - 文本Y轴的偏移量，默认值0
   */
  setTextContent(params) {
    if (this.node) {
      this.setContentProps('text', params.text);
      this.setContentProps('fontStyle', params.fontStyle);
      this.setContentProps('fontWeight', params.fontWeight);
      this.setContentProps('fontFamily', params.fontFamily);
      this.setContentProps('textBackground', params.textBackground);

      this.setContentProps('color', params.color);
      this.setContentProps('size', params.size);
      this.setContentProps('offsetX', params.offsetX);
      this.setContentProps('offsetY', params.offsetY);
      if (this.text) this._svg = null;
      this.node.setContent({
        contentType: 'text',
        text: this.text,
        fontStyle: this.fontStyle,
        fontWeight: this.fontWeight,
        fontFamily: this.fontFamily,
        textBackground: this.textBackground,
        color: this.color,
        size: this.size,
        offsetX: this.offsetX,
        offsetY: this.offsetY
      });
    }
  }

  /**
   * @description 设置图标的svg内容，如果设置了文本内容会被svg内容替代
   * @param {object} params - 参数列表
   * @param {number} params.svg - svg资源路径
   * @param {number} params.size - svg尺寸, 默认值6，范围1-20
   * @param {string} params.color - 填充颜色, 默认值#000
   * @param {string} params.offsetX - 文本X轴的偏移量,默认值0
   * @param {string} params.offsetY - 文本Y轴的偏移量，默认值0
   */
  setSvgContent(params) {
    if (!params.svg && !this.svg) return;
    if (this.node) {
      this.object.app.loader.load(params.svg || this.svg).then(svg => {
        const parser = new DOMParser();
        const doc = parser.parseFromString(svg, 'image/svg+xml');

        this.setContentProps('svg', params.svg);
        this.setContentProps('color', params.color);
        this.setContentProps('size', params.size);
        this.setContentProps('offsetX', params.offsetX);
        this.setContentProps('offsetY', params.offsetY);

        if (this.svg) this._text = null;

        this.node.setContent({
          contentType: 'svg',
          color: this.color,
          size: this.size,
          offsetX: this.offsetX,
          offsetY: this.offsetY,
          svg: doc.documentElement
        });
      });
    }
  }
}
