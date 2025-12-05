import * as THREE from 'three';
import RNG from './rng.js';
import { Branch } from './branch.js';
import { Billboard, TreeType } from './enums.js';
import TreeOptions from './options.js';
import { loadPreset } from './presets/index.js';
import { getBarkTexture, getLeafTexture } from './textures.js';

const branchMaterialCache = new Map();
const leafMaterialCache = new Map();

const SHARED_MATERIAL_FLAG = '__shared';

function getBranchMaterialKey(options) {
  const { bark } = options;
  const scale = bark.textureScale || { x: 1, y: 1 };
  return [
    bark.type,
    bark.tint,
    bark.flatShading ? 1 : 0,
    bark.textured ? 1 : 0,
    scale.x,
    scale.y,
  ].join('|');
}

function getSharedBranchMaterial(options) {
  const key = getBranchMaterialKey(options);
  if (!branchMaterialCache.has(key)) {
    const mat = new THREE.MeshPhongMaterial({
      name: 'branches',
      flatShading: options.bark.flatShading,
      color: new THREE.Color(options.bark.tint),
    });

    if (options.bark.textured) {
      mat.aoMap = getBarkTexture(options.bark.type, 'ao', options.bark.textureScale);
      mat.map = getBarkTexture(options.bark.type, 'color', options.bark.textureScale);
      mat.normalMap = getBarkTexture(options.bark.type, 'normal', options.bark.textureScale);
      mat.roughnessMap = getBarkTexture(options.bark.type, 'roughness', options.bark.textureScale);
    }

    mat.userData = mat.userData || {};
    mat.userData[SHARED_MATERIAL_FLAG] = true;
    mat.userData.branchKey = key;
    branchMaterialCache.set(key, mat);
  }

  return branchMaterialCache.get(key);
}

function getLeavesMaterialKey(options) {
  const { leaves } = options;
  return [
    leaves.type,
    leaves.tint,
    leaves.alphaTest,
    leaves.billboard,
  ].join('|');
}

function getSharedLeavesMaterial(options) {
  const key = getLeavesMaterialKey(options);
  if (!leafMaterialCache.has(key)) {
    const mat = new THREE.MeshPhongMaterial({
      name: 'leaves',
      map: getLeafTexture(options.leaves.type),
      color: new THREE.Color(options.leaves.tint),
      // 性能优化：使用 FrontSide 替代 DoubleSide 减少渲染量
      side: THREE.FrontSide,
      // 性能优化：降低 alphaTest 阈值，开启 alphaToCoverage 配合 MSAA 获得更好效果
      alphaTest: Math.min(options.leaves.alphaTest, 0.3),
      alphaToCoverage: true,
      dithering: true
    });

    mat.onBeforeCompile = shader => {
      shader.uniforms.uTime = { value: 0 };
      shader.uniforms.uWindStrength = { value: new THREE.Vector3(0.5, 0, 0.5) };
      shader.uniforms.uWindFrequency = { value: 0.5 };
      shader.uniforms.uWindScale = { value: 70 };

      shader.vertexShader =
        `
        uniform float uTime;
        uniform vec3 uWindStrength;
        uniform float uWindFrequency;
        uniform float uWindScale;
        ` + shader.vertexShader;

      shader.vertexShader = shader.vertexShader.replace(
        `void main() {`,
        `
        // 性能优化：用简化的伪随机波替代复杂的 Simplex Noise
        // 结合 sin 和 hash 实现轻量级风吹效果
        float hash(vec3 p) {
            p = fract(p * 0.3183099 + 0.1);
            p *= 17.0;
            return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }

        float cheapNoise(vec3 p) {
            vec3 i = floor(p);
            vec3 f = fract(p);
            f = f * f * (3.0 - 2.0 * f); // smoothstep
            
            float a = hash(i);
            float b = hash(i + vec3(1.0, 0.0, 0.0));
            float c = hash(i + vec3(0.0, 1.0, 0.0));
            float d = hash(i + vec3(1.0, 1.0, 0.0));
            
            float ab = mix(a, b, f.x);
            float cd = mix(c, d, f.x);
            
            return mix(ab, cd, f.y) * 2.0 - 1.0;
        }

        void main() {
        `
      );

      shader.vertexShader = shader.vertexShader.replace(
        `#include <begin_vertex>`,
        `#include <begin_vertex>
          // 深度渲染时跳过风吹动画计算
          #ifndef DEPTH_PASS
          float sway = cheapNoise(position.xyz / uWindScale + vec3(uTime * uWindFrequency, 0.0, uTime * uWindFrequency * 0.7));
          transformed += sway * uWindStrength;
          #endif
        `
      );

      mat.userData.shader = shader;
    };

    mat.userData = mat.userData || {};
    mat.userData[SHARED_MATERIAL_FLAG] = true;
    mat.userData.leafKey = key;
    leafMaterialCache.set(key, mat);
  }

  return leafMaterialCache.get(key);
}

