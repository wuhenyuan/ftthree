import BrushSlider from './BrushSlider.js';
import PresetWeightEditor from './PresetWeightEditor.js';

/**
 * 左侧控制面板组件
 * 包含工具模式选择、笔刷参数、Preset管理等
 */
class LeftPanel {
    constructor(options) {
        this.interactionManager = options.interactionManager;
        this.onBrushUpdate = options.onBrushUpdate;
        this.onPresetChange = options.onPresetChange;

        this.element = this.create();
        this.brushSliders = {};
    }

    create() {
        const panel = document.createElement('div');
        panel.className = 'left-panel';

        // 笔刷参数部分
        const brushSection = this.createBrushSection();

        // 变换设置部分
        const transformSection = this.createTransformSection();

        // Preset 管理部分
        const presetSection = this.createPresetSection();

        panel.appendChild(brushSection);
        panel.appendChild(transformSection);
        panel.appendChild(presetSection);

        return panel;
    }

    createBrushSection() {
        const section = document.createElement('div');
        section.className = 'panel-section brush-section';

        const header = document.createElement('h3');
        header.textContent = 'Brush Settings';
        section.appendChild(header);

        // 获取当前笔刷设置
        const settings = this.interactionManager.getBrushSettings();

        // 半径滑块
        this.brushSliders.radius = new BrushSlider({
            label: 'Radius',
            min: 0.5,
            max: 50,
            value: settings.radius || 5,
            step: 0.5,
            unit: 'm',
            onChange: (val) => {
                this.interactionManager.setBrushSettings({ radius: val });
                if (this.onBrushUpdate) {
                    this.onBrushUpdate(this.interactionManager.getBrushSettings());
                }
            }
        });

        // 密度滑块
        this.brushSliders.density = new BrushSlider({
            label: 'Density',
            min: 0.01,
            max: 2.0,
            value: settings.density || 0.5,
            step: 0.01,
            unit: '',
            onChange: (val) => {
                this.interactionManager.setBrushSettings({ density: val });
                if (this.onBrushUpdate) {
                    this.onBrushUpdate(this.interactionManager.getBrushSettings());
                }
            }
        });

        // 间距滑块
        this.brushSliders.spacing = new BrushSlider({
            label: 'Spacing',
            min: 0.01,
            max: 1.0,
            value: settings.spacing || 0.5,
            step: 0.01,
            unit: '',
            onChange: (val) => {
                this.interactionManager.setBrushSettings({ spacing: val });
                if (this.onBrushUpdate) {
                    this.onBrushUpdate(this.interactionManager.getBrushSettings());
                }
            }
        });

        // 抖动滑块
        this.brushSliders.jitter = new BrushSlider({
            label: 'Jitter',
            min: 0,
            max: 1.0,
            value: settings.jitter || 0.2,
            step: 0.05,
            unit: '',
            onChange: (val) => {
                this.interactionManager.setBrushSettings({ jitter: val });
                if (this.onBrushUpdate) {
                    this.onBrushUpdate(this.interactionManager.getBrushSettings());
                }
            }
        });

        // 添加所有滑块到面板
        Object.values(this.brushSliders).forEach(slider => {
            section.appendChild(slider.element);
        });

        return section;
    }

