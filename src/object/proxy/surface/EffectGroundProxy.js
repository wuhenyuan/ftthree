import { Color, RepeatWrapping, TextureLoader } from 'three';
import BaseProxy from '../BaseProxy';
import blackGoldImage from '../../../assets/texture/ground/blackGold/icon_20210625174703331_294105.png';
import blackGold1Image from '../../../assets/texture/ground/blackGold/icon_20210625174822322_937383.png';
import blackGold2Image from '../../../assets/texture/ground/blackGold/icon_20210625175116741_958937.png';
import blackGold3Image from '../../../assets/texture/ground/blackGold/icon_20210625175205515_73731.png';
import blackGold4Image from '../../../assets/texture/ground/blackGold/icon_20210407163008223_378401.png';
import blueImage from '../../../assets/texture/ground/blue/icon_20220311102510983_318887.png';
import blue1Image from '../../../assets/texture/ground/blue/icon_20211208112842284_782756.png';
import blue2Image from '../../../assets/texture/ground/blue/icon_20211208113649396_976985.png';
import blue3Image from '../../../assets/texture/ground/blue/icon_20220311102341689_994426.png';
import lightBlueImage from '../../../assets/texture/ground/lightBlue/icon_20210625174703331_294105.png';
import lightBlue1Image from '../../../assets/texture/ground/lightBlue/icon_20210625175116741_958937.png';
import lightBlue2Image from '../../../assets/texture/ground/lightBlue/icon_20210418125256801_956034.png';
import honeycombImage from '../../../assets/texture/ground/honeycomb/111.png';
import maskImage from '../../../assets/texture/ground/systemIcons/光1.png';
import mask1Image from '../../../assets/texture/ground/systemIcons/地板面02.png';

import blueGoldImage from '../../../assets/texture/ground/blueGold/geometry1.png';
import blueGold1Image from '../../../assets/texture/ground/blueGold/geometry7.png';
import mask2Image from '../../../assets/texture/ground/blueGold/scan.png';

// 科技扫光1
const blueGold = [
  {
    code: 'g1648710934744',
    name: '特效地面1620697703762',
    url: blueGoldImage,
    color: '#6C9EFF',
    opacity: 0.5,
    maskUrl: maskImage,
    flowColor: '#6FAEFF',
    glowFactor: 15,
    animationSpeed: 1,
    groundClearance: -1,
    repeatFactorX: 10,
    repeatFactorY: 10
  },
  {
    code: 'g1648710934744',
    name: '特效地面1620697703762',
    url: blueGold1Image,
    color: '#4A90E2',
    opacity: 0.79,
    maskUrl: mask2Image,
    flowColor: '#5A8BF0',
    glowFactor: 10,
    animationSpeed: 2,
    groundClearance: -1,
    repeatFactorX: 10,
    repeatFactorY: 10
  }
  // {
  //   code: 'g1648710934744',
  //   name: '特效地面1624614479485',
  //   url: blueGold1Image,
  //   color: 'rgba(255,255,255,1)',
  //   opacity: 0,
  //   maskUrl: maskImage,
  //   flowColor: 'rgba(133,255,255,1)',
  //   glowFactor: 3.9,
  //   animationSpeed: 0.1,
  //   groundClearance: 0,
  //   repeatFactorX: 10,
  //   repeatFactorY: 10
  // },
  // {
  //   code: 'g1648710934744',
  //   name: '特效地面1642834096513',
  //   url: mask2Image,
  //   color: 'rgba(8,13,22,1)',
  //   opacity: 0.6,
  //   repeatFactorX: 10,
  //   repeatFactorY: 10,
  //   maskUrl: maskImage,
  //   flowColor: '#ffffff',
  //   glowFactor: 0,
  //   animationSpeed: 1,
  //   groundClearance: -3
  // }
];