function disposeMaterialIfOwned(material) {
  if (material && !material.userData?.[SHARED_MATERIAL_FLAG]) {
    material.dispose();
  }
}

export class Tree extends THREE.Group {
  /**
   * @type {RNG}
   */
  rng;

  /**
   * @type {TreeOptions}
   */
  options;

  /**
   * @type {Branch[]}
   */
  branchQueue = [];

  /**
   * @param {TreeOptions} params
   */
  constructor(options = new TreeOptions()) {
    super();
    this.name = 'Tree';
    this.branchesMesh = new THREE.Mesh();
    this.leavesMesh = new THREE.Mesh();
    this.add(this.branchesMesh);
    this.add(this.leavesMesh);
    this.options = options;
  }

  update(elapsedTime) {
    const leafShader = this.leavesMesh.material.userData.shader;
    if (leafShader) {
      leafShader.uniforms.uTime.value = elapsedTime;
    }
  }

  /**
   * Loads a preset tree from JSON
   * @param {string} preset
   */
  loadPreset(name) {
    const json = loadPreset(name);
    this.loadFromJson(json);
  }

  /**
   * Loads a tree from JSON
   * @param {TreeOptions} json
   */
  loadFromJson(json) {
    this.options.copy(json);
    this.generate();
  }

  /**
   * Generate a new tree
   * @param {Object} opts - 生成选项
   * @param {number} opts.quality - 质量等级 0-1，默认 1（原始质量）
   */
  generate(opts = {}) {
    const quality = Math.max(0, Math.min(1, opts.quality ?? 1));

    // 性能优化：根据 quality 强制限制参数上限
    if (quality < 1) {
      this._applyQualityLimits(quality);
    }

    // Clean up old geometry
    this.branches = {
      verts: [],
      normals: [],
      indices: [],
      uvs: [],
      windFactor: [],
    };

    this.leaves = {
      verts: [],
      normals: [],
      indices: [],
      uvs: []
    };

    this.rng = new RNG(this.options.seed);

    // Create the trunk of the tree first
    this.branchQueue.push(
      new Branch(
        new THREE.Vector3(),
        new THREE.Euler(),
        this.options.branch.length[0],
        this.options.branch.radius[0],
        0,
        this.options.branch.sections[0],
        this.options.branch.segments[0]
      )
    );

    while (this.branchQueue.length > 0) {
      const branch = this.branchQueue.shift();
      this.generateBranch(branch);
    }

    this.createBranchesGeometry();
    this.createLeavesGeometry();
  }

