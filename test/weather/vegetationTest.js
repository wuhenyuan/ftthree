/* eslint-disable no-undef */
import App from '../../src/App/App.js';
import config from './config/gtaoConfig.js';
import GUI from 'lil-gui';
import VegetationInteractionManager from '../../src/utils/vegetationSystem/editor/VegetationInteractionManager.js';
import Stats from 'three/addons/libs/stats.module.js';

const container = document.querySelector('#app');
const app = new App(container, config);
const stats = new Stats();
document.body.appendChild(stats.dom);
window.ftApp = app;

// ===== InstancedMesh2 阴影测试 =====
import * as THREE from 'three';
import { InstancedMesh2 } from '../../src/utils/vegetationSystem/lib/instanced-mesh/index.js';

const createShadowTest = () => {
  console.log('[ShadowTest] 创建 InstancedMesh2 阴影测试...');
  
  // 创建测试球体
  const sphereGeometry = new THREE.SphereGeometry(5, 16, 16);
  const sphereMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xff0000,
    roughness: 0.7,
    metalness: 0.3
  });

  const testCount = 10;
  const testSpheres = new InstancedMesh2(
    sphereGeometry, 
    sphereMaterial, 
    { capacity: testCount, renderer: app.renderer }
  );

  // 直接设置阴影 - InstancedMesh2 现在会自动创建 customDepthMaterial
  testSpheres.castShadow = true;
  testSpheres.receiveShadow = true;

  // 添加实例
  testSpheres.addInstances(testCount, (instance, index) => {
    const angle = (index / testCount) * Math.PI * 2;
    const radius = 50;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const y = 5 + Math.random() * 5;
    
    instance.position.set(x, y, z);
    instance.scale.setScalar(1 + Math.random() * 0.5);
  });

  // 计算 BVH
  testSpheres.computeBVH();

  app.scene.add(testSpheres);

  // 添加一个普通 Mesh 对比
  const referenceSphere = new THREE.Mesh(
    new THREE.SphereGeometry(5, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0x00ff00 })
  );
  referenceSphere.position.set(0, 5, 0);
  referenceSphere.castShadow = true;
  referenceSphere.receiveShadow = true;
  app.scene.add(referenceSphere);

  console.log('[ShadowTest] ✅ 测试对象已创建');
  console.log('[ShadowTest] 红色球体: InstancedMesh2 (应该有阴影)');
  console.log('[ShadowTest] 绿色球体: 普通 Mesh (对比用)');
  console.log('[ShadowTest] customDepthMaterial:', testSpheres.customDepthMaterial);
  console.log('[ShadowTest] customDistanceMaterial:', testSpheres.customDistanceMaterial);

  window.testSpheres = testSpheres;
  window.referenceSphere = referenceSphere;
};

// 等待场景加载后创建测试
setTimeout(() => {
  if (app.scene) {
    createShadowTest();
  }
}, 2000);



app.animationManager.regist('stats', () => {
  stats.update();
  if (window.vegetationInteraction?.isActive) {
    window.vegetationInteraction.update(0.016);
  }
});