    createTransformSection() {
        const section = document.createElement('div');
        section.className = 'panel-section transform-section';

        const header = document.createElement('h3');
        header.textContent = 'Transform Settings';
        section.appendChild(header);

        const settings = this.interactionManager.getBrushSettings();

        // 随机旋转复选框
        const rotationCheckbox = this.createCheckbox({
            label: 'Random Rotation',
            checked: settings.randomRotation !== false,
            onChange: (checked) => {
                this.interactionManager.setBrushSettings({ randomRotation: checked });
            }
        });

        // 法线对齐复选框
        const alignCheckbox = this.createCheckbox({
            label: 'Align to Normal',
            checked: settings.alignToNormal || false,
            onChange: (checked) => {
                this.interactionManager.setBrushSettings({ alignToNormal: checked });
            }
        });

        section.appendChild(rotationCheckbox);
        section.appendChild(alignCheckbox);

        // 缩放范围
        const scaleHeader = document.createElement('div');
        scaleHeader.className = 'subsection-header';
        scaleHeader.textContent = 'Scale Range';
        section.appendChild(scaleHeader);

        const scaleRange = settings.randomScale || [0.8, 1.2];

        // 最小缩放
        const scaleMin = new BrushSlider({
            label: 'Min',
            min: 0.1,
            max: 2.0,
            value: scaleRange[0],
            step: 0.1,
            unit: '',
            onChange: (val) => {
                const range = this.interactionManager.getBrushSettings().randomScale || [0.8, 1.2];
                this.interactionManager.setBrushSettings({ randomScale: [val, range[1]] });
            }
        });

        // 最大缩放
        const scaleMax = new BrushSlider({
            label: 'Max',
            min: 0.1,
            max: 2.0,
            value: scaleRange[1],
            step: 0.1,
            unit: '',
            onChange: (val) => {
                const range = this.interactionManager.getBrushSettings().randomScale || [0.8, 1.2];
                this.interactionManager.setBrushSettings({ randomScale: [range[0], val] });
            }
        });

        section.appendChild(scaleMin.element);
        section.appendChild(scaleMax.element);

        return section;
    }

    createPresetSection() {
        const section = document.createElement('div');
        section.className = 'panel-section preset-section';

        const header = document.createElement('h3');
        header.textContent = 'Preset Manager';
        section.appendChild(header);

        // 获取当前图层的 presets
        const activeLayer = this.interactionManager.getActiveLayer();
        const system = this.interactionManager.vegetationSystem;
        const layer = system?.layerStates?.get(activeLayer);

        if (layer?.config?.presets) {
            const presets = layer.config.presets;
            const weights = layer.config.presetWeights || presets.map(() => 1 / presets.length);

            // 创建权重编辑器
            this.presetEditor = new PresetWeightEditor({
                presets: presets,
                weights: weights,
                onChange: (newWeights) => {
                    // 更新权重
                    if (layer.config) {
                        layer.config.presetWeights = newWeights;
                    }
                    if (this.onPresetChange) {
                        this.onPresetChange({ presets, weights: newWeights });
                    }
                }
            });

            section.appendChild(this.presetEditor.element);
        } else {
            const emptyMsg = document.createElement('div');
            emptyMsg.className = 'empty-message';
            emptyMsg.textContent = 'No presets available';
            section.appendChild(emptyMsg);
        }

        // 操作按钮
        const buttonRow = document.createElement('div');
        buttonRow.className = 'button-row';

        const addBtn = document.createElement('button');
        addBtn.className = 'panel-btn';
        addBtn.textContent = '+ Add Preset';
        addBtn.onclick = () => this.addPreset();

        const saveBtn = document.createElement('button');
        saveBtn.className = 'panel-btn';
        saveBtn.textContent = 'Save Preset';
        saveBtn.onclick = () => this.savePreset();

        buttonRow.appendChild(addBtn);
        buttonRow.appendChild(saveBtn);
        section.appendChild(buttonRow);

        return section;
    }

    createCheckbox(options) {
        const container = document.createElement('div');
        container.className = 'checkbox-container';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = options.checked;
        checkbox.id = `checkbox-${Math.random().toString(36).substr(2, 9)}`;
        checkbox.onchange = (e) => {
            if (options.onChange) {
                options.onChange(e.target.checked);
            }
        };

        const label = document.createElement('label');
        label.htmlFor = checkbox.id;
        label.textContent = options.label;

        container.appendChild(checkbox);
        container.appendChild(label);

        return container;
    }

    // 方法
    updateBrushSettings(settings) {
        if (settings.radius !== undefined) {
            this.brushSliders.radius?.setValue(settings.radius);
        }
        if (settings.density !== undefined) {
            this.brushSliders.density?.setValue(settings.density);
        }
        if (settings.spacing !== undefined) {
            this.brushSliders.spacing?.setValue(settings.spacing);
        }
        if (settings.jitter !== undefined) {
            this.brushSliders.jitter?.setValue(settings.jitter);
        }
    }

    addPreset() {
        // TODO: 实现添加 preset 功能
        console.log('[LeftPanel] Add preset');
    }

    savePreset() {
        // TODO: 实现保存 preset 配置
        console.log('[LeftPanel] Save preset');
    }
}

export default LeftPanel;
