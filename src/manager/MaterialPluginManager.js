const InjectDefineMapping = {
  CUSTOM_MAIN_BEGIN: `void main() {#inject`,
  CUSTOM_DEFINITIONS: `#injectvoid main() {`,
  CUSTOM_MAIN_END: '!#inject}\\s*(//.*)?\\s*$',
  CUSTOM_FRAGMENT_ALPHAHASH_AFTER: '#include <alphahash_fragment>#inject',
  CUSTOM_FRAGMENT_NORMALMAP_AFTER: '#include <normal_fragment_maps>#inject',
  CUSTOM_FRAGMENT_OPAQUE_BEFORE: '#inject#include <opaque_fragment>',
  CUSTOM_FRAGMENT_MAP_BEFORE: '#inject#include <map_fragment>',
  CUSETOM_FRAGMENT_CLIPPING_BEFORE: '#inject#include <clipping_planes_fragment>',
  CUSETOM_FRAGMENT_LOGDEPTHBUF_BEFORE: '#inject#include <logdepthbuf_fragment>',
  CUSETOM_FRAGMENT_TONEMAPPING_AFTER: '#include <tonemapping_fragment>#inject',
  CUSETOM_FRAGMENT_LIGHTS_PHYSICAL: '#include <lights_physical_fragment>#inject',
  CUSETOM_FRAGMENT_COLORFRAGMENT: '#include <color_fragment>#inject',
  CUSETOM_SNOWCOVER: '#inject#include <fog_vertex>',
  CUSETOM_FRAGMENT_FOG: '#include <fog_fragment>#inject',
  CUSETOM_VERTEX_FOG: '#include <fog_vertex>#inject',
  CUSETOM_VERTEX_UV: '#include <uv_vertex>#inject',
  CUSETOM_VERTEX_BEGIN_VERTEX: '#include <begin_vertex>#inject'
};

// 转着色类型
/**
 * @param type
 */
export function generateUniformsType(type) {
  let t;
  // eslint-disable-next-line default-case
  switch (Number(type)) {
    case 1:
    case 0:
      t = 'float';
      break;
    case 2:
      t = 'vec2';
      break;
    case 3:
      t = 'vec3';
      break;
    case 4:
      t = 'vec4';
      break;
    case 9:
      t = 'mat3';
      break;
    case 16:
      t = 'mat4';
      break;
    case 428: // bool
      t = 'bool';
      break;
    case 455: // tex2d
      t = 'sampler2D';
      break;
    case 720: // texcube
      t = 'samplerCube';
      break;
    case 721: // tex3d
      t = 'sampler3D';
      break;
    default:
      t = type;
  }

  return t || 'float';
}

/**
 * 材质插件管理器
 */
export default class MaterialPluginManager {
  static _MaterialPluginCounter = 0;

  constructor(material, renderer, scene, camera) {
    this._activePlugins = [];
    this._plugins = [];
    this._material = material;
    this._renderer = renderer;
    this._scene = scene;
    this._camera = camera;
    this._codeInjectionPoints = {};
    this._defines = {};
    this._uboDeclaration = '';
    this._vertexDeclaration = '';
    this._fragmentDeclaration = '';

    // // 材质原本的 onBeforeCompile 函数
    // this._previouslyOnBeforeCompile =
    //   material.onBeforeCompile.toString() === 'onBeforeCompile( /* shaderobject, renderer */ ) {}'
    //     ? null
    //     : material.onBeforeCompile;
    // // 重写材质的onBeforeCompile 函数
    // material.onBeforeCompile = this.onBeforeCompile.bind(this);
    // material.needsUpdate= true;
    // material.onBeforeCompile((parameters)=>{
    //   console.log("parameters",parameters)
    // })

    // 修改上面的原方式bi不会出发重新编译，sdk可以触发
    this._previouslyOnBeforeCompile =
      material.onBeforeCompile?.toString() === 'onBeforeCompile( /* shaderobject, renderer */ ) {}'
        ? null
        : material.onBeforeCompile;

    // 重新绑定 onBeforeCompile
    material.onBeforeCompile = parameters => {
      if (this._previouslyOnBeforeCompile) {
        this._previouslyOnBeforeCompile.call(material, parameters, this._renderer);
      }

      this._handlePluginEventPrepareUniforms(parameters);
      this._handlePluginEventPrepareEffect(parameters);
    };

    // 触发 shader 重新编译
    material.needsUpdate = true;
  }

  pluginInstalled(name) {
    for (let i = 0; i < this._plugins.length; ++i) {
      if (this._plugins[i].name === name) {
        return true;
      }
    }
    return false;
  }

  onBeforeCompile(parameters) {
    if (this._previouslyOnBeforeCompile) {
      // console.log('onBeforeCompileParameters', parameters);
      this._previouslyOnBeforeCompile(parameters, this._renderer);
      // this._handlePluginEventPrepareDefines(parameters);
      this._handlePluginEventPrepareUniforms(parameters);
      this._handlePluginEventPrepareEffect(parameters);

      console.log('vertexShader', parameters.vertexShader);
      console.log('fragmentShader', parameters.fragmentShader);
    }
  }

