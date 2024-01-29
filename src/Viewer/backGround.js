/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-12-12 15:30:23
 * @LastEditors: oyzy
 * @LastEditTime: 2023-07-11 10:28:12
 * @FilePath: \ftthree\src\Viewer\backGround.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Color, Group, TextureLoader, sRGBEncoding } from 'three';
// eslint-disable-next-line import/no-named-as-default-member
import SkyUtils from './skyUtils';
import { utilsGetFileType, utilsReadRenderTargetPixels } from '../Util/threeObject';

class BackGround {
  /**
   * @description 场景背景业务类
   * @param {Viewer} viewer -  场景类
   * @param {object} opts - 参数
   * @param {string} opts.type - 场景背景类型skybox,image,color,noBackground
   * @param {string} opts.skyType - 天空盒类型 sphere,dynamic,cube
   * @param {string} opts.texture - 图片路径
   * @param {string} opts.color - 背景颜色
   * @param {Array} opts.position - 天空坐标数组
   * @param {Array} opts.rotation - 天空旋转坐标数组
   * @param {number} opts.radius - 天空盒半径
   */
  constructor(viewer) {
    const { scene, animationManager } = viewer;
    this.viewer = viewer;
    this.scene = scene;
    this.animationManager = animationManager;
    this.skyGroup = new Group();
    this.skyGroup.name = 'backGround';
    this.scene.add(this.skyGroup);
  }

  addBackGround(opts) {
    this.skyGroup.userData = opts; // 存在userData里面
    this.skyGroup.clear();
    this.skyGroup.visible = true;
    this.animationManager.unload(''.concat('dynamicSky', 'Update_').concat('123123')); // 移除动画
    this.viewer.renderer.setClearAlpha(1);
    switch (opts.type) {
      case 'skybox':
      case 'skyBox':
        this.addSkyBox(opts);
        break;
      case 'image':
        // eslint-disable-next-line no-case-declarations
        const texture = new TextureLoader().load(opts.texture);
        texture.encoding = sRGBEncoding;
        this.scene.background = texture;
        break;
      case 'color':
        this.scene.background = new Color(opts.color);
        break;
      case 'noBackGround':
        this.skyGroup.visible = false;
        // 20240119：无背景从黑色背景更改为全透明背景
        // this.scene.background = new Color('#000000');
        this.viewer.renderer.setClearAlpha(0);
        break;
      case 'envMap':
        this.viewer.environmentHDR.getEquirectangularMapTexture(
          this.viewer.environmentHDR.pmremGenerator,
          opts.texture,
          (envmap, rt) => {
            this.scene.environment = envmap;
            this.scene.background = envmap;

            this.scene.environment.fogColor = utilsReadRenderTargetPixels(
              this.viewer.renderer,
              rt,
              10,
              10,
              1,
              1
            );

            if (opts.callback) {
              opts.callback();
            }
          },
          utilsGetFileType(opts.texture)
        );
        break;
      default:
        break;
    }
  }

  addSkyBox(opts) {
    const type = opts.skyType || 'sphere';
    const { radius, texture, position, rotation, rotateY } = opts;
    if (type === 'sphere') {
      SkyUtils.createSphereSkyBox(radius, texture).then(skySphereBox => {
        const skybox = skySphereBox;
        skybox.name = 'skybox2';
        skybox.position.set(...position);
        if (rotation) skybox.rotation.set(...rotation);
        if (rotateY) skybox.rotateY(rotateY);
        this.skyGroup.add(skySphereBox);
      });
    } else if (type === 'cube') {
      SkyUtils.createSkyFromTextures(texture).then(texture1 => {
        this.scene.background = texture1;
      });
    } else if (type === 'dynamic') {
      const sky1 = SkyUtils.createDynamicSky(opts, this.animationManager);
      this.skyGroup.add(sky1);
    }
  }
}

export default BackGround;
