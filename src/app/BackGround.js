// import { Color, Group, TextureLoader } from 'three';
// import ObjectUtils from '../utils/ObjectUtils';

// class Background {
//   /**
//    * @description
//    * @param {*} app
//    */
//   constructor(app) {
//     console.log(app);
//     this._app = app;
//     this._group = new Group();
//     this._group.name = 'background';
//     this._app.scene.add(this._group);
//   }

//   addBackground(opts) {
//     this._group.userData = opts; // 存在userData里面
//     this._group.clear();
//     this._group.visible = true;
//     this._app.animationManager.unload(''.concat('dynamicSky', 'Update_').concat('123123')); // 移除动画
//     this._app.renderer.setClearAlpha(1);
//     switch (opts.type) {
//       case 'skybox':
//       case 'skyBox':
//         this.addSkyBox(opts);
//         break;
//       case 'image':
//         // eslint-disable-next-line no-case-declarations
//         const texture = new TextureLoader().load(opts.texture);
//         this._app.scene.background = texture;
//         break;
//       case 'color':
//         this._app.scene.background = new Color(opts.color);
//         break;
//       case 'noBackGround':
//         this._group.visible = false;
//         // 20240119：无背景从黑色背景更改为全透明背景
//         this._app.renderer.setClearAlpha(0);
//         break;
//       case 'envMap':
//         this._app.environmentHDR.getEquirectangularMapTexture(
//           this._app.environmentHDR.pmremGenerator,
//           opts.texture,
//           (envmap, rt) => {
//             this._app.scene.environment = envmap;
//             this._app.scene.background = envmap;
//             // 雾化跟随背景图
//             this._app.scene.environment.fogColor = ObjectUtils.utilsReadRenderTargetPixels(
//               this._app.renderer,
//               rt,
//               10,
//               10,
//               1,
//               1
//             );

//             if (opts.callback) {
//               opts.callback();
//             }
//           },
//           ObjectUtils.utilsGetFileType(opts.texture)
//         );
//         break;
//       default:
//         break;
//     }
    
//   }
  

//   addSkyBox(opts) {
//     const type = opts.skyType || 'sphere';
//     const { radius, texture, position, rotation, rotateY } = opts;
//     if (type === 'sphere') {
//       SkyUtils.createSphereSkyBox(radius, texture).then(skySphereBox => {
//         const skybox = skySphereBox;
//         skybox.name = 'skybox2';
//         skybox.position.set(...position);
//         if (rotation) skybox.rotation.set(...rotation);
//         if (rotateY) skybox.rotateY(rotateY);
//         this._group.add(skySphereBox);
//       });
//     } else if (type === 'cube') {
//       SkyUtils.createSkyFromTextures(texture).then(texture1 => {
//         this.scene.background = texture1;
//       });
//     } else if (type === 'dynamic') {
//       const sky1 = SkyUtils.createDynamicSky(opts, this.animationManager);
//       this._group.add(sky1);
//     }
//   }


//   disposeMesh() {
//     for(let i = 0;i <Group.length;i++) {

       
//     }
//   }






// }

// export default Background;
