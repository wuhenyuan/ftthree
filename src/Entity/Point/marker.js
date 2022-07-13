/*
 * @Author: oyzy
 * @Date: 2021-09-01 16:01:27
 * @LastEditTime: 2022-07-13 19:00:09
 * @LastEditors: wenrongz 2920356983@qq.com
 * @Description:
 * @FilePath: \ftthree\src\Entity\Point\marker.js
 */
import { TextureLoader, SpriteMaterial, Sprite, sRGBEncoding } from 'three';
import Entity from '../entity';

/**
 * @description 图标类
 * @returns {Marker} -返回图标对象
 * @version 1.0.0
 */
class Marker extends Entity {
  /*
   * @param {object} options -constructor options
   * @param {string | object | Function} options.image -marker图片
   * @param {Vector3} options.position -marker位置
   * @param {Vector3} options.scale -marker比例
   * @param {Function} options.click -marker点击事件回调方法
   */
  constructor(options) {
    super('marker', options);
    const { image, position, scale, click, name } = options;
    this.sname = name;
    this.image = this.checkImage(image);
    this.position = position;
    this.scale = scale || [1, 1, 1];
    this.click = click;
    this.addEventListener('entity_add', () => {
      this.add();
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });
  }

  add() {
    this.name = this.sname + this.createUuid();
    this.entities.push(this.createMarker());
    this.viewer.scene.add(this.entities[0]);
    this.viewer.cameraControl.controls.addEventListener(
      'update',
      this.controlUpdateListener.bind(this)
    );
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.viewer.scene.remove(this.entities[0]);
    this.viewer.cameraControl.controls.removeEventListener(
      'update',
      this.controlUpdateListener.bind(this)
    );
  }

  getDefaultImg() {
    return `data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABkAAAApCAYAAADAk4LOAAAFgUlEQVR4Aa1XA5BjWRTN2oW17d3YaZtr2962HUzbDNpjszW24mRt28p47v7zq/bXZtrp/lWnXr337j3nPCe85NcypgSFdugCpW5YoDAMRaIMqRi6aKq5E3YqDQO3qAwjVWrD8Ncq/RBpykd8oZUb/kaJutow8r1aP9II0WmLKLIsJyv1w/kqw9Ch2MYdB++12Onxee/QMwvf4/Dk/Lfp/i4nxTXtOoQ4pW5Aj7wpici1A9erdAN2OH64x8OSP9j3Ft3b7aWkTg/Fm91siTra0f9on5sQr9INejH6CUUUpavjFNq1B+Oadhxmnfa8RfEmN8VNAsQhPqF55xHkMzz3jSmChWU6f7/XZKNH+9+hBLOHYozuKQPxyMPUKkrX/K0uWnfFaJGS1QPRtZsOPtr3NsW0uyh6NNCOkU3Yz+bXbT3I8G3xE5EXLXtCXbbqwCO9zPQYPRTZ5vIDXD7U+w7rFDEoUUf7ibHIR4y6bLVPXrz8JVZEql13trxwue/uDivd3fkWRbS6/IA2bID4uk0UpF1N8qLlbBlXs4Ee7HLTfV1j54APvODnSfOWBqtKVvjgLKzF5YdEk5ewRkGlK0i33Eofffc7HT56jD7/6U+qH3Cx7SBLNntH5YIPvODnyfIXZYRVDPqgHtLs5ABHD3YzLuespb7t79FY34DjMwrVrcTuwlT55YMPvOBnRrJ4VXTdNnYug5ucHLBjEpt30701A3Ts+HEa73u6dT3FNWwflY86eMHPk+Yu+i6pzUpRrW7SNDg5JHR4KapmM5Wv2E8Tfcb1HoqqHMHU+uWDD7zg54mz5/2BSnizi9T1Dg4QQXLToGNCkb6tb1NU+QAlGr1++eADrzhn/u8Q2YZhQVlZ5+CAOtqfbhmaUCS1ezNFVm2imDbPmPng5wmz+gwh+oHDce0eUtQ6OGDIyR0uUhUsoO3vfDmmgOezH0mZN59x7MBi++WDL1g/eEiU3avlidO671bkLfwbw5XV2P8Pzo0ydy4t2/0eu33xYSOMOD8hTf4CrBtGMSoXfPLchX+J0ruSePw3LZeK0juPJbYzrhkH0io7B3k164hiGvawhOKMLkrQLyVpZg8rHFW7E2uHOL888IBPlNZ1FPzstSJM694fWr6RwpvcJK60+0HCILTBzZLFNdtAzJaohze60T8qBzyh5ZuOg5e7uwQppofEmf2++DYvmySqGBuKaicF1blQjhuHdvCIMvp8whTTfZzI7RldpwtSzL+F1+wkdZ2TBOW2gIF88PBTzD/gpeREAMEbxnJcaJHNHrpzji0gQCS6hdkEeYt9DF/2qPcEC8RM28Hwmr3sdNyht00byAut2k3gufWNtgtOEOFGUwcXWNDbdNbpgBGxEvKkOQsxivJx33iow0Vw5S6SVTrpVq11ysA2Rp7gTfPfktc6zhtXBBC+adRLshf6sG2RfHPZ5EAc4sVZ83yCN00Fk/4kggu40ZTvIEm5g24qtU4KjBrx/BTTH8ifVASAG7gKrnWxJDcU7x8X6Ecczhm3o6YicvsLXWfh3Ch1W0k8x0nXF+0fFxgt4phz8QvypiwCCFKMqXCnqXExjq10beH+UUA7+nG6mdG/Pu0f3LgFcGrl2s0kNNjpmoJ9o4B29CMO8dMT4Q5ox8uitF6fqsrJOr8qnwNbRzv6hSnG5wP+64C7h9lp30hKNtKdWjtdkbuPA19nJ7Tz3zR/ibgARbhb4AlhavcBebmTHcFl2fvYEnW0ox9xMxKBS8btJ+KiEbq9zA4RthQXDhPa0T9TEe69gWupwc6uBUphquXgf+/FrIjweHQS4/pduMe5ERUMHUd9xv8ZR98CxkS4F2n3EUrUZ10EYNw7BWm9x1GiPssi3GgiGRDKWRYZfXlON+dfNbM+GgIwYdwAAAAASUVORK5CYII=`;
  }

  checkImage(image) {
    let imgmap = null;
    if (typeof image === 'undefined') {
      imgmap = new TextureLoader().load(this.getDefaultImg());
    } else if (typeof image === 'string') {
      imgmap = new TextureLoader().load(image);
    } else if (typeof image === 'object') {
      imgmap = image;
    } else if (typeof image === 'function') {
      imgmap = image();
      imgmap = this.checkImage(imgmap);
    }
    imgmap.encoding = sRGBEncoding;
    return imgmap;
  }

  createMarker() {
    const material = new SpriteMaterial({ map: this.image, opacity: 1 });
    const sprite = new Sprite(material);
    sprite.name = this.sname;
    sprite.scale.set(...this.scale);
    sprite.position.set(...this.position);
    sprite.renderOrder = 20;
    sprite.click = this.click;
    return sprite;
  }

  cameraUpdateScale() {
    this.viewer.cameraControl.controls.addEventListener('update', this.controlUpdateListener);
  }

  controlUpdateListener(cameraControl) {
    const distance = cameraControl.controls.target
      .getPosition()
      .distanceTo(this.entities[0].position);
    const vision = distance / 10;
    this.entities[0].scale.set(
      this.scale[0] * vision,
      this.scale[1] * vision,
      this.scale[2] * vision
    );
  }
}

export default Marker;
