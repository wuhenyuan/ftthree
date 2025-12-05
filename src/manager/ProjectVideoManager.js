import { Color } from 'three';
import { ObjectUtils } from '../utils';
import { generateUniformsType } from './MaterialPluginManager';

const _color = new Color().set(0xff00ec);

export default class ProjectVideoManager {
  constructor(app) {
    this.app = app;
    this.projects = [];
    this.id = 'prjv';
    // 3dtiles不同视角下会不断更新瓦片内容
    this.boundTilesGroupsChildaddedEventHandler = this.tilesGroupsChildaddedEvent.bind(this);
    this.boundTilesGroupsChildremovedEventHandler = this.tilesGroupsChildremovedEvent.bind(this);
    this.boundOnBuildEventHandler = this.onBuild.bind(this);
  }

  get properties() {
    return this.app.properties;
  }

  /**
   * 添加投影
   * @param {object} projectVideo- 添加投影
   * */
  addProject(projectVideo) {
    ObjectUtils.utilsArrayAddNode(this.projects, projectVideo);
    // this.update();
  }

  /**
   * 移除投影
   * @param {object} projectVideo- 移除的投影
   * */
  removeProject(projectVideo) {
    // setTimeout(() => {
    ObjectUtils.utilsArrayRemoveNode(this.projects, projectVideo);
    this.updateUsedTimes(projectVideo, 0);
    this.update();
    // });
  }

  /**
   * 投影源的投影目标发生改变时
   * @param {object} projectVideo- 变化的投影源
   * */
  changeTarget(projectVideo) {
    // this.clear(projectVideo);
    this.updateUsedTimes(projectVideo, 1);

    // 3dtiles特殊处理
    projectVideo.targets.forEach(el => {
      el.isProjectVideoObject3d = true; // 给投影目标添加投影标识
      // 查询投影目标是否是3dtile
      const tilesGroups = ObjectUtils.utilsGetObjects(
        el,
        o => o.name === 'TilesRenderer.TilesGroup' && o.tilesRenderer
      );
      if (tilesGroups.length) {
        // 绑定3dtiles添加子节点事件（添加新的瓦片时触发）
        tilesGroups[0].addEventListener(`childadded`, this.boundTilesGroupsChildaddedEventHandler);
        // 子节点被移除事件
        tilesGroups[0].addEventListener(
          `childremoved`,
          this.boundTilesGroupsChildremovedEventHandler
        );
      }
    });

    this.update();
  }

  /**
   * 更新引用次数
   * @param {onject} projectVideo- 投影源
   * @param {boolean} isAdd -是否累加引用
   * */
  updateUsedTimes(projectVideo, isAdd) {
    const { targets } = projectVideo;
    if (!targets || !targets.length) return;
    targets.forEach(el => {
      const projectTargetProperties = this.properties.get(`projectTarget${el.id}`);
      if (!projectTargetProperties.usedTimes) this.resetUsedTimes(projectTargetProperties);
      if (isAdd && !projectTargetProperties.projects.includes(projectVideo)) {
        projectTargetProperties.usedTimes++;
        ObjectUtils.utilsArrayAddNode(projectTargetProperties.projects, projectVideo);
      } else if (!isAdd && projectTargetProperties.projects.includes(projectVideo)) {
        projectTargetProperties.usedTimes--;
        ObjectUtils.utilsArrayRemoveNode(projectTargetProperties.projects, projectVideo);
      }

      // 没有引用清除
      if (projectTargetProperties.usedTimes < 0) this.resetUsedTimes(projectTargetProperties);
    });
  }

  resetUsedTimes(projectTargetProperties) {
    if (projectTargetProperties) {
      // eslint-disable-next-line no-param-reassign
      projectTargetProperties.usedTimes = 0;
      // eslint-disable-next-line no-param-reassign
      projectTargetProperties.projects = [];
    }
  }

  clear(projectVideo) {
    if (!projectVideo || !projectVideo.targets.length) return;
    this.updateUsedTimes(projectVideo, 0); // 删除引用

    this.clearProjectVideo(projectVideo);
    this.dispose();
  }

