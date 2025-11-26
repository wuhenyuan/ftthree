/**
 * Preset 权重编辑器组件
 * 可视化编辑和调整每个 preset 的生成权重
 */
class PresetWeightEditor {
    constructor(options) {
        this.presets = options.presets || [];
        this.weights = options.weights || [];
        this.onChange = options.onChange;

        // 确保权重数组长度匹配
        if (this.weights.length !== this.presets.length) {
            this.weights = this.presets.map(() => 1 / this.presets.length);
        }

        this.element = this.create();
    }

    create() {
        const container = document.createElement('div');
        container.className = 'preset-weight-editor';

        this.itemElements = [];

        this.presets.forEach((preset, index) => {
            const item = this.createWeightItem(preset, this.weights[index], index);
            container.appendChild(item);
            this.itemElements.push(item);
        });

        return container;
    }

    createWeightItem(preset, weight, index) {
        const item = document.createElement('div');
        item.className = 'preset-item';

        // 图标 + 名称
        const labelContainer = document.createElement('div');
        labelContainer.className = 'preset-label';

        const icon = document.createElement('span');
        icon.className = 'preset-icon';
        icon.textContent = '🌲'; // 默认图标

        const label = document.createElement('span');
        label.className = 'preset-name';
        label.textContent = preset;

        labelContainer.appendChild(icon);
        labelContainer.appendChild(label);

        // 权重条容器
        const barContainer = document.createElement('div');
        barContainer.className = 'weight-bar-container';

        // 权重条（可视化）
        const bar = document.createElement('div');
        bar.className = 'weight-bar';
        bar.style.width = `${weight * 100}%`;

        barContainer.appendChild(bar);

        // 权重滑块
        const sliderContainer = document.createElement('div');
        sliderContainer.className = 'weight-slider-container';

        const slider = document.createElement('input');
        slider.type = 'range';
        slider.className = 'weight-slider';
        slider.min = 0;
        slider.max = 1;
        slider.step = 0.01;
        slider.value = weight;

        // 百分比显示
        const percentage = document.createElement('span');
        percentage.className = 'weight-percentage';
        percentage.textContent = `${(weight * 100).toFixed(0)}%`;

        slider.oninput = (e) => {
            const val = parseFloat(e.target.value);
            this.updateWeight(index, val);
            bar.style.width = `${val * 100}%`;
            percentage.textContent = `${(val * 100).toFixed(0)}%`;
        };

        slider.onchange = () => {
            // 归一化权重
            this.normalizeWeights();
            this.updateDisplay();
            if (this.onChange) {
                this.onChange(this.weights);
            }
        };

        sliderContainer.appendChild(slider);
        sliderContainer.appendChild(percentage);

        item.appendChild(labelContainer);
        item.appendChild(barContainer);
        item.appendChild(sliderContainer);

        // 保存引用
        item._bar = bar;
        item._slider = slider;
        item._percentage = percentage;

        return item;
    }

    updateWeight(index, weight) {
        this.weights[index] = weight;
    }

    normalizeWeights() {
        const sum = this.weights.reduce((a, b) => a + b, 0);
        if (sum > 0) {
            this.weights = this.weights.map(w => w / sum);
        } else {
            // 如果总和为0，平均分配
            this.weights = this.weights.map(() => 1 / this.weights.length);
        }
    }

    updateDisplay() {
        this.itemElements.forEach((item, index) => {
            const weight = this.weights[index];
            if (item._bar) {
                item._bar.style.width = `${weight * 100}%`;
            }
            if (item._slider) {
                item._slider.value = weight;
            }
            if (item._percentage) {
                item._percentage.textContent = `${(weight * 100).toFixed(0)}%`;
            }
        });
    }

    setWeights(weights) {
        if (weights.length !== this.presets.length) {
            console.warn('[PresetWeightEditor] Weight array length mismatch');
            return;
        }
        this.weights = [...weights];
        this.updateDisplay();
    }

    getWeights() {
        return [...this.weights];
    }
}

export default PresetWeightEditor;
