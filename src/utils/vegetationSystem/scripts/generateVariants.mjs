#!/usr/bin/env node

import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs/promises';
import * as THREE from 'three';
import { Tree } from '../lib/tree.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function parseArgs() {
  const [, , ...rest] = process.argv;
  const args = new Map();

  for (let i = 0; i < rest.length; i++) {
    const token = rest[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const value = rest[i + 1] && !rest[i + 1].startsWith('--') ? rest[++i] : 'true';
      args.set(key, value);
    } else {
      args.set('preset', token);
    }
  }

  if (!args.has('preset')) {
    throw new Error('Missing preset name. Usage: node scripts/generateVariants.mjs --preset "Oak Medium"');
  }

  return {
    preset: args.get('preset'),
    variants: Number(args.get('variants') || 1),
    cacheDir: args.get('out') || path.resolve(__dirname, '../assets/cache'),
  };
}

function serializeGeometry(geometry) {
  return geometry.toJSON();
}

const slugifyPreset = (name) => name.trim().toLowerCase().replace(/\s+/g, '_');

function createMaterialInfo(preset, tree) {
  const slug = slugifyPreset(preset);
  const barkType = String(tree.options.bark.type || 'oak').toLowerCase();
  const leafType = String(tree.options.leaves.type || 'oak').toLowerCase();

  const branchId = `branch:${slug}:${barkType}`;
  const leafId = `leaf:${slug}:${leafType}`;

  const branchDescriptor = {
    id: branchId,
    type: 'branch',
    shader: 'branchPhong',
    params: {
      color: tree.options.bark.tint,
      flatShading: Boolean(tree.options.bark.flatShading),
      windWeight: 0,
    },
    textures: tree.options.bark.textured ? {
      map: `bark:${barkType}:color`,
      normalMap: `bark:${barkType}:normal`,
      aoMap: `bark:${barkType}:ao`,
      roughnessMap: `bark:${barkType}:roughness`,
    } : undefined,
  };

  const leafDescriptor = {
    id: leafId,
    type: 'leaf',
    shader: 'leafPhong',
    params: {
      color: tree.options.leaves.tint,
      alphaTest: tree.options.leaves.alphaTest,
      windWeight: 1,
    },
    textures: {
      map: `leaf:${leafType}`,
    },
  };

  return {
    materialIds: {
      branch: branchId,
      leaf: leafId,
    },
    descriptors: [branchDescriptor, leafDescriptor],
  };
}

async function generateVariant(preset, variantIndex, cacheDir) {
  const seed = Math.floor(Math.random() * 1000000);
  const tree = new Tree();
  tree.loadPreset(preset);
  tree.options.seed = seed;
  tree.generate();

  const branchGeometry = tree.branchesMesh.geometry.clone();
  const leafGeometry = tree.leavesMesh.geometry.clone();

  branchGeometry.computeBoundingSphere();
  leafGeometry.computeBoundingSphere();

  const combined = branchGeometry.boundingSphere?.clone() ?? new THREE.Sphere();
  if (leafGeometry.boundingSphere) {
    combined.union(leafGeometry.boundingSphere);
  }

  const relativeDir = path.join(preset.replace(/\s+/g, '_'), `variant_${variantIndex}`);
  const outputDir = path.join(cacheDir, relativeDir);

  await fs.mkdir(outputDir, { recursive: true });

  const { materialIds, descriptors } = createMaterialInfo(preset, tree);

  const metadata = {
    preset,
    variant: variantIndex,
    seed,
    materialIds,
    materials: descriptors,
    boundingSphere: {
      center: combined.center.toArray(),
      radius: combined.radius,
    },
  };

  await fs.writeFile(path.join(outputDir, 'metadata.json'), JSON.stringify(metadata, null, 2), 'utf-8');
  await fs.writeFile(path.join(outputDir, 'lod0_branch.json'), JSON.stringify(serializeGeometry(branchGeometry)), 'utf-8');
  await fs.writeFile(path.join(outputDir, 'lod0_leaf.json'), JSON.stringify(serializeGeometry(leafGeometry)), 'utf-8');

  console.log(`[generateVariants] preset=${preset} variant=${variantIndex} seed=${seed} written to ${relativeDir}`);
}

async function main() {
  const options = parseArgs();
  console.log(`[generateVariants] Generating preset="${options.preset}" variants=${options.variants}`);

  for (let i = 0; i < options.variants; i++) {
    await generateVariant(options.preset, i, options.cacheDir);
  }

  console.log('[generateVariants] Done.');
}

main().catch((error) => {
  console.error('[generateVariants] Failed:', error);
  process.exitCode = 1;
});

