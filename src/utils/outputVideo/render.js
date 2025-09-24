class YPe {
  constructor(app, device, canvas, camera, gizmoHandler) {
    this.app = app;
    this.device = device;
    this.canvas = canvas;
    this.camera = camera;
    this.gizmoHandler = gizmoHandler;

    this.routes = [];
    this.camera_marks = [];
    this.linePoints = [];

    this.lineColor = { r: 1, g: 1, b: 1, a: 1 };
    this.cameraMeshSize = 0.5;

    this.current_route = null;
    this.loop = false;
    this.isFlying = false;
    this.flyRecordVideo = false;
    this.flyScreenshotScript = null;
    this.currentFlyFunction = null;

    this._bindEvents();
  }

  _bindEvents() {
    this.app.on('update', () => this.update());

    if (this.gizmoHandler?.eventHandler) {
      const handler = this.gizmoHandler.eventHandler;
      handler.on('gizmo:pointer:up', entity => {
        if (this._findCameraMark(entity) !== -1) {
          this.draw_camera_line();
        }
      });

      handler.on('gizmo:nodes:attach', entity => {
        const index = this._findCameraMark(entity);
        if (index !== -1) {
          this.app.events.fire('routeFly:cameraMarkSelected', {
            cameraMarkIndex: index,
            entity
          });
        }
      });
    }
  }

  update() {
    if (this.linePoints.length > 0) {
      this.app.drawLines(this.linePoints, this.lineColor);
    }
  }

  /** Start flying through the camera path */
  fly(speed = 5, captureScreenshots = false, recordVideo = false, fps = 30, autoDownload = true) {
    if (this.isFlying) this.stopFly();

    this.gizmoHandler?._ignorePicker = true;
    this.gizmoHandler?.clear();

    const cameraData = this.camera_marks.map(mark => ({
      position: mark.entity.getPosition(),
      rotation: mark.entity.getRotation().clone(),
      fillCountFactor: mark.fillCountFactor || 1
    }));

    const positions = eQ(cameraData.map(d => d.position), cameraData.map(d => d.fillCountFactor * speed), this.loop);
    const rotations = this.quaternionCurveInterpolation(
      cameraData.map(d => d.rotation),
      cameraData.map(d => d.fillCountFactor * speed),
      this.loop
    );

    this.clean_line();
    this._disableAllMarks();

    // init recording/screenshot
    if ((captureScreenshots || recordVideo) && !this.screenshotScript) {
      this.screenshotScript = new VideoCapture(this.app, this.camera, this.canvas.width, this.canvas.height);
      this.screenshotScript.init();
    }

    const finalize = () => {
      let frameIndex = 0;
      const flyStep = () => {
        if (frameIndex < positions.length) {
          this.camera.setPosition(positions[frameIndex]);
          this.camera.setRotation(rotations[frameIndex]);

          if (this.screenshotScript) {
            if (recordVideo && this.screenshotScript.isRecording) {
              this.screenshotScript.captureVideoFrame(frameIndex);
            } else if (captureScreenshots) {
              this.screenshotScript.capture(`screenshot_${frameIndex}`);
            }
          }
          frameIndex++;
        } else {
          this._finishFly(recordVideo, autoDownload);
        }
      };

      this.currentFlyFunction = flyStep;
      this.app.on('update', flyStep);
    };

    if (recordVideo) {
      this.screenshotScript.initVideoRecording(fps)
        .then(success => {
          if (!success) {
            console.error('Video init failed, fallback to screenshot');
            recordVideo = false;
            captureScreenshots = true;
          }
          this.isFlying = true;
          this.flyRecordVideo = recordVideo;
          this.flyScreenshotScript = this.screenshotScript;
          finalize();
        })
        .catch(err => {
          console.error('Recording init error:', err);
          recordVideo = false;
          captureScreenshots = true;
          finalize();
        });
    } else {
      this.isFlying = true;
      this.flyRecordVideo = false;
      this.flyScreenshotScript = this.screenshotScript;
      finalize();
    }
  }

  _finishFly(recorded, autoDownload) {
    if (this.currentFlyFunction) {
      this.app.off('update', this.currentFlyFunction);
      this.currentFlyFunction = null;
    }

    if (recorded && this.flyScreenshotScript?.isRecording) {
      this.flyScreenshotScript.finishVideoRecording(`route_fly_video_${Date.now()}`, autoDownload)
        .then(data => {
          if (data?.arrayBuffer) {
            this.flyScreenshotScript.downloadVideo(data.arrayBuffer, 'my_custom_video');
          }
        })
        .catch(err => {
          console.error('Recording finalization failed:', err);
        });
    }

    this.draw_camera_line();
    this._enableAllMarks();

    this.isFlying = false;
    this.flyRecordVideo = false;
    this.flyScreenshotScript = null;
    if (this.gizmoHandler) this.gizmoHandler._ignorePicker = false;
  }

  stopFly() {
    if (!this.isFlying) return console.log('No flight action in progress');
    console.log('Stopping flight...');
    this._finishFly(false, false);
  }

  _findCameraMark(entity) {
    return this.camera_marks.findIndex(mark => mark.entity === entity);
  }

  _disableAllMarks() {
    this.camera_marks.forEach(mark => (mark.entity.enabled = false));
  }

  _enableAllMarks() {
    this.camera_marks.forEach(mark => (mark.entity.enabled = true));
  }

  // ... 省略 getRoute、saveRoute、loadRoute、add/removeCameraMark 等，可类比进行结构清洗
}
