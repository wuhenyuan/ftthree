# VegetationSystem 极致性能重构设计

## 1. 背景与目标
- **现状痛点**
  - `tree.js` 的 procedural 生成每棵树都产出独立 Mesh/材质，导致 draw call 线性增长、CPU 生成时间长。
  - `TreeInstanceManager` 虽有模板缓存，但缺乏 LOD、分块、GPU 剔除，仍需要 CPU 逐实例遍历。
  - `rainEnv.ts` 直接 new `Tree()`，无法满足几百/几千棵树渲染需求。
- **总体目标**
  - 建立分层（近/中/远景）的植被渲染系统，支持百万级实例分布。
  - 桌面 >60 FPS、移动 >30 FPS，在极端植被密度场景 draw call ≤200。
  - 保持与 `Viewer3D`、天气、后效、材质插件体系兼容，支持配置化驱动。
  - 为 WebGPU 迁移（compute + indirect draw）预留接口。
- **性能指标**
  | 指标 | 目标 | 备注 |
  | --- | --- | --- |
  | 总 GPU 帧时间 | ≤16.6 ms（桌面） / ≤33.3 ms（移动） | 使用 `EXT_disjoint_timer_query` 采集 |
  | 植被 draw call | ≤200（单类 ≤100） | 含深度 pre-pass |
  | CPU 粗剔除 + 数据上传 | ≤2 ms | 可分帧执行 |
  | GPU 可见性构建 | ≤2 ms | Transform Feedback or FBO |
  | 近景渲染 | ≤4 ms | 实几何 Instancing |
  | 中远景渲染 | ≤4 ms | 低模 + 八面体 |
  | Fragment overdraw | <2.5× | 深度预通道 + alpha dither |

## 2. 当前实现评估
- `Tree`：
  - 生成流程 CPU 密集，`generateBranch` 循环数十万次；材质 `new MeshPhongMaterial` 每次都创建。
  - 缺乏导出/缓存接口，仅服务运行时。
- `InstancedMeshAdapter`：
  - ✅ 封装 `InstancedMesh2`，统一 LOD0/LOD1/八面体 impostor，自动生成 BVH/视锥裁剪。
  - ✅ 输出 `visibleCount`、`lodBreakdown`、`drawCalls` 等统计，简化调试。
  - ❌ Shadow LOD、透明排序、per-instance uniform 等扩展功能仍在排期。
- `VegetationSystem`：
  - ✅ 初始化时批量生成散布并一次性写入实例矩阵；运行期仅按固定采样间隔刷新统计，CPU 不再逐帧遍历全部树。
  - ✅ 已接入 `InstancedMeshAdapter`，并在 `dispose/rebuild` 中正确回收实例与资源。
  - ❌ Chunk streaming、动态增删实例（如交互砍树）仍待引入事件化流程。
  - ❌ CPU 端仍存在高昂的 `autoUpdate`/统计开销，需通过 chunk 粗筛与事件驱动统计进一步压缩。
- `textures.js`：材质贴图已统一加载，可直接复用。
- `rainEnv.ts`：✅ 已改为通过 `VegetationSystem` 驱动 instancing，提供调试入口和 LOD 参数配置。

> **结论**：需要在 `example/vegetationSystem/` 目录新增完整的 `VegetationSystem` 模块，现有 `lib/` 作为底层资源生成/IO 组件。

## 3. 顶层架构
```
VegetationSystem
├─ TemplateCache          // 生成/缓存 LOD 模板、材质引用
├─ ResourceManager        // 资源加载、纹理烘焙、材质缓存
├─ ScatterManager         // 密度图/程序化散布，可运行在 Worker
├─ (可选) ChunkManager     // Clipmap/四叉树分块，管理 Chunk 生命周期
├─ InstancedMeshAdapter   // 封装 InstancedMesh2，负责 LOD/BVH/八面体 impostor
├─ Visibility (BVH)       // InstancedMesh2.autoUpdate + computeBVH
├─ WindController         // 天气联动风场、噪声纹理/UBO
├─ DebugInterface         // GUI 控制、统计、可视化
└─ Integration Layer      // App/Viewer3D/MaterialPluginManager 绑定
```