// 科技扫光1
const blackGold = [
  {
    code: 'g1648710934744',
    name: '特效地面1620697703762',
    url: blackGoldImage,
    color: 'rgba(50,138,207,1)',
    opacity: 1,
    maskUrl: maskImage,
    flowColor: 'rgba(121,255,217,1)',
    glowFactor: 8.7,
    animationSpeed: 1,
    groundClearance: -1,
    repeatFactorX: 10,
    repeatFactorY: 10
  },
  {
    code: 'g1648710934744',
    name: '特效地面1624614479485',
    url: blackGold1Image,
    color: 'rgba(50,138,207,1)',
    opacity: 0,
    maskUrl: maskImage,
    flowColor: 'rgba(133,255,255,1)',
    glowFactor: 3.9,
    animationSpeed: 0.5,
    groundClearance: 0,
    repeatFactorX: 10,
    repeatFactorY: 10
  },
  {
    code: 'g1648710934744',
    name: '特效地面1624614663498',
    url: blackGold2Image,
    color: 'rgba(43,76,145,1)',
    opacity: 0,
    maskUrl: maskImage,
    flowColor: 'rgba(134,255,236,1)',
    glowFactor: 7.9,
    animationSpeed: 0.5,
    groundClearance: -1,
    repeatFactorX: 20,
    repeatFactorY: 20
  },
  {
    code: 'g1648710934744',
    name: '特效地面1624614711238',
    url: blackGold3Image,
    color: 'rgba(51,120,183,1)',
    opacity: 1,
    maskUrl: maskImage,
    flowColor: '#ffffff',
    glowFactor: 0,
    animationSpeed: 1,
    groundClearance: -1,
    repeatFactorX: 20,
    repeatFactorY: 20
  },
  {
    code: 'g1648710934744',
    name: '特效地面1642833955417',
    url: blackGold4Image,
    color: 'rgba(24,24,24,1)',
    opacity: 0.97,
    repeatFactorX: 10,
    repeatFactorY: 10,
    maskUrl: maskImage,
    flowColor: '#ffffff',
    glowFactor: 0,
    animationSpeed: 1,
    groundClearance: -3
  },
  {
    code: 'g1648710934744',
    name: '特效地面1642834096513',
    url: mask1Image,
    color: 'rgba(8,13,22,1)',
    opacity: 0.6,
    repeatFactorX: 10,
    repeatFactorY: 10,
    maskUrl: maskImage,
    flowColor: '#ffffff',
    glowFactor: 0,
    animationSpeed: 1,
    groundClearance: -3
  }
];

// 科技扫光2
const blue = [
  {
    code: 'g1648710052168',
    name: '小框框',
    url: blueImage,
    color: 'rgba(54,215,255,1)',
    opacity: 0.26,
    maskUrl: maskImage,
    flowColor: 'rgba(18,208,255,1)',
    glowFactor: 6.4,
    animationSpeed: 0.5,
    groundClearance: -1,
    repeatFactorX: 5,
    repeatFactorY: 5
  },
  {
    code: 'g1648710052168',
    name: '格子',
    url: blue1Image,
    color: '#ffffff',
    opacity: 0.2,
    maskUrl: maskImage,
    flowColor: 'rgba(196,149,255,1)',
    glowFactor: 5.2,
    animationSpeed: 0.5,
    groundClearance: 1,
    repeatFactorX: 10,
    repeatFactorY: 10
  },
  {
    code: 'g1648710052168',
    name: '条纹',
    url: blue2Image,
    color: '#ffffff',
    opacity: 0.5,
    maskUrl: maskImage,
    flowColor: 'rgba(117,255,249,1)',
    glowFactor: 0,
    animationSpeed: 1,
    groundClearance: 1,
    repeatFactorX: 5,
    repeatFactorY: 5
  },
  {
    code: 'g1648710052168',
    name: '格子2',
    url: blue1Image,
    color: 'rgba(66,113,211,1)',
    opacity: 0.2,
    maskUrl: maskImage,
    flowColor: '#ffffff',
    glowFactor: 0,
    animationSpeed: 0.6,
    groundClearance: -2,
    repeatFactorX: 10,
    repeatFactorY: 10
  },
  {
    code: 'g1648710052168',
    name: '小点点',
    url: blue3Image,
    color: '#ffffff',
    opacity: 0,
    maskUrl: maskImage,
    flowColor: 'rgba(208,253,255,1)',
    glowFactor: 10,
    animationSpeed: 0.5,
    groundClearance: -2,
    repeatFactorX: 5,
    repeatFactorY: 5
  }
];

