// eslint-disable-next-line import/no-cycle
import MaterialPluginBase from './MaterialPluginBase';

export const IncludesShadersStore = {};

class EnhancedShaderPlugin extends MaterialPluginBase {
  constructor(app, material, name, priority, defines) {
    super(app, material, name, priority, defines);
    // this.onEnabledChangedObservable = new $A();
    this._isEnabled = false;
    this._observer = null;

    const scene = app.getScene();
    let isEnabledForDefines = this.isEnabledForDefines();

    this._observer = scene.onBeforeRenderObservable.add(() => {
      const currentIsEnabledForDefines = this.isEnabledForDefines();
      if (currentIsEnabledForDefines !== isEnabledForDefines) {
        isEnabledForDefines = currentIsEnabledForDefines;
        this.onEnabledChangedObservable.notifyObservers();
        // this.markAllDefinesAsDirty();
        this.prepareDefines(this._material.defines);
      }
    });
  }

  get isEnabled() {
    return this._isEnabled;
  }

  set isEnabled(value) {
    this._isEnabled = value;
    this._enable(value);
  }

  isEnabledForDefines() {
    return this.isEnabled;
  }

  dispose(forceDisposeEffect) {
    const scene = this._material.getScene();
    scene.onBeforeRenderObservable.remove(this._observer);
    super.dispose(forceDisposeEffect);
  }

  processCustomCode(customCode) {
    // eslint-disable-next-line no-restricted-syntax, guard-for-in
    for (const key in customCode) {
      while (true) {
        const match = EnhancedShaderPlugin.regexShaderInclude.exec(customCode[key]);
        if (!match) break;

        const includeName = match[1];
        // todo need it ?
        // const includeShader = Rt.IncludesShadersStore[includeName];
        const includeShader = IncludesShadersStore[includeName];

        if (includeShader) {
          // eslint-disable-next-line no-param-reassign
          customCode[key] = customCode[key].replace(match[0], includeShader);
        } else {
          break;
        }
      }
    }

    return customCode;
  }
}

EnhancedShaderPlugin.regexShaderInclude = /#include\s*<(.+)>(\((.*)\))*(\[(.*)\])*/g;

export default EnhancedShaderPlugin;
