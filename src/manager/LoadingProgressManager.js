
/**loading progress manager
 * @description
 * @设计思路
 * 模型下载和纹理下载进度7:3
 * 记录当前正在parse的文件，并且进行加载纹理的模型
 * 计算当前纹理相对下载进度，并计算纹理在这些模型在整个下载进程中的进度的占比
 * 把模型下载进度和纹理相对下载进度进行相加
 * 
 */


export default class LoadingProgressManager {
    constructor(app) {
        this.app = app;
        // 记录每个模型加载的进度
        this.progressMap = new Map();
        // 记录每个模型对应的大小
        this.sizeMap = new Map();
        // 记录每个模型已经加载的size
        this.loadedSizeMap = new Map();
        // 记录正在加载中的模型
        this.loadingSet = new Set();
        // 记录已经加载完成的model
        this.onLoadSet = new Set();
        // 已经完成加载的模型进度
        this.loadedProgress = 0;
        // 加载总进度
        this.progress = 0;
        // 记录加载的模型的总大小
        this.totalSize = 0;
        // 已经初始化的模型的数量
        this.initModelCount = 0;
        // 正在解析的模型，并准备加载纹理
        this.onParser =[];
        // 记录每一次解析模型下载纹理导致的加载文件的数量变更，代表着正在下载纹理的模型的个数
        this.fileNumberStack = [];
        // 已经加载的文件的个数
        this.itemLoaded = 0;
        // 记录上一次的totalCount
        this.lastItemTotal = 0;
        // 已经计算过的纹理数量
        this.calFileCount = 0;
        this.urlSet = new Set();
    }

    handleLoaditem(url, itemLoaded, itemTotal) {
        if (itemLoaded === itemTotal ) {
            this.app.events.emitSceneLoadingEvent(1);
        } else {
            this.itemLoaded = itemLoaded;

            // 解析文件导致的数量改变
            if (this.lastItemTotal !== itemTotal  && this.onParser.length) {
                const index = this.fileNumberStack.length - 1;
                // 解析完成模型且无纹理 或  解析模型延迟建在纹理
                if ((this.lastItemTotal == itemTotal - 1 && index >= 0) || this.fileNumberStack.length === this.onParser.length) {
                    this.fileNumberStack[index] = itemTotal;
                // 模型加载纹理
                } else if (this.onParser.length > this.fileNumberStack.length) {
                    this.fileNumberStack.push(itemTotal);
                }
                this.lastItemTotal = itemTotal;
            }
            this.calApproximateProgress();
        }


    }

    setModelSize(url, size) {
        this.sizeMap.set(url,size);

        const totalCount = this.urlSet.size;
        const initCount = this.sizeMap.size;
        // 估算totalSize
        let totalSize = 0;
        for (const [, value] of this.sizeMap) {
            totalSize += value;
        }
        if (initCount < totalCount) {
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

        // 下载完成，进入加载纹理阶段
        if (loaded === size) {
            this.loadingSet.delete(url);
            this.onParser.push(url);
        }

        this.calApproximateProgress();
    }

    // 计算近似的progress
    calApproximateProgress() {
        // 还未初始化
        if (!this.app.events) {
            return;
        }
        
        let loadingProgress = 0;
        for (const url of this.loadingSet) {
            loadingProgress += this.progressMap.get(url);
        }

        let relativeOnTexP = 0;
        if (this.fileNumberStack.length) {
            const texProgress = (this.itemLoaded - this.calFileCount) / ( this.fileNumberStack[this.fileNumberStack.length - 1]  - this.calFileCount);
            if (texProgress < 0) {
                console.warn('progress error', texProgress)
            }
            let onTexP = 0;
            for (let i = 0; i < this.fileNumberStack.length; i++) {
                const url = this.onParser[i];
                const  p = this.progressMap.get(url) || 0;
                onTexP += p;
                loadingProgress += p;
            }
            // 当前模型纹理的下载进度在整个下载进度中的相对进度
             relativeOnTexP = onTexP * 0.3 * texProgress;
        }

        for (let i = this.fileNumberStack.length; i < this.onParser.length; i++) {
            const p = this.progressMap.get(this.onParser[i]) || 0;
            loadingProgress += p;
        }

        let newProgress = loadingProgress * 0.7 + relativeOnTexP + this.loadedProgress;
        this.newProgress = newProgress;
        this.progress = Math.min( Math.max(newProgress, this.progress) * 0.99, 0.99);
        this.app.events.emitSceneLoadingEvent(this.progress);
    }

    // 模型加载完毕回调,在onload执行
    onModelLoaded(url) {
        this.loadedProgress += this.progressMap.get(url);
        this.onLoadSet.add(url);
        // 数量相等，表示每个文件解析都加载纹理导致文件总数改变，表明文件数量对应某个文件
        if (this.fileNumberStack.length == this.onParser.length) {
            this.fileNumberStack.shift();
        }
        const index = this.onParser.indexOf(url);
        if (index > -1) {
            this.onParser.splice(index, 1);
        }
        // 当前已经加载文件是已经完成加载文件的纹理和模型
        this.calFileCount = this.itemLoaded;
        this.calApproximateProgress();
    }

    // 记录模型的url
    recordModelUrl(url) {
        this.urlSet.add(url);
    }

    reset() {
        console.log('reset')
        this.progressMap.clear();
        this.sizeMap.clear();
        this.loadedSizeMap.clear();
        this.loadingSet.clear();
        this.onLoadSet.clear();
        this.onParser.length;
        this.fileNumberStack.length = 0;
        this.urlSet.clear();
    }
}