/**
 * 底部状态栏组件
 * 显示当前状态、统计信息和操作反馈
 */
class StatusBar {
    constructor() {
        this.element = this.create();
    }

    create() {
        const bar = document.createElement('div');
        bar.className = 'status-bar';

        // 左侧信息组
        const leftGroup = document.createElement('div');
        leftGroup.className = 'status-left';

        this.layerInfo = document.createElement('span');
        this.layerInfo.textContent = 'Layer: -';

        this.instanceInfo = document.createElement('span');
        this.instanceInfo.textContent = 'Instances: 0';

        this.memoryInfo = document.createElement('span');
        this.memoryInfo.textContent = 'Memory: -';

        leftGroup.appendChild(this.layerInfo);
        leftGroup.appendChild(this.instanceInfo);
        leftGroup.appendChild(this.memoryInfo);

        // 右侧操作信息
        this.actionInfo = document.createElement('span');
        this.actionInfo.className = 'action-info';

        bar.appendChild(leftGroup);
        bar.appendChild(this.actionInfo);

        return bar;
    }

    updateLayerInfo(layerId, layerName) {
        this.layerInfo.textContent = `Layer: ${layerName || layerId || '-'}`;
    }

    updateInstanceCount(count) {
        this.instanceInfo.textContent = `Instances: ${count}`;
    }

    updateMemoryUsage(bytes) {
        const mb = (bytes / (1024 * 1024)).toFixed(1);
        this.memoryInfo.textContent = `Memory: ${mb}MB`;
    }

    showAction(message, type = 'info') {
        this.actionInfo.textContent = message;
        this.actionInfo.className = `action-info action-${type}`;
        this.actionInfo.style.opacity = '1';

        // 自动淡出
        clearTimeout(this.fadeTimeout);
        this.fadeTimeout = setTimeout(() => {
            this.actionInfo.style.opacity = '0';
        }, 3000);
    }

    clearAction() {
        clearTimeout(this.fadeTimeout);
        this.actionInfo.textContent = '';
        this.actionInfo.style.opacity = '0';
    }
}

export default StatusBar;
