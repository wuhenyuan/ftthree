import IconNode from './icon/IconNode';

export default class TwinIconNode extends IconNode {
  static type = 'TwinIcon';

  constructor(...args) {
    super(...args);
    this.isTwinIconNode = true;
  }
}
