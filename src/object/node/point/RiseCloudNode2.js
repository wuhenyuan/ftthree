import BaseNode from '../BaseNode';
import lightSpot from '../../../assets/texture/lightSpot1.png';

export default class RiseCloudNode extends BaseNode {
  static type = 'RiseCloud';

  constructor(options) {
    const baseOpt = {
      name: 'riseCloud',
      position: [0, 0, 0],
      count: 400,
      bounds: [-200, -200, 200, 200],
      maxHeight: 100,
      minHeight: 0,
      scale: 0.5,
      speed: 10,
      // 默认的图片路径
      url: lightSpot,
      renderOrder: 1,
      color: 'rgba(43, 76, 145, 1)'
    };
    const curOpt = { ...baseOpt, ...options };
    super(curOpt);
    this.isEntityNode = true; // 标识
    this.url = curOpt.url;
    this._entities = [];
  }

  createPoint() {
    
  }




}
