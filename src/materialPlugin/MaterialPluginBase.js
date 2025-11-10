// eslint-disable-next-line import/no-cycle
import { MaterialPluginManager } from '../manager';
import { MathTool, ObjectUtils } from '../utils';

export default class MaterialPluginBase {
  static type = 'MaterialPlugin';

  /**
   * 创建一个新的材质插件
   *
   * @param app程序
   * @param material插件的父材质
   * @param name插件的名称
   * @param priority插件的优先级
   * @param 定义插件使用的定义列表。属性的值是此属性的默认值
   * @param addToPluginList为true，将插件添加到由材质的材质插件管理器管理的插件列表中(默认为true)
   * @param app
   * @param material
   * @param name
   * @param priority
   * @param defines
   * @param addToPluginList
   * @param enable - true启用插件(这是方便的，如果插件不处理属性切换其当前激活)
   * @param resolveIncludes表示插件代码中的任何#include指令都必须被相应的代码替换(默认值:false)
   * @param resolveIncludes
   */
  constructor(
    app,
    material,
    name,
    priority = 999,
    defines = {},
    addToPluginList = true,
    enable = false,
    resolveIncludes = false
  ) {
    this._material = material;
    this.name = name;
    /**
     * 定义插件的优先级。较低的数字先运行。
     */
    this.priority = priority;
    this.resolveIncludes = resolveIncludes;
    this.boundDisposeHandler = this.dispose.bind(this);

    if (!material._pluginManager) {
      material._pluginManager = new MaterialPluginManager(
        material,
        app.renderer,
        app.scene,
        app.activeCamera
      );
    }

    material.addEventListener(`dispose`, this.boundDisposeHandler);

    this._defines = {
      ...defines
    };
    const { _pluginManager } = material;
    if (addToPluginList) {
      _pluginManager._addPlugin(this);
    }
    if (enable) {
      this._enable(true);
    }

    this._counter = MaterialPluginManager._MaterialPluginCounter++;
    this._number = Math.floor(Math.random() * 2 ** 4);
    this._hash = ObjectUtils.utilsCreateHash(4);
    // 是否申明添加hash
    this._needAddHash = false;

    this.animationManager = app.animationManager;

    this._isEnabled = false;
    let { _isEnabled } = this;
    this.animationKey = `${
      this.constructor.type
    }_Update_${MathTool.generateUUID().toLocaleUpperCase()}`;
    this.animationManager.regist(this.animationKey, () => {
      this.animationLoop();
      if (this.isEnabled !== _isEnabled) {
        _isEnabled = this.isEnabled;
        this.onEnabledChangedObservable();
        // markAllDefinesAsDirty
        this.prepareDefines(this._material.defines);
        this._material.dispose();
        this._material.needsUpdate = true;
      }
    });
  }

  dispose() {
    if (!this?._material?._pluginManager?._activePlugins.length) {
      this._material._pluginManager = undefined;
      this.animationManager.unload(this.animationKey);
      this.animationManager = undefined;
      this._material.removeEventListener(`dispose`, this.boundDisposeHandler);
    }
  }

  onEnabledChangedObservable() {}

  animationLoop() {}

  get scene() {
    return this._material._pluginManager._scene;
  }

  get camera() {
    return this._material._pluginManager._camera;
  }

  get renderer() {
    return this._material._pluginManager._renderer;
  }

  get isEnabled() {
    return this._isEnabled;
  }

  set isEnabled(value) {
    this._isEnabled = value;
    this._enable(value);
  }

  _enable(enable) {
    if (enable) {
      this._material._pluginManager._activatePlugin(this);
    }
  }

  /**
   * 收集所有定义。
   *
   * @param defines
   * @param定义要追加的对象。
   */
  collectDefines(defines) {
    if (!this._defines) {
      return;
    }
    Object.assign(defines, this._defines);
  }

  prepareDefines() {}

  getUniforms() {
    return null;
  }

  getCustomCode() {
    return null;
  }
}
