// 植被交互系统测试 - 简化版本
// 将此代码添加到你的 vegetationTest.js文件末尾

import VegetationInteractionManager from '../../src/utils/vegetationSystem/editor/VegetationInteractionManager.js';

// 等待植被系统初始化后创建交互管理器
setTimeout(() => {
    const layer = app.scene.children.find(obj => obj.vegetationSystemId);
    if (!layer || !layer.system) {
        console.error('No vegetation system found');
        return;
    }

    // 创建交互管理器
    const interactionManager = new VegetationInteractionManager(app, layer.system);

    // 标记地形为可绘制
    app.scene.traverse(obj => {
        if (obj.name && obj.name.includes('地形')) {
            obj.userData.isPaintable = true;
        }
    });

    // 激活
    const layerId = Object.keys(layer.system.config.layers)[0];
    interactionManager.setActiveLayer(layerId);
    interactionManager.setBrushSettings({
        radius: 10,
        density: 0.3
    });

    console.log('🌲 Vegetation Interaction Ready - Click "Activate" in GUI to start painting');

    // 添加GUI控制
    const vegUI = new GUI({ title: 'Vegetation Painter' });
    vegUI.domElement.style.zIndex = '1000';

    const settings = {
        active: false,
        mode: 'paint',
        radius: 10,
        density: 0.3
    };

    vegUI.add(settings, 'active').name('Activate').onChange(val => {
        if (val) interactionManager.activate();
        else interactionManager.deactivate();
    });

    vegUI.add(settings, 'mode', ['paint', 'erase', 'single']).onChange(val => {
        interactionManager.setMode(val);
    });

    vegUI.add(settings, 'radius', 1, 50).onChange(val => {
        interactionManager.setBrushSettings({ radius: val });
    });

    vegUI.add(settings, 'density', 0.1, 2).onChange(val => {
        interactionManager.setBrushSettings({ density: val });
    });

    window.vegetationInteraction = interactionManager;
}, 3000);
