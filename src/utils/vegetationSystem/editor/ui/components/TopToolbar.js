/**
 * 顶部工具栏组件
 * 包含模式切换、图层选择、撤销/重做等功能
 */
class TopToolbar {
    constructor(options) {
        this.interactionManager = options.interactionManager;
        this.onModeChange = options.onModeChange;

        this.element = this.create();
    }

    create() {
        const toolbar = document.createElement('div');
        toolbar.className = 'veg-toolbar';

        // 模式按钮组
        const modeSection = this.createModeSection();

        // 图层选择
        const layerSection = this.createLayerSection();

        // 历史控制
        const historySection = this.createHistorySection();

        // 设置按钮
        const settingsBtn = this.createSettingsButton();

        toolbar.appendChild(modeSection);
        toolbar.appendChild(layerSection);
        toolbar.appendChild(historySection);
        toolbar.appendChild(settingsBtn);

        return toolbar;
    }

    createModeSection() {
        const section = document.createElement('div');
        section.className = 'toolbar-section mode-section';

        const label = document.createElement('span');
        label.className = 'section-label';
        label.textContent = 'Mode:';
        section.appendChild(label);

        const modes = [
            { id: 'paint', label: 'Paint', key: 'Q' },
            { id: 'erase', label: 'Erase', key: 'W' },
            { id: 'single', label: 'Single', key: 'E' },
            { id: 'replace', label: 'Replace', key: 'R' }
        ];

        const buttonGroup = document.createElement('div');
        buttonGroup.className = 'mode-buttons';

        modes.forEach(mode => {
            const btn = document.createElement('button');
            btn.className = 'mode-btn';
            btn.dataset.mode = mode.id;
            btn.innerHTML = `
        ${mode.label}
        <span class="shortcut">${mode.key}</span>
      `;

            btn.onclick = () => this.setMode(mode.id);
            buttonGroup.appendChild(btn);
        });

        section.appendChild(buttonGroup);
        return section;
    }

    createLayerSection() {
        const section = document.createElement('div');
        section.className = 'toolbar-section layer-section';

        const label = document.createElement('span');
        label.className = 'section-label';
        label.textContent = 'Layer:';

        this.layerSelect = document.createElement('select');
        this.layerSelect.className = 'layer-select';
        this.layerSelect.onchange = (e) => {
            this.interactionManager.setActiveLayer(e.target.value);
        };

        // 初始化图层列表
        this.updateLayerOptions();

        section.appendChild(label);
        section.appendChild(this.layerSelect);

        return section;
    }

    createHistorySection() {
        const section = document.createElement('div');
        section.className = 'toolbar-section history-section';

        // 撤销按钮
        const undoBtn = document.createElement('button');
        undoBtn.className = 'toolbar-btn';
        undoBtn.title = 'Undo (Ctrl+Z)';
        undoBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 16 16">
        <path d="M8 2L2 8l6 6V9h6V7H8z" fill="currentColor"/>
      </svg>
    `;
        undoBtn.onclick = () => this.undo();

        // 重做按钮
        const redoBtn = document.createElement('button');
        redoBtn.className = 'toolbar-btn';
        redoBtn.title = 'Redo (Ctrl+Shift+Z)';
        redoBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 16 16">
        <path d="M8 2l6 6-6 6V9H2V7h6z" fill="currentColor"/>
      </svg>
    `;
        redoBtn.onclick = () => this.redo();

        section.appendChild(undoBtn);
        section.appendChild(redoBtn);

        this.undoBtn = undoBtn;
        this.redoBtn = redoBtn;

        return section;
    }

    createSettingsButton() {
        const btn = document.createElement('button');
        btn.className = 'toolbar-btn settings-btn';
        btn.title = 'Settings';
        btn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 16 16">
        <circle cx="8" cy="8" r="2" fill="none" stroke="currentColor" stroke-width="1.5"/>
        <path d="M8 1v2M8 13v2M15 8h-2M3 8H1M13 3l-1.5 1.5M4.5 11.5L3 13M13 13l-1.5-1.5M4.5 4.5L3 3" stroke="currentColor" stroke-width="1.5"/>
      </svg>
    `;
        btn.onclick = () => this.openSettings();

        return btn;
    }

    // 方法
    setMode(mode) {
        this.interactionManager.setMode(mode);
        this.updateModeButtons(mode);
        if (this.onModeChange) {
            this.onModeChange(mode);
        }
    }

    updateModeButtons(activeMode) {
        const buttons = this.element.querySelectorAll('.mode-btn');
        buttons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === activeMode);
        });
    }

    updateLayerOptions() {
        // 清空现有选项
        this.layerSelect.innerHTML = '';

        // 从系统获取图层列表
        const system = this.interactionManager.vegetationSystem;
        if (system?.layerStates) {
            system.layerStates.forEach((layer, layerId) => {
                const option = document.createElement('option');
                option.value = layerId;
                const instanceCount = layer.instanceReferences?.size || 0;
                option.textContent = `${layer.name || layerId} (${instanceCount})`;
                this.layerSelect.appendChild(option);
            });
        }

        // 设置当前选中
        const activeLayer = this.interactionManager.getActiveLayer();
        if (activeLayer) {
            this.layerSelect.value = activeLayer;
        }
    }

    undo() {
        // TODO: 实现撤销功能
        console.log('[Toolbar] Undo');
    }

    redo() {
        // TODO: 实现重做功能
        console.log('[Toolbar] Redo');
    }

    openSettings() {
        // TODO: 打开设置面板
        console.log('[Toolbar] Open settings');
    }
}

export default TopToolbar;
