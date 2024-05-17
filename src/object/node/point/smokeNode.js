import {
  Mesh,
  Vector3,
  Clock,
  PlaneGeometry,
  MeshBasicMaterial,
  DoubleSide,
  AdditiveBlending
} from 'three';
import BaseNode from '../BaseNode';

export default class SmokeNode extends BaseNode {
  static type = 'Smoke';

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
    const curOpt = {...baseOpt, ...options};
    super(curOpt);
    this.particleEngine = null;
    this.clockForParticleEngine = new Clock();
    this.isEntityNode = true; // 标识
  }

  get activeCamera() {
    return this._activeCamera;
  }

  set activeCamera(value) {
    this._activeCamera = value;
  }

  get dirUrl() {
    return this._dirUrl;
  }

  set dirUrl(value) {
    this._dirUrl = value;
  }

  get texture() {
    return this._texture;
  }

  set texture(value) {
    this._texture = value;
  }

  get size() {
    return this._size;
  }

  set size(value) {
    this._size = value;
  }

  get appearance() {
    return this._appearance;
  }

  set appearance(value) {
    this._appearance = value;
  }

  get speed() {
    return this._speed;
  }

  set speed(value) {
    this._speed = value;
  }

  get bloom() {
    return this._bloom;
  }

  set bloom(value) {
    this._bloom = value;
  }

  get isBloom() {
    return this._isBloom;
  }

  set isBloom(value) {
    this._isBloom = value;
  }

  get style() {
    return this._style;
  }

  set style(value) {
    this._style = value;
    if(value) {
      this.size = value.size;
      this.appearance =  value.appearance;
      this.speed =  value.speed;
      this.bloom =  value.bloom;
      this.isBloom =  value.isBloom;
    }
  }

  get focus() {
    return this._focus;
  }

  set focus(value) {
    this._focus = value;
  }

  get material() {
    return this._material;
  }

  set material(value) {
    this._material = value;
  }

  get geometry() {
    return this._geometry;
  }

  set geometry(value) {
    this._geometry = value;
  }

  get basicPoint() {
    return this._basicPoint;
  }

  set basicPoint(value) {
    this._basicPoint = value;
  }

  get coord() {
    return this._coord;
  }

  set coord(value) {
    this._coord = value;
  }

  get list() {
    return this._list;
  }

  set list(value) {
    this._list = value;
  }

  get count() {
    return this._count;
  }

  set count(value) {
    this._count = value;
  }

  set basic(value) {
    this._basic = value;
    if(value) {
      this.add(value);
      this._isReady = true;
    }
  }

  get basic() {
    return this._basic;
  }

  set path(value) {
    if(value && value.length > 0) {
      if(!this.path) {
        for(let i = 0; i < (value.length / 3); i++) {
          this.addParticle([value[i * 3], value[i * 3 + 1], value[i * 3 + 2]]);
        }
      } else if(this.path.length < value.length) {
        const addPath = value.slice(this.path.length, value.length);
        for(let i = 0; i < (this.path.length / 3); i ++) {// 更新pos
          this.upPosData(i,[value[i * 3], value[i * 3 + 1], value[i * 3 + 2]]);
        }
        for(let i = 0; i < (addPath.length / 3); i++) {// add---push 添加操作
          this.addParticle([addPath[i * 3], addPath[i * 3 + 1], addPath[i * 3 + 2]]);
        }
      } else if(this.path.length > value.length) {
        for(let i = 0; i < (value.length / 3); i ++) {// 更新pos
          this.upPosData(i,[value[i * 3], value[i * 3 + 1], value[i * 3 + 2]]);
        }
        const subNum = this.path.length - value.length;
        for(let i = 0; i < subNum / 3; i++){// remove
          const num = (this.path.length) / 3 - i - 1;
          this.removePartical(num);
        }
      } else if(this.path.length === value.length) {
        for(let i = 0; i < (value.length / 3); i ++) {// 更新pos
          this.upPosData(i,[value[i * 3], value[i * 3 + 1], value[i * 3 + 2]]);
        }
      }
      this._path = value;
    }
  }

  get path() {
    return this._path;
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
    super.deserialize(data);
  }
  

  getMaterial(texture) {
    return new MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      blending: AdditiveBlending
    });
  }

  getPlaneGeometry(width, height) {
    if(width && height) {
      return new PlaneGeometry(width, height);
    }
    return new PlaneGeometry(0.01, 0.01)
  }

  addParticle(pos) {
    this.basicPoint[this.list] = new Mesh(this.getPlaneGeometry());
    this.basicPoint[this.list].position.set(pos[0], pos[1] + this.size / 2, pos[2]);
    this.basic.add(this.basicPoint[this.list]);

    this.material[this.list] = this.getMaterial(this.focus[0]);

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

  removePartical(num) {
    this.coord.splice(num, 1);
    this.basic.remove(this.basicPoint[num]);
    this.basicPoint.splice(num, 1);
    this.list--;
  }

  update(path, style) {
    if(style && style.position) {
      const { position } = style;
      this.position.set(position[0], position[1], position[2]);      
    }
    this.updateGeometry(path, style);
    this.updateMaterial(style);
    this.updateMapAppearance();
  }

  upPosData(num, pos) {
    this.basicPoint[num].position.set(pos[0], pos[1] + this.size / 2, pos[2]);
  }

  updateSize(num, size) {
    this.size = size;
    this.coord[num].geometry.dispose();
    this.coord[num].geometry = this.getPlaneGeometry(size, size);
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
      // tocheck: 检查辉光是否有生效
      if (style?.isBloom || style?.bloom) coord.layers.enable(1);
      else coord.layers.set(0);
    })
  }

  updateMapAppearance() {
    for (let i = 0; i < this.coord.length; i++) {
      if (this.count[i] < this.focus.length) {
        this.material[i].map = this.focus[Math.floor(this.count[i])];
        this.count[i] += this.speed / 100;
      } else {
        this.count[i] = 0;
      }

      switch (this.appearance) {
        case 1:
          this.coord[i].lookAt(this.activeCamera.position);
          break;
        case 2:
          {
            const target = new Vector3(
              this.activeCamera.position.x,
              this.coord[i].position.y,
              this.activeCamera.position.z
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
            this.coord[i].lookAt(this.activeCamera.position);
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
