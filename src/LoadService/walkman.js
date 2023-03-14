/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-11 09:49:38
<<<<<<< Updated upstream
 * @LastEditors: cy
 * @LastEditTime: 2023-03-14 11:30:02
=======
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-03-14 16:26:27
>>>>>>> Stashed changes
 * @FilePath: \ftthree\src\LoadService\walkman.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 */
import {
  Group,
  AnimationMixer,
  RGBAFormat,
  Color,
  BoxGeometry,
  MeshBasicMaterial,
  Mesh,
  Vector3,
  Quaternion,
  Matrix4,
  Euler,
  Clock
} from 'three';
import GlbLayer from './glbLayer';

class WalkMan {
  /**
   * @descriptopm 行走模式
   * @param {object} opts - 参数
   * @param {viewer} opts.viewer - 场景类
   * @param {number} opts.updateValue - 更新值
   * @param {number} opts.turnTime - 转弯时间
   * @param {number} opts.interval - 路径总体耗时
   */
  constructor(opts) {
    Object.assign(this, opts);
    this.name = 'walkman';
    this.clock = new Clock();
  }

  /**
   * @description 添加行走小人图层
   * @param {*} opts - 参数
   * @param {string} opts.url - 模型路径
   * @param {number} opts.scale - 模型比例
   * @param {Array}  opts.paths - 人行走路径数组
   * @param {Array}  opts.callback - 回调函数
   */
  addWalkMan({ url, scale, paths, callback }) {
    const { scene } = this.viewer;
    this.removeWalkMan();
    this.manGroup = new Group();
    this.manGroup.name = this.name;
    const mixerList = [];
    this.list = [];
    const glbLayer = new GlbLayer(this.viewer.renderer);
    paths.forEach((info, index) => {
      glbLayer.addGltfModel(url, this.name, null, (model, animation) => {
        const mixer = new AnimationMixer(model);
        mixer.clipAction(animation[0]).play();
        const thisModel = model.children[0];
        thisModel.scale.set(...scale);
        thisModel.position.set(0, 0, 0);
        thisModel.rotation.set(Math.PI / 2, 0, Math.PI);
        // thisModel.rotateX(Math.PI / 2);
        thisModel.traverse(child => {
          if (child.isMesh) {
            const curmesh = child;
            curmesh.renderOrder = 100;
            curmesh.material.format = RGBAFormat;
            curmesh.material.transparent = true;
            curmesh.material.color = new Color(0xffffff);
            curmesh.material.map = null;
            curmesh.material.opacity = 0.5;
          }
        });
        // 用于射线求交到物体
        const boxheight = 20;
        const geometry = new BoxGeometry(7.5, boxheight, 7.5);
        const material = new MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0
        });
        const manbasic = new Mesh(geometry, material);
        manbasic.userheight = boxheight;
        manbasic.visible = false;
        const curmodel = model;
        manbasic.man = curmodel;
        const roq = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0);
        curmodel.quaternion.multiply(roq);
        curmodel.path = info.path;
        manbasic.path = info.path;
        manbasic.userdata = info;
        manbasic.position.set(...info.path[0]);
        curmodel.position.set(...info.path[0]);
        manbasic.mousemove = mesh => {
          const curMesh = mesh.object.man;
          callback(curMesh.children[0], mesh);
        };

        this.list.push(manbasic);
        this.viewer.RayHandle.addMoveObj([manbasic]);
        this.manGroup.add(curmodel);
        this.manGroup.add(manbasic);
        mixerList.push(mixer);
        if (index === paths.length - 1) {
          this.moveManFunc(this.manGroup.children);
        }
      });
      this.manGroup.progress = 0;
      this.manGroup.carDirection = 'GO';
    });
    scene.add(this.manGroup);
    this.viewer.animationManager.regist(
      ''.concat(`Update_walkman`),
      WalkMan.manOnRender.bind(this, mixerList, this.manGroup)
    );
  }

  /**
   * @description 清除行走模式以及移除行走模型
   */
  removeWalkMan() {
    if (this.manGroup) {
      this.manGroup.traverse(child => {
        if (child.isMesh) {
          // 清除定时器
          clearInterval(child.intervalId);
        }
      });
      this.viewer.scene.remove(this.manGroup);
      this.viewer.animationManager.unload(''.concat(`Update_walkman`));
      this.viewer.RayHandle.removeMoveObj(this.list);
    }
  }

  /**
   * @description 小人动画渲染
   * @param {*} mixerList
   */
  static manOnRender(mixerList) {
    if (mixerList) {
      const delta = this.clock.getDelta();
      for (let index = 0; index < mixerList.length; index += 1) {
        mixerList[index].update(delta * this.updateValue);
      }
    }
  }

  moveman(curpoint, man, turnTime, height, interval) {
    let curP = curpoint;
    const tween = (startPoint, endPoint) => {
      const mtx = new Matrix4();
      mtx.lookAt(new Vector3(...startPoint), new Vector3(...endPoint), new Vector3(0, 1, 0));
      mtx.multiply(new Matrix4().makeRotationFromEuler(new Euler(0, 0, 0)));
      // 计算出需要进行旋转的四元数值
      const toRot = new Quaternion().setFromRotationMatrix(mtx);
      this.viewer.createTween({
        startObject: { y: 0 },
        endObject: { y: 1 },
        update(obj) {
          man.quaternion.slerp(toRot, obj.y);
        },
        duration: turnTime,
        done() {}
      });
      this.viewer.createTween({
        startObject: { x: startPoint[0], y: startPoint[1], z: startPoint[2] },
        endObject: { x: endPoint[0], y: endPoint[1], z: endPoint[2] },
        update(obj) {
          man.position.set(obj.x, obj.y + height, obj.z);
        },
        duration: interval,
        done() {}
      });
    };
    if (curP < man.path.length - 1) {
      const startPoint = man.path[curP];
      const entPoint = man.path[curP + 1];
      tween(startPoint, entPoint);
      curP += 1;
      return curP;
    }
    const startPoint = man.path[curP];
    const entPoint = man.path[0];
    tween(startPoint, entPoint);
    curP = 0;
    return curP;
  }

  moveManFunc(manlist) {
    const manmesh = manlist;
    for (let index = 0; index < manlist.length; index += 1) {
      const { interval, turnTime } = this;
      let curpoint = 0;
      const man = manmesh[index];
      let height = 0;
      if (man.isMesh) {
        height = man.userheight / 2;
      }
      if (man.path) {
        curpoint = this.moveman(curpoint, man, turnTime, height, interval);
        const intervalid = setInterval(() => {
          curpoint = this.moveman(curpoint, man, turnTime, height, interval);
        }, interval);
        man.intervalId = intervalid;
      }
    }
  }
}

export default WalkMan;