const initTest = async () => {
  console.log('[Test] Checking vegetation system...');

  let attempts = 0;
  while (attempts < 30) {
    const mgr = app.vegetationSystemManager;
    const sys = mgr?.entry?.system;

    if (sys && sys.initialized) {
      console.log('[Test] ✅ System ready');

      const im = new VegetationInteractionManager(app, sys);
      window.vegetationInteraction = im;

      const layers = Object.keys(sys.config.layers || {});
      im.setActiveLayer(layers[0]);

      // 获取可用presets
      const getPresetsForLayer = (layerId) => sys.config.layers[layerId]?.presets || [];
      const currentPresets = getPresetsForLayer(layers[0]);

      app.scene.traverse(o => { if (o.isMesh) o.userData.isPaintable = true; });

      // GUI
      const gui = new GUI({ title: '🌲 Vegetation Painter', width: 320 });
      gui.domElement.style.zIndex = '1000';

      const s = {
        active: false, layer: layers[0], mode: 'paint',
        preset: currentPresets[0] || '',
        radius: 5, density: 0.5, strength: 1.0,
        scaleMin: 0.8, scaleMax: 1.2,
        randomRotation: true, alignToNormal: true
      };

      // 设置初始preset
      if (currentPresets.length > 0) {
        im.setActivePresets([currentPresets[0]]);
      }

      const ctrl = gui.addFolder('🎮 Controls');
      ctrl.add(s, 'active').name('✅ Activate').onChange(v => v ? im.activate() : im.deactivate());
      ctrl.add(s, 'layer', layers).name('Layer').onChange(v => im.setActiveLayer(v));

      // Preset选择
      if (currentPresets.length > 0) {
        ctrl.add(s, 'preset', currentPresets).name('🌳 Preset').onChange(v => {
          im.setActivePresets([v]);
          console.log('[Test] Painting with:', v);
        });
      }

      ctrl.add(s, 'mode', ['paint', 'erase', 'single']).name('Mode').onChange(v => im.setMode(v));
      ctrl.open();

      const brush = gui.addFolder('🖌️ Brush');
      brush.add(s, 'radius', 0.5, 50, 0.5).onChange(v => im.setBrushSettings({ radius: v }));
      brush.add(s, 'density', 0.01, 2, 0.01).onChange(v => im.setBrushSettings({ density: v }));
      brush.add(s, 'strength', 0.1, 1, 0.1).onChange(v => im.setBrushSettings({ strength: v }));
      brush.open();

            const rand = gui.addFolder('Random');
      rand.add(s, 'scaleMin', 0.1, 3, 0.1).onChange(v => im.setBrushSettings({ randomScale: [v, s.scaleMax] }));
      rand.add(s, 'scaleMax', 0.1, 3, 0.1).onChange(v => im.setBrushSettings({ randomScale: [s.scaleMin, v] }));
      rand.add(s, 'randomRotation').onChange(v => im.setBrushSettings({ randomRotation: v }));
      rand.add(s, 'alignToNormal').onChange(v => im.setBrushSettings({ alignToNormal: v }));

      const dbg = gui.addFolder('Debug');
      dbg.add({ log: () => console.log('[State]', { active: im.isActive, mode: im.getMode(), layer: im.getActiveLayer(), presets: im.getActivePresets(), brush: im.getBrushSettings() }) }, 'log').name('Log');
      dbg.add({ clear: () => { if (confirm('Clear?')) { const l = sys.layerStates.get(im.getActiveLayer()); l?.instanceReferences?.clear(); l?.instancedAdapter?.clear?.(); } } }, 'clear').name('Clear');

      // Impostor color tweak (uniforms: ezColorGain/Gamma/Saturation)
      const impostorColor = { gamma: 0.99, gain: 1.16, saturation: 1.67 };
      const applyImpostorColor = () => {
        sys.layerStates.forEach(layer => {
          const adapter = layer.instancedAdapter;
          if (!adapter?.presets) return;
          adapter.presets.forEach(entry => {
            const impostor = entry.impostor;
            if (!impostor) return;
            const mats = Array.isArray(impostor.material) ? impostor.material : [impostor.material];
            mats.forEach(mat => {
              const uni = mat?.ezImpostorUniforms;
              if (!uni) return;
              if (uni.ezColorGain?.value?.setScalar) {
                uni.ezColorGain.value.setScalar(impostorColor.gain);
              } else if (uni.ezColorGain?.value?.set) {
                uni.ezColorGain.value.set(impostorColor.gain, impostorColor.gain, impostorColor.gain);
              }
              if (uni.ezColorGamma) uni.ezColorGamma.value = impostorColor.gamma;
              if (uni.ezColorSaturation) uni.ezColorSaturation.value = impostorColor.saturation;
              mat.needsUpdate = true;
            });
          });
        });
      };
      const imp = dbg.addFolder('Impostor Color');
      imp.add(impostorColor, 'gamma', 0.5, 1.5, 0.01).onChange(applyImpostorColor);
      imp.add(impostorColor, 'gain', 0.5, 2.0, 0.01).onChange(applyImpostorColor);
      imp.add(impostorColor, 'saturation', 0.5, 2.0, 0.01).onChange(applyImpostorColor);
      imp.add({ apply: applyImpostorColor }, 'apply').name('Apply Now');

      const mon = new GUI({ title: 'System Monitor', width: 300 });
      mon.domElement.style.position = 'absolute';
      mon.domElement.style.left = '0px';
      mon.domElement.style.top = '0px';
      mon.domElement.style.zIndex = '1000';

      const sysStats = { totalInstances: 0, visibleInstances: 0, totalDrawCalls: 0, totalTriangles: 0, totalVertices: 0, layerCount: layers.length };
      const sf = mon.addFolder('🌍 System');
      sf.add(sysStats, 'layerCount').name('Layers').listen().disable();
      sf.add(sysStats, 'totalInstances').name('Total').listen().disable();
      sf.add(sysStats, 'visibleInstances').name('Visible').listen().disable();
      sf.add(sysStats, 'totalDrawCalls').name('Draws').listen().disable();
      sf.add(sysStats, 'totalTriangles').name('Triangles').listen().disable();
      sf.add(sysStats, 'totalVertices').name('Vertices').listen().disable();
      sf.open();

      const layerStats = {};
      layers.forEach(lid => {
        layerStats[lid] = { instances: 0, visible: 0, lod0: 0, lod2: 0, drawCalls: 0, triangles: 0, vertices: 0 };
        const lf = mon.addFolder(`📁 ${lid}`);
        lf.add(layerStats[lid], 'instances').name('Instances').listen().disable();
        lf.add(layerStats[lid], 'visible').name('Visible').listen().disable();
        lf.add(layerStats[lid], 'lod0').name('LOD0').listen().disable();
        lf.add(layerStats[lid], 'lod2').name('LOD2').listen().disable();
        lf.add(layerStats[lid], 'drawCalls').name('Draws').listen().disable();
        lf.add(layerStats[lid], 'triangles').name('▲ Triangles').listen().disable();
        lf.add(layerStats[lid], 'vertices').name('● Vertices').listen().disable();
      });

      app.animationManager.regist('vegMonitor', () => {
        const st = sys.getStats();
        let ti = 0, tv = 0, td = 0, tTri = 0, tVert = 0;
        layers.forEach(lid => {
          const ld = st.layers?.[lid];
          if (ld) {
            layerStats[lid].instances = ld.instanceCount || 0;
            layerStats[lid].visible = ld.visibleCount || 0;
            layerStats[lid].lod0 = ld.lod0Count || 0;
            layerStats[lid].lod2 = ld.lod2Count || 0;
            layerStats[lid].drawCalls = ld.drawCalls || 0;
            layerStats[lid].triangles = ld.triangleCount || 0;
            layerStats[lid].vertices = ld.vertexCount || 0;
            ti += ld.instanceCount || 0;
            tv += ld.visibleCount || 0;
            td += ld.drawCalls || 0;
            tTri += ld.triangleCount || 0;
            tVert += ld.vertexCount || 0;
          }
        });
        sysStats.totalInstances = ti;
        sysStats.visibleInstances = tv;
        sysStats.totalDrawCalls = td;
        sysStats.totalTriangles = tTri;
        sysStats.totalVertices = tVert;
      });

      console.log('🌲 Ready! Available presets:', currentPresets);
      return;
    }

    attempts++;
    console.log(`[Test] ${attempts}/30...`);
    await new Promise(r => setTimeout(r, 1000));
  }

  console.error('[Test] ❌ Timeout');
};

initTest();