  clearProjectVideo(projectVideo) {
    const { targets } = projectVideo;
    // 旧投影目标清除defines
    if (projectVideo.targets.length && this.projects.length) {
      targets.forEach(el => {
        const projectTargetProperties = this.properties.get(`projectTarget${el.id}`);
        // 只有在无引用后再触发清除操作
        if (!projectTargetProperties.usedTimes) {
          el.isProjectVideoObject3d = undefined;
          const tilesGroups = ObjectUtils.utilsGetObjects(
            el,
            o => o.name === 'TilesRenderer.TilesGroup' && o.tilesRenderer
          );
          if (tilesGroups.length) {
            // 清除事件
            tilesGroups[0].removeEventListener(
              `childadded`,
              this.boundTilesGroupsChildaddedEventHandler
            );
            tilesGroups[0].removeEventListener(
              `childremoved`,
              this.boundTilesGroupsChildremovedEventHandler
            );
          }

          el.traverse(el2 => {
            if (el2.material && !Array.isArray(el2.material)) {
              if (el2.material.defines) {
                if (el2.material.defines.USE_PROJECTVIDEO !== undefined) {
                  el2.material.dispose();
                  this.clearDefines(el2.material);
                }
                el2.material.needsUpdate = true;
              }
            }
          });
        }
      });
    }
  }

  clearDefines(material) {
    if (material.defines.USE_PROJECTVIDEO !== undefined) {
      const defines = {};
      Object.keys(material.defines).forEach(el => {
        if (!el.includes('USE_PROJECTVIDEO')) defines[el] = material.defines[el];
      });

      material.defines = defines;
    }
  }

  // 3dtiles 添加瓦片触发事件
  tilesGroupsChildaddedEvent(event) {
    const { child } = event;

    if (child) {
      // 添加宏
      const projectVideoObject3d = ObjectUtils.utilsFindParent(
        event.target,
        o => o.isProjectVideoObject3d
      );
      this.addDefines(child, undefined, undefined, projectVideoObject3d);
    }
  }

  // 3dtiles 移除瓦片触发事件
  tilesGroupsChildremovedEvent(event) {
    const { child } = event;
    if (child) {
      // 添加宏
      const projectVideoObject3d = ObjectUtils.utilsFindParent(
        event.target,
        o => o.isProjectVideoObject3d
      );
      this.addDefines(child, true, true, projectVideoObject3d); // 移除强制释放，避免添加投影相机时缓存影响材质效果
    }
  }

  /**
   * 更新投影材质内容（投影目标与投影源信息发生改变时触发）
   * */
  update() {
    if (!this.projects.length) return;
    const targets = [];
    this.projects.forEach(el => {
      if (el.targets.length) {
        el.targets.forEach(el2 => {
          // if (el2._signUpdated) return;
          this.updateMaterial(el2);
          // el2._signUpdated = true;
          ObjectUtils.utilsArrayAddNode(targets, el2);
        });
      }
    });

    // targets.forEach(el => {
    // el._signUpdated = undefined;
    // })
  }

  updateMaterial(object) {
    const projectTargetProperties = this.properties.get(`projectTarget${object.id}`);
    // 存在引用
    if (projectTargetProperties.usedTimes) {
      const projectPropsN = {};
      // 声明映射
      const statementMapping = {};
      const projectPropsV = {
        vyWorldPosition: {
          type: 4,
          value: `modelMatrix * vec4( position, 1.0 );`
        },
        vyWorldNormal: {
          type: 3,
          value: `mat3(modelMatrix) * normal;`
        }
      };
      projectTargetProperties.projects.forEach((el, i) => {
        // 相机世界坐标
        projectPropsN[`c${el.node.id}_cameraPositiont${i}`] = {
          type: 3,
          value: el.node.position
        };
        // 相机视图矩阵
        projectPropsN[`c${el.node.id}_viewMatrixt${i}`] = {
          type: 16,
          value: el.node.matrixWorldInverse
        };
        // 投影矩阵
        projectPropsN[`c${el.node.id}_projectionMatrixt${i}`] = {
          type: 16,
          value: el.node.projectionMatrix
        };

        projectPropsN[`c${el.node.id}_visible${i}`] = {
          type: 428,
          value: () => {
            return el.visible;
          }
        };

        // 视频贴图
        projectPropsN[`tex${el.node.id}prj_i${i}`] = {
          type: 455,
          value: () => {
            return el.videoTexture;
          }
        };

        // 是否使用贴图
        projectPropsN[`USE_PRJECTTEXTURE${el.node.id}_i${i}`] = {
          type: 428,
          value: () => {
            return !!projectPropsN[`tex${el.node.id}prj_i${i}`].value();
          }
        };

        // 投影颜色
        projectPropsN[`col${el.node.id}prj_i${i}`] = {
          type: 3,
          value: _color
        };

        // 投影uv
        projectPropsV[`vy${el.node.id}prjUv_i${i}`] = {
          type: 4,
          value: `c${el.node.id}_projectionMatrixt${i} * c${el.node.id}_viewMatrixt${i} * modelMatrix * vec4(position, 1.0);`
        };

        // 构建查询映射
        statementMapping[`wcp${i}`] = `c${el.node.id}_cameraPositiont${i}`;
        statementMapping[`vm${i}`] = `c${el.node.id}_viewMatrixt${i}`;
        statementMapping[`pm${i}`] = `c${el.node.id}_projectionMatrixt${i}`;
        statementMapping[`tex${i}`] = `tex${el.node.id}prj_i${i}`;
        statementMapping[`col${i}`] = `col${el.node.id}prj_i${i}`;
        statementMapping[`uv${i}`] = `vy${el.node.id}prjUv_i${i}`;
        statementMapping[`useTex${i}`] = `USE_PRJECTTEXTURE${el.node.id}_i${i}`;
        statementMapping[`visible${i}`] = `c${el.node.id}_visible${i}`;
      });

      // reset
      projectTargetProperties.projectPropsN = projectPropsN;
      projectTargetProperties.projectPropsV = projectPropsV;
      projectTargetProperties.statementMapping = statementMapping;
    }

    ObjectUtils.utilsRegisterMaterialOnBuild(this.boundOnBuildEventHandler);

    // 手动更新材质 触发构建方法
    this.addDefines(object, true, undefined, object);
  }