  /**
   * 根据质量等级强制限制参数
   * @private
   */
  _applyQualityLimits(quality) {
    const { branch, leaves } = this.options;
    const q = quality;

    // 最大分支数量限制（这是最大的性能影响因素）
    const maxChildren = {
      0: Math.max(2, Math.round(4 + q * 6)),   // 2-10
      1: Math.max(2, Math.round(2 + q * 5)),   // 2-7
      2: Math.max(2, Math.round(2 + q * 3)),   // 2-5
    };

    // 最大分段数限制
    const maxSections = {
      0: Math.max(3, Math.round(4 + q * 8)),   // 3-12
      1: Math.max(2, Math.round(3 + q * 7)),   // 2-10
      2: Math.max(2, Math.round(2 + q * 6)),   // 2-8
      3: Math.max(2, Math.round(2 + q * 4)),   // 2-6
    };

    // 最大径向分段限制
    const maxSegments = {
      0: Math.max(3, Math.round(4 + q * 4)),   // 3-8
      1: Math.max(3, Math.round(3 + q * 3)),   // 3-6
      2: Math.max(3, Math.round(3 + q * 1)),   // 3-4
      3: 3,
    };

    // 应用限制
    Object.keys(branch.children).forEach(level => {
      const limit = maxChildren[level] ?? 3;
      branch.children[level] = Math.min(branch.children[level], limit);
    });

    Object.keys(branch.sections).forEach(level => {
      const limit = maxSections[level] ?? 4;
      branch.sections[level] = Math.min(branch.sections[level], limit);
    });

    Object.keys(branch.segments).forEach(level => {
      const limit = maxSegments[level] ?? 3;
      branch.segments[level] = Math.min(branch.segments[level], limit);
    });

    // 低质量时减少叶片数量并使用单面
    if (q < 0.7) {
      leaves.billboard = 'single';
      leaves.count = Math.max(3, Math.round(leaves.count * (0.4 + q * 0.6)));
    }
  }

  /**
   * 根据分支半径动态计算合适的径向分段数
   * 粗枝需要更多分段以保持圆滑，细枝用少量分段即可
   * @private
   */
  _getAdaptiveSegments(radius, baseSegments) {
    // 半径阈值：小于 0.3 的细枝用最少分段
    if (radius < 0.15) return 3;
    if (radius < 0.3) return Math.min(4, baseSegments);
    if (radius < 0.5) return Math.min(5, baseSegments);
    if (radius < 1.0) return Math.min(6, baseSegments);
    return baseSegments;
  }

  /**
   * 根据分支长度和半径动态计算合适的截面分段数
   * @private
   */
  _getAdaptiveSections(length, radius, baseSections) {
    // 短分支不需要那么多截面
    const lengthFactor = Math.max(2, Math.ceil(length / 5));
    // 细分支也不需要那么多截面
    const radiusFactor = radius < 0.3 ? 0.5 : (radius < 0.6 ? 0.7 : 1.0);
    return Math.max(2, Math.min(baseSections, Math.round(lengthFactor * radiusFactor)));
  }

