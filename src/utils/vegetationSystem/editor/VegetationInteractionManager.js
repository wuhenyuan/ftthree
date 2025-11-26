import * as THREE from 'three';
import BrushSystem from './BrushSystem';
import BrushCursor from './BrushCursor';

/**
 * 植被交互管理器
 * 负责处理植被编辑的所有交互逻辑（绘制、擦除、单点放置）
 */
class VegetationInteractionManager {
    constructor(app, vegetationSystem) {
        // 核心依赖
        this.app = app;
        this.system = vegetationSystem;
        this.scene = app.scene;
        this.camera = app.activeCamera;
        this.renderer = app.renderer;

        // 交互状态
        this.isActive = false;
        this.mode = 'paint'; // 'paint' | 'erase' | 'single'
        this.activeLayerId = null;
        this.activePresetIds = []; // 支持多选

        // 笔刷参数
        this.brushSettings = {
            radius: 5.0,
            density: 0.5,
            strength: 1.0,
            randomScale: [0.8, 1.2],
            randomRotation: true,
            alignToNormal: true
        };

        // 运行时状态
        this.isPainting = false;
        this.lastPaintPosition = new THREE.Vector3();

        // 子组件
        this.cursor = new BrushCursor(this.scene);
        this.raycaster = new THREE.Raycaster();

        // 绑定事件处理函数（保持 this 上下文）
        this._boundHandlers = {
            onPointerDown: this.onPointerDown.bind(this),
            onPointerMove: this.onPointerMove.bind(this),
            onPointerUp: this.onPointerUp.bind(this),
            onKeyDown: this.onKeyDown.bind(this)
        };
    }

    // ==================== 生命周期 ====================

    /**
     * 激活编辑模式
     */
    activate() {
        if (this.isActive) return;

        this.isActive = true;
        this.cursor.setVisible(true);
        this.cursor.setMode(this.mode);

        // 绑定事件监听
        const canvas = this.renderer.domElement;
        canvas.addEventListener('pointerdown', this._boundHandlers.onPointerDown);
        canvas.addEventListener('pointermove', this._boundHandlers.onPointerMove);
        canvas.addEventListener('pointerup', this._boundHandlers.onPointerUp);
        window.addEventListener('keydown', this._boundHandlers.onKeyDown);

        console.log('[VegetationInteraction] Activated');
    }

    /**
     * 停用编辑模式
     */
    deactivate() {
        if (!this.isActive) return;

        this.isActive = false;
        this.isPainting = false;
        this.cursor.setVisible(false);

        // 解绑事件监听
        const canvas = this.renderer.domElement;
        canvas.removeEventListener('pointerdown', this._boundHandlers.onPointerDown);
        canvas.removeEventListener('pointermove', this._boundHandlers.onPointerMove);
        canvas.removeEventListener('pointerup', this._boundHandlers.onPointerUp);
        window.removeEventListener('keydown', this._boundHandlers.onKeyDown);

        console.log('[VegetationInteraction] Deactivated');
    }

    /**
     * 主循环更新（在 render loop 中调用）
     */
    update(deltaTime) {
        if (!this.isActive) return;
        this.cursor.update(deltaTime);
    }

    // ==================== 设置器（供 UI 调用） ====================

    setMode(mode) {
        if (['paint', 'erase', 'single'].includes(mode)) {
            this.mode = mode;
            this.cursor.setMode(mode);
            console.log(`[VegetationInteraction] Mode changed to: ${mode}`);
        }
    }

    getMode() {
        return this.mode;
    }

    setActiveLayer(layerId) {
        if (!this.system.layerStates.has(layerId)) {
            console.warn(`[VegetationInteraction] Layer "${layerId}" not found`);
            return;
        }
        this.activeLayerId = layerId;

        // 自动选择第一个 preset
        const layer = this.system.layerStates.get(layerId);
        if (layer.activePresets && layer.activePresets.length > 0) {
            this.activePresetIds = [layer.activePresets[0]];
        }
    }

    getActiveLayer() {
        return this.activeLayerId;
    }

    setActivePresets(presetIds) {
        this.activePresetIds = Array.isArray(presetIds) ? presetIds : [presetIds];
    }

    getActivePresets() {
        return this.activePresetIds;
    }

    setBrushSettings(settings) {
        this.brushSettings = { ...this.brushSettings, ...settings };

        // 更新光标半径
        if (settings.radius !== undefined) {
            this.cursor.setRadius(settings.radius);
        }
    }

    getBrushSettings() {
        return { ...this.brushSettings };
    }

    /**
     * 快捷调整笔刷半径
     */
    increaseBrushRadius(delta = 1.0) {
        this.setBrushSettings({
            radius: Math.min(50, this.brushSettings.radius + delta)
        });
    }