  onBuild(object, parameters) {
    const { uniforms } = parameters;
    // 向上找父节点，存在其中一层的父节点有投影标识的材质都开启投影

    const projectVideoObject3d = ObjectUtils.utilsFindParent(object, o => o.isProjectVideoObject3d);

    if (!projectVideoObject3d) return;
    const properties = this.properties.get(`projectTarget${projectVideoObject3d.id}`);
    if (!properties.projects || !properties.projects.length) return;
    Object.keys(properties.projectPropsN).forEach(prop => {
      uniforms[prop] = {
        get value() {
          return typeof properties.projectPropsN[prop].value === 'function'
            ? properties.projectPropsN[prop].value()
            : properties.projectPropsN[prop].value;
        }
      };
    });

    // vertex
    this.generateVertex(properties.projectPropsN, properties.projectPropsV, parameters);
    // fragment
    this.generateFragment(
      properties.projectPropsN,
      properties.projectPropsV,
      parameters,
      properties.statementMapping,
      properties
    );
  }

  /**
   * 给对象添加自定义属性
   *
   * @param {object3d} object - o3d对象
   * @param {Boolean} force - 是否强制更新（投影数量发生改变时候需强制更新）
   * @param {Boolean} isRemoved - 是否移除状态
   * @param {object} projectVideoObject3d- 投影3d对象
   * @param projectVideoObject3d
   */
  addDefines(object, force, isRemoved, projectVideoObject3d) {
    if (!this.projects.length) return;
    // const projectVideoObject3d = ObjectUtils.utilsFindParent(object, o => o.isProjectVideoObject3d);
    let properties;
    if (projectVideoObject3d) {
      properties = this.properties.get(`projectTarget${projectVideoObject3d.id}`);
    }

    object.traverse(el => {
      if (el.material && !Array.isArray(el.material)) {
        if (!el.material.defines) el.material.defines = {};
        if (el.material.defines.USE_PROJECTVIDEO === undefined || force) {
          el.material.dispose();
          this.clearDefines(el.material);
          el.material.defines.USE_PROJECTVIDEO = '';
          if (properties && properties.projects) {
            properties.projects.forEach(el2 => {
              el.material.defines[`USE_PROJECTVIDEO_c${el2.node.id}`] = '';
            });
          }
          // 强制触发材质重新编译
          el.material.needsUpdate = true;
        }

        if (isRemoved) {
          this.clearDefines(el.material);
          el.material.needsUpdate = true;
        }
      }
    });
  }

  // 顶点片段
  generateVertex(projectPropsN, projectPropsV, parameters) {
    // begin
    let beginV = `#include <uv_pars_vertex>\n#ifdef USE_PROJECTVIDEO`;

    // uniform
    let content = '\n';
    Object.keys(projectPropsN).forEach(prop => {
      content += `\tuniform ${generateUniformsType(projectPropsN[prop].type)} ${prop};\n`;
    });

    // varying
    Object.keys(projectPropsV).forEach(prop => {
      content += `\tvarying ${generateUniformsType(projectPropsV[prop].type)} ${prop};\n`;
    });

    // end
    let endV = '#endif';

    let vertex = beginV + content + endV;
    parameters.vertexShader = parameters.vertexShader.replace(`#include <uv_pars_vertex>`, vertex);

    // begin
    beginV = `
    #include <uv_vertex>
    #ifdef USE_PROJECTVIDEO`;
    content = '\n';

    // varying
    Object.keys(projectPropsV).forEach(prop => {
      content += `\t\t${prop} = ${projectPropsV[prop].value}\n`;
    });

    // end
    endV = '\t#endif';

    vertex = beginV + content + endV;

    parameters.vertexShader = parameters.vertexShader.replace(`#include <uv_vertex>`, vertex);
  }

