import { _sceneLoadingEvent } from '../events';
//
export default class SceneModelSwitcher {
  constructor(owner) {
    this.owner = owner;
  }

  load(models, loading) {
    console.time();

    // 重置进度值
    this.owner.app.events.sceneLoadingProgress = 0;

    this.owner.app.currentCount = 0;
    this.owner.app.count = models.length;

    this.owner.app.loader.progressManager.progress = 0;
    this.owner.app.loader.progressManager.loadedProgress = 0;
    this.owner.app.loader.progressManager.reset();

    
    const SceneModelSwitcherLoading = res => {
      // console.log(res);
      if (loading) loading(res);
      if (res.progress === 1) {
        this.owner.app.off(_sceneLoadingEvent.type, 'SceneModelSwitcher');
      }
    };

    this.owner.app.on(_sceneLoadingEvent.type, SceneModelSwitcherLoading, 'SceneModelSwitcher');
    // 更新工业治具instance2
    if (models.find(el => el.type === "industrialGroup")) {
      this.owner.app.onUpdateInstance2();
    }

    return new Promise((resolve, reject) => {
      if (!models || models.length === 0) {
        resolve([]);
        return;
      }
      const complete = obj => {
        this.owner.app.currentCount++;
        if (this.owner.app.currentCount === this.owner.app.count) {
          console.timeEnd();
          resolve(obj);
        }
      };

      models.forEach(el => {
        if (el.type === `dxfModel` || el.type === `humanModel`) {
          this.owner.app.currentCount++;
          return;
        }
        el.complete = complete;
        this.owner.app.create(el);
      });
    });
  }
}
