/* eslint-disable import/extensions */
/* eslint-disable dot-notation */
/* eslint-disable import/prefer-default-export */
/* eslint-disable camelcase */
import { ShaderChunk } from 'three';
import instanced_pars_vertex from './chunks/instanced_pars_vertex';
import instanced_color_pars_vertex from './chunks/instanced_color_pars_vertex';
import instanced_vertex from './chunks/instanced_vertex';
import instanced_color_vertex from './chunks/instanced_color_vertex';
import instanced_skinning_pars_vertex from './chunks/instanced_skinning_pars_vertex';

ShaderChunk['instanced_pars_vertex'] = instanced_pars_vertex;
ShaderChunk['instanced_color_pars_vertex'] = instanced_color_pars_vertex;
ShaderChunk['instanced_vertex'] = instanced_vertex;
ShaderChunk['instanced_color_vertex'] = instanced_color_vertex;

/**
 * Adds USE_EZ_INSTANCING_INDIRECT support to chunks that rely on instancing guards.
 */
export function patchShader(shader, includeIndirect = false) {
  if (!shader || !includeIndirect) return shader;
  if (shader.includes('USE_EZ_INSTANCING_INDIRECT')) return shader;
  return shader.replace(
    /^\s*#ifdef\s+USE_INSTANCING\s*$/gm,
    '#if defined(USE_INSTANCING) || defined(USE_EZ_INSTANCING_INDIRECT)'
  );
}

const shaderChunks = ShaderChunk;

function ensureChunk(chunkKey) {
  const chunk = shaderChunks[chunkKey];
  if (chunk !== undefined) return chunk;
  shaderChunks[chunkKey] = '';
  return '';
}

function appendInclude(chunkKey, includeChunk) {
  const source = ensureChunk(chunkKey);
  const separator = source.length > 0 && !source.endsWith('\n') ? '\n' : '';
  shaderChunks[chunkKey] = `${source}${separator}#include <${includeChunk}>`;
}

ShaderChunk.worldpos_vertex = patchShader(ShaderChunk.worldpos_vertex, true);

appendInclude('batching_pars_vertex', 'instanced_pars_vertex');
appendInclude('color_pars_vertex', 'instanced_color_pars_vertex');
appendInclude('batching_vertex', 'instanced_vertex');
appendInclude('instancing_pars_vertex', 'instanced_pars_vertex');
appendInclude('instancing_vertex', 'instanced_vertex');

const instancingPars = ensureChunk('instancing_pars_vertex');
if (instancingPars) {
  shaderChunks['instancing_pars_vertex'] = patchShader(instancingPars, true);
}

const instancingVertex = ensureChunk('instancing_vertex');
if (instancingVertex) {
  shaderChunks['instancing_vertex'] = patchShader(instancingVertex, true);
}

ShaderChunk.skinning_pars_vertex = instanced_skinning_pars_vertex;

if (ShaderChunk['morphinstance_vertex']) {
  ShaderChunk['morphinstance_vertex'] =
    ShaderChunk['morphinstance_vertex'].replace(/\bgl_InstanceID\b/g, 'instanceIndex');
}
