import * as THREE from 'three';

/**
 * 轻量交互控制器：基于现有 VegetationSystem 的增删改接口，
 * 提供笔刷/路径/区域的基础能力（单层操作）。
 */
class VegetationPainter {
  /**
   * @param {object} options
   * @param {import('../VegetationSystem').default} options.system - VegetationSystem 实例
   * @param {string} options.activeLayer - 初始 layerId
   */
  constructor(options) {
    this.system = options.system;
    this.activeLayer = options.activeLayer ?? 'default';
    this.mode = 'paint'; // paint | single | erase | replace
    this.surfaceTargets = [];
    this.polygonPath = null; // { type, points } 由上层提供，当前仅用于过滤
    this.lastStrokePos = null;

    this.brush = {
      radius: 2,
      density: 0.5, // 每平方米密度（近似）
      strokeSpacing: 0.5, // 相对半径的比例 0~1
      randomScale: [1, 1],
      randomRotationY: true,
      jitter: 0.2, // 位置抖动系数 0~1
      alignToNormal: false
    };
  }

  setActiveLayer(layerId) {
    this.activeLayer = layerId;
  }

  setMode(mode) {
    this.mode = mode;
  }

  setBrush(params = {}) {
    this.brush = {
      ...this.brush,
      ...params
    };
  }

  setPolygon(polygonPath) {
    // { type: 'polygon'|'rect'|'circle'|'curve', points: [...] }
    this.polygonPath = polygonPath;
  }

  setSurfaceTargets(targetIds = []) {
    this.surfaceTargets = Array.isArray(targetIds) ? [...targetIds] : [];
    const layer = this.system?.layerStates?.get(this.activeLayer);
    if (layer?.config?.scatter?.surface) {
      layer.config.scatter.surface.targets = this.surfaceTargets;
    }
  }

  /**
   * 主入口：根据当前模式分发。
   * @param {THREE.Vector3} worldPoint
   * @param {THREE.Vector3} normal
   */
  stroke(worldPoint, normal) {
    if (!worldPoint) return;
    if (!this._layerReady()) return;
    if (!this._shouldStroke(worldPoint)) return;

    if (this.mode === 'erase') {
      this._eraseAt(worldPoint);
      return;
    }
    if (this.mode === 'replace') {
      this._replaceAt(worldPoint, normal);
      return;
    }
    // paint / single 统一走添加
    this._paintAt(worldPoint, normal, { single: this.mode === 'single' });
  }

  single(worldPoint, normal) {
    this.setMode('single');
    this.stroke(worldPoint, normal);
  }

  erase(worldPoint) {
    this.setMode('erase');
    this.stroke(worldPoint);
  }

  replace(worldPoint, normal) {
    this.setMode('replace');
    this.stroke(worldPoint, normal);
  }

  /**
   * 占位：区域填充可在上层调用系统原有 replaceLayers 实现。
   */
  commitPolygonFill() {
    console.warn('[VegetationPainter] commitPolygonFill not implemented; use system scatter.');
  }

  _layerReady() {
    if (!this.system?.layerStates?.has(this.activeLayer)) {
      console.warn(`[VegetationPainter] layer "${this.activeLayer}" not ready`);
      return false;
    }
    const layer = this.system.layerStates.get(this.activeLayer);
    if (!layer.instancedAdapter) {
      console.warn(`[VegetationPainter] layer "${this.activeLayer}" has no instancedAdapter`);
      return false;
    }
    return true;
  }

  _shouldStroke(worldPoint) {
    if (!this.lastStrokePos) {
      this.lastStrokePos = worldPoint.clone();
      return true;
    }
    const spacing = Math.max(0.01, this.brush.strokeSpacing) * this.brush.radius;
    if (this.lastStrokePos.distanceTo(worldPoint) >= spacing) {
      this.lastStrokePos.copy(worldPoint);
      return true;
    }
    return false;
  }

  _pickPreset(layer) {
    if (layer?.config?.presets?.length) {
      return layer.config.presets[0];
    }
    const keys = layer?.activePresets;
    if (Array.isArray(keys) && keys.length) {
      return keys[0];
    }
    console.warn(`[VegetationPainter] no presets in layer "${this.activeLayer}"`);
    return null;
  }

  _paintAt(worldPoint, normal, options = {}) {
    const layer = this.system.layerStates.get(this.activeLayer);
    const preset = this._pickPreset(layer);
    if (!preset) return;

    // 近似按面积算目标数量
    const {radius} = this.brush;
    const count = options.single ? 1 : Math.max(1, Math.ceil(this.brush.density * Math.PI * radius * radius));

    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < count; i += 1) {
      const offset = this._randomOffset(radius);
      const pos = worldPoint.clone().add(offset);
      if (this.polygonPath && !this._pointInPolygon(pos)) {
        continue;
      }
      const scaleVal = this._randomInRange(this.brush.randomScale[0], this.brush.randomScale[1]);
      const scale = new THREE.Vector3(scaleVal, scaleVal, scaleVal);
      const rotation = new THREE.Quaternion();
      if (this.brush.randomRotationY) {
        rotation.setFromAxisAngle(up, Math.random() * Math.PI * 2);
      }
      if (this.brush.alignToNormal && normal?.isVector3) {
        const alignQuat = new THREE.Quaternion().setFromUnitVectors(up, normal.clone().normalize());
        rotation.premultiply(alignQuat);
      }
      this.system.addInstance(this.activeLayer, {
        preset,
        position: pos,
        rotation,
        scale
      });
      if (options.single) break;
    }
  }

  _eraseAt(worldPoint) {
    const {radius} = this.brush;
    const nearby = this.system.queryNearby(this.activeLayer, worldPoint, radius, 32);
    nearby.forEach(item => {
      this.system.removeInstance(this.activeLayer, item.id);
    });
  }

  _replaceAt(worldPoint, normal) {
    const {radius} = this.brush;
    const nearby = this.system.queryNearby(this.activeLayer, worldPoint, radius, 1);
    if (!nearby.length) {
      this._paintAt(worldPoint, normal, { single: true });
      return;
    }
    const target = nearby[0];
    this.system.removeInstance(this.activeLayer, target.id);
    this._paintAt(worldPoint, normal, { single: true });
  }

  _randomOffset(radius) {
    const r = radius * Math.sqrt(Math.random());
    const theta = Math.random() * Math.PI * 2;
    const jitter = Math.max(0, Math.min(1, this.brush.jitter));
    const x = r * Math.cos(theta) * (1 + jitter * (Math.random() - 0.5));
    const z = r * Math.sin(theta) * (1 + jitter * (Math.random() - 0.5));
    return new THREE.Vector3(x, 0, z);
  }

  _randomInRange(min, max) {
    const a = Number(min ?? 1);
    const b = Number(max ?? a);
    if (a === b) return a;
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    return lo + Math.random() * (hi - lo);
  }

  // 简单点内判断（仅 polygon，XZ 平面），其他形状可由上层先行过滤
  _pointInPolygon(point) {
    if (!this.polygonPath?.points?.length) return true;
    const pts = this.polygonPath.points;
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i].x ?? pts[i][0];
      const zi = pts[i].z ?? pts[i][1] ?? pts[i][2];
      const xj = pts[j].x ?? pts[j][0];
      const zj = pts[j].z ?? pts[j][1] ?? pts[j][2];
      const intersect =
        xi > point.x !== xj > point.x &&
        point.z <
          ((zj - zi) * (point.x - xi)) / ((xj - xi) || 1e-6) +
            zi;
      if (intersect) inside = !inside;
    }
    return inside;
  }
}

export default VegetationPainter;