### 3.2 目录结构（2025-11 当前状态）
```
example/vegetationSystem/
├─ assets/                     # 样例纹理与烘焙资源
├─ lib/instanced-mesh/         # 从 InstancedMesh2 迁移的核心源码与 shader
├─ scripts/                    # 构建/工具脚本
├─ src/world/vegetation/
│  ├─ instancing/              # InstancedMeshAdapter、InstancedMeshReference
│  ├─ impostor/                # 八面体 impostor 生成/运行时代码
│  ├─ resources/               # ResourceManager、TemplateCache 类型、加载逻辑
│  ├─ scatter/                 # ScatterManager 与散布规则
│  ├─ debug/                   # LOD/可视化调试入口
│  ├─ wind/                    # （预留）风场驱动
│  └─ VegetationSystem.ts      # 系统 orchestrator
├─ rainEnv.ts                  # 示例场景入口，驱动 VegetationSystem
└─ VegetationSystemDesign.md   # 本设计文档
```

### 3.1 模块职责矩阵
| 模块 | 输入 | 输出 | 关键接口 |
| --- | --- | --- | --- |
| TemplateCache | preset 列表、seed、LOD 配置 | TemplateDescriptor[], LOD metadata | `prepare(presets, options)` `getTemplate(preset, lod, variant)` |
| ResourceManager | TemplateDescriptor、配置 | BufferGeometry、Texture、ImpostorMaterial | `loadTemplate(handle, lod)` `releaseTemplate(handle, lod)` |
| ScatterManager | densityMap、规则、chunk | InstanceScatterData | `generate(area, rules)` `update(chunkId)` |
| (可选) ChunkManager | 摄像机位置、scatter 数据 | 激活 chunk 列表、LOD bucket | `update(camera)` `getActiveChunks()` |
| InstancedMeshAdapter | 模板、实例列表、LOD 配置 | InstancedMesh2 实例、LOD 统计 | `init()` `allocateInstance()` `updateInstance()` `freeInstance()` `getUsageStats()` |
| WindController | WeatherManager 参数 | 统一 UBO、噪声纹理 | `update(weather)` `bind(material)` |
| DebugInterface | MetricsCollector | GUI 控件、开关 | `init(gui)` `update(stats)` |

## 4. 数据结构设计
### 4.1 TemplateDescriptor
```ts
interface TemplateDescriptor {
  presetName: string;
  lodLevel: 0 | 1 | 2;
  variantIndex: number;
  seed: number;
  geometryPath?: string;      // LOD0/1 BufferGeometry 存档
  impostorPath?: string;      // LOD2 octa texture path
  surfaceArea: number;
  boundingSphere: { center: [number, number, number]; radius: number };
  materialId: string;         // 指向 MaterialDescriptor
  lodRanges: [number, number, number]; // meters, 例: [0, 120, 320]
  windProfile: string;        // 指向 WindController profile
  shadowPolicy: 'full' | 'static' | 'disabled';
}
```

### 4.2 MaterialDescriptor
```ts
interface MaterialDescriptor {
  id: string;
  type: 'branch' | 'leaf' | 'grass';
  baseColor: number;
  roughness: number;
  metalness: number;
  wetnessResponse: number;
  windWeight: number;
  textureIndices: {
    albedo: number;
    normal?: number;
    ao?: number;
    roughness?: number;
  };
}
```

### 4.3 InstancedReference
```ts
interface InstancedReference {
  preset: string;      // 对应模板名称
  lod: 0 | 1 | 2;      // 当前 LOD 级别
  index: number;       // InstancedMesh2 中的实例索引
}
```

### 4.4 GPU 数据布局
- **SquareDataTexture**：`InstancedMesh2` 以内置的 `SquareDataTexture` 存储实例矩阵（RGBA32F），`gl_InstanceID` 对应纹理行索引，可进行局部更新。
- **InstanceIndex Attribute**：使用 `GLInstancedBufferAttribute` 维护可见实例索引，结合 BVH 剪裁后只绘制需要的实例。
- **LOD 信息**：通过 `InstancedMesh2.LODinfo` 维护多级 InstancedMesh2 子对象（LOD0/LOD1/Impostor），`count` 字段直接反映各级可见数量。

## 5. 关键流程与算法
### 5.0 最新进展速览
- Template 层提供 LOD0/LOD1/Impostor 资源，必要时运行时生成简化模型。
- InstancedMeshAdapter 包装 `InstancedMesh2`，在初始化阶段完成几何合并、LOD 注册、`computeBVH`。
- VegetationSystem 在 rebuild 时批量生成实例，运行期仅依赖 `InstancedMesh2.autoUpdate` 进行视锥裁剪与 LOD，按固定周期拉取统计，无需额外 Transform Feedback 管道。

