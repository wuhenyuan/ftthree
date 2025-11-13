import * as THREE from 'three';

/**
 * 散布配置，定义了实例数量、范围、随机种子等参数。
 */
export interface ScatterConfig {
  presets: string[];
  count: number;
  radius: number;
  minRadius?: number;
  seed?: number;
  scale?: {
    min: number;
    max: number;
  };
  rotation?: 'aligned' | 'randomY';
  distribution?: 'disk' | 'rect';
  areaSize?: {
    width: number;
    height: number;
  };
  origin?: THREE.Vector3 | { x: number; y: number; z: number };
}

/**
 * 单个散布实例的数据记录。
 */
export interface ScatterInstance {
  id: string;
  preset: string;
  position: THREE.Vector3;
  rotation: THREE.Quaternion;
  scale: THREE.Vector3;
  userData?: Record<string, unknown>;
}

/**
 * 基于种子的轻量级伪随机数生成器，保证多环境一致性。
 */
function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function toVector3(input?: THREE.Vector3 | { x: number; y: number; z: number }): THREE.Vector3 {
  if (!input) {
    return new THREE.Vector3(0, 0, 0);
  }
  if ((input as THREE.Vector3).isVector3) {
    return (input as THREE.Vector3).clone();
  }
  const { x = 0, y = 0, z = 0 } = input as { x?: number; y?: number; z?: number };
  return new THREE.Vector3(x, y, z);
}

export class ScatterManager {
  private config: ScatterConfig;
  private instances: ScatterInstance[] = [];
  private rng = Math.random;

  /**
   * 初始化散布管理器，可选传入固定种子以复现结果。
   */
  constructor(config: ScatterConfig) {
    this.config = { ...config };
    if (typeof config.seed === 'number') {
      this.rng = createRng(config.seed);
    }
  }

  /**
   * 根据当前配置生成新的散布结果。
   */
  generate(): ScatterInstance[] {
    const {
      presets,
      count,
      radius,
      minRadius = 0,
      scale = { min: 0.85, max: 1.25 },
      rotation = 'randomY',
      distribution = 'disk',
      areaSize,
      origin,
    } = this.config;

    const instances: ScatterInstance[] = [];
    if (!presets.length || count <= 0 || radius <= 0) {
      this.instances = instances;
      return instances;
    }

    const nextFloat = this.rng;
    // 计算缩放范围，允许 min == max 时得到恒定缩放。
    const scaleSpan = Math.max(0, scale.max - scale.min);
    const originVec = toVector3(origin);
    const rectWidth = areaSize?.width ?? radius * 2;
    const rectHeight = areaSize?.height ?? radius * 2;

    for (let i = 0; i < count; i++) {
      // 均匀随机抽取预设。
      const preset = presets[Math.floor(nextFloat() * presets.length) % presets.length];

      let position: THREE.Vector3;
      if (distribution === 'rect') {
        const x = originVec.x + (nextFloat() - 0.5) * rectWidth;
        const z = originVec.z + (nextFloat() - 0.5) * rectHeight;
        position = new THREE.Vector3(x, originVec.y, z);
      } else {
        const r = minRadius + nextFloat() * Math.max(0, radius - minRadius);
        const theta = nextFloat() * Math.PI * 2;
        position = new THREE.Vector3(
          originVec.x + Math.cos(theta) * r,
          originVec.y,
          originVec.z + Math.sin(theta) * r,
        );
      }

      let quaternion: THREE.Quaternion;
      if (rotation === 'randomY') {
        // 随机绕 Y 轴旋转，营造自然的摆放效果。
        quaternion = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, nextFloat() * Math.PI * 2, 0));
      } else {
        quaternion = new THREE.Quaternion();
      }

      const uniformScale = scale.min + scaleSpan * nextFloat();
      const scaleVector = new THREE.Vector3(uniformScale, uniformScale, uniformScale);

      instances.push({
        id: `${preset}-${i}`,
        preset,
        position,
        rotation: quaternion,
        scale: scaleVector,
      });
    }

    this.instances = instances;
    return instances;
  }

  /**
   * 获取最近一次生成的散布结果。
   */
  getInstances(): ScatterInstance[] {
    return this.instances;
  }

  /**
   * 更新散布配置，可选重新指定种子以获得稳定结果。
   */
  updateConfig(config: Partial<ScatterConfig>): void {
    this.config = { ...this.config, ...config };
    if (typeof config.seed === 'number') {
      this.rng = createRng(config.seed);
    }
  }
}

export default ScatterManager;