  // 片源片段
  // generateFragment(projectPropsN, projectPropsV, parameters, statementMapping, properties) {
  //   // begin
  //   let beginF = `#include <map_pars_fragment>\n#ifdef USE_PROJECTVIDEO`;

  //   // uniform
  //   let content = '\n';
  //   Object.keys(projectPropsN).forEach(prop => {
  //     content += `\tuniform ${generateUniformsType(projectPropsN[prop].type)} ${prop};\n`;
  //   });

  //   // varying
  //   Object.keys(projectPropsV).forEach(prop => {
  //     content += `\tvarying ${generateUniformsType(projectPropsV[prop].type)} ${prop};\n`;
  //   });

  //   content += `
  //   bool equalFloat(float a, float b, float epsilon) {
  //     return abs(a - b) < epsilon;
  //   }`;

  //   // end
  //   let endF = '\n#endif';

  //   let fragment = beginF + content + endF;

  //   parameters.fragmentShader = parameters.fragmentShader.replace(
  //     `#include <map_pars_fragment>`,
  //     fragment
  //   );

  //   // begin
  //   beginF = `#include <map_fragment>\n\t#ifdef USE_PROJECTVIDEO`;

  //   content = `\n\t\tvec4 outputColor = vec4(1.0);\n`;
  //   content += `\t\tfloat x;\n\t\tfloat y;\n\t\tfloat z;\n\t\tfloat w;\n\t\tvec2 uv;\n\t\tfloat xDivW;\n\t\tfloat yDivW;\n\t\tfloat zDivW;
  //   \n\t\tfloat compareMinValue;\n\t\tfloat compareMaxValue;\n\t\tbool isInFrustum;\n\t\tvec3 projectorViewDirection;
  //   \n\t\tfloat dotProduct;\n\t\tbool isFacingProjector;\n\t\tvec4 textureColor;bool isInTexture;\n`;
  //   properties.projects.forEach((el, i) => {
  //     // 通道处理
  //     const channel = `
  //       if(${statementMapping[`visible${i}`]}) {
  //         x = ${statementMapping[`uv${i}`]}.x;
  //         y = ${statementMapping[`uv${i}`]}.y;
  //         z = ${statementMapping[`uv${i}`]}.z;
  //         w = max(${statementMapping[`uv${i}`]}.w, 0.0);
  //         // 屏幕[-1, 1] => UV[0, 1]
  //         uv = (${statementMapping[`uv${i}`]}.xy / w) * 0.5 + 0.5;
  //         // 是否在纹理坐标区域
  //         isInTexture = (max(uv.x, uv.y) <= 1.0 && min(uv.x, uv.y) >= 0.0);
  //         xDivW = x / w;
  //         yDivW = y / w;
  //         zDivW = z / w;
  //         compareMinValue = -1.0;
  //         compareMaxValue = 1.0;
  //         // 是否在视锥体内
  //         isInFrustum = (xDivW >= compareMinValue) && (xDivW <= compareMaxValue)
  //               && (yDivW >= compareMinValue) && (yDivW <= compareMaxValue)
  //               && (zDivW >= compareMinValue) && (zDivW <= compareMaxValue);
  //         projectorViewDirection = normalize(${statementMapping[`wcp${i}`]} - vyWorldPosition.xyz);
  //         dotProduct = dot(vyWorldNormal, projectorViewDirection);
  //         // 法线朝向相机的像素投影
  //         isFacingProjector = dotProduct > -0.001;
  //         if (isFacingProjector && isInTexture && isInFrustum) {
  //             textureColor = ${statementMapping[`useTex${i}`]} ? texture2D(${
  //       statementMapping[`tex${i}`]
  //     }, uv) : vec4(${statementMapping[`col${i}`]}, 1.0);
  //             textureColor.a *= opacity;
  //             outputColor *= textureColor;
  //         }
  //       }

  //   `;
  //     content += channel;
  //   });

