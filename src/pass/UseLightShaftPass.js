var Jv = class extends Si {
    constructor(e, t, a) {
      super(
        e,
        HT,
        [],
        ["lightShaftSampler", "exposureSampler"],
        1,
        null,
        void 0,
        t.getEngine(),
        !1,
        null,
        a
      );
      x(this, "_customLightShaftEffect");
      x(this, "_enabled", !1);
      x(this, "_bloomMaxBrightness", 1);
      x(this, "_bloomTint", re.White());
      x(this, "_bloomScale", 1);
      this._scene = t;
    }
    set enabled(e) {
      this._enabled = e;
    }
    get bloomMaxBrightness() {
      return this._bloomMaxBrightness;
    }
    set bloomMaxBrightness(e) {
      (this._bloomMaxBrightness = e),
        this._enabled && (this.customLightShaftEffect.bloomMaxBrightness = e);
    }
    get bloomTint() {
      return this._bloomTint;
    }
    set bloomTint(e) {
      (this._bloomTint = e),
        this._enabled && (this.customLightShaftEffect.bloomTint = e);
    }
    get bloomScale() {
      return this._bloomScale;
    }
    set bloomScale(e) {
      (this._bloomScale = e),
        this._enabled && (this.customLightShaftEffect.bloomScale = e);
    }
    get customLightShaftEffect() {
      return (
        this._customLightShaftEffect ||
          ((this._customLightShaftEffect = new F0(this._scene)),
          (this._customLightShaftEffect.bloomTint = this.bloomTint),
          (this._customLightShaftEffect.bloomScale = this.bloomScale),
          (this._customLightShaftEffect.bloomMaxBrightness =
            this.bloomMaxBrightness),
          this.onApplyObservable.add((e) => {
            e.setTexture(
              "lightShaftSampler",
              this._customLightShaftEffect.resultTexture
            ),
              e.setTexture(
                "exposureSampler",
                this._scene.genericTextureManager.getExposureTexture()
              );
          })),
        this._customLightShaftEffect
      );
    }
    apply() {
      if (this._enabled) {
        let e = this._engine,
          t = e._currentRenderTarget;
        this.customLightShaftEffect.apply(this.inputTexture.texture),
          e.restoreDefaultFramebuffer(),
          t && e.bindFramebuffer(t);
      }
      return super.apply();
    }
    dispose(e) {
      var t;
      (t = this._customLightShaftEffect) == null || t.dispose(),
        super.dispose(e);
    }
  },