// 科技扫光3
const lightBlue = [
  {
    code: 'g1648710934744',
    name: '特效地面1620697703762',
    url: lightBlueImage,
    color: 'rgba(50,138,207,1)',
    opacity: 1,
    maskUrl: maskImage,
    flowColor: 'rgba(121,255,217,1)',
    glowFactor: 8.7,
    animationSpeed: 1,
    groundClearance: -1,
    repeatFactorX: 10,
    repeatFactorY: 10
  },
  {
    code: 'g1648710934744',
    name: '特效地面1624614663498',
    url: lightBlue1Image,
    color: 'rgba(43,76,145,1)',
    opacity: 0,
    maskUrl: maskImage,
    flowColor: 'rgba(134,255,236,1)',
    glowFactor: 7.9,
    animationSpeed: 0.5,
    groundClearance: -1,
    repeatFactorX: 20,
    repeatFactorY: 20
  },
  {
    code: 'g1648710934744',
    name: '特效地面1624614711238',
    url: lightBlue2Image,
    color: 'rgba(139,255,255,1)',
    opacity: 0.54,
    maskUrl: maskImage,
    flowColor: 'rgba(110,255,255,1)',
    glowFactor: 7.6,
    animationSpeed: 1,
    groundClearance: -1,
    repeatFactorX: 3,
    repeatFactorY: 3
  },
  {
    code: 'g1648782522384',
    name: '特效地面1648782522384',
    url: mask1Image,
    color: '#ffffff',
    opacity: 0.04,
    repeatFactor: 30,
    repeatFactorX: 20,
    repeatFactorY: 20,
    maskUrl: maskImage,
    flowColor: '#ffffff',
    glowFactor: 0,
    animationSpeed: 1,
    groundClearance: -1
  }
];

// 蜂窝扫光
const honeyCumb = [
  {
    code: 'g1648710052168',
    name: '小框框',
    url: blueImage,
    color: 'rgba(54,215,255,1)',
    opacity: 0.26,
    maskUrl: maskImage,
    flowColor: 'rgba(18,208,255,1)',
    glowFactor: 6.4,
    animationSpeed: 0.5,
    groundClearance: -1,
    repeatFactorX: 5,
    repeatFactorY: 5
  },
  {
    code: 'g1648710052168',
    name: '格子',
    url: honeycombImage,
    color: '#ffffff',
    opacity: 0.2,
    maskUrl: maskImage,
    flowColor: '#8effff',
    glowFactor: 5.2,
    animationSpeed: 0.5,
    groundClearance: 1,
    repeatFactorX: 10,
    repeatFactorY: 10
  },
  {
    code: 'g1648710052168',
    name: '条纹',
    url: blue2Image,
    color: '#ffffff',
    opacity: 0.5,
    maskUrl: maskImage,
    flowColor: 'rgba(117,255,249,1)',
    glowFactor: 0,
    animationSpeed: 1,
    groundClearance: 1,
    repeatFactorX: 5,
    repeatFactorY: 5
  },
  {
    code: 'g1648710052168',
    name: '格子2',
    url: blue1Image,
    color: 'rgba(66,113,211,1)',
    opacity: 0.2,
    maskUrl: maskImage,
    flowColor: '#ffffff',
    glowFactor: 0,
    animationSpeed: 0.6,
    groundClearance: -2,
    repeatFactorX: 10,
    repeatFactorY: 10
  },
  {
    code: 'g1648710052168',
    name: '小点点',
    url: blue3Image,
    color: '#ffffff',
    opacity: 0,
    maskUrl: maskImage,
    flowColor: 'rgba(208,253,255,1)',
    glowFactor: 10,
    animationSpeed: 0.5,
    groundClearance: -2,
    repeatFactorX: 5,
    repeatFactorY: 5
  }
];

const paramsKey = {
  blackGold,
  lightBlue,
  blue,
  honeyCumb,
  blueGold
};

export default class EffectGroundProxy extends BaseProxy {
  static type = 'EffectGround';

  constructor(app, params) {
    super(app, params);
    this.isEffectGround = true; // 标识
    this.isGraphElement = true;

    this._color = '0x15f0f5';
    this._flowColor = null;
    this._opacity = 1;
    this._path = [1, 0, 0, -1, 0, 0];
    this._glowFactor = null;
    this._configOpts = null;
    this.textureLoader = new TextureLoader();
  }