### 5.1 初始化流程
1. **资源准备**
   ```mermaid
   graph TD
     A[App init] --> B[VegetationSystem.init]
     B --> C[TemplateCache.prepare]
     C --> D[ResourceManager.loadTemplate(handle, 0/1/2)]
     B --> E[ScatterManager.generate]
     B --> F[InstancedMeshAdapter.init]
     F --> G[InstancedMesh2.computeBVH + addLOD]
     G --> H[register InstancedMesh2 group to Viewer3D]
   ```
2. 预加载近景 LOD0/LOD1，远景 impostor 使用运行时烘焙材质；必要时配置 `spritesPerSide`、`textureSize`。
3. WindController、DebugInterface 根据需要注册。

### 5.2 帧更新流水（当前实现）
> `VegetationSystem` 在初始化或配置变更时一次性刷新实例，平帧阶段保持静默：
1. **实例生成阶段**（`rebuild` / `spawnAllInstances`）：
   - 调用 `ScatterManager.generate` 产出静态散布数据。
   - 为每个实例执行 `InstancedMeshAdapter.allocateInstance`，一次性写入矩阵与缩放。
   - 记录 `InstancedMeshReference` 以便后续释放或重建。
2. **运行阶段**（`update` 每帧）：
   - 交由 `InstancedMesh2.autoUpdate + computeBVH` 负责视锥裁剪与 LOD 切换，无需 CPU 干预。
   - 按 0.25 s 采样周期调用 `getUsageStats()` 更新 GUI/调试信息（`visibleCount`、`drawCalls`、LOD 分布）。
   - 将 `deltaTime` 记录为 `lastFrameTime`，供监控使用。
3. **资源回收阶段**（`dispose` / `clearAllInstances`）：
   - 释放 `InstancedMeshAdapter` 持有的实例与模板资源，防止 impostor 纹理泄漏。
4. **待办扩展**：chunk streaming、事件化动态增删实例、风场 uniform 等将基于相同接口接入。

### 5.3 Transform Feedback 剪裁管线（规划阶段）
> 目前版本已由 `InstancedMesh2` 完成 CPU/GPU 混合裁剪，本节保留未来升级至纯 GPU 剪裁（Transform Feedback 或 compute + indirect draw）的设想。
```glsl
// vertex shader with transform feedback
uniform sampler2D instanceMatrixTex;
uniform sampler2D instanceAttrTex;
uniform sampler2D hzbTex;
uniform vec4 lodThresholds; // screen-space radius thresholds

TFOut {
  flat uint matrixIndex;
  flat uint lodLevel;
  flat uint impostorIndex;
  flat uint materialId;
} tfOut;

void main() {
  InstanceInfo info = fetchInstanceInfo(gl_VertexID);
  mat4 modelMatrix = fetchMatrix(instanceMatrixTex, info.matrixIndex);

  vec4 clip = projectionMatrix * viewMatrix * modelMatrix * vec4(0.0, info.boundsRadius, 0.0, 1.0);
  float screenRadius = clip.w > 0.0 ? info.boundsRadius * viewport.y / clip.w : 0.0;

  uint lod = chooseLod(screenRadius, lodThresholds);
  if (isOccluded(modelMatrix * info.boundsCenter, info.boundsRadius, hzbTex)) {
    return; // discard TF output
  }

  tfOut.matrixIndex = info.matrixIndex;
  tfOut.lodLevel = lod;
  tfOut.impostorIndex = info.impostorIndexForLod[lod];
  tfOut.materialId = info.materialId;
}
```

### 5.4 Impostor Shader 关键片段
```glsl
uniform sampler2DArray impostorColor;
uniform sampler2DArray impostorNormal;
uniform sampler2DArray impostorDepthAo;
flat in uint vImpostorIndex;

vec3 reconstructPosition(vec3 viewDir, float depth) {
  // 通过八面体深度重建局部位置
}

void main() {
  vec3 viewDir = normalize(vWorldPos - cameraPosition);
  vec2 octUv = octaEncode(viewDir);
  vec4 packedColor = texture(impostorColor, vec3(octUv, vImpostorIndex));
  vec4 packedDepthAo = texture(impostorDepthAo, vec3(octUv, vImpostorIndex));
  vec3 normal = decodeNormal(texture(impostorNormal, vec3(octUv, vImpostorIndex)));
  float depth = packedDepthAo.r;

  vec3 worldPos = reconstructPosition(viewDir, depth);
  applyWind(worldPos, normal, globalWindParams);
  // 计算光照、雾、湿度效果
}
```

