/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2023-06-26 19:37:30
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-06-28 17:58:39
 * @FilePath: \ftthree\src\Entity\Point\smoke.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import {
  DoubleSide,
  Clock,
  PlaneBufferGeometry,
  TextureLoader,
  Mesh,
  MeshBasicMaterial,
  AdditiveBlending,
  Vector3
} from 'three';
import Entity from '../entity';
import { extend } from '../../Util/common';

class Smoke extends Entity {
  /**
   * @description 序列帧动画，表现闪烁，火光，烟雾等
   * @param {object} options - 参数
   * @param {string} options.dirUrl - 贴图路径目录
   * @param {Array} options.texture - 包含贴图名的String序列
   *  @param {number} options.size - 贴图大小
   *  @param {number} options.appearance - 1整个面向镜头，2垂直面向镜头，3水平放置
  //  *  @param {number} options.height - 相对坐标点高度
   *  @param {number} options.speed - 速度0~100
   * @param {boolean} options.bloom - 是否发光，true发辉光，false不发光
   * @param {boolean} options.isBloom - 是否发光，true发辉光，false不发光
   */
  constructor(options) {
    const baseOpt = {
      dirUrl: '',
      texture: [],
      name: 'particle',
      position: [0, 0, 0],
      size: 50,
      appearance: 2,
      // height: 25,
      speed: 50
    };

    const curOpt = { ...baseOpt, ...options };

    super('11234422', curOpt);
    extend(this, curOpt);
    this.addEventListener('entity_add', info => {
      this.group = info.group;
      this.add();
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });
    this.particleEngine = null;
    this.clockForParticleEngine = new Clock();
    this.id = curOpt.id || '1123';
  }

  add() {
    this.focus = [];
    this.material = [];
    let num = 0;
    for (let i = 0; i < this.texture.length; i++) {
      // eslint-disable-next-line no-loop-func
      this.focus[i] = new TextureLoader().load(this.dirUrl + this.texture[i], () => {
        if (num === this.texture.length - 1) {
          if (this.callback) {
            this.callback();
          }
        } else {
          num++;
        }
      });
    }

    this.geometry = new PlaneBufferGeometry(this.size, this.size);
    this.basic = new Mesh(new PlaneBufferGeometry(0.01, 0.01));
    this.group.add(this.basic);

    this.basicPoint = [];

    this.coord = [];
    this.list = 0;
    this.count = [];
    this.addParticle(this.position);
    this.viewer.animationManager.regist(
      ''.concat(this.name, 'Update_').concat(this.id),
      this.update.bind(this)
    );
  }

  addParticle(pos) {
    this.basicPoint[this.list] = new Mesh(new PlaneBufferGeometry(0.01, 0.01));
    this.basicPoint[this.list].position.set(pos[0], pos[1] + this.size / 2, pos[2]);
    this.basic.add(this.basicPoint[this.list]);

    this.material[this.list] = new MeshBasicMaterial({
      map: this.focus[0],
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      blending: AdditiveBlending
    });

    this.coord[this.list] = new Mesh(this.geometry, this.material[this.list]);

    if (this.appearance === 3) {
      this.coord[this.list].rotation.set(-Math.PI * 0.5, 0, 0);
    } else if (this.appearance === 4) {
      this.basicPoint[this.list].rotation.set(-Math.PI * 0.5, 0, 0);
    } else if (this.appearance === 5) {
      this.basicPoint[this.list].rotation.set(0, 0, -Math.PI * 0.5);
    } else if (this.appearance === 6) {
      this.basicPoint[this.list].rotation.set(Math.PI * 0.5, 0, 0);
    } else if (this.appearance === 7) {
      this.basicPoint[this.list].rotation.set(0, 0, Math.PI * 0.5);
    }
    if (this.bloom || this.isBloom) {
      this.coord[this.list].layers.enable(1);
    }
    this.basicPoint[this.list].add(this.coord[this.list]);
    this.count[this.list] = Math.random() * this.texture.length;
    this.list++;
  }

  remove(nums) {
    if (nums === undefined) {
      for (let i = 0; i < this.coord.length; i++) {
        this.basic.remove(this.basicPoint[i]);
      }
      this.coord = [];
      this.basicPoint = [];
      this.list = 0;
      this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
    } else {
      this.coord.splice(nums, 1);
      this.basic.remove(this.basicPoint[nums]);
      this.basicPoint.splice(nums, 1);
      this.list--;
    }
  }

  upPosData(num, pos) {
    this.basicPoint[num].position.set(pos[0], pos[1] + this.size / 2, pos[2]);
  }

  updateSize(num, size) {
    this.size = size;
    this.coord[num].geometry.dispose();
    this.coord[num].geometry = new PlaneBufferGeometry(size, size);
  }

  updateGeometry(path, style) {
    if (!path) return
    if (path.length === this.coord.length * 3) {
      for (let i = 0; i < this.coord.length; i++) {
        if (style) this.updateSize(i, style.size)
        this.upPosData(i, [path[i * 3], path[i * 3 + 1], path[i * 3 + 2]])
      }
    } else {
      this.addParticle([path[this.list * 3], path[this.list * 3 + 1], path[this.list * 3 + 2]]);
      if (this.list < path.length / 3) this.updateGeometry(path, style)
    }
  }

  updateMaterial(style) {
    if (!style) return;
    this.speed = style.speed;
    this.appearance = style.appearance;
    this.coord.forEach(coord => {
      if (style?.isBloom) coord.layers.enable(1);
      else coord.layers.set(0);
    })
  }

  update(path, style) {
    this.updateGeometry(path, style);
    this.updateMaterial(style);

    for (let i = 0; i < this.coord.length; i++) {
      if (this.count[i] < this.focus.length) {
        this.material[i].map = this.focus[Math.floor(this.count[i])];
        this.count[i] += this.speed / 100;
      } else {
        this.count[i] = 0;
      }

      switch (this.appearance) {
        case 1:
          this.coord[i].lookAt(this.viewer.camera.position);
          break;
        case 2:
          {
            const target = new Vector3(
              this.viewer.camera.position.x,
              this.coord[i].position.y,
              this.viewer.camera.position.z
            );
            this.coord[i].lookAt(target);
            break;
          }
        case 4:
        case 5:
        case 6:
        case 7:
          {
            const tempRot = new Vector3();
            tempRot.copy(this.coord[i].rotation);
            this.coord[i].lookAt(this.viewer.camera.position);
            this.coord[i].rotation.x = tempRot.x;
            this.coord[i].rotation.z = tempRot.z;
            break;
          }
        default:
          break;
      }
    }
  }
}

export default Smoke;
