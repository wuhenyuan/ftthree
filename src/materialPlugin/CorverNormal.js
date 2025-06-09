import { Color } from 'three';
// eslint-disable-next-line import/no-cycle
import MaterialPluginBase from './MaterialPluginBase';

const GlobalVetexInclude = [
  '#include <common>',
  '#include <batching_pars_vertex>',
  '#include <uv_pars_vertex>',
  '#include <displacementmap_pars_vertex>',
  '#include <normal_pars_vertex>',
  '#include <morphtarget_pars_vertex>',
  '#include <skinning_pars_vertex>',
  '#include <logdepthbuf_pars_vertex>',
  '#include <clipping_planes_pars_vertex>'
];

const MainVertexInclude = [
  '#include <uv_vertex>',
  '#include <batching_vertex>',
  '#include <beginnormal_vertex>',
  '#include <morphinstance_vertex>',
  '#include <morphnormal_vertex>',
  '#include <skinbase_vertex>',
  '#include <skinnormal_vertex>',
  '#include <defaultnormal_vertex>',
  '#include <normal_vertex>',
  '#include <begin_vertex>',
  '#include <morphtarget_vertex>',
  '#include <skinning_vertex>',
  '#include <displacementmap_vertex>',
  '#include <project_vertex>',
  '#include <logdepthbuf_vertex>',
  '#include <clipping_planes_vertex>'
];

const GlobalFragInclude = [
  '#include <packing>',
  '#include <uv_pars_fragment>',
  '#include <normal_pars_fragment>',
  '#include <bumpmap_pars_fragment>',
  '#include <normalmap_pars_fragment>',
  '#include <logdepthbuf_pars_fragment>',
  '#include <clipping_planes_pars_fragment>'
];

const MainFragInclude = [
  '#include <clipping_planes_fragment>',
  '#include <logdepthbuf_fragment>',
  '#include <normal_fragment_begin>',
  '#include <normal_fragment_maps>'
];

export default class CoverNormalPlugin extends MaterialPluginBase {
  static type = 'NormalOutput';

  constructor(app, material) {
    super(app, material, 'NormalPlugin', 301, { NORMAL_OUTPUT: true });

    this.app = app;
    this.isEnabled = true;
    // 新增属性：是否输出法线（默认true），否则输出覆盖颜色
    this._useNormal = true;
    // 新增覆盖颜色属性（默认红色）
    this._coverColor = new Color(1, 0, 0);
    this.isNormalPlugin = true;
    // 配置多输出参数
    // this._setupMRT();
  }

  get isEnabled() {
    return this._isEnabled;
  }

  set isEnabled(value) {
    if (this.isEnabled === value) return;
    this._isEnabled = value;
    this._enable(value);
  }

  // 新增属性访问器
  get useNormal() {
    return this._useNormal;
  }

  set useNormal(value) {
    if (this._useNormal !== value) {
      this._useNormal = value;
      this.material.needsUpdate = true; // 需要更新着色器
    }
  }

  // 新增颜色访问器
  get overrideColor() {
    return this._coverColor;
  }

  set overrideColor(color) {
    if (!this._coverColor.equals(color)) {
      this._coverColor.copy(color);
      this.material.needsUpdate = true;
    }
  }

  // 配置多渲染目标
  // _setupMRT() {
  // this.material.customProgramCacheKey = () => 'NormalOutputMaterial';
  // this.material.needsUpdate = true;

  // 配置渲染目标（需要WebGL2支持）
  // if (this.app.renderer.capabilities.isWebGL2) {
  //   this.material.numTargets = 2;
  //   this.material.blending = NoBlending;
  // }
  // }

  prepareDefines(defines) {
    defines.NORMAL_OUTPUT = this.isEnabled;
  }

  getUniforms() {
    return {
      ubo: [
        // 新增uniform
        {
          name: 'uUseNormal',
          value: () => this._useNormal,
          // type: 'bool'
          size: 428
        },
        {
          name: 'uCoverColor',
          value: () => this._coverColor,
          // type: 'vec3'
          size: 3
        }
      ],
      fragment: true
    };
  }

  getCustomCode(type) {
    return {
      CUSTOM_DEFINITIONS: this._getShaderDefinitions(type),
      CUSTOM_MAIN_END: this._getShaderCode(type)
    };
  }

