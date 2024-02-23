import { Color, Group, TextureLoader } from 'three';
import { utilsGetFileType, utilsReadRenderTargetPixels } from '../utils/ObjectUtils';

class Background {
  /**
   * @description
   * @param {*} app
   */
  constructor(app) {
    console.log(app);
    this._app = app;
    this._group = new Group();
    this._group.name = 'background';
  }
}

export default Background;
