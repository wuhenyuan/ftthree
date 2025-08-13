import { Vector3, Quaternion, Spherical } from 'three';
import { _sceneLoadingEvent } from '../../events';

export default class Simple3D {
  constructor(app, params = {}, change) {
    this.app = app;

    if (params.positions) this.positions = params.positions;
    if (params.target) this.target = params.target;

    this.frames = 28; // 总帧数

    this.domElement = document.createElement('div');
    const rect = app.renderer.domElement.parentNode.getBoundingClientRect();
    this.domElement.style.position = 'absolute';
    this.domElement.style.top = 0;
    this.domElement.style.width = `${rect.width}px`;
    this.domElement.style.height = `${rect.height}px`;
    this.domElement.style.backgroundRepeat = 'no-repeat';
    this.domElement.style.backgroundSize = `${rect.width * this.frames}px ${rect.height}px`;
    this.domElement.style.zIndex = 0;

    if (change) this.change = change;

    this.enabled = !!params.enabled;
    this.url = this.app.publicPath + params.url;

    this.currentFrame = 0;

    this.isDragging = false;
    this.startX = 0;

    this.spriteWidth = rect.width * this.frames; // 拼接大图的总宽度 (单帧宽度 * 帧数)
    this.frameWidth = this.spriteWidth / this.frames; // 每一帧的宽度

    this.offset = this.frameWidth / 50;

    this.boundPointerDownHandler = this.onPointerDown.bind(this);
    this.boundPointerMoveHandler = this.onPointerMove.bind(this);
    this.boundPointerUpHandler = this.onPointerUp.bind(this);
    this.boundPointerCancelHandler = this.onPointerCancel.bind(this);

    this.domElement.oncontextmenu = function (event) {
      event.preventDefault();
      return false;
    };

    this.on();

    // 手动触发一次 避免图标错位
    setTimeout(() => {
      this.app.on(
        _sceneLoadingEvent.type,
        res => {
          if (res.progress === 1.0) {
            this.app.off(_sceneLoadingEvent.type, `sceneLoading_Simple3D`); // 移除事件绑定
            setTimeout(() => {
              if (params.positions && params.positions.length) {
                this.updateCamera();
              }
            }, 1000);
          }
        },
        'sceneLoading_Simple3D'
      );
    });
  }

  on() {
    this.domElement.addEventListener('pointerdown', this.boundPointerDownHandler);
    this.domElement.addEventListener('pointermove', this.boundPointerMoveHandler);
    this.domElement.addEventListener('pointerup', this.boundPointerUpHandler);
    this.domElement.addEventListener('pointerleave', this.boundPointerCancelHandler);
  }

  off() {
    this.domElement.removeEventListener('pointerdown', this.boundPointerDownHandler);
    this.domElement.removeEventListener('pointermove', this.boundPointerMoveHandler);
    this.domElement.removeEventListener('pointerup', this.boundPointerUpHandler);
    this.domElement.removeEventListener('pointerleave', this.boundPointerCancelHandler);
  }

  /**
   * @description 轻3d开关
   * @param {boolean} value - 轻3d开关
   */
  set enabled(value) {
    if (this._enabled === value) return;
    this._enabled = !!value;
    if (value) {
      this.app.renderer.domElement.parentNode.parentNode.appendChild(this.domElement);
      this.resize(this.app.size[0], this.app.size[1]);
    } else if (this.domElement) this.domElement.remove();

    if (this.change) {
      this.change(this._enabled);
    }
  }

  /**
   * 获取相机控制器开关
   */
  get enabled() {
    return this._enabled;
  }

  set url(value) {
    if (this._url !== value) {
      this._url = value;
      this.domElement.style.backgroundImage = `url(${this._url})`;
    }
  }

  get url() {
    return this._url;
  }

  generate360Image(app = this.app) {
    return this.screenshots(app.camera.orbit, app.renderer, app.sceneRender);
  }

