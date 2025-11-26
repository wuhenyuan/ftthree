// 植被交互系统使用示例

import VegetationInteractionManager from './src/utils/vegetationSystem/editor/VegetationInteractionManager';

// ===============================
// 1. 初始化
// ===============================

// 假设你已有 app 和 vegetationSystem 实例
const interactionManager = new VegetationInteractionManager(app, vegetationSystem);

// 设置初始参数
interactionManager.setActiveLayer('vegetation-1');
interactionManager.setBrushSettings({
    radius: 10,
    density: 0.6,
    randomScale: [0.8, 1.2],
    alignToNormal: true
});

// ===============================
// 2. UI 集成示例
// ===============================

// 激活/停用按钮
document.getElementById('vegPaintBtn').addEventListener('click', () => {
    if (interactionManager.isActive) {
        interactionManager.deactivate();
    } else {
        interactionManager.activate();
    }
});

// 模式切换
document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const mode = e.target.dataset.mode; // 'paint' | 'erase' | 'single'
        interactionManager.setMode(mode);
    });
});

// 笔刷半径滑块
document.getElementById('radiusSlider').addEventListener('input', (e) => {
    interactionManager.setBrushSettings({
        radius: parseFloat(e.target.value)
    });
});

// 密度滑块
document.getElementById('densitySlider').addEventListener('input', (e) => {
    interactionManager.setBrushSettings({
        density: parseFloat(e.target.value)
    });
});

// ===============================
// 3. 主循环集成
// ===============================

function animate() {
    requestAnimationFrame(animate);

    const deltaTime = clock.getDelta();

    // 更新交互管理器（用于光标动画等）
    interactionManager.update(deltaTime);

    // 渲染场景
    renderer.render(scene, camera);
}
animate();

// ===============================
// 4. 快捷键示例
// ===============================

window.addEventListener('keydown', (e) => {
    // V 键激活/停用
    if (e.key === 'v' || e.key === 'V') {
        if (interactionManager.isActive) {
            interactionManager.deactivate();
        } else {
            interactionManager.activate();
        }
    }

    // B 键切换到绘制模式
    if (e.key === 'b' || e.key === 'B') {
        interactionManager.setMode('paint');
    }

    // E 键切换到擦除模式
    if (e.key === 'e' || e.key === 'E') {
        interactionManager.setMode('erase');
    }

    // [ / ] 已在 Manager 内部处理
});

// ===============================
// 5. 地形设置（重要）
// ===============================

// 需要在地形或可绘制对象上标记 userData
terrain.userData.isPaintable = true;

// 或者
ground.userData.isTerrainLayer = true;

// ===============================
// 6. 程序化参数实时更新示例
// ===============================

let rebuildTimeout;
document.getElementById('scatterCount').addEventListener('input', (e) => {
    clearTimeout(rebuildTimeout);

    // 防抖 500ms
    rebuildTimeout = setTimeout(() => {
        const layerId = interactionManager.getActiveLayer();
        const newConfig = {
            scatter: {
                count: parseInt(e.target.value)
            }
        };

        // 调用系统的重建方法
        vegetationSystem.rebuildLayer(layerId, newConfig);
    }, 500);
});

// ===============================
// 7. 清理
// ===============================

// 页面卸载时清理资源
window.addEventListener('beforeunload', () => {
    interactionManager.dispose();
});
