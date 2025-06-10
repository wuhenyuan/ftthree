import { Color, MathUtils, Matrix4, Object3D, Vector2, Vector3, Vector4 } from 'three';

export class LensFlareSystem extends Object3D {
  constructor(app, emitter, lightSource) {
    super();
    this.app = app;
    // this._scene = scene;
    this._emitter = emitter;
    this._lensFlares = [];
    this.borderLimit = 300;
    this._viewportBorder = 0;
    this.scaleSize = 1;
    this.size = new Vector2();
    // this.createDrawMesh();
  }

  get viewportBorder() {
    return this._viewportBorder;
  }

  set viewportBorder(val) {
    this._viewportBorder = val;
  }

  // _updatePosition(camera) {
  //   const emitterPos = Vector3();
  //   this._emitter.getWorldPosition(emitterPos);

  //   // 将3D坐标转换为屏幕坐标
  //   const viewport = new Vector3();
  //   emitterPos.project(camera).toArray(viewport.toArray());

  //   // 边界检测逻辑（保留Babylon的边界计算算法）
  //   const screenWidth = window.innerWidth;
  //   const screenHeight = window.innerHeight;
  //   this._positionX = ((viewport.x + 1) * screenWidth) / 2;
  //   this._positionY = ((-viewport.y + 1) * screenHeight) / 2;
  // }

  // checkVisibility(camera) {
  //   const raycaster = new THREE.Raycaster();
  //   raycaster.setFromCamera(new THREE.Vector2(this._positionX, this._positionY), camera);

  //   // 实现类似Babylon的遮挡检测逻辑
  //   const intersects = raycaster.intersectObjects(this._scene.children, true);
  //   return (
  //     intersects.length === 0 ||
  //     intersects[0].distance > this._emitter.position.distanceTo(camera.position)
  //   );
  // }

  // _calculateIntensity() {
  //   // 基于视口边缘距离的动态衰减算法
  //   const edgeDistance = Math.min(
  //     Math.abs(this._positionX - this._borderLimit),
  //     Math.abs(window.innerWidth - this._positionX - this._borderLimit),
  //     Math.abs(this._positionY - this._borderLimit),
  //     Math.abs(window.innerHeight - this._positionY - this._borderLimit)
  //   );
  //   return THREE.MathUtils.clamp(1 - edgeDistance / this._borderLimit, 0, 1);
  // }

  // // 在渲染循环中更新透明度
  // update(camera) {
  //   this._lensFlares.forEach(element => {
  //     element.opacity = this._calculateIntensity();
  //   });
  // }

  update(config) {
    const { color, intensity } = config;
    for (const lf of this._lensFlares) {
      lf.color.copy(color).multiplyScalar(intensity);
    }
  }

  getEmitterPosition() {
    const position = this._emitter.getAbsolutePosition
      ? this._emitter.getAbsolutePosition()
      : this._emitter.position;
    return position;
  }

  computeEffectivePosition(globalViewport) {
    let position = this.getEmitterPosition();

    const { activeCamera } = this.app;
    // 计算视口位置

    position.project(activeCamera);
    // 当前viewport 坐标
    this._positionX = (position.x / 2 + 0.5) * globalViewport.width;
    this._positionY = (position.y / 2 + 0.5) * globalViewport.height;

    position.copy(this.getEmitterPosition()).applyMatrix4(activeCamera.matrixWorldInverse);

    if (this.viewportBorder > 0) {
      globalViewport.x -= this.viewportBorder;
      globalViewport.y -= this.viewportBorder;
      globalViewport.width += this.viewportBorder * 2;
      globalViewport.height += this.viewportBorder * 2;
      position.x += this.viewportBorder;
      position.y += this.viewportBorder;
      this._positionX += this.viewportBorder;
      this._positionY += this.viewportBorder;
    }

    // useRightHandeSystem, else position.z > 0
    const okZ = position.z < 0;

    if (okZ) {
      if (
        this._positionX > globalViewport.x &&
        this._positionX < globalViewport.x + globalViewport.width
      ) {
        if (
          this._positionY > globalViewport.y &&
          this._positionY < globalViewport.y + globalViewport.height
        ) {
          return true;
        }
      }
      return true;
    }

    return false;
  }

