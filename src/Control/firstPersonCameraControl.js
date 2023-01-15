/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2023-01-04 11:43:10
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-01-13 00:25:39
 * @FilePath: \ftthree\src\Control\firstPersonCameraControl.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Mesh, PlaneBufferGeometry, Group, AnimationMixer, SpotLight, Clock, Vector3 } from 'three';
import { FirstPersonControls } from 'three/examples/jsm/controls/FirstPersonControls';
import GlbLayer from '../LoadService/glbLayer';

class FirstPersonCameraControl {
  /**
   * @description  在场景中以第一人称的视角控制人物的漫游，包括站立、行走、跑步、跳跃等动作。Tips: 虚拟化身人物模型需绑定动画。Tips: W、S、A、D键行走方向，空格键跳跃。
   * @param {Viewer} viewer - 场景viewer
   * @param {object} options -  参数
   * @param {string} url - 人物模型地址
   * @param {Array} act - 数组，动画序列下标，顺序分别为[站立、行走、跑步、跳跃]
   * @param {number} rotation - 浮点数，人物旋转弧度
   * @param {number} distance - 视线距离虚拟人物的距离
   * @param {number} speed - 人物默认移动速度
   * @param {Function} collision - 碰撞检测
   * @param {number} stature - 人物高度矫正，基本与collision中的stature相同
   * @param {Array} light - 添加光线跟踪，人物在地面产生阴影，光源相对人物的坐标方向
   * @param {number} lightIntensity - 跟踪光线的强度，为0则关闭
   */
  constructor(viewer, options) {
    Object.assign(this, options);
    this.viewer = viewer;
    this.group = new Group();
    this.group.name = ' firstPersonControl';
    this.viewer.scene.add(this.group);
    this.actions = []; // 动作数组存储

    this.Aleft = false; // 往左
    this.Dright = false; // 往右
    this.Wtop = false; // 往前
    this.Sbottom = false; // 往后
    this.jumpSp = false; // 跳跃

    this.addManModel();
  }

  // 加载第一人称角色模型
  addManModel() {
    const scope = this;
    const glbLayer = new GlbLayer(scope.viewer.renderer);
    glbLayer.addGltfModel(scope.url, 'firstControlRole', null, (model, animation) => {
      model.position.set(...scope.position);
      const mixer = new AnimationMixer(model);

      if (animation.length > 0) {
        for (let i = 0; i < animation.length; i++) {
          scope.actions[i] = mixer.clipAction(animation[i]);
          // mixer.clipAction(animation[i]).play();
        }
        // scope.actions[0].play();
      }

      const man = new Mesh(new PlaneBufferGeometry(0.01, 0.01));
      man.position.set(model.position.x, model.position.y, model.position.z);
      man.name = 'avatar';
      scope.group.add(man);

      const child = model;
      child.name = 'avatar';
      child.position.set(0, -scope.stature, 0);
      child.rotation.set(0, scope.rotation, 0);
      child.scale.set(this.modelScale, scope.modelScale, scope.modelScale);
      man.add(child);

      scope.actions[scope.act[3]].repetitions = 1; // 运动重复率
      scope.jump();

      const control = new FirstPersonControls(man, scope.viewer.renderer.domElement);
      control.movementSpeed = scope.speed || 15;
      control.lookSpeed = 0.1;

      // 开启碰撞检测
      scope.collision.avatar(scope.man);
      scope.collision.enabled = true;

      scope.spotLight = new SpotLight(0xffffff, scope.lightIntensity);
      scope.spotLight.name = 'rayTracing';
      if (scope.lightIntensity > 0) {
        scope.spotLight.castShadow = true;
        scope.spotLight.angle = Math.PI / 6;
        scope.spotLight.penumbra = 0.9;
        scope.spotLight.decay = 2;
        scope.spotLight.distance = 50;
        scope.spotLight.shadow.mapSize.width = 512;
        scope.spotLight.shadow.mapSize.height = 512;
        scope.spotLight.shadow.camera.near = 1;
        scope.spotLight.shadow.camera.far = 30;
        scope.spotLight.shadow.bias = -0.0005;
        scope.group.add(scope.spotLight);
      }

      // scope.viewer.cameraControl.controls.maxDistance = scope.distance;
      // scope.viewer.cameraControl.controls.minDistance = scope.distance;

      const clock = new Clock();
      scope.viewer.animationManager.regist(
        ''.concat('updatePersonAnimation', 'Update_').concat('123123'),
        () => {
          const t = clock.getDelta();
          mixer.update(t);
        }
      );

      // 绑定鼠标事件
      document.addEventListener('keydown', scope.onKeyDown.bind(scope), false);
      document.addEventListener('keyup', scope.onKeyUp.bind(scope), false);

      // 停止动画
      mixer.addEventListener('finished', () => {
        this.jumpSp = false;
        this.stand();
      });

      const update = () => {
        const delta = clock.getDelta();
        if (control) {
          control.update(delta);
        }
        man.lookAt(
          new Vector3(
            scope.viewer.camera.position.x,
            man.position.y,
            scope.viewer.camera.position.z
          )
        );
        scope.viewer.cameraControl.controls.target.set(
          man.position.x,
          man.position.y + scope.stature,
          man.position.z
        );

        if (scope.lightIntensity > 0) {
          scope.spotLight.target = man;
          scope.spotLight.position.set(
            man.position.x + scope.light[0],
            man.position.y + scope.light[1],
            man.position.z + scope.light[2]
          );
        }
      };

      // const manClock = new Clock();
      scope.viewer.animationManager.regist(
        ''.concat('updatePersonControl', 'Update_').concat('123123'),
        update
      );
    });
  }

