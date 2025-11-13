# VegetationSystem 使用指南

本指南面向需要在 `Viewer3D` 场景中接入全新的植被渲染管线的开发者，涵盖初始化流程、配置项说明、常用 API、调试与进阶技巧。  
系统位于 `example/vegetationSystem/` 目录下，统一由 `VegetationSystem` 类协调模板生成、资源加载、散布、LOD 与八面体广告牌。

---

## 1. 前置条件

- 依赖 `viewer3d`（或自定义封装）提供以下接口：
  - `renderer.getRenderer(): THREE.WebGLRenderer`
  - `renderer.getScene(): THREE.Scene`
  - `renderer.getCamera(): THREE.Camera`
  - `orbitCtrl.getOribitControl()`（用于限制视角，可选）
- `assets/` 内的树木贴图、草地贴图可正常加载。
- 已在应用层集成 `Viewer3D` 的渲染循环，能够每帧传入 `deltaTime`。

---

## 2. 快速上手

```ts
import VegetationSystem from './src/world/vegetation/VegetationSystem';

const vegetationSystem = new VegetationSystem({
  viewer: viewer3d,
  config: {
    layers: {
      trees: {
        presets: ['Oak_Medium', 'Pine_Large'],
        scatter: {
          count: 600,
          radius: 450,
          rotation: 'randomY',
          scale: { min: 0.9, max: 1.3 },
          seed: 4242,
        },
        lod: {
          impostorDistance: 160,
          hysteresis: 40,
        },
        impostor: {
          spritesPerSide: 20,
          textureSize: 2048,
          alphaClamp: 0.1,
        },
      },
      grass: {
        presets: ['GrassCluster'],
        scatter: {
          count: 2400,
          radius: 420,
          distribution: 'rect',
          areaSize: { width: 900, height: 700 },
          seed: 1337,
        },
        lod: {
          impostorDistance: 40,
          hysteresis: 12,
        },
        impostor: {
          spritesPerSide: 24,
          textureSize: 4096,
          alphaClamp: 0.12,
          cameraFactor: 1.1,
          baseMaterial: THREE.MeshStandardMaterial,
        },
        visibility: {
          bvhMargin: 1.0,
        },
      },
    },
    enableMetrics: true,
  },
});

await vegetationSystem.init();

function renderLoop(delta: number) {
  vegetationSystem.update(delta);
  viewer3d.render(delta);
}
```

> 提示：如果沿用旧版（不传 `layers`），所有配置会自动套用到内部的 `default` 图层，功能保持兼容。

主要步骤：
1. 构造 `VegetationSystem`，传入 `viewer` 和初始配置。
2. 调用 `init()` 拉起模板准备、资源烘焙、实例生成。
3. 在渲染循环内调用 `update(deltaTime)`，用于风动、统计更新。
4. 配置变更时调用 `updateConfig(partialConfig)`，系统将自动重建实例。
5. 离开场景前调用 `dispose()` 释放资源（几何、材质、八面体纹理）。

---

## 3. 配置项详解

系统配置分为两层：**全局层**（为所有 layer 提供默认值或通用开关）与 **layer 层**（针对单独的树/草类型做精细化调整）。旧版不使用 `layers` 时，所有字段会自动作用到内部的 `default` layer。

### 3.1 全局配置

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `layers` | `Record<string, VegetationLayerConfig>` | `{ default: {} }` | 每个 key 对应一个植被层，例如 `trees`、`grass` |
| `presets` | `string[]` | `TreePreset` 全量 | 当 layer 未显式指定 `presets` 时使用此默认列表 |
| `scatter` | `VegetationScatterConfig` | 见下表默认值 | 作为 layer.scatter 的默认值 |
| `visibility` | `{ bvhMargin?: number }` | `undefined` | 作为 layer.visibility 默认值 |
| `lod` | `{ impostorDistance?: number; hysteresis?: number; }` | `{0,30}` | 作为 layer.lod 默认值 |
| `impostor` | `{ spritesPerSide?: number; ... }` | `{24,2048,0.12,true}` | 作为 layer.impostor 默认值，默认材质为 `THREE.MeshStandardMaterial` |
| `enableMetrics` | `boolean` | `false` | 是否定期采样并输出统计数据 |