  render(renderer) {
    // const viewPort = camera.viewport;
    // this.app.renderer.getSize(this.size);
    const globalViewport = new Vector4();
    this.app.renderer.getViewport(globalViewport);
    // Position
    if (!this.computeEffectivePosition(globalViewport)) {
      return false;
    }

    // Visibility
    // if (!this._isVisible()) {
    //   return false;
    // }

    let awayX;
    let awayY;

    if (this._positionX < this.borderLimit + globalViewport.x) {
      awayX = this.borderLimit + globalViewport.x - this._positionX;
    } else if (this._positionX > globalViewport.x + globalViewport.width - this.borderLimit) {
      awayX = this._positionX - globalViewport.x - globalViewport.width + this.borderLimit;
    } else {
      awayX = 0;
    }

    if (this._positionY < this.borderLimit + globalViewport.y) {
      awayY = this.borderLimit + globalViewport.y - this._positionY;
    } else if (this._positionY > globalViewport.y + globalViewport.height - this.borderLimit) {
      awayY = this._positionY - globalViewport.y - globalViewport.height + this.borderLimit;
    } else {
      awayY = 0;
    }

    let away = awayX > awayY ? awayX : awayY;

    away -= this.viewportBorder;

    if (away > this.borderLimit) {
      away = this.borderLimit;
    }

    let intensity = 1.0 - MathUtils.clamp(away / this.borderLimit, 0, 1);
    if (intensity < 0) {
      return false;
    }

    if (intensity > 1.0) {
      intensity = 1.0;
    }

    if (this.viewportBorder > 0) {
      globalViewport.x += this.viewportBorder;
      globalViewport.y += this.viewportBorder;
      globalViewport.width -= this.viewportBorder * 2;
      globalViewport.height -= this.viewportBorder * 2;
      this._positionX -= this.viewportBorder;
      this._positionY -= this.viewportBorder;
    }

    // Position
    const centerX = globalViewport.x + globalViewport.width / 2;
    const centerY = globalViewport.y + globalViewport.height / 2;
    const distX = centerX - this._positionX;
    const distY = centerY - this._positionY;

    // Effects
    const { activeCamera } = this.app;
    const sunPosition = new Vector3();
    sunPosition.copy(this.app.sky.sky.sunDirection).multiplyScalar(1e7);

    const projectSunPosition = sunPosition.project(activeCamera);
    projectSunPosition.x = projectSunPosition.x / 2 + 0.5;
    projectSunPosition.y = projectSunPosition.y / 2 + 0.5;

    const sunUV = new Vector2(projectSunPosition.x, projectSunPosition.y);
    const depthMap = this.app.sky.sky.depthRenderer.getLinearDepthTexture();

    // todo test
    const intensityColor = new Color(0, 0, 0);
    // Flares
    for (let index = 0; index < this._lensFlares.length; index++) {
      const flare = this._lensFlares[index];

      const x = centerX - distX * flare.position;
      const y = centerY - distY * flare.position;

      // todo set flare alophaMode
      // engine.setAlphaMode(flare.alphaMode);

      const cw = flare.size;
      // const ch = flare.size * engine.getAspectRatio(this._scene.activeCamera, true);
      const ch = flare.size * activeCamera.aspect;
      // const ch = flare.size;
      const cx = 2 * ((x - globalViewport.x) / globalViewport.width) - 1.0;
      // const cy = 1.0 - 2 * ((y - globalViewport.y) / globalViewport.height);
      const cy = 2 * ((y - globalViewport.y) / globalViewport.height) - 1.0;

      // 行主序
      const viewportMatrix = new Matrix4(
        cw / 2,
        0,
        0,
        cx,
        0,
        ch / 2,
        0,
        cy,
        0,
        0,
        1,
        0,
        0,
        0,
        0,
        1
      );

      flare.material.uniforms.scale.value = this.scaleSize;
      flare.material.uniforms.viewportMatrix.value = viewportMatrix;
      flare.material.uniforms.sunUV.value = sunUV;
      flare.material.uniforms.cloudEnabled.value = this.app.sky.sky.cloud.isEnabled();
      flare.material.uniforms.skySampler.value = this.app.sky.sky.cloud.cloudTexture;
      //set Intensity
      intensityColor.copy(flare.color).multiplyScalar(intensity);
      flare.material.uniforms.color.value = intensityColor;
      flare.material.uniforms.depthSampler.value = depthMap;
      flare.material.uniforms.textureSampler.value = flare.texture;
      flare.drawWrapper.render(renderer);
    }
  }

  // 资源释放（避免内存泄漏）
  dispose() {
    this._lensFlares.forEach(flare => {
      flare.texture.dispose();
      flare.parent?.remove(flare);
    });
  }
}