  // eslint-disable-next-line consistent-return
  _getShaderDefinitions(type) {
    if (type === 'vertex') {
      return `
        #ifdef NORMAL_OUTPUT
          varying vec3 vNormalOutput;
        #endif
      `;
    }

    if (type === 'fragment') {
      return `
        #ifdef NORMAL_OUTPUT
          varying vec3 vNormalOutput;
          layout(location = 1) out vec4 gNormal;
        #endif
      `;
    }
  }

  // eslint-disable-next-line consistent-return
  _getShaderCode(type) {
    if (type === 'vertex') {
      return `
        #ifdef NORMAL_OUTPUT
           vNormalOutput = normalMatrix * normal;
        #endif
      `;
    }

    if (type === 'fragment') {
      return `
        #ifdef NORMAL_OUTPUT
          if (uUseNormal) {
            gNormal = vec4( packNormalToRGB( normalize( vNormalOutput ) ), 1.0 );
          } else {
            gNormal = vec4(uCoverColor, 1.0); // 使用覆盖颜色
          }
        #endif
      `;
    }
  }

  // eslint-disable-next-line consistent-return
  //   processCustomCoude(type, shader) {
  //     if (type === 'vertex') {
  //       // inject global
  //       if (!shader.include(GlobalVetexInclude[0])) {
  //         console.warn('no vertex common include');
  //         return shader;
  //       }
  //       for (let i = 0; i < GlobalVetexInclude.length - 1; i++) {
  //         if (shader.include(GlobalVetexInclude[i + 1])) continue;
  //         shader.replace(
  //           GlobalVetexInclude[i],
  //           `${GlobalVetexInclude[i]}\n${GlobalFragInclude[i + 1]}`
  //         );
  //       }
  //       //   inject main
  //       if (!shader.include(MainVertexInclude[0])) {
  //         shader.replace(`void main() {`, `void main() {\n${MainVertexInclude[0]}`);
  //       }
  //       for (let i = 0; i < GlobalVetexInclude.length - 1; i++) {
  //         if (shader.include(GlobalVetexInclude[i + 1])) continue;
  //         shader.replace(
  //           GlobalVetexInclude[i],
  //           `${GlobalVetexInclude[i]}\n${GlobalFragInclude[i + 1]}`
  //         );
  //       }
  //       return shader;
  //     }

  //     if (type === 'fragment') {
  //       // eslint-disable-next-line no-nested-ternary
  //       const globalAttanch = shader.include('#include <common>')
  //         ? '#include <common>'
  //         : shader.include('varying vec3 vViewPosition;')
  //         ? 'varying vec3 vViewPosition;'
  //         : '';
  //       if (!globalAttanch) {
  //         console.warn('no attanch');
  //         return shader;
  //       }

  //       for (let i = 0; i < GlobalFragInclude.length; i++) {
  //         if (shader.include(GlobalFragInclude[i])) continue;
  //         const attanch = i === 0 ? globalAttanch : GlobalFragInclude[i - 1];
  //         shader.replace(attanch, `${attanch}\n${GlobalFragInclude[i]}`);
  //       }

  //       //   inject main
  //       let mainAttanch = 'vec4 diffuseColor';
  //       if (!shader.include(mainAttanch)) {
  //         const replaceCode = `${mainAttanch}  = vec4( 0.0, 0.0, 0.0, opacity );`;
  //         shader.replace(`void main() {`, `void main() {\n${replaceCode}`);
  //         mainAttanch = replaceCode;
  //       }
  //       for (let i = 0; i < MainFragInclude.length - 1; i++) {
  //         if (shader.include(MainFragInclude[i])) continue;
  //         const attanch = i === 0 ? mainAttanch : MainFragInclude[i - 1];
  //         shader.replace(attanch, `${attanch}\n${MainFragInclude[i]}`);
  //       }
  //       return shader;
  //     }
  //   }

  // 扩展材质更新流程
  // update(renderer) {
  // if (renderer.capabilities.isWebGL2) {
  //   renderer
  //     .getContext()
  //     .drawBuffers([
  //       renderer.getContext().COLOR_ATTACHMENT0,
  //       renderer.getContext().COLOR_ATTACHMENT1
  //     ]);
  // }
  // }
}
