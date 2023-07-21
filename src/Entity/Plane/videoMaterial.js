/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-23 17:25:04
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-07-21 15:37:08
 * @FilePath: \ftthree\src\Entity\Polygon\water.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import {
  LinearFilter,
  RepeatWrapping,
  VideoTexture,
  MeshBasicMaterial,
  RGBAFormat,
  TextureLoader
} from 'three';

class VideoMaterial {
  /**
   * @description  视频材质  在三维场景中，将视频材质赋予指定位置
   * @param {Viewer} viewer - 场景类
   * @param {object} opts - 参数
   */
  constructor(viewer, opts) {
    Object.assign(this, opts);
    this.name = 'videoMaterial';
    this.material = null;
    this.viewer = viewer;
    this.add(opts);
  }

  add(opts) {
    this.id = this.createUuid();
    const { videoId } = opts;
    this.video = document.getElementById(videoId);
    // this.image = document.createElement('canvas');
    // this.image.width = 1;
    // this.image.height = 1;
    // // this.video.crossOrigin = 'anonymous';
    // this.imageContext = this.image.getContext('2d');
    // this.imageContext.fillStyle = '#000000';
    // this.imageContext.fillRect(0, 0, 1, 1);

    this.texture = new VideoTexture(this.video);
    // const textLoader = new TextureLoader();
    // this.texture = textLoader.load(this.image);
    // this.texture.minFilter = LinearFilter;
    // this.texture.magFilter = LinearFilter;
    // this.texture.wrapS = RepeatWrapping;
    // this.texture.wrapT = RepeatWrapping;
    // texture.encoding = sRGBEncoding;
    this.texture.minFilter = LinearFilter;
    this.texture.magFilter = LinearFilter;
    this.texture.format = RGBAFormat;

    this.circulation = true;
    this.num1 = 1;
    this.num2 = 1;
    // this.texture.repeat.set(this.num1, this.num2);
    this.material = new MeshBasicMaterial({ map: this.texture }); // 视频材质
    this.viewer.animationManager.regist(
      ''.concat(this.name, 'Update_').concat(this.id),
      this.update.bind(this)
    );
  }

  /**
   * @description 播放该视频
   */
  play() {
    this.circulation = true;
    this.video.play();
    this.material.map = this.texture;
    setTimeout(() => {
      this.texture.minFilter = LinearFilter;
      this.texture.magFilter = LinearFilter;
      this.texture.format = RGBAFormat;
    }, 2000);
  }

  /**
   * @description 停止该视频，url为视频封面图片地址。如果参数不为空，则视频停止后换图片，可以为空。
   */
  stop() {
    this.circulation = false;
    this.video.pause();
    if (this.url != null) {
      const pop = new TextureLoader().load(this.url);
      pop.wrapS = RepeatWrapping;
      pop.wrapT = RepeatWrapping;
      // pop.encoding = sRGBEncoding;
      pop.repeat.set(this.num1, this.num2);
      this.material.map = pop;
    }
  }

  /**
   * @description 是否上下左右翻转。x轴1或-1,y轴1或-1
   * @param {number} n1 -  - x轴1或者-1
   * @param {number} n2 -  - y轴1或者-1
   */
  repeat(n1, n2) {
    this.num1 = n1;
    this.num2 = n2;
    this.texture.repeat.set(this.num1, this.num2);
  }

  // eslint-disable-next-line consistent-return
  update() {
    if (this.circulation === false) {
      return false;
    }

    if (this.video.readyState === this.video.HAVE_ENOUGH_DATA) {
      if (this.texture) this.texture.needsUpdate = true;
    }
  }

  remove() {
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
    this.material.dispose();
  }

  createUuid() {
    const S4 = () => {
      return ((1 + Math.random()) * 0x10000 || 0).toString(16).substring(1);
    };
    return `${S4() + S4()}-${S4()}-${S4()}-${S4()}-${S4()}${S4()}${S4()}`;
  }
}

export default VideoMaterial;
