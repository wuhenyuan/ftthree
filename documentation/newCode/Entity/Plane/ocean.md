---
title: ocean
---

# ocean

<a name="Ocean"></a>

## Ocean

**Kind**: global class  
<a name="new_Ocean_new"></a>

### new Ocean(viewer, opts)

海洋材质

| Param                | Type                              | Description      |
| -------------------- | --------------------------------- | ---------------- |
| viewer               | <code>Viewer</code>               | viewer 对象      |
| opts                 | <code>object</code>               | 动态水面参数设置 |
| opts.texture         | <code>number</code>               | 反射分辨率       |
| opts.alpha           | <code>number</code>               | 透明度           |
| opts.sunColor        | <code>\*</code>                   | 太阳光颜色       |
| opts.waterColor      | <code>\*</code>                   | 水面颜色         |
| opts.distortionScale | <code>number</code>               | 波浪深度         |
| opts.size            | <code>number</code>               | 波浪密度         |
| opts.highly          | <code>number</code>               | 水面高度         |
| opts.flowing         | <code>number</code>               | 水流方向及速度   |
| opts.geometry        | <code>THREE.BufferGeometry</code> | 几何对象         |