  get effectGround() {
    return this.node?.effectGround?.children;
  }

  /**
   * 设置/获取速度
   */
  set speed(value) {
    this._speed = value;
    if (this.effectGround) {
      this.effectGround.forEach(el => {
        el.material.uniforms.speed.value = value;
      });
    }
  }

  get speed() {
    return this._speed;
  }

  /**
   * 设置/获取坐标数组
   */
  set path(value) {
    if (this._path.length < 3 && value.length > 3) {
      this._path = value || [];
      this.initEffectGround();
      return;
    }
    this._path = value || [];
    if (this.effectGround) this.node.updateGeometry(value);
  }

  get path() {
    return this._path;
  }

  /**
   * 设置/获取亮度
   */
  set glowFactor(value) {
    this._glowFactor = value;
    if (this.effectGround && this.effectGround?.length > 0)
      this.effectGround[1].material.uniforms.glowFactor.value = value;
  }

  get glowFactor() {
    return this._glowFactor;
  }

  /**
   * 设置/获取扩散颜色
   */
  set flowColor(value) {
    this._flowColor = value;
    if (this.effectGround && this.effectGround?.length > 0)
      this.effectGround[1].material.uniforms.flowColor.value = new Color(value);
  }

  get flowColor() {
    return this._flowColor;
  }

  /**
   * 设置/获取透明度
   */
  set opacity(value) {
    this._opacity = value;
    if (this.effectGround && this.effectGround?.length > 0)
      this.effectGround[1].material.uniforms.opacity.value = value;
  }

  get opacity() {
    return this._opacity;
  }

  /**
   * 设置/获取扫光类型
   */
  set configOpts(value) {
    this._configOpts = value;
    if (this.effectGround) {
      this.node.effectGround.clear();
      this.initEffectGround();
    }
  }

  get configOpts() {
    return this._configOpts;
  }

  update() {
    if (!this.node?.effectGround) return;
    this.effectGround.forEach(item => {
      const mesh = item;
      if (mesh.material.type === 'ShaderMaterial')
        mesh.material.uniforms.time.value += this.speed * 0.01;
    });
  }

  initEffectGround() {
    const baseImageOpts = paramsKey[this.configOpts];
    baseImageOpts[1].color = this.color;
    baseImageOpts[1].flowColor = this.flowColor;
    baseImageOpts[1].opacity = this.opacity;
    baseImageOpts[1].glowFactor = this.glowFactor;

    baseImageOpts.forEach(
      async ({
        url,
        maskUrl,
        color,
        opacity,
        glowFactor,
        flowColor,
        repeatFactorX,
        repeatFactor,
        repeatFactorY
      }) => {
        const map = await this.textureLoader.loadAsync(url);
        map.wrapS = RepeatWrapping;
        map.wrapT = RepeatWrapping;

        const maskMap = await this.textureLoader.loadAsync(maskUrl);
        maskMap.wrapS = RepeatWrapping;
        maskMap.wrapT = RepeatWrapping;

        const uniforms = {
          map: { value: map },
          time: { value: 0 },
          opacity: { value: 1 },
          alpha: { value: opacity },
          repeatFactor: {
            value: [repeatFactorX || repeatFactor, repeatFactorY || repeatFactor]
          },
          maskMap: { value: maskMap },
          color: { value: new Color(color) },
          glowFactor: { value: glowFactor },
          speed: { value: this.speed },
          flowColor: { value: new Color(flowColor) }
        };
        this.node.createEffectGround({ uniforms, path: this.path });
      }
    );
  }

  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 反序列化方法
   *
   * @param data
   */
  deserialize(data) {
    const node = this.objects.createNode(data.type);
    this.node = node;
    if (node) {
      if (node.isReady()) {
        super.deserialize(data);
        const { color, flowColor, opacity, glowFactor, speed, path, configOpts } = data;
        this.glowFactor = glowFactor;
        this.color = color;
        this.opacity = opacity;
        this.speed = speed;
        this.path = path;
        this.flowColor = flowColor;
        this.configOpts = configOpts;
        if (this.path.length > 3) this.initEffectGround();
        this.app.animationManager.regist(`${this.name}Update_${this.id}`, this.update.bind(this));
      }
    }
  }
}
