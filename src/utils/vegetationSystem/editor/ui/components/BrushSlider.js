/**
 * 滑块组件
 * 用于笔刷参数调整
 */
class BrushSlider {
    constructor(config) {
        this.label = config.label;
        this.min = config.min;
        this.max = config.max;
        this.value = config.value;
        this.step = config.step || 0.01;
        this.unit = config.unit || '';
        this.onChange = config.onChange;

        this.element = this.create();
    }

    create() {
        const container = document.createElement('div');
        container.className = 'brush-slider';

        // 标签
        const label = document.createElement('label');
        label.className = 'slider-label';
        label.textContent = this.label;

        // 滑块容器
        const sliderContainer = document.createElement('div');
        sliderContainer.className = 'slider-container';

        // 滑块
        const slider = document.createElement('input');
        slider.type = 'range';
        slider.className = 'slider-input';
        slider.min = this.min;
        slider.max = this.max;
        slider.step = this.step;
        slider.value = this.value;

        // 数值显示
        const valueDisplay = document.createElement('span');
        valueDisplay.className = 'slider-value';
        valueDisplay.textContent = this.formatValue(this.value);

        // 数值输入框
        const valueInput = document.createElement('input');
        valueInput.type = 'number';
        valueInput.className = 'value-input';
        valueInput.min = this.min;
        valueInput.max = this.max;
        valueInput.step = this.step;
        valueInput.value = this.value;

        // 滑块事件
        slider.oninput = (e) => {
            const val = parseFloat(e.target.value);
            this.updateValue(val);
            valueDisplay.textContent = this.formatValue(val);
            valueInput.value = val;

            if (this.onChange) {
                this.onChange(val);
            }
        };

        // 输入框事件
        valueInput.onchange = (e) => {
            let val = parseFloat(e.target.value);

            // 限制范围
            val = Math.max(this.min, Math.min(this.max, val));

            this.updateValue(val);
            slider.value = val;
            valueDisplay.textContent = this.formatValue(val);
            e.target.value = val;

            if (this.onChange) {
                this.onChange(val);
            }
        };

        sliderContainer.appendChild(slider);
        sliderContainer.appendChild(valueDisplay);

        container.appendChild(label);
        container.appendChild(sliderContainer);
        container.appendChild(valueInput);

        this.slider = slider;
        this.valueDisplay = valueDisplay;
        this.valueInput = valueInput;

        return container;
    }

    formatValue(val) {
        const decimals = this.step < 0.1 ? 2 : (this.step < 1 ? 1 : 0);
        return val.toFixed(decimals) + (this.unit ? this.unit : '');
    }

    updateValue(val) {
        this.value = val;
    }

    setValue(val) {
        this.value = val;
        if (this.slider) {
            this.slider.value = val;
        }
        if (this.valueDisplay) {
            this.valueDisplay.textContent = this.formatValue(val);
        }
        if (this.valueInput) {
            this.valueInput.value = val;
        }
    }

    getValue() {
        return this.value;
    }
}

export default BrushSlider;
