/* eslint-disable camelcase */
import { ShaderChunk } from 'three';
import lights_fragment_begin from './CSMShader';
import shadowmap_pars_fragment from './shadowmap_pars_fragment.glsl';
import shadowmap_pars_vertex from './shadowmap_pars_vertex.glsl';
import shadowmap_vertex from './shadowmap_vertex.glsl';

const updateShaderChunk = () => {
  if (ShaderChunk.__ftthree_csmPatched) return;

  ShaderChunk.lights_fragment_begin = lights_fragment_begin;
  ShaderChunk.shadowmap_pars_fragment = shadowmap_pars_fragment;
  ShaderChunk.shadowmap_pars_vertex = shadowmap_pars_vertex;
  ShaderChunk.shadowmap_vertex = shadowmap_vertex;
  ShaderChunk.lights_pars_begin = /* glsl */ `
#if defined( USE_CSM )
uniform vec2 CSM_cascades[4];
uniform int lightCascades[1];
uniform float cameraNear;
uniform float shadowFar;
#endif
	${ShaderChunk.lights_pars_begin}`;
  ShaderChunk.__ftthree_csmPatched = true;
  // console.log(ShaderChunk.lights_fragment_begin);
  // console.log(ShaderChunk.shadowmap_pars_fragment);
  // console.log(ShaderChunk.shadowmap_pars_vertex);
  // console.log(ShaderChunk.shadowmap_vertex);
  // console.log(ShaderChunk.lights_pars_begin);
};

export default updateShaderChunk;