  //   // content += `\n\t\tif(!equalFloat(outputColor.x, 1.0, 0.000001) || !equalFloat(outputColor.y, 1.0, 0.000001) || !equalFloat(outputColor.z, 1.0, 0.000001))diffuseColor = outputColor;\n`;
  //   content += `\n\t\tbvec4 equal4 = notEqual(outputColor, vec4(1.0));\n`;
  //   content += `\n\t\tif(equal4.x || equal4.y || equal4.z || equal4.w)diffuseColor = outputColor;\n`;

  //   // end
  //   endF = '\t#endif\n';

  //   fragment = beginF + content + endF;

  //   parameters.fragmentShader = parameters.fragmentShader.replace(
  //     `#include <map_fragment>`,
  //     fragment
  //   );
  // }

  generateFragment(projectPropsN, projectPropsV, parameters, statementMapping, properties) {
    // begin
    let beginF = `#include <map_pars_fragment>\n#ifdef USE_PROJECTVIDEO`;

    // uniform
    let content = '\n';
    Object.keys(projectPropsN).forEach(prop => {
      content += `\tuniform ${generateUniformsType(projectPropsN[prop].type)} ${prop};\n`;
    });

    // varying
    Object.keys(projectPropsV).forEach(prop => {
      content += `\tvarying ${generateUniformsType(projectPropsV[prop].type)} ${prop};\n`;
    });

    content += `
    bool equalFloat(float a, float b, float epsilon) {
      return abs(a - b) < epsilon;
    }`;

    // end
    let endF = '\n#endif';

    let fragment = beginF + content + endF;

    parameters.fragmentShader = parameters.fragmentShader.replace(
      `#include <map_pars_fragment>`,
      fragment
    );

    // begin
    beginF = `#include <map_fragment>\n\t#ifdef USE_PROJECTVIDEO`;

    content = `\n\t\tvec4 outputColor = vec4(1.0);\n`;
    content += `\t\tfloat x;
\t\tfloat y;
\t\tfloat z;
\t\tfloat w;
\t\tvec2 uv;
\t\tfloat xDivW;
\t\tfloat yDivW;
\t\tfloat zDivW;
    
\t\tfloat compareMinValue;
\t\tfloat compareMaxValue;
\t\tbool isInFrustum;
\t\tvec3 projectorViewDirection;
    
\t\tfloat dotProduct;
\t\tbool isFacingProjector;
\t\tvec4 textureColor;
\t\tbool isInTexture;
`;

    properties.projects.forEach((el, i) => {
      const channel = `
        if(${statementMapping[`visible${i}`]}) {
          x = ${statementMapping[`uv${i}`]}.x;
          y = ${statementMapping[`uv${i}`]}.y;
          z = ${statementMapping[`uv${i}`]}.z;
          w = max(${statementMapping[`uv${i}`]}.w, 0.0);
          uv = (${statementMapping[`uv${i}`]}.xy / w) * 0.5 + 0.5;
          isInTexture = (max(uv.x, uv.y) <= 1.0 && min(uv.x, uv.y) >= 0.0);
          xDivW = x / w;
          yDivW = y / w;
          zDivW = z / w;
          compareMinValue = -1.0;
          compareMaxValue = 1.0;
          isInFrustum = (xDivW >= compareMinValue) && (xDivW <= compareMaxValue)
                && (yDivW >= compareMinValue) && (yDivW <= compareMaxValue)
                && (zDivW >= compareMinValue) && (zDivW <= compareMaxValue);
          projectorViewDirection = normalize(${statementMapping[`wcp${i}`]} - vyWorldPosition.xyz);
          dotProduct = dot(vyWorldNormal, projectorViewDirection);
          isFacingProjector = dotProduct > -0.001;
          if (isFacingProjector && isInTexture && isInFrustum) {
              textureColor = ${statementMapping[`useTex${i}`]} ? texture2D(${
        statementMapping[`tex${i}`]
      }, uv) : vec4(${statementMapping[`col${i}`]}, 1.0);
              outputColor = textureColor;
          }
        }
      `;
      content += channel;
    });

    // content += `\n\t\tdiffuseColor = outputColor;\n`;
    content += `\n\t\tbvec4 equal4 = notEqual(outputColor, vec4(1.0));\n`;
    content += `\n\t\tif(equal4.x || equal4.y || equal4.z || equal4.w)diffuseColor = outputColor;\n`;

    // end
    endF = '\t#endif\n';

    fragment = beginF + content + endF;

    parameters.fragmentShader = parameters.fragmentShader.replace(
      `#include <map_fragment>`,
      fragment
    );
  }

  dispose() {
    ObjectUtils.utilsUnregisterMaterialOnBuild(this.boundOnBuildEventHandler);
  }
}