### 3.2 Layer 配置

| 字段 | 类型 / 默认值 | 说明 |
| --- | --- | --- |
| `presets` | 缺省使用全局 `presets`；否则填入所需树/草预设名数组 | 例如 `['GrassCluster']`、`['Oak_Medium','Pine_Large']` |
| `scatter.enabled` | `true` | 关闭后系统不会自动撒点，可自行管理实例 |
| `scatter.count` | `5000` | 目标实例数量（草簇/树簇） |
| `scatter.radius` | `10000` | 撒点范围半径（米），`distribution:'rect'` 时与 `areaSize` 配合使用 |
| `scatter.scale` | `{ min:0.85, max:1.25 }` | 随机缩放范围 |
| `scatter.rotation` | `'randomY'` | Y 轴随机旋转策略 |
| `scatter.minRadius` | `50` | 簇之间的最小距离，用于保持间隔 |
| `scatter.areaSize` | `undefined` | 当 `distribution:'rect'` 时指定矩形宽高 |
| `scatter.origin` | `{x:0,y:0,z:0}` | 撒点中心 |
| `scatter.seed` | `undefined` | 稳定随机数种子 |
| `lod.impostorDistance` | `0` | 切换到八面体 impostor 的距离（米），≤0 表示禁用 |
| `lod.hysteresis` | `30` | LOD 切换迟滞（米），避免抖动 |
| `visibility.bvhMargin` | `0` | BVH 包围体冗余（米），草地可适当提高 |
| `impostor.spritesPerSide` | `24` | 八面体图集每边帧数 |
| `impostor.textureSize` | `2048` | 八面体图集分辨率（像素） |
| `impostor.alphaClamp` | `0.12` | 透明阈值，影响边缘平滑与噪点 |
| `impostor.useHemiOctahedron` | `true` | 是否使用半八面体采样 |
| `impostor.cameraFactor` | `undefined` | 烘焙相机放大系数，>1 提高包络安全余量 |
| `impostor.baseMaterial` | `THREE.MeshStandardMaterial` | 八面体运行时的基础材质，应与模板材质类型一致 |

### 3.3 Grass 特定说明
- `GrassClusterTemplate` 已更新为基于 `MeshStandardMaterial`，并内置风动、emissive 提升。
- 八面体 impostor 配置信息默认写入 `TemplateHandle.impostor`，`ResourceManager` 会自动读取并烘焙。
- 若要自定义草地外观，可修改 `GrassStandard.ts` 内的 `createGrassMaterial()`，或在 `TemplateCache.generateGrassTemplate` 中替换默认颜色/贴图。

---

## 4. API 速查

| 方法 | 说明 |
| --- | --- |
| `init(): Promise<void>` | 初始化系统，仅需调用一次 |
| `update(deltaTime: number): void` | 每帧更新风动、统计（无需手动触碰 InstancedMesh） |
| `updateConfig(partial: Partial<VegetationSystemConfig>): void` | 动态修改配置并自动重建植被实例 |
| `dispose(): void` | 回收实例、纹理、材质引用；退出场景前调用 |
| `getStats(): VegetationSystemStats` | 获取最新统计（实例数、可见数、LOD 数据等） |

### 4.1 常见扩展
- **自定义散布**：将 `scatter.enabled` 设为 `false`，在 `VegetationSystem` 初始化后获取 `instancedAdapter`，手动 `allocateInstance()`。
- **动态增删实例**：当前版本未开放正式 API，可在 `GrassClusterInstancer` 或 `InstancedMeshAdapter` 层调用 `addInstances/removeInstances`，注意配合自定义 ID 管理。
- **控制风场**：`GrassClusterInstancer` 会把相机方向写入 `customUniforms.camDir`，你也可以自定义 uniform（如风向、风速）并在 `updateCustomUniforms()` 中扩展。

---

## 5. 与旧接口的差异

| 旧做法 (`rainEnv` 早期版本) | 新系统 |
| --- | --- |
| 手动 `new Tree()`、`generate()`、`scene.add()`，每棵树独立 Mesh | 模板一次生成，实例统一交给 `InstancedMesh2`，大幅减少 draw call |
| 无 LOD，只能全分辨率渲染 | 内置 LOD0 + LOD2（八面体 impostor），可按距离切换 |
| 无统一散布，需手动放置 | `ScatterManager` 根据数量、区域自动撒点 |
| 资源回收繁琐 | `dispose()` 一键释放所有资源 |
| 无统计信息 | `getStats()` 返回实例数、draw call、LOD 分布等数据 |

