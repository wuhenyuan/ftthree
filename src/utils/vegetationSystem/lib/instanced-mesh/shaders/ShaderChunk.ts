
/*
 * Safe ShaderChunk patches to avoid uvundefined and preserve instancing_indirect support.
 */
import { ShaderChunk } from 'three';
import instanced_pars_vertex from './chunks/instanced_pars_vertex.glsl';
import instanced_color_pars_vertex from './chunks/instanced_color_pars_vertex.glsl';
import instanced_vertex from './chunks/instanced_vertex.glsl';
import instanced_color_vertex from './chunks/instanced_color_vertex.glsl';
import instanced_skinning_pars_vertex from './chunks/instanced_skinning_pars_vertex.glsl';

/* ---------- inject custom chunks ---------- */
ShaderChunk['instanced_pars_vertex'] = instanced_pars_vertex;
ShaderChunk['instanced_color_pars_vertex'] = instanced_color_pars_vertex;
ShaderChunk['instanced_vertex'] = instanced_vertex;
ShaderChunk['instanced_color_vertex'] = instanced_color_vertex;

/**
 * Safely replace only standalone lines `#ifdef USE_INSTANCING`
 */
export function patchShader(shader: string): string {
  if (!shader) return shader;
  if (shader.includes('USE_INSTANCING_INDIRECT')) return shader; // avoid double patch
  return shader.replace(
    /^\s*#ifdef\s+USE_INSTANCING\s*$/gm,
    '#if defined(USE_INSTANCING) || defined(USE_INSTANCING_INDIRECT)'
  );
}

const shaderChunks = ShaderChunk as unknown as Record<string, string | undefined>;

function ensureChunk(chunkKey: string): string {
  const chunk = shaderChunks[chunkKey];
  if (chunk !== undefined) return chunk;
  shaderChunks[chunkKey] = '';
  return '';
}

function appendInclude(chunkKey: string, includeChunk: string): void {
  const source = ensureChunk(chunkKey);
  const separator = source.length > 0 && !source.endsWith('\n') ? '\n' : '';
  shaderChunks[chunkKey] = `${source}${separator}#include <${includeChunk}>`;
}

function stripSafeUvDefines(source: string): string {
  const lines = source.split('\n');
  const markerIndex = lines.findIndex(line => line.includes('safe_uv_defines'));
  if (markerIndex === -1) {
    return source;
  }

  let depth = 0;
  let endIndex = markerIndex;
  for (let i = markerIndex + 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.includes('#if')) {
      depth += 1;
    }
    if (line.includes('#endif')) {
      depth = Math.max(0, depth - 1);
      if (depth === 0) {
        endIndex = i;
        break;
      }
    }
  }

  lines.splice(markerIndex, endIndex - markerIndex + 1);
  return lines.join('\n').trimStart();
}

/* ---------- Apply safe patching to core vertex chunks ---------- */
ShaderChunk.project_vertex = patchShader(ShaderChunk.project_vertex);
ShaderChunk.worldpos_vertex = patchShader(ShaderChunk.worldpos_vertex);
ShaderChunk.defaultnormal_vertex = patchShader(ShaderChunk.defaultnormal_vertex);

/* ---------- Append instancing includes ---------- */
appendInclude('batching_pars_vertex', 'instanced_pars_vertex');
appendInclude('color_pars_vertex', 'instanced_color_pars_vertex');
appendInclude('batching_vertex', 'instanced_vertex');
appendInclude('instancing_pars_vertex', 'instanced_pars_vertex');
appendInclude('instancing_vertex', 'instanced_vertex');

const instancingPars = ensureChunk('instancing_pars_vertex');
if (instancingPars) {
  shaderChunks['instancing_pars_vertex'] = patchShader(instancingPars);
}

const instancingVertex = ensureChunk('instancing_vertex');
if (instancingVertex) {
  shaderChunks['instancing_vertex'] = patchShader(instancingVertex);
}

/* ---------- Skinning and morphinstance adjustments ---------- */
ShaderChunk.skinning_pars_vertex = instanced_skinning_pars_vertex;

if (ShaderChunk['morphinstance_vertex']) {
  ShaderChunk['morphinstance_vertex'] =
    ShaderChunk['morphinstance_vertex'].replace(/\bgl_InstanceID\b/g, 'instanceIndex');
}

/* ---------- Optional debug helper (comment out in prod) ---------- */
if (typeof window !== 'undefined' && (window as any).__THREE_SHADER_CHUNK_DEBUG__) {
  // prints a few critical pieces to console to help debugging shader assembly
  // enable by setting window.__THREE_SHADER_CHUNK_DEBUG__ = true before creating materials
  // NOTE: avoid too much logging in production.
  // eslint-disable-next-line no-console
  console.log('[ShaderChunk debug] project_vertex snippet:', ShaderChunk.project_vertex?.slice(0, 800));
  // eslint-disable-next-line no-console
  console.log('[ShaderChunk debug] common snippet:', shaderChunks['common']?.slice(0, 300));
}