  screenshots(orbitControls, renderer, sceneRender) {
    const count = this.frames;
    const delta = (Math.PI * 2) / count;

    const canvas = document.createElement(`canvas`);
    const ctx = canvas.getContext(`2d`);

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // const w = 1024;
    // const h = 1024 / aspect;

    const w = renderer.domElement.width;
    const h = renderer.domElement.height;

    canvas.width = w * count;
    canvas.height = h;

    const position = orbitControls.object.position.clone();
    const target = orbitControls.target.clone();
    const az = position.clone().sub(orbitControls.target);

    const spherical = new Spherical();
    spherical.setFromVector3(az);

    const quat = new Quaternion().setFromUnitVectors(orbitControls.object.up, new Vector3(0, 1, 0));
    const quatInverse = quat.clone().invert();

    const positions = [];

    for (let i = 0; i < count; i++) {
      if (i > 0) {
        spherical.theta += delta;

        az.setFromSpherical(spherical);

        az.applyQuaternion(quatInverse);

        orbitControls.object.position.copy(target.clone().add(az));
        orbitControls.object.lookAt(target);
      }

      positions.push(
        orbitControls.object.position.x,
        orbitControls.object.position.y,
        orbitControls.object.position.z
      );

      if (sceneRender) sceneRender();

      ctx.drawImage(renderer.domElement, w * i, 0, w, h);
    }

    orbitControls.object.position.copy(position);
    orbitControls.object.lookAt(target);

    const base64 = canvas.toDataURL(`image/jpeg`, 0.8);
    // const link = document.createElement('a');
    // link.href = base64;
    // link.download = 'canvas-image.jpg';
    // link.click();

    this.url = base64;
    this.target = target.toArray();
    this.positions = positions;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    return {
      url: base64,
      positions,
      target: target.toArray()
    };
  }

  resize(w, h) {
    this.domElement.style.width = `${w}px`;
    this.domElement.style.height = `${h}px`;
    this.domElement.style.backgroundSize = `${w * this.frames}px ${h}px`;
    this.spriteWidth = w * this.frames; // 拼接大图的总宽度 (单帧宽度 * 帧数)
    this.frameWidth = this.spriteWidth / this.frames; // 每一帧的宽度
    this.offset = this.frameWidth / 50;
  }

  onPointerDown(e) {
    this.app.inputManager.onPointerDown(e);
    this.isDragging = true;
    this.startX = e.clientX;
    this.domElement.style.cursor = 'grabbing';
  }

  onPointerMove(e) {
    this.app.inputManager.onPointerHover(e);
    if (!this.isDragging) return;
    this.app.inputManager.onPointerHover(e);

    const deltaX = e.clientX - this.startX; // 计算指针移动距离

    // 根据移动距离切换帧
    if (deltaX > this.offset) {
      this.currentFrame = (this.currentFrame - 1 + this.frames) % this.frames;
      this.startX = e.clientX;
      this.updateCamera();
    } else if (deltaX < -this.offset) {
      this.currentFrame = (this.currentFrame + 1) % this.frames;
      this.startX = e.clientX;
      this.updateCamera();
    }

    // 更新背景图片的位置
    this.domElement.style.backgroundPosition = `-${this.currentFrame * this.frameWidth}px 0`;
  }

  updateCamera() {
    const { currentFrame } = this;
    if (
      this.target?.length === 3 &&
      this.positions[currentFrame * 3] &&
      this.positions[currentFrame * 3 + 1] &&
      this.positions[currentFrame * 3 + 2]
    ) {
      this.app.camera.position = [
        this.positions[currentFrame * 3],
        this.positions[currentFrame * 3 + 1],
        this.positions[currentFrame * 3 + 2]
      ];
      this.app.camera.target = this.target;
      this.app.camera.update(true);
    }
  }

  onPointerCancel() {
    if (this.isDragging) {
      this.isDragging = false;
      this.domElement.style.cursor = 'grab';
    }
  }

  onPointerUp(e) {
    this.app.inputManager.onPointerUp(e);
    if (this.isDragging) {
      this.isDragging = false;
      this.domElement.style.cursor = 'grab';
    }
  }

  dispose() {
    this.off();
    this.domElement?.remove();
  }
}