  static moveSpeed(value) {
    FirstPersonCameraControl.speed = value;
    FirstPersonCameraControl.firstPersonCameraControl.movementSpeed =
      FirstPersonCameraControl.speed;
    FirstPersonCameraControl.walk();
  }

  static light(value) {
    let have = false;
    this.spotLight.intensity = Number(value);
    if (Number(value) === 0) {
      this.group.remove(this.spotLight);
    } else {
      this.group.traverse(child => {
        if (child.name === 'rayTracing') {
          have = true;
        }
      });
      if (have === false) {
        this.group.add(this.spotLight);
      }
    }
  }

  jump() {
    this.actions[this.act[0]].stop();
    this.actions[this.act[1]].stop();
    this.actions[this.act[2]].stop();
    this.actions[this.act[3]].play();
  }

  walk() {
    if (this.speed < this.running) {
      this.actions[this.act[0]].stop();
      this.actions[this.act[1]].play();
      this.actions[this.act[2]].stop();
      this.actions[this.act[3]].stop();
    } else {
      this.actions[this.act[0]].stop();
      this.actions[this.act[1]].stop();
      this.actions[this.act[2]].play();
      this.actions[this.act[3]].stop();
    }
  }

  stand() {
    this.actions[this.act[0]].play();
    this.actions[this.act[1]].stop();
    this.actions[this.act[2]].stop();
    this.actions[this.act[3]].stop();
  }

  onKeyDown(event) {
    if (this.jumpSp === false) {
      switch (event.keyCode) {
        case 38: /* up */
        case 87:
          /* W */
          this.walk();
          this.Wtop = true;
          break;

        case 37: /* left */
        case 65:
          /* A */
          this.walk();
          this.Aleft = true;
          break;

        case 40: /* down */
        case 83:
          /* S */
          this.walk();
          this.Sbottom = true;
          break;

        case 39: /* right */
        case 68:
          /* D */
          this.walk();
          this.Dright = true;
          break;

        case 32:
          /* spacebar */
          this.jump();
          this.jumpSp = true;
          break;
        default:
          break;
      }
    }
  }

  onKeyUp(event) {
    switch (event.keyCode) {
      case 38: /* up */
      case 87:
        /* W */
        this.Wtop = false;
        break;

      case 37: /* left */
      case 65:
        /* A */
        this.Aleft = false;
        break;

      case 40: /* down */
      case 83:
        /* S */
        this.Sbottom = false;
        break;

      case 39: /* right */
      case 68:
        /* D */
        this.Dright = false;
        break;
      default:
        break;
    }

    if (
      this.Wtop === false &&
      this.Sbottom === false &&
      this.Aleft === false &&
      this.Dright === false &&
      this.jumpSp === false &&
      this.actions.length > 1
    ) {
      this.stand();
    }
  }
}

export default FirstPersonCameraControl;
