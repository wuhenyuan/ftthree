import VegetationInteractionManager from '../VegetationInteractionManager.js';
import TopToolbar from './components/TopToolbar.js';
import LeftPanel from './components/LeftPanel.js';
import StatusBar from './components/StatusBar.js';
import BrushCursorVisualizer from './components/BrushCursorVisualizer.js';
import KeyboardHandler from './components/KeyboardHandler.js';
import './styles/editor.css';

/**
 * 植被编辑器 UI 主控制器
 * 集成所有UI组件并管理编辑器生命周期
 */
class VegetationEditorUI {
    /**
     * @param {object} options
     * @param {object} options.app - Three.js 应用实例
     * @param {VegetationSystem} options.vegetationSystem - 植被系统实例
     * @param {string} options.containerId - 容器元素ID
     */
    constructor(options) {
        this.app = options.app;
        this.system = options.vegetationSystem;
        this.containerId = options.containerId || 'editor-container';

        // 创建交互管理器
        this.interactionManager = new VegetationInteractionManager(
            this.app,
            this.system
        );

        // 创建UI组件
        this.initializeComponents();

        // 挂载到DOM
        this.mount();

        // 激活编辑器
        this.interactionManager.activate();

        // 绑定事件
        this.bindEvents();
    }

    initializeComponents() {
        // 工具栏
        this.toolbar = new TopToolbar({
            interactionManager: this.interactionManager,
            onModeChange: this.onModeChange.bind(this)
        });

        // 左侧面板
        this.leftPanel = new LeftPanel({
            interactionManager: this.interactionManager,
            onBrushUpdate: this.onBrushUpdate.bind(this),
            onPresetChange: this.onPresetChange.bind(this)
        });

        // 状态栏
        this.statusBar = new StatusBar();

        // 笔刷可视化
        this.brushVisualizer = new BrushCursorVisualizer(
            this.app.scene,
            this.interactionManager.getBrushSettings()
        );

        // 快捷键处理
        this.keyboard = new KeyboardHandler({
            interactionManager: this.interactionManager,
            onKeyAction: this.onKeyAction.bind(this)
        });
    }

    mount() {
        const container = document.getElementById(this.containerId);
        if (!container) {
            throw new Error(`Container #${this.containerId} not found`);
        }

        // 清空容器
        container.innerHTML = '';
        container.className = 'vegetation-editor';

        // 添加工具栏
        container.appendChild(this.toolbar.element);

        // 创建主布局
        const mainLayout = document.createElement('div');
        mainLayout.className = 'editor-main-layout';

        // 左侧面板
        mainLayout.appendChild(this.leftPanel.element);

        // 视口容器
        const viewportContainer = document.createElement('div');
        viewportContainer.className = 'editor-viewport';
        viewportContainer.id = 'editor-viewport';

        // 添加 HUD 覆盖层
        const hud = this.createHUD();
        viewportContainer.appendChild(hud);

        // 渲染器画布
        if (this.app.renderer?.domElement) {
            viewportContainer.appendChild(this.app.renderer.domElement);
        }

        mainLayout.appendChild(viewportContainer);
        container.appendChild(mainLayout);

        // 状态栏
        container.appendChild(this.statusBar.element);
    }

    createHUD() {
        const hud = document.createElement('div');
        hud.className = 'viewport-hud';

        // 统计面板
        const statsPanel = document.createElement('div');
        statsPanel.className = 'stats-panel';
        statsPanel.innerHTML = `
      <div>Layer: <span id="hud-layer">-</span></div>
      <div>Instances: <span id="hud-instances">0</span></div>
      <div>Brush: <span id="hud-brush">0m</span></div>
      <div>Mode: <span id="hud-mode">Paint</span></div>
    `;

        // 性能面板
        const perfPanel = document.createElement('div');
        perfPanel.className = 'performance-panel';
        perfPanel.innerHTML = `
      <div>FPS: <span id="hud-fps">60</span></div>
      <div>Draw: <span id="hud-drawcalls">0</span></div>
    `;

        hud.appendChild(statsPanel);
        hud.appendChild(perfPanel);

        return hud;
    }

    bindEvents() {
        // 监听笔刷更新
        this.interactionManager.on('brushUpdate', (settings) => {
            this.brushVisualizer.updateSettings(settings);
            this.updateHUD();
        });

        // 监听实例变化
        this.system.on('instancesChanged', (data) => {
            this.statusBar.updateInstanceCount(data.count);
            this.updateHUD();
        });

        // 监听模式切换
        this.interactionManager.on('modeChange', (mode) => {
            this.updateHUD();
            this.statusBar.showAction(`Mode: ${mode}`, 'info');
        });
    }

    updateHUD() {
        const layer = this.interactionManager.getActiveLayer();
        const mode = this.interactionManager.getMode();
        const settings = this.interactionManager.getBrushSettings();

        document.getElementById('hud-layer').textContent = layer || '-';
        document.getElementById('hud-mode').textContent = mode;
        document.getElementById('hud-brush').textContent = `${settings.radius.toFixed(1)}m`;

        const layerState = this.system.layerStates?.get(layer);
        if (layerState) {
            const count = layerState.instanceReferences?.size || 0;
            document.getElementById('hud-instances').textContent = count;
        }
    }

    // 事件处理器
    onModeChange(mode) {
        console.log(`[UI] Mode changed to: ${mode}`);
        this.updateHUD();
    }

    onBrushUpdate(settings) {
        console.log(`[UI] Brush updated:`, settings);
        this.brushVisualizer.updateSettings(settings);
    }

    onPresetChange(presets) {
        console.log(`[UI] Presets changed:`, presets);
    }

    onKeyAction(action, data) {
        console.log(`[UI] Key action: ${action}`, data);
    }

    // 公共方法

    /**
     * 显示/隐藏笔刷光标
     */
    setBrushCursorVisible(visible) {
        this.brushVisualizer.setVisible(visible);
    }

    /**
     * 更新笔刷光标位置
     */
    updateBrushCursor(worldPosition) {
        this.brushVisualizer.update(worldPosition);
    }

    /**
     * 获取当前编辑器状态
     */
    getState() {
        return {
            mode: this.interactionManager.getMode(),
            layer: this.interactionManager.getActiveLayer(),
            brush: this.interactionManager.getBrushSettings(),
            presets: this.interactionManager.getActivePresets()
        };
    }

    /**
     * 销毁编辑器
     */
    destroy() {
        console.log('[UI] Destroying vegetation editor UI');

        // 停用交互管理器
        this.interactionManager.deactivate();

        // 清理可视化组件
        this.brushVisualizer.dispose?.();

        // 移除事件监听
        this.keyboard.destroy?.();

        // 清空容器
        const container = document.getElementById(this.containerId);
        if (container) {
            container.innerHTML = '';
        }
    }
}

export default VegetationEditorUI;
