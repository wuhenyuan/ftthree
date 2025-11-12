/*
 * @Author: luxiding 80620808+bigbigbig2@users.noreply.github.com
 * @Date: 2025-11-11 10:02:30
 * @Description: 
 * @FilePath: ShaderChunk.ts
 * @LastEditTime: 2025-11-11 16:07:20
 * @LastEditors: luxiding 80620808+bigbigbig2@users.noreply.github.com
 * 
 * Copyright (c) 2025 by luxiding, All Rights Reserved. 
 */
import { ShaderChunk } from 'three';
import instanced_pars_vertex from './chunks/instanced_pars_vertex.glsl';
import instanced_color_pars_vertex from './chunks/instanced_color_pars_vertex.glsl';
import instanced_vertex from './chunks/instanced_vertex.glsl';
import instanced_color_vertex from './chunks/instanced_color_vertex.glsl';
import instanced_skinning_pars_vertex from './chunks/instanced_skinning_pars_vertex.glsl';

ShaderChunk['instanced_pars_vertex'] = instanced_pars_vertex;
ShaderChunk['instanced_color_pars_vertex'] = instanced_color_pars_vertex;
ShaderChunk['instanced_vertex'] = instanced_vertex;
ShaderChunk['instanced_color_vertex'] = instanced_color_vertex;

/**
 * Patches the given shader string by adding a condition for indirect instancing support.
 * @param shader The shader code to modify.
 * @returns The modified shader code with the additional instancing condition.
 */
export function patchShader(shader: string): string {
  return shader.replace('#ifdef USE_INSTANCING', '#if defined USE_INSTANCING || defined USE_INSTANCING_INDIRECT');
}

const shaderChunks = ShaderChunk as unknown as Record<string, string | undefined>;

function ensureChunk(chunkKey: string): string {
  const chunk = shaderChunks[chunkKey];
  if (chunk !== undefined) {
    return chunk;
  }

  shaderChunks[chunkKey] = '';
  return '';
}

function appendInclude(chunkKey: string, includeChunk: string): void {
  const source = ensureChunk(chunkKey);
  const separator = source.length > 0 && !source.endsWith('\n') ? '\n' : '';
  shaderChunks[chunkKey] = `${source}${separator}#include <${includeChunk}>`;
}

ShaderChunk.project_vertex = patchShader(ShaderChunk.project_vertex);
ShaderChunk.worldpos_vertex = patchShader(ShaderChunk.worldpos_vertex);
ShaderChunk.defaultnormal_vertex = patchShader(ShaderChunk.defaultnormal_vertex);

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



ShaderChunk.skinning_pars_vertex = instanced_skinning_pars_vertex;

// TODO FIX don't override like this, create a new shaderChunk to make it works also with older three.js version
if (ShaderChunk['morphinstance_vertex']) {
  ShaderChunk['morphinstance_vertex'] = ShaderChunk['morphinstance_vertex'].replaceAll('gl_InstanceID', 'instanceIndex');
}

// use 'getPatchedShader' function to make these example works
// examples/jsm/modifiers/CurveModifier.js
// examples/jsm/postprocessing/OutlinePass.js