  /**
   * Generates a new branch
   * @param {Branch} branch
   * @returns
   */
  generateBranch(branch) {
    // 性能优化：根据分支粗细动态计算实际使用的分段数
    const actualSegments = this._getAdaptiveSegments(branch.radius, branch.segmentCount);
    const actualSections = this._getAdaptiveSections(branch.length, branch.radius, branch.sectionCount);

    // Used later for geometry index generation
    const indexOffset = this.branches.verts.length / 3;

    let sectionOrientation = branch.orientation.clone();
    let sectionOrigin = branch.origin.clone();
    let sectionLength =
      branch.length /
      actualSections /
      (this.options.type === 'Deciduous' ? this.options.branch.levels - 1 : 1);

    // This information is used for generating child branches after the branch
    // geometry has been constructed
    let sections = [];

    for (let i = 0; i <= actualSections; i++) {
      let sectionRadius = branch.radius;

      // If final section of final level, set radius to effecively zero
      if (i === actualSections && branch.level === this.options.branch.levels) {
        sectionRadius = 0.001;
      } else if (this.options.type === TreeType.Deciduous) {
        sectionRadius *= 1 - this.options.branch.taper[branch.level] * (i / actualSections);
      } else if (this.options.type === TreeType.Evergreen) {
        // Evergreens do not have a terminal branch so they have a taper of 1
        sectionRadius *= 1 - i / actualSections;
      }

      // Create the segments that make up this section.
      let first;
      for (let j = 0; j < actualSegments; j++) {
        let angle = (2.0 * Math.PI * j) / actualSegments;

        // Create the segment vertex
        const vertex = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle))
          .multiplyScalar(sectionRadius)
          .applyEuler(sectionOrientation)
          .add(sectionOrigin);

        const normal = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle))
          .applyEuler(sectionOrientation)
          .normalize();

        const uv = new THREE.Vector2(j / actualSegments, i % 2 === 0 ? 0 : 1);

        this.branches.verts.push(...Object.values(vertex));
        this.branches.normals.push(...Object.values(normal));
        this.branches.uvs.push(...Object.values(uv));

        if (j === 0) {
          first = { vertex, normal, uv };
        }
      }

      // Duplicate the first vertex so there is continuity in the UV mapping
      this.branches.verts.push(...Object.values(first.vertex));
      this.branches.normals.push(...Object.values(first.normal));
      this.branches.uvs.push(1, first.uv.y);

      // Use this information later on when generating child branches
      sections.push({
        origin: sectionOrigin.clone(),
        orientation: sectionOrientation.clone(),
        radius: sectionRadius
      });

      sectionOrigin.add(new THREE.Vector3(0, sectionLength, 0).applyEuler(sectionOrientation));

      // Perturb the orientation of the next section randomly. The higher the
      // gnarliness, the larger potential perturbation
      const gnarliness =
        Math.max(1, 1 / Math.sqrt(sectionRadius)) * this.options.branch.gnarliness[branch.level];

      sectionOrientation.x += this.rng.random(gnarliness, -gnarliness);
      sectionOrientation.z += this.rng.random(gnarliness, -gnarliness);

      // Apply growth force to the branch
      const qSection = new THREE.Quaternion().setFromEuler(sectionOrientation);

      const qTwist = new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(0, 1, 0),
        this.options.branch.twist[branch.level]
      );

      const qForce = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3().copy(this.options.branch.force.direction)
      );

      qSection.multiply(qTwist);
      qSection.rotateTowards(qForce, this.options.branch.force.strength / sectionRadius);

      sectionOrientation.setFromQuaternion(qSection);
    }

    // 传递实际使用的分段数给索引生成
    this.generateBranchIndices(indexOffset, { ...branch, sectionCount: actualSections, segmentCount: actualSegments });

    // Deciduous trees have a terminal branch that grows out of the
    // end of the parent branch
    if (this.options.type === 'deciduous') {
      const lastSection = sections[sections.length - 1];

      if (branch.level < this.options.branch.levels) {
        this.branchQueue.push(
          new Branch(
            lastSection.origin,
            lastSection.orientation,
            this.options.branch.length[branch.level + 1],
            lastSection.radius,
            branch.level + 1,
            // Section count and segment count must be same as parent branch
            // since the child branch is growing from the end of the parent branch
            branch.sectionCount,
            branch.segmentCount
          )
        );
      } else {
        this.generateLeaf(lastSection.origin, lastSection.orientation);
      }
    }

    // If we are on the last branch level, generate leaves
    if (branch.level === this.options.branch.levels) {
      this.generateLeaves(sections);
    } else if (branch.level < this.options.branch.levels) {
      this.generateChildBranches(
        this.options.branch.children[branch.level],
        branch.level + 1,
        sections
      );
    }
  }

  /**
   * Generate branches from a parent branch
   * @param {number} count The number of child branches to generate
   * @param {number} level The level of the child branches
   * @param {{
   *  origin: THREE.Vector3,
   *  orientation: THREE.Euler,
   *  radius: number
   * }[]} sections The parent branch's sections
   * @returns
   */
  generateChildBranches(count, level, sections) {
    const radialOffset = this.rng.random();

    for (let i = 0; i < count; i++) {
      // Determine how far along the length of the parent branch the child
      // branch should originate from (0 to 1)
      let childBranchStart = this.rng.random(1.0, this.options.branch.start[level]);

      // Find which sections are on either side of the child branch origin point
      // so we can determine the origin, orientation and radius of the branch
      const sectionIndex = Math.floor(childBranchStart * (sections.length - 1));
      let sectionA, sectionB;
      sectionA = sections[sectionIndex];
      if (sectionIndex === sections.length - 1) {
        sectionB = sectionA;
      } else {
        sectionB = sections[sectionIndex + 1];
      }

      // Find normalized distance from section A to section B (0 to 1)
      const alpha =
        (childBranchStart - sectionIndex / (sections.length - 1)) / (1 / (sections.length - 1));

      // Linearly interpolate origin from section A to section B
      const childBranchOrigin = new THREE.Vector3().lerpVectors(
        sectionA.origin,
        sectionB.origin,
        alpha
      );

      // Linearly interpolate radius
      const childBranchRadius =
        this.options.branch.radius[level] *
        ((1 - alpha) * sectionA.radius + alpha * sectionB.radius);

      // Linearlly interpolate the orientation
      const qA = new THREE.Quaternion().setFromEuler(sectionA.orientation);
      const qB = new THREE.Quaternion().setFromEuler(sectionB.orientation);
      const parentOrientation = new THREE.Euler().setFromQuaternion(qB.slerp(qA, alpha));

      // Calculate the angle offset from the parent branch and the radial angle
      const radialAngle = 2.0 * Math.PI * (radialOffset + i / count);
      const q1 = new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(1, 0, 0),
        this.options.branch.angle[level] / (180 / Math.PI)
      );
      const q2 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), radialAngle);
      const q3 = new THREE.Quaternion().setFromEuler(parentOrientation);

      const childBranchOrientation = new THREE.Euler().setFromQuaternion(
        q3.multiply(q2.multiply(q1))
      );

      let childBranchLength =
        this.options.branch.length[level] *
        (this.options.type === TreeType.Evergreen ? 1.0 - childBranchStart : 1.0);

      this.branchQueue.push(
        new Branch(
          childBranchOrigin,
          childBranchOrientation,
          childBranchLength,
          childBranchRadius,
          level,
          this.options.branch.sections[level],
          this.options.branch.segments[level]
        )
      );
    }
  }

  /**
   * Logic for spawning child branches from a parent branch's section
   * @param {{
   *  origin: THREE.Vector3,
   *  orientation: THREE.Euler,
   *  radius: number
   * }[]} sections The parent branch's sections
   * @returns
   */
  generateLeaves(sections) {
    const radialOffset = this.rng.random();

    for (let i = 0; i < this.options.leaves.count; i++) {
      // Determine how far along the length of the parent
      // branch the leaf should originate from (0 to 1)
      let leafStart = this.rng.random(1.0, this.options.leaves.start);

      // Find which sections are on either side of the child branch origin point
      // so we can determine the origin, orientation and radius of the branch
      const sectionIndex = Math.floor(leafStart * (sections.length - 1));
      let sectionA, sectionB;
      sectionA = sections[sectionIndex];
      if (sectionIndex === sections.length - 1) {
        sectionB = sectionA;
      } else {
        sectionB = sections[sectionIndex + 1];
      }

      // Find normalized distance from section A to section B (0 to 1)
      const alpha =
        (leafStart - sectionIndex / (sections.length - 1)) / (1 / (sections.length - 1));

      // Linearly interpolate origin from section A to section B
      const leafOrigin = new THREE.Vector3().lerpVectors(sectionA.origin, sectionB.origin, alpha);

      // Linearlly interpolate the orientation
      const qA = new THREE.Quaternion().setFromEuler(sectionA.orientation);
      const qB = new THREE.Quaternion().setFromEuler(sectionB.orientation);
      const parentOrientation = new THREE.Euler().setFromQuaternion(qB.slerp(qA, alpha));

      // Calculate the angle offset from the parent branch and the radial angle
      const radialAngle = 2.0 * Math.PI * (radialOffset + i / this.options.leaves.count);
      const q1 = new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(1, 0, 0),
        this.options.leaves.angle / (180 / Math.PI)
      );
      const q2 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), radialAngle);
      const q3 = new THREE.Quaternion().setFromEuler(parentOrientation);

      const leafOrientation = new THREE.Euler().setFromQuaternion(q3.multiply(q2.multiply(q1)));

      this.generateLeaf(leafOrigin, leafOrientation);
    }
  }

  /**
   * Generates a leaves
   * @param {THREE.Vector3} origin The starting point of the branch
   * @param {THREE.Euler} orientation The starting orientation of the branch
   */
  generateLeaf(origin, orientation) {
    let i = this.leaves.verts.length / 3;

    // Width and length of the leaf quad
    let leafSize =
      this.options.leaves.size *
      (1 + this.rng.random(this.options.leaves.sizeVariance, -this.options.leaves.sizeVariance));

    const W = leafSize;
    const L = leafSize;

    const createLeaf = rotation => {
      // Create quad vertices
      const v = [
        new THREE.Vector3(-W / 2, L, 0),
        new THREE.Vector3(-W / 2, 0, 0),
        new THREE.Vector3(W / 2, 0, 0),
        new THREE.Vector3(W / 2, L, 0)
      ].map(v => v.applyEuler(new THREE.Euler(0, rotation, 0)).applyEuler(orientation).add(origin));

      this.leaves.verts.push(
        v[0].x,
        v[0].y,
        v[0].z,
        v[1].x,
        v[1].y,
        v[1].z,
        v[2].x,
        v[2].y,
        v[2].z,
        v[3].x,
        v[3].y,
        v[3].z
      );

      const n = new THREE.Vector3(0, 0, 1).applyEuler(orientation);
      this.leaves.normals.push(n.x, n.y, n.z, n.x, n.y, n.z, n.x, n.y, n.z, n.x, n.y, n.z);
      this.leaves.uvs.push(0, 1, 0, 0, 1, 0, 1, 1);
      this.leaves.indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
      i += 4;
    };

    createLeaf(0);
    if (this.options.leaves.billboard === Billboard.Double) {
      createLeaf(Math.PI / 2);
    }
  }

  /**
   * Generates the indices for branch geometry
   * @param {Branch} branch
   */
  generateBranchIndices(indexOffset, branch) {
    // Build geometry each section of the branch (cylinder without end caps)
    let v1, v2, v3, v4;
    const N = branch.segmentCount + 1;
    for (let i = 0; i < branch.sectionCount; i++) {
      // Build the quad for each segment of the section
      for (let j = 0; j < branch.segmentCount; j++) {
        v1 = indexOffset + i * N + j;
        // The last segment wraps around back to the starting segment, so omit j + 1 term
        v2 = indexOffset + i * N + (j + 1);
        v3 = v1 + N;
        v4 = v2 + N;
        this.branches.indices.push(v1, v3, v2, v2, v3, v4);
      }
    }
  }

  /**
   * Generates the geometry for the branches
   */
  createBranchesGeometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.branches.verts), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.branches.normals), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.branches.uvs), 2));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(this.branches.indices), 1));
    g.computeBoundingSphere();

    this.branchesMesh.geometry.dispose();
    this.branchesMesh.geometry = g;
    disposeMaterialIfOwned(this.branchesMesh.material);
    this.branchesMesh.material = getSharedBranchMaterial(this.options);
    this.branchesMesh.castShadow = true;
    this.branchesMesh.receiveShadow = true;
  }

  /**
   * Generates the geometry for the leaves
   */
  createLeavesGeometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.leaves.verts), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.leaves.uvs), 2));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(this.leaves.indices), 1));
    g.computeVertexNormals();
    g.computeBoundingSphere();

    this.leavesMesh.geometry.dispose();
    this.leavesMesh.geometry = g;
    disposeMaterialIfOwned(this.leavesMesh.material);
    this.leavesMesh.material = getSharedLeavesMaterial(this.options);

    // 性能优化：叶片不投射阴影可以减少一半的渲染量
    // 如果需要叶片阴影，可以改回 true
    this.leavesMesh.castShadow = false;
    this.leavesMesh.receiveShadow = true;
  }

  get vertexCount() {
    return (this.branches.verts.length + this.leaves.verts.length) / 3;
  }

  get triangleCount() {
    return (this.branches.indices.length + this.leaves.indices.length) / 3;
  }
}