旧代码中使用的树种名称（例如 `"Oak_Medium"`、`"Pine_Large"`）仍然有效；只是从“单棵树 Mesh”切换到了“模板 + instancing”。若需要自定义材料或贴图，仍在 `TreePreset` 与 `MaterialRegistry` 层进行配置。

---

## 6. 调试与性能建议

- **查看 LOD／draw call**：开启 `enableMetrics`，并在 GUI 或控制台读取 `vegetationSystem.getStats()`。
- **八面体纹理体积**：`spritesPerSide^2 * textureSize^2` 子纹理数量可能较大，建议按需求调节（24 × 4096 ≈ 576 张 256×256 sprite）。如内存紧张，可下调 `textureSize` 或 `spritesPerSide`。
- **透明裁剪**：`alphaClamp` 越小越平滑但可能出现噪点；对草地建议 0.08–0.18 之间调节。
- **BVH Margin**：俯视角度如出现裁剪，可提高 `visibility.bvhMargin`（草地默认 1.0，树木 0.0–0.5 即可）。
- **重建触发**：`updateConfig` 会调用内部 `rebuild()`，建议避免在高频帧率下多次调用；若实时编辑参数，可节流到 200 ms 以上。
- **缓存清理**：开发调试过程中如怀疑 impostor 纹理未更新，可调用 `vegetationSystem.dispose()` 后重新 `init()`，或直接在 `ResourceManager` 调用 `clear()`、`TemplateCache.clear()`。

---

## 7. 常见问题

| 症状 | 可能原因 | 解决方案 |
| --- | --- | --- |
| 八面体草簇呈现“死灰色” | 材质不一致、环境光不足 | 已改为 `MeshStandardMaterial` 并增加 emissive；确保重新烘焙 impostor |
| 远处出现硬边 | `alphaClamp` 过大 | 下调 `alphaClamp` 或提高 `spritesPerSide` |
| 俯视时草被裁掉 | BVH 包围球过小 | 调大 `visibility.bvhMargin` 或在 `GrassStandard` 中扩展 `boundingSphere` |
| 散布结果与预期不符 | `seed` 或 `distribution` 设置错误 | 检查 `scatter` 相关配置，必要时打印 `ScatterManager` 输出 |
| 切换 preset 后颜色未更新 | 旧纹理缓存未清除 | 调用 `vegetationSystem.dispose()` 再重新 `init()` 或 `resourceManager.clear()` |

---

## 8. 目录与关键文件

```
example/vegetationSystem/
├─ grass.ts                        # 示例入口，演示草地加载
├─ rainEnv.ts                      # 雨景 Demo，与 VegetationSystem 集成
├─ template.ts                     # 通用示例（树木 + 草地）
├─ src/world/vegetation/
│  ├─ VegetationSystem.ts          # 主 orchestrator
│  ├─ grass/GrassStandard.ts       # 草簇模板与材质
│  ├─ grass/GrassClusterInstancer.ts
│  ├─ impostor/octahedral/*        # 八面体烘焙与运行时代码
│  ├─ instancing/InstancedMeshAdapter.ts
│  ├─ resources/TemplateCache.ts   # 模板缓存/生成
│  ├─ resources/ResourceManager.ts # 材质/几何/八面体资源管理
│  └─ scatter/*                    # 程序化散布
└─ VegetationSystemDesign.md       # 设计文档
```

---

## 9. 参考

- `VegetationSystemDesign.md`：详细的设计背景、架构与性能目标。
- `InstancedMesh2`（`lib/instanced-mesh/`）：自定义的 instancing 实现，包含 BVH、LOD 控制的核心逻辑。
- `TreePreset`：树木 Procedural 参数定义，影响 `TemplateCache` 生成的几何与材质。

如需扩展到动态加载、chunk streaming、GPU 可见性等高阶功能，可参考设计文档的规划章节。

---

**最后更新**：2025-11-10  
**维护者**：植被系统组 (`@vegetationSystem`)


