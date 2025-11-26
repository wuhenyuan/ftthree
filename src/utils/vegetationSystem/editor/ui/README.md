# 植被编辑器 UI 系统

完整的植被编辑器 Web UI 交互系统，为 VegetationSystem 提供直观的可视化编辑界面。

## 📁 文件结构

```
editor/
├── ui/
│   ├── VegetationEditorUI.js          # 主UI控制器
│   ├── components/
│   │   ├── TopToolbar.js              # 顶部工具栏
│   │   ├── LeftPanel.js               # 左侧控制面板
│   │   ├── BrushSlider.js             # 滑块组件
│   │   ├── PresetWeightEditor.js      # Preset权重编辑器
│   │   ├── StatusBar.js               # 底部状态栏
│   │   ├── BrushCursorVisualizer.js   # 3D笔刷光标
│   │   └── KeyboardHandler.js         # 快捷键处理
│   ├── styles/
│   │   └── editor.css                 # 完整样式表
│   └── usage-example.js               # 使用示例
```

## ✨ 核心功能

### 🎨 可视化编辑
- **笔刷绘制** - 使用圆形笔刷绘制植被实例
- **擦除模式** - 删除笔刷范围内的实例
- **单点放置** - 精确放置单个实例
- **替换模式** - 替换现有实例

### 🎛️ 参数控制
- **笔刷参数** - 半径、密度、间距、抖动
- **变换设置** - 随机旋转、法线对齐、缩放范围
- **Preset 管理** - 可视化权重编辑器

### ⌨️ 快捷键
- `Q/W/E/R` - 切换编辑模式
- `[/]` - 调整笔刷大小
- `Shift` - 临时单点模式
- `Alt` - 临时擦除模式
- `Ctrl+Z/Ctrl+Shift+Z` - 撤销/重做（待实现）

### 📊 实时反馈
- 3D笔刷光标可视化
- 密度点预览
- HUD统计信息
- 操作状态提示

## 🚀 快速开始

### 1. 基础集成

```javascript
import VegetationEditorUI from './editor/ui/VegetationEditorUI.js';

// 初始化编辑器
const editorUI = new VegetationEditorUI({
  app: myThreeApp,
  vegetationSystem: myVegetationSystem,
  containerId: 'editor-container'
});
```

### 2. HTML 容器

```html
<div id="editor-container"></div>
<link rel="stylesheet" href="path/to/editor.css">
```

### 3. 渲染循环

```javascript
function animate() {
  requestAnimationFrame(animate);
  
  // 更新植被系统
  vegetationSystem.update(camera, { enableWorker: true });
  
  // 更新交互管理器
  editorUI.interactionManager.update(deltaTime);
  
  // 渲染
  renderer.render(scene, camera);
}
```

## 📐 UI 布局

```
┌─────────────────────────────────────────────────┐
│  顶部工具栏                                        │
│  [Paint|Erase|Single|Replace] [Layer▼] [⟲⟳]     │
├────────────┬────────────────────────────────────┤
│ 左侧面板   │     3D 视口                         │
│            │                                    │
│ 笔刷设置   │     ○ 笔刷光标                      │
│ ▓ 半径     │     · 密度预览                      │
│ ▓ 密度     │     ┼ 十字定位                      │
│ ▓ 间距     │                                    │
│            │     [HUD: 统计信息]                 │
│ Preset     │                                    │
│ 🌲 50%     │                                    │
│ 🌲 30%     │                                    │
│ 🌳 20%     │                                    │
├────────────┴────────────────────────────────────┤
│  状态栏: Layer | Instances | Memory | 操作提示   │
└─────────────────────────────────────────────────┘
```

## 🎨 主题定制

CSS变量支持主题定制：

```css
:root {
  --accent-color: #00aaff;    /* 主色调 */
  --active-color: #00ff88;    /* 激活色 */
  --bg-panel: #252525;        /* 面板背景 */
  /* ... */
}
```

## 📚 API 文档

### VegetationEditorUI

主UI控制器类。

#### 构造函数

```javascript
new VegetationEditorUI({
  app: Object,              // Three.js 应用实例
  vegetationSystem: Object, // VegetationSystem 实例
  containerId: String       // HTML容器ID
})
```

#### 方法

- `updateHUD()` - 更新HUD显示
- `setBrushCursorVisible(visible)` - 显示/隐藏笔刷光标
- `updateBrushCursor(position)` - 更新光标位置
- `getState()` - 获取编辑器状态
- `destroy()` - 销毁编辑器

### TopToolbar

顶部工具栏组件。

- 模式按钮组
- 图层选择下拉框
- 撤销/重做按钮
- 设置按钮

### LeftPanel

左侧控制面板。

- 笔刷参数滑块
- 变换设置复选框
- Preset权重编辑器

### BrushCursorVisualizer

3D笔刷光标可视化。

- `update(position)` - 更新位置
- `updateSettings(settings)` - 更新笔刷设置
- `setVisible(visible)` - 显示/隐藏

## 🔧 扩展开发

### 添加新的笔刷模式

1. 在 `VegetationInteractionManager` 中添加模式
2. 在 `TopToolbar.createModeSection()` 添加按钮
3. 实现对应的绘制逻辑

### 自定义面板组件

```javascript
class CustomPanel {
  constructor(options) {
    this.element = this.create();
  }
  
  create() {
    const panel = document.createElement('div');
    panel.className = 'custom-panel';
    // ... 创建UI
    return panel;
  }
}
```

### 添加新的快捷键

在 `KeyboardHandler.handleKeyDown()` 中添加：

```javascript
if (key === 'your-key') {
  // 处理逻辑
}
```

## 🐛 已知限制

- 撤销/重做功能尚未实现（需要 History 系统）
- 多边形/矩形/圆形填充模式需要额外实现
- 预设的添加/保存功能待完善

## 📄 许可

MIT License

---

**快速链接**:
- [完整设计文档](file:///C:/Users/luxiding/.gemini/antigravity/brain/991195a6-4673-4f46-b3f6-38150f758728/implementation_plan.md)
- [使用示例](./usage-example.js)
- [架构文档](../../架构文档.md)