  // eslint-disable-next-line no-dupe-class-members
  pluginInstalled(name) {
    for (let i = 0; i < this._plugins.length; ++i) {
      if (this._plugins[i].name === name) {
        return true;
      }
    }
    return false;
  }

  getPluginByName(name) {
    return this._plugins.find(plugin => plugin.name === name) || null;
  }

  // 添加插件
  _addPlugin(plugin) {
    for (let i = 0; i < this._plugins.length; ++i) {
      if (this._plugins[i].name === plugin.name) {
        return false;
      }
    }

    this._plugins.push(plugin);
    this._plugins.sort((a, b) => a.priority - b.priority);

    this._codeInjectionPoints = {};

    this._defines = {};

    // for (const plugin of this._plugins) {
    //   plugin.collectDefines(this._defines);
    //   this._collectPointNames('vertex', plugin.getCustomCode('vertex'));
    //   this._collectPointNames('fragment', plugin.getCustomCode('fragment'));
    // }
    this._plugins.forEach(el => {
      el.collectDefines(this._defines);
      this._collectPointNames('vertex', el.getCustomCode('vertex'));
      this._collectPointNames('fragment', el.getCustomCode('fragment'));
    });

    return true;
  }

  // 记录
  _collectPointNames(shaderType, customCode) {
    if (!customCode) {
      return;
    }
    Object.keys(customCode).forEach(pointName => {
      if (!this._codeInjectionPoints[shaderType]) {
        this._codeInjectionPoints[shaderType] = {};
      }
      this._codeInjectionPoints[shaderType][pointName] = true;
    });

    // for (const pointName in customCode) {
    //   if (!this._codeInjectionPoints[shaderType]) {
    //     this._codeInjectionPoints[shaderType] = {};
    //   }
    //   this._codeInjectionPoints[shaderType][pointName] = true;
    // }
  }

  // 活动插件
  _activatePlugin(plugin) {
    // todo why add 两次
    for (let i = 0; i < this._activePlugins.length; ++i) {
      if (this._activePlugins[i].name === plugin.name) {
        return;
      }
    }
    if (!this._activePlugins.includes(plugin)) {
      this._activePlugins.push(plugin);
      this._activePlugins.sort(function (a, b) {
        return a.priority - b.priority;
      });
    }
  }

  // 预处理Defines
  _handlePluginEventPrepareDefines(parameters) {
    for (let i = 0, a = this._activePlugins; i < a.length; i++) {
      if (a[i]._isEnabled) {
        a[i].prepareDefines(parameters.defines);
      }
    }
  }

  // 预处理Uniform
  _handlePluginEventPrepareUniforms(parameters) {
    this._uboDeclaration = '';
    this._vertexDeclaration = '';
    this._fragmentDeclaration = '';
    for (let i = 0, a = this._plugins; i < a.length; i++) {
      const plugin = a[i];
      const uniforms = plugin.getUniforms();

      const hash = plugin._needAddHash ? plugin._hash : '';

      if (!uniforms) continue;

      if (uniforms.vertex?.begin) {
        this._vertexDeclaration += `\n${uniforms.vertex.begin}`;
      }

      if (uniforms.fragment?.begin) {
        this._fragmentDeclaration += `\n${uniforms.fragment.begin}`;
      }

      if (uniforms.ubo) {
        for (let j = 0, b = uniforms.ubo; j < b.length; j++) {
          const uniform = b[j];

          parameters.uniforms[uniform.name + hash] = {
            get value() {
              return typeof uniform.value === 'function' ? uniform.value() : uniform.value;
            }
          };

          const uniformType = generateUniformsType(uniform.type || uniform.size);

          if (
            uniformType === 'sampler3D' &&
            !this._fragmentDeclaration.includes('precision highp sampler3D;')
          ) {
            this._fragmentDeclaration = `precision highp sampler3D;\n${  this._fragmentDeclaration}`;
          }

          if (uniforms.vertex && !uniforms.isDefined) {
            this._vertexDeclaration += `uniform ${uniformType} ${uniform.name}${hash};\n`;
          }

          if (uniforms.fragment && !uniforms.isDefined) {
            this._fragmentDeclaration += `uniform ${uniformType} ${uniform.name}${hash};\n`;
          }
        }
      }

      if (uniforms.vertex?.end) {
        this._vertexDeclaration += `\n${uniforms.vertex.end}`;
      }

      if (uniforms.fragment?.end) {
        this._fragmentDeclaration += `\n${uniforms.fragment.end}`;
      }
    }
  }

  // 预处理effect
  _handlePluginEventPrepareEffect(parameters) {
    this._process(parameters);
  }

  _process(parameters) {
    this._injectCustomDefine(parameters);

    parameters.vertexShader = this._injectCustomCode('vertex', parameters.vertexShader);
    parameters.fragmentShader = this._injectCustomCode('fragment', parameters.fragmentShader);

    this._processCustomCode('vertex', parameters);
    this._processCustomCode('fragment', parameters);

    // this._processPluginCustomCode(parameters);
  }