### 5.5 CPU 性能瓶颈与缓解策略
- **现状观测**：即使相机离开植被区域，CPU 帧时间仍维持在较高水平；Profiler 显示热点集中在 `InstancedMesh2.autoUpdate`、stats 收集和部分资源状态检测逻辑。
- **成因分析**：
  - 静态实例集中在单个 `InstancedMesh2`，BVH 更新和可见性计算默认为逐帧执行。
  - 统计采样虽降频至 0.25 s，但仍需遍历所有 LOD bucket 以导出汇总数据。
  - 缺乏 chunk 粗筛，远离摄像机的大范围实例仍参与 BVH 遍历与 frustum 分类。
- **短期手段**：
  - 针对 `InstancedMesh2.autoUpdate` 开启 `freezeMatrixUpdates` 流程：保持矩阵静态时，跳过 `instanceMatrix` diff 检查。
  - 将统计逻辑改为“增量事件”驱动（仅在 allocate/free/LOD 重新分配时更新计数），减少遍历频率。
  - 为 `InstancedMeshAdapter` 引入运行态开关：视需要暂停 BVH 刷新，仅在相机发生显著移动或配置变更时触发。
- **中期规划**：
  - 接入 `ChunkManager`：使用 clipmap/四叉树将散布按区域拆分，非活跃 chunk 直接停用实例，降低 BVH 尺寸。
  - 允许将远景 impostor 合并为单独的 `InstancedMesh2` 组，缩短每次 BVH 遍历路径。
  - 考察 WebWorker/OffscreenCanvas，分离散布重建与资源加载，减轻主线程负担。
- **监控指标**：
  - CPU 帧时间（Total / Script / Rendering）、`InstancedMesh2` update 耗时、活跃 chunk 数量、BVH 节点访问次数。
  - 与渲染帧同步的“可见实例数 vs. 总实例数”，验证 chunk 剪裁是否生效。

## 6. 工具链 & 资源生产
### 6.1 CLI 结构
```
node tools/vegetation
├─ generate-variants --preset oak_medium --variants 5 --out assets/cache
├─ bake-lod --input assets/cache/oak_medium --lod1 --poly-reduction 0.3
├─ bake-impostor --input assets/cache/oak_medium --resolution 512 --angles 180
├─ build-density --heightmap terrain.png --rules rules.json
└─ pack-textures --input assets/vegetation/textures --output ktx2
```
- 输出 metadata：`assets/cache/oak_medium/meta.json`
  ```json
  {
    "preset": "oak_medium",
    "variants": [
      {
        "seed": 12345,
        "lod0": "oak_medium_v0_lod0.glb",
        "lod1": "oak_medium_v0_lod1.glb",
        "impostor": "oak_medium_v0_impostor.ktx2",
        "lodRanges": [0, 110, 280],
        "windProfile": "deciduous_medium"
      }
    ]
  }
  ```

### 6.2 编辑器/调试工具
- 提供 `VegetationPainter`（可选）：在浏览器内通过鼠标绘制密度图、交互式调节密度/种类。
- `ChunkVisualizer`：显示 clipmap rings、chunk 边界、实例分布热力图。

## 7. 集成与 API
### 7.1 VegetationSystem 类接口
```ts
class VegetationSystem {
  constructor(viewer: Viewer3D, config: VegetationConfig);
  async init(): Promise<void>;
  update(delta: number, camera: THREE.Camera): void;
  dispose(): void;

  setWeatherParams(params: WeatherParams): void; // 供 WeatherManager 调用
  getStats(): VegetationStats;                   // 供监控/调试显示
}
```

### 7.2 与现有框架的协作
- **Viewer3D**：`viewer.registerSystem('vegetation', vegetationSystem);` 在 render loop 里调用 `update`。
- **MaterialPluginManager**：新增插件
  - `BranchesSwayPlugin`（升级）：读取 WindController UBO。
  - `LeavesSwayPlugin`（升级）：支持 LOD 权重。
  - `ImpostorPlugin`：解析 octa 纹理、深度重建。