    decreaseBrushRadius(delta = 1.0) {
        this.setBrushSettings({
            radius: Math.max(0.5, this.brushSettings.radius - delta)
        });
    }

    // ==================== 事件处理 ====================

    onPointerDown(event) {
        if (!this._isValidState() || event.button !== 0) return;

        const hit = this._raycast(event);
        if (!hit) return;

        this.isPainting = true;
        this.lastPaintPosition.copy(hit.point);

        // 立即执行一次操作
        this._applyBrush(hit.point, hit.face.normal);
    }

    onPointerMove(event) {
        const hit = this._raycast(event);

        // 更新光标位置
        if (hit) {
            this.cursor.setVisible(true);
            this.cursor.setPosition(hit.point, hit.face.normal);
        } else {
            this.cursor.setVisible(false);
        }

        // 如果正在绘制且命中地形
        if (this.isPainting && hit) {
            const threshold = BrushSystem.calculateStrokeThreshold(this.brushSettings.radius);

            if (BrushSystem.isDistanceExceeded(hit.point, this.lastPaintPosition, threshold)) {
                this._applyBrush(hit.point, hit.face.normal);
                this.lastPaintPosition.copy(hit.point);
            }
        }
    }

    onPointerUp(event) {
        this.isPainting = false;
    }

    onKeyDown(event) {
        // 快捷键
        if (event.key === '[') {
            this.decreaseBrushRadius();
        } else if (event.key === ']') {
            this.increaseBrushRadius();
        }
    }

    // ==================== 内部逻辑 ====================

    /**
     * 检查当前状态是否有效
     */
    _isValidState() {
        if (!this.activeLayerId) {
            console.warn('[VegetationInteraction] No active layer');
            return false;
        }
        if (this.activePresetIds.length === 0) {
            console.warn('[VegetationInteraction] No active presets');
            return false;
        }
        return true;
    }

    /**
     * 射线检测
     */
    _raycast(event) {
        // 计算鼠标 NDC 坐标
        const rect = this.renderer.domElement.getBoundingClientRect();
        const mouse = new THREE.Vector2();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        this.raycaster.setFromCamera(mouse, this.camera);

        // 只与可绘制对象相交（需要在地形上设置 userData.isPaintable = true）
        const targets = this.scene.children.filter(obj =>
            obj.userData.isPaintable === true || obj.userData.isTerrainLayer === true
        );

        const intersects = this.raycaster.intersectObjects(targets, true);
        return intersects.length > 0 ? intersects[0] : null;
    }

    /**
     * 根据模式执行笔刷操作
     */
    _applyBrush(center, normal) {
        if (this.mode === 'paint') {
            this._paint(center, normal);
        } else if (this.mode === 'erase') {
            this._erase(center);
        } else if (this.mode === 'single') {
            // Single 模式通常只在 Down 时执行一次
            // 这里为了简化，每次调用都生成一个
            this._paintSingle(center, normal);
        }
    }

    /**
     * 绘制模式：在笔刷范围内生成多个实例
     */
    _paint(center, normal) {
        const points = BrushSystem.generatePoints(
            center,
            this.brushSettings.radius,
            this.brushSettings.density
        );

        points.forEach(point => {
            // 随机选择一个 preset
            const preset = this._pickRandomPreset();

            // 应用随机变换
            const instance = BrushSystem.applyRandomTransform(
                { position: point },
                this.brushSettings,
                normal
            );

            // 添加到系统
            this.system.addInstance(this.activeLayerId, {
                preset,
                position: instance.position,
                rotation: instance.rotation,
                scale: instance.scale
            });
        });
    }

    /**
     * 单点模式：只生成一个实例
     */
    _paintSingle(center, normal) {
        const preset = this._pickRandomPreset();
        const instance = BrushSystem.applyRandomTransform(
            { position: center },
            this.brushSettings,
            normal
        );

        this.system.addInstance(this.activeLayerId, {
            preset,
            position: instance.position,
            rotation: instance.rotation,
            scale: instance.scale
        });
    }

    /**
     * 擦除模式：删除笔刷范围内的所有实例
     */
    _erase(center) {
        const nearby = this.system.queryNearby(
            this.activeLayerId,
            center,
            this.brushSettings.radius,
            100 // 限制最多查询 100 个
        );

        nearby.forEach(item => {
            this.system.removeInstance(this.activeLayerId, item.id);
        });
    }

    /**
     * 随机选择一个 preset（支持权重，暂时等概率）
     */
    _pickRandomPreset() {
        const index = Math.floor(Math.random() * this.activePresetIds.length);
        return this.activePresetIds[index];
    }

    /**
     * 清理资源
     */
    dispose() {
        this.deactivate();
        this.cursor.dispose();
    }
}

export default VegetationInteractionManager;