  _injectCustomCode(shaderType, code) {
    let _code = code;
    if (this._vertexDeclaration && shaderType === 'vertex') {
      _code = _code.replace('#define ADDITIONAL_VERTEX_DECLARATION', this._vertexDeclaration);
    }

    if (this._fragmentDeclaration && shaderType === 'fragment') {
      _code = _code.replace('#define ADDITIONAL_VERTEX_DECLARATION', this._fragmentDeclaration);
    }

    const points = this._codeInjectionPoints[shaderType];

    if (!points) return _code;

    const pointsName = Object.keys(points);
    pointsName.forEach((pointName, ii) => {
      let injectedCode = '';
      for (let _i = 0, _c = this._activePlugins; _i < _c.length; _i++) {
        // this._getCustomCode(_c[_i], shaderType, pointName, injectedCode);
        if (!_c[_i]._isEnabled) continue;
        const customCode = _c[_i].getCustomCode(shaderType);
        if (!customCode || !customCode[pointName]) {
          continue;
        }

        injectedCode += `${customCode[pointName]}\n`;

        if (_c[_i]._needAddHash) {
          const uniforms = _c[_i].getUniforms();
          if (uniforms && uniforms.ubo) {
            // eslint-disable-next-line no-loop-func
            uniforms.ubo.forEach(el => {
              const { name } = el;
              injectedCode = injectedCode.replaceAll(
                new RegExp(`\\b${name}\\b`, 'g'),
                `${name}${_c[_i]._hash}`
              );
            });
          }
        }
      }

      if (injectedCode.length > 0) {
        // eslint-disable-next-line no-empty
        if (pointName.charAt(0) === '!') {
        } else {
          const fullPointName = `#define ${pointName}`;
          if (pointsName.length - 1 === ii) {
            _code = _code.replace(fullPointName, `\n${injectedCode}`);
          } else {
            _code = _code.replace(fullPointName, `\n${injectedCode}\n${fullPointName}`);
          }
        }
      }
    });

    return _code;
  }

  _getCustomCode(plugin, shaderType, pointName, injectedCode) {
    const customCode = plugin.getCustomCode(shaderType);
    if (!customCode || !customCode[pointName]) {
      return;
    }

    // eslint-disable-next-line no-param-reassign
    injectedCode += `${customCode}\n`;

    // eslint-disable-next-line consistent-return
    return injectedCode;
  }

  _injectCustomDefine(parameters) {
    if (this._codeInjectionPoints.vertex) {
      this.injectCustomDefine(parameters, 'vertex');
    }

    if (this._codeInjectionPoints.fragment) {
      this.injectCustomDefine(parameters, 'fragment');
    }

    if (this._vertexDeclaration) {
      parameters.vertexShader = parameters.vertexShader.replace(
        '#include <common>',
        '#define ADDITIONAL_VERTEX_DECLARATION\n#include <common>'
      );
    }

    if (this._fragmentDeclaration) {
      parameters.fragmentShader = parameters.fragmentShader.replace(
        '#include <common>',
        '#define ADDITIONAL_VERTEX_DECLARATION\n#include <common>'
      );
    }
  }

  injectCustomDefine(parameters, shaderType) {
    const shader = shaderType === 'vertex' ? 'vertexShader' : 'fragmentShader';
    Object.keys(this._codeInjectionPoints[shaderType]).forEach(el => {
      if (InjectDefineMapping[el]) {
        let inject;
        let content = `\n`;
        if (InjectDefineMapping[el].charAt(0) === '!') {
          const pointName = InjectDefineMapping[el].substring(1);
          inject = pointName.split(`#inject`);

          const rx = new RegExp(inject[0] || inject[1]);
          const match = parameters[shader].match(rx);
          if (match && match.length) {
            if (inject[0]) {
              content += `${match[0]}\n`;
              content += `#define ${el}\n`;
            }

            if (inject[1]) {
              content += `#define ${el}\n`;
              content += `${match[0]}\n`;
            }
            parameters[shader] = parameters[shader].replace(rx, content);
          }
        } else {
          inject = InjectDefineMapping[el].split(`#inject`);
          if (inject[0]) {
            content += `${inject[0]}\n`;
            content += `#define ${el}\n`;
          }

          if (inject[1]) {
            content += `#define ${el}\n`;
            content += `${inject[1]}\n`;
          }

          if (parameters[shader].includes(inject[0] || inject[1])) {
            parameters[shader] = parameters[shader].replace(inject[0] || inject[1], content);
          } else {
            console.warn('缺失注入内容！');
          }
        }
      }
    });
  }

  _processCustomCode() {}
}

MaterialPluginManager.regexShaderInclude = /#include\s*<(.+)>(\((.*)\))*(\[(.*)\])*/g;
MaterialPluginManager.generateCus = function () {};