- **WeatherManager**：`vegetationSystem.setWeatherParams({ windDirection, windSpeed, humidity })`。
- **EffectManager**：确保 impostor pass 参与雾、AO、阴影；必要时添加深度贴图。

## 8. 实施路线与里程碑
| 阶段 | 时间 | 主要内容 | 验收标准 |
| --- | --- | --- | --- |
| A. Instancing 基线 | 2 周 | 接入现版 `TreeInstanceManager`、模板缓存；`rainEnv` 使用实例化；记录 baseline 性能 | 1k 树 draw call < 40，FPS > 80（桌面） |
| B. Clipmap + LOD1 | 3-4 周 | `ChunkManager`、`ScatterManager`、LOD1 低模；GUI 基线 | 在 100k 实例场景中 draw call < 80；LOD 平滑切换 |
| C. Impostor + BVH 剪裁 | 4-5 周 | InstancedMeshAdapter、八面体 impostor、`InstancedMesh2.computeBVH` | 500k 实例 draw call < 120；FPS > 60（桌面高端 GPU） |
| D. 风场与材质 | 2-3 周 | WindController、材质插件升级、天气联动 | 风参数改变实时生效；材质切换不增加 draw call |
| E. Streaming & 工具链 | 持续 | Worker streaming、资源自动加载、CLI 工具 | 大地图场景加载过程中帧率无<50% 波动；资源工具完成文档 |

## 9. 风险评估与缓解
| 风险 | 描述 | 缓解策略 |
| --- | --- | --- |
| BVH 支持缺失或性能不足 | 部分设备/浏览器不支持 `EXT_mesh_gpu_instancing` 优化 | 探测 `InstancedMesh2.computeBVH` 成功与否，必要时回退到 `frustumCulled=false` 的 CPU 剪裁 |
| Impostor 纹理体积过大 | 多树种 + 高分辨率 Octa 贴图 | BasisU 压缩 + mip streaming；按需加载；远景降低分辨率 |
| 草地 overdraw | 草簇多层面片导致 fill-rate 过高 | 深度 pre-pass；alpha dither；使用 SDF shell；降低密度 |
| Streaming 卡顿 | 大量实例/资源瞬时加载 | 分帧加载、优先级队列、内存池复用；Worker 线程生成实例 |
| 移动端内存限制 | 高模/贴图占用过多 | 性能预设（低模/低密度/关闭阴影）；纹理压缩；降低 clipmap 半径 |
| Shader 复杂度高 | 风动 + impostor 导致编译长或运行慢 | 抽象成插件，编译缓存；利用 `#ifdef` 控制分支；资料驱动减少分支 |

## 10. 验收与监控
- **性能场景构建**
  1. `ForestBenchmark`：2 km² 森林 + 500k 树。
  2. `CityParkBenchmark`：建筑遮挡 + 200k 树 + 草地。
- **自动化脚本**：运行 Chrome headless + puppeteer，记录 300 帧平均 FPS、draw call、GPU 时间。
- **工具**：Spector.js 抓帧、WebGL Insights；生成 JSON 报告归档。
- **QA 清单**：LOD 过渡拍照对比、风动画一致性、移动端兼容测试（Chrome/Edge/Android）。

## 11. 后续扩展
- **WebGPU 迁移**：将 VisibilityPipeline 改为 compute shader + indirect draw；InstanceBufferManager 切换到 storage buffer。
- **植被交互**：提供与角色/车辆碰撞体积（使用 SDF 或 Physics proxy）。
- **编辑器支持**：在内部编辑器中添加刷子工具，实时更新密度图和 chunk。
- **生态联动**：为粒子/天气（雪、雨滴附着）提供回调，结合风场统一驱动。

## 12. 立即行动项
1. **短期（当前迭代）**：
   - [x] 完成 `InstancedMeshAdapter` 接入：LOD0/LOD1/Impostor、`computeBVH`、统计输出。
   - [x] `VegetationSystem` 重构为一次性批量写入实例，平帧仅拉取统计。
   - [ ] 侦测 CPU hotspot：为 `update`、`stats`、`InstancedMesh2.autoUpdate` 添加 profiling hook，记录帧时间占比。
   - [ ] 设计并落地事件驱动的实例生命周期（scatter 调整/风场刷新/外部增删），避免全量 respawn。
   - [ ] 调整调试界面：展示 per-LOD 可见计数、BVH 命中率、CPU/GPU 帧时间对比。
2. **中期**：
   - [ ] 将 Shadow LOD、风场 uniform、透明排序纳入适配层。
   - [ ] 扩展 `ChunkManager` → Streaming/Worker：分帧加载、远景卸载、资源池复用。
   - [ ] 优化实时烘焙/缓存流程，支持多树种批量生成 impostor 与 LOD1 低模。
3. **长期**：
   - 考察 WebGPU/compute 版本的剪裁与批处理方案。
   - 构建自动性能回归流程，纳入指标导出与报警。
   - 与 Weather/Wind、材质插件联动，持续完善生态体系。

> 本文档旨在作为 VegetationSystem 重构的详细蓝图。下一步可按“立即行动项”逐条落地，并在每个阶段结束时更新指标与文档。

## 13. 实施流程与作战步骤

### 13.1 总览
1. **准备阶段**：搭建目录、配置基线、性能基准场景。
2. **模块迭代**：按优先级逐步实现各子系统，阶段性可交付。
3. **验证与调优**：每阶段结尾运行基准测试、生成指标报告、更新文档。

### 13.2 详细步骤

#### 步骤 1：项目初始化（已完成）
- [x] 建立 `example/vegetationSystem/` 示例环境与 `VegetationSystem` 入口。
- [x] 拷贝 `InstancedMesh2` 源码至 `lib/instanced-mesh/`，校正构建路径。
- [x] 清理旧版 `InstanceBufferManager` / `VisibilityPipeline`，切换至新适配层。

#### 步骤 2：基础能力对齐（进行中）
- [x] Instanced LOD0/LOD1/Impostor 统一接入，BVH + frustum culling 启用。
- [ ] CPU profiling：记录 autoUpdate、统计采样、散布重建的帧时间占比。
- [ ] 事件化实例管理：实现 `enqueueSpawn` / `enqueueRemoval` 队列，避免全量 respawn。
- [ ] 调试界面升级：添加 LOD 分布、BVH 节点数、CPU/GPU 时间曲线。

#### 步骤 3：空间管理与 streaming（规划）
- [ ] 引入 `ChunkManager`，实现 clipmap/四叉树分块，支持按需激活实例。
- [ ] 设计 chunk 与 `InstancedMeshAdapter` 的接口：chunk 进入/离开 → allocate/free 实例或切换可见性。
- [ ] 将散布生成与资源加载拆分至 Worker/任务队列，平滑 streaming。

#### 步骤 4：生态扩充（规划）
- [ ] 完成 Shadow LOD、风场 uniform、材质插件适配。
- [ ] 扩展 impostor pipeline（TAA、AO、雾等后效支持）。
- [ ] 搭建自动化基准测试脚本，纳入性能回归。

#### 步骤 5：高级优化（规划）
- [ ] 研究 Transform Feedback / compute shader 剪裁与间接绘制路径。
- [ ] 评估 WebGPU 迁移可行性，兼容 `InstancedMesh2` 数据布局。
- [ ] 与天气/交互系统联动（风、降雪、破坏等）。

## 14. 草地与树木实现说明

### 14.1 草地（GrassCluster）

- **实现原理**
  - `TemplateCache.generateGrassTemplate` 使用 `createGrassClusterTemplate` 生成草簇几何，注册 `grass` 材质描述符，并复用与树木相同的资源缓存与引用计数流程。
  - `createGrassMaterial` 通过 `MaterialRegistry` 输出共享材质，在 `onBeforeCompile` 中注入风动顶点代码，由 `InstancedMesh2` 的 `customUniforms` 统一驱动。
  - `VegetationSystem` 借助 `InstancedMeshAdapter` 初始化 LOD0 实例，可根据 `lod.impostorDistance` 自动添加八面体 impostor（LOD2），并启用 BVH 与视锥裁剪。
- **目录结构**
  - `src/world/vegetation/grass/GrassStandard.ts`：草簇几何与材质定义。
  - `src/world/vegetation/resources/TemplateCache.ts`：`generateGrassTemplate` 及草材质描述符注册。
  - `src/world/vegetation/resources/MaterialRegistry.ts`：草材质构建与共享。
  - `example/vegetationSystem/grass.ts`：示例入口，演示草地与大气环境集成。
