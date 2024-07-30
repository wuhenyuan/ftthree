
/**loading progress manager */


export default class LoadingProgressManager {
    constructor(app) {
        this.app = app;
        // 每个模型加载的进度
        this.progressMap = new Map();
        // 每个模型对应的大小
        this.sizeMap = new Map();
        // 每个模型已经加载的size
        this.loadedSizeMap = new Map();
        // 正在加载中的模型
        this.loadingSet = new Set();
        // 已经加载完成的model
        this.onLoadSet = new Set();
        // 正在加载的进度
        this.loadedProgress = 0;
        // 加载的模型的总大小
        this.totalSize = 0;
        // 已经加载的文件数量

        // 正在加载纹理的模型
        this.onLoadingTexture =[];
        // this.fileNumberStack = [];
        // 纹理数量
        this.texCount = [];
        this.itemLoaded = 0;
        this.itemTotal = 1;
        this.progress = 0;
        this.lastItem = 0;
        this.initCount = 0;
        this.lastCount = 0;
    }

    handleLoaditem(url, itemLoaded, itemTotal) {
        // console.log('handleLoadItem',url, itemLoaded, itemTotal)
        if (itemLoaded === itemTotal) {
            this.app.events.emitSceneLoadingEvent(1);
        } else {
            this.itemLoaded = itemLoaded;
            this.itemTotal = itemTotal;
            this.calApproximateProgress();
        }

        if (this.lastCount !== itemTotal) {
            // console.log('handleLoadItem', itemTotal)
            this.texCount.push(itemTotal);
            this.lastCount = itemTotal;

            // console.log('handleLoadItem', [...this.texCount])
        }
    }

    setModelSize(url, size) {
        this.sizeMap.set(url,size);

        const totalCount = this.app.modelCount;
        // this.initCount++;
        // this.initCount = Math.min(this.initCount, totalCount)
        const initCount = this.sizeMap.size;
        console.log('totalCOunt', totalCount)
        // 估算totalSize
        let totalSize = 0;
        for (const [, value] of this.sizeMap) {
            totalSize += value;
        }
        if (initCount != totalCount) {
            const scaleRatio = (totalCount - initCount) / totalCount * Math.E + 1;
            // 取平均大小并且按照加载个数进行一定的缩放
            totalSize = Math.floor(totalSize / initCount * totalCount * scaleRatio);
        } 
        this.totalSize = totalSize;

        
        // 更新当前的progress;
        for (const [url, value] of this.progressMap) {
            const loaded = this.loadedSizeMap.get(url);
            this.progressMap.set(url, loaded / totalSize);
        }

        // 更新已经加载完成模型进度
        let loadedProgress = 0;
        for (const url of  this.onLoadSet) {
            loadedProgress += this.progressMap.get(url);
        }
        this.loadedProgress = loadedProgress;
    }

    onLoadModelProgress(url, loaded, size) {
        this.loadingSet.add(url);
        this.loadedSizeMap.set(url, loaded);
        const progress = loaded / this.totalSize;
        this.progressMap.set(url, progress);
        this.calApproximateProgress();
    }

    // 计算近似的progress
    calApproximateProgress() {
        // 还未初始化
        if (!this.app.events) {
            return;
        }
        
        const MODEL_PROGRESS_PROPORTION = 0.6
        const TEXTURE_MODEL_PROPORTION = 1 - MODEL_PROGRESS_PROPORTION;

        let loadedProgress = this.loadedProgress;

        for (const url of this.loadingSet) {
            loadedProgress += this.progressMap.get(url);
        }
        

        let curModel = [...this.loadingSet][0];
        let maxTextureProgress = this.loadedProgress + this.progressMap.get(curModel) || 0;
        // 近似地认为这是纹理加载的progress，但不能超过模型加载的进度
        const textProgress = this.itemLoaded / this.itemTotal;
        // let loadedTextureProgress = Math.min(this.itemLoaded / this.itemTotal, maxTextureProgress); 
        let loadedTextureProgress = textProgress * maxTextureProgress;
        let newProgress = loadedProgress * MODEL_PROGRESS_PROPORTION + loadedTextureProgress * TEXTURE_MODEL_PROPORTION;
        this.progress =  Math.max(newProgress, this.progress)
        console.log('calApproximateProgress')
        console.log('texProgress', loadedTextureProgress);
        console.log('loadProgress', this.loadedProgress);
        console.log('loadedProgress',loadedProgress);
        console.log('newprogress',newProgress);
        console.log('this.progress',this.progress)

        this.app.events.emitSceneLoadingEvent(this.progress);

    }

    // 模型加载完毕回调
    onModelLoaded(url) {
        this.loadedProgress += this.progressMap.get(url);
        this.onLoadSet.add(url);
        this.loadingSet.delete(url);

        // 更新纹理相关信息
        // this.onLoadingTexture.unshift();
        // const textures = this.texCount.reduce((a,b) => a+b, 0);
        // this.texCount.push(this.itemLoaded - textures)

        // 更新进度
        this.calApproximateProgress();
    }
}