/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2023-04-27 10:51:56
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-05-26 17:57:07
 * @FilePath: \ftthree\src\Postprocessing\blue.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { MeshBasicMaterial, Color, Vector4, Group } from 'three';

class BlueMaterial {
  /**
   * @description 渐变材质
   */
  constructor() {
    this.saveMaterial = {};
    this.defaultParam = {
      UseBlue: true,
      Height0: 0,
      Height1: 90,
      Height2: 300,
      Height3: 264,
      Alpha: 0,
      Color0: '#64d1eb',
      Color1: '#21364a',
      Color2: '#2b629a',
      Color3: '#3d77c0',
      Alpha0: 0.9,
      Alpha1: 0.7,
      Alpha2: 0.5,
      Alpha3: 0.6
    };
  }

  /**
   * @description 切换材质
   * @param {Array} list - 需要修改为渐变蓝的对象数组
   * @param {boolean} isBlue - 变蓝或者恢复原本材质
   * @param {object} param - 参数
   * @param {boolean} param.UseBlue - 是否蓝
   * @param {number} param.Height0 - 高度0
   * @param {number} param.Height1 - 高度1
   * @param {number} param.Height2 - 高度2
   * @param {number} param.Height3 - 高度3
   * @param {number} param.Height4 - 高度4
   * @param {number} param.Color0 - 颜色0，匹配高度0
   * @param {number} param.Color1 - 颜色1，匹配高度1
   * @param {number} param.Color2 - 颜色2，匹配高度2
   * @param {number} param.Color3 - 颜色3，匹配高度3
   * @param {number} param.Color4 - 颜色4，匹配高度4
   * @param {number} param.alpha0 - 透明度0 ，匹配颜色0
   * @param {number} param.alpha1 - 透明度1，匹配颜色1
   * @param {number} param.alpha2 - 透明度2，匹配颜色2
   * @param {number} param.alpha3 - 透明度3，匹配颜色3
   */
  switchMaterial(list, isBlue, param) {
    for (let i = 0; i < list.length; i += 1) {
      const object = list[i];
      if (object instanceof Group) {
        object.traverse(obj => {
          const mesh = obj;
          if (mesh.isMesh) {
            this.setMaterial(isBlue, mesh, param);
          }
        });
      } else if (object.isMesh) {
        this.setMaterial(isBlue, object, param);
      }
    }
  }

  setMaterial(isBlue, mesh, param) {
    if (isBlue) {
      this.saveMaterial[mesh.uuid] = mesh.material;
      // eslint-disable-next-line no-param-reassign
      mesh.material = this.buildModifiedMaterial(
        mesh.material,
        param.UseBlue,
        param.Height0,
        param.Height1,
        param.Height2,
        param.Height3,
        param.Color0,
        param.Color1,
        param.Color2,
        param.Color3,
        param.Alpha0,
        param.Alpha1,
        param.Alpha2,
        param.Alpha3
      );
    } else {
      // eslint-disable-next-line no-param-reassign
      mesh.material = this.saveMaterial[mesh.uuid];
    }
  }

  buildModifiedMaterial(
    mat,
    UseBlue,
    height0,
    height1,
    height2,
    height3,
    color0,
    color1,
    color2,
    color3,
    alpha0,
    alpha1,
    alpha2,
    alpha3
  ) {
    let material = null;
    if (mat === undefined || mat === null) {
      material = new MeshBasicMaterial();
      console.log('buildModifiedMaterial no mat');
    } else if (Array.isArray(mat)) {
      const matArray = [];
      mat.forEach(childmat => {
        matArray.push(
          this.buildModifiedMaterial(
            childmat,
            UseBlue,
            height0,
            height1,
            height2,
            height3,
            color0,
            color1,
            color2,
            color3,
            alpha0,
            alpha1,
            alpha2,
            alpha3
          )
        );
      });
      return matArray;
    }
    material = mat.clone();
    material.onBeforeCompile = shader1 => {
      const shader = shader1;
      shader.uniforms.u_Color0 = { value: new Color(color0) };
      shader.uniforms.u_Color1 = { value: new Color(color1) };
      shader.uniforms.u_Color2 = { value: new Color(color2) };
      shader.uniforms.u_Color3 = { value: new Color(color3) };
      shader.uniforms.u_Height = { value: new Vector4(height0, height1, height2, height3) };
      shader.uniforms.u_Alpha = { value: new Vector4(alpha0, alpha1, alpha2, alpha3) };
      shader.uniforms.u_Paramters = {
        value: new Vector4(UseBlue ? 1.0 : 0.0, 0.0, 0.0, 0.0)
      };
      shader.vertexShader = `varying vec4 vWorldPos;\n${shader.vertexShader}`;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <fog_vertex>',
        ['#include <fog_vertex>', 'vWorldPos=modelMatrix*vec4( position, 1.0 );'].join('\n')
      );

      shader.fragmentShader = `${
        'uniform vec3 u_Color0;' +
        'uniform vec3 u_Color1;' +
        'uniform vec3 u_Color2;' +
        'uniform vec3 u_Color3;' +
        'uniform vec4 u_Height;' +
        'uniform vec4 u_Alpha;' +
        'uniform vec4 u_Paramters;' +
        'varying vec4 vWorldPos;\n'
      }${shader.fragmentShader}`;
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        [
          '#include <dithering_fragment>',
          'if(u_Paramters.r>0.5)',
          '{',
          'float w;',
          'float a;',
          'vec3 color;',
          'if(vWorldPos.y<u_Height.y){',
          'w = (vWorldPos.y-u_Height.x)/(u_Height.y-u_Height.x);',
          'w = clamp(w,0.0,1.0);',
          'color=u_Color0*(1.0-w)+u_Color1*w;',
          'a=u_Alpha.x*(1.0-w)+u_Alpha.y*w;',
          '}else if(vWorldPos.y<u_Height.z){',
          'w = (vWorldPos.y-u_Height.y)/(u_Height.z-u_Height.y);',
          'w = clamp(w,0.0,1.0);',
          'color=u_Color1*(1.0-w)+u_Color2*w;',
          'a=u_Alpha.y*(1.0-w)+u_Alpha.z*w;',
          '}else{',
          'w = (vWorldPos.y-u_Height.z)/(u_Height.w-u_Height.z);',
          'w = clamp(w,0.0,1.0);',
          'color=u_Color2*(1.0-w)+u_Color3*w;',
          'a=u_Alpha.z*(1.0-w)+u_Alpha.w*w;',
          '}',
          'gl_FragColor = vec4(color*(a)+gl_FragColor.rgb*(1.0-a),1.0);',
          '}'
        ].join('\n')
      );
      if ('shininess' in material) {
        material.shininess = 0;
      }

      material.userData.shader = shader;
    };
    return material;
  }
}

export default BlueMaterial;