- **性能优化方案**
  - 依托 `InstancedMesh2` 的 BVH 裁剪与 per-instance frustum culling 控制 draw call。
  - `ScatterManager` 新增 `rect` 区域分布，配合 `areaSize`、`origin` 精确限定草地覆盖范围，避免圆形散布带来的空白区域。
  - LOD 配置基于 impostor 距离，可在远景切换卡板或更低模几何，兼顾近景细节与远景填充率。
  - 风动逻辑集中在共享材质层，减少 Shader 重复编译并保证 Uniform 更新成本固定。
- **使用配置示例**
 ```ts
 new VegetationSystem({
   viewer,
   config: {
     enableMetrics: true,
     layers: {
       grass: {
         presets: ['GrassCluster'],
         scatter: {
           enabled: true,
           count: 20000,
           distribution: 'rect',
           areaSize: { width: 350, height: 350 },
           origin: { x: 0, y: 0, z: 0 },
           scale: { min: 0.85, max: 1.15 },
           rotation: 'randomY',
           seed: 1337,
         },
         lod: {
           impostorDistance: 260,
           hysteresis: 30,
         },
         visibility: {
           bvhMargin: 0.2,
         },
       },
     },
   },
 });
 ```
 - `layers.grass.presets = ['GrassCluster']` 启用草地模板。
 - `distribution: 'rect'` 配合 `areaSize` 与 `origin` 控制草地矩形范围。
 - 设定 `impostorDistance = 0` 可关闭远景卡板，仅保留全细节草簇。

### 14.2 树木（Tree Presets）

- **实现原理**
  - `TemplateCache.generateTemplate` 利用 `lib/tree.js` 的程序化生成器输出枝干与叶片几何，并生成成对的 branch/leaf 材质描述符。
  - `ResourceManager` 负责按 LOD 加载几何与材质，生成八面体 impostor 贴图，并由 `InstancedMeshAdapter` 合并枝干与叶片到单个 `InstancedMesh2` 中，实现多材质分组绘制。
  - `ScatterManager` 依据半径区间与随机旋转在平面散布位置，`VegetationSystem` 统一管理实例分配、统计与资源回收。
- **目录结构**
  - `lib/tree.js`、`lib/TreeInstanceManager.js`：树木程序化生成与 legacy instancing。
  - `lib/presets/*.json`：树木参数预设（Ash/Oak/Pine/Bush 等）。
  - `src/world/vegetation/resources/*`：模板缓存、资源管理、材质注册、类型定义。
  - `src/world/vegetation/scatter/ScatterManager.ts`：树木与草地共用散布逻辑。
  - `src/world/vegetation/VegetationSystem.ts`：总体 orchestrator，负责 rebuild、统计、实例生命周期。
- **性能优化方案**
  - 多级 LOD：近景使用高模枝干+叶片组合网格，中景可扩展低模，远景通过八面体 impostor 降低 fill-rate。
  - BVH 剪裁：初始化时执行 `computeBVH`，配合自动更新的可见性列表减少 draw call。
  - 模板与资源缓存：`TemplateCache`、`ResourceManager` 复用几何和材质，避免多预设重复生成。
  - 统计采样降频至 0.25 s，并通过引用计数释放材质/纹理，控制 CPU 和内存开销。
- **使用配置示例**
 ```ts
 new VegetationSystem({
   viewer,
   config: {
     layers: {
       trees: {
         presets: ['Oak_Medium', 'Pine_Large', 'Bush_2'],
         scatter: {
           enabled: true,
           count: 5000,
           radius: 1200,
           minRadius: 80,
           scale: { min: 0.8, max: 1.3 },
           rotation: 'randomY',
           seed: 2024,
         },
         lod: {
           impostorDistance: 320,
           hysteresis: 45,
         },
         impostor: {
           spritesPerSide: 24,
           textureSize: 2048,
           alphaClamp: 0.12,
           useHemiOctahedron: true,
         },
         visibility: {
           bvhMargin: 1.0,
         },
       },
     },
   },
 });
 ```
 - 图层 `trees` 可混合多种树/灌木；未指定时默认启用全部 `TreePreset`。
  - 调整 `spritesPerSide`、`textureSize`、`alphaClamp` 以平衡 impostor 清晰度与内存占用。
  - 适当增大 `bvhMargin` 可避免高大树木在俯视角度被提前裁剪。
