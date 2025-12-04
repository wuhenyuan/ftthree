import ashSmall from './ash_small.json';
import ashMedium from './ash_medium.json';
import ashLarge from './ash_large.json';
import aspenSmall from './aspen_small.json';
import aspenMedium from './aspen_medium.json';
import aspenLarge from './aspen_large.json';
import bush1 from './bush_1.json';
import bush2 from './bush_2.json';
import bush3 from './bush_3.json';
import oakSmall from './oak_small.json';
import oakMedium from './oak_medium.json';
import oakLarge from './oak_large.json';
import pineSmall from './pine_small.json';
import pineMedium from './pine_medium.json';
import pineLarge from './pine_large.json';
import TreeOptions from '../options.js';

export const TreePreset = {
  'Ash Small': ashSmall,
  'Ash Medium': ashMedium,
  'Ash Large': ashLarge,
  'Aspen Small': aspenSmall,
  'Aspen Medium': aspenMedium,
  'Aspen Large': aspenLarge,
  'Bush 1': bush1,
  'Bush 2': bush2,
  'Bush 3': bush3,
  'Oak Small': oakSmall,
  'Oak Medium': oakMedium,
  'Oak Large': oakLarge,
  'Pine Small': pineSmall,
  'Pine Medium': pineMedium,
  'Pine Large': pineLarge,
};

/**
 * @param {string} name The name of the preset to load
 * @returns {TreeOptions}
 */
export function loadPreset(name) {
  const preset = TreePreset[name];
  return preset ? structuredClone(preset) : new TreeOptions();
}

/**
 * 性能优化：降低预设的面数
 * @param {Object} preset - 树的预设配置
 * @param {number} quality - 质量等级 0-1，0=最低面数，1=原始面数
 * @returns {Object} - 优化后的预设
 */
export function optimizePresetQuality(preset, quality = 0.5) {
  const optimized = structuredClone(preset);
  const q = Math.max(0, Math.min(1, quality));

  // 优化分支参数
  if (optimized.branch) {
    // 减少子分支数量
    Object.keys(optimized.branch.children).forEach(level => {
      optimized.branch.children[level] = Math.max(
        2,
        Math.round(optimized.branch.children[level] * (0.3 + q * 0.7)),
      );
    });

    // 减少分段数
    Object.keys(optimized.branch.sections).forEach(level => {
      optimized.branch.sections[level] = Math.max(
        2,
        Math.round(optimized.branch.sections[level] * (0.4 + q * 0.6)),
      );
    });

    // 减少径向分段
    Object.keys(optimized.branch.segments).forEach(level => {
      optimized.branch.segments[level] = Math.max(
        3,
        Math.round(optimized.branch.segments[level] * (0.5 + q * 0.5)),
      );
    });
  }

  // 优化叶片
  if (optimized.leaves) {
    // 低质量时使用单面 billboard
    if (q < 0.7 && optimized.leaves.billboard === 'double') {
      optimized.leaves.billboard = 'single';
    }

    // 减少叶片数量
    if (optimized.leaves.count) {
      optimized.leaves.count = Math.max(
        3,
        Math.round(optimized.leaves.count * (0.5 + q * 0.5)),
      );
    }
  }

  return optimized;
}

/**
 * 加载并优化预设
 * @param {string} name - 预设名称
 * @param {number} quality - 质量等级 0-1
 * @returns {Object}
 */
export function loadOptimizedPreset(name, quality = 0.5) {
  const preset = loadPreset(name);
  return optimizePresetQuality(preset, quality);
}
