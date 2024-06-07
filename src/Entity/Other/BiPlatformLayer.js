import { utilsArrAdd } from '../../Util/biPlatform';

const { Object3D, InstancedMesh, Group, InstancedBufferAttribute } = window.ftthree;

const AnimationType = {
  None: 'none',
  Joint: 'joint', // 普通关节动画
  Skin: 'skin', // 蒙皮 骨骼动画
  Morph: 'morph' // 变形动画
};

export default class Layer extends Object3D {
  constructor(viewer) {
    super();
    this.viewer = viewer;

    this.object3dInfo = new WeakMap();

    this.IndexCounter = 0;

    this.addEventListener('removed', () => {
      this.object3dInfo = new WeakMap();
    });

    this.instancedAnimations = [];
  }

  // 按类型生成模型/图标 createModel createIcon
  create(objec3d, type = 'reference') {
    return this[`create${objec3d.nodeName}`](objec3d, type);
  }

  createModel(objec3d, type) {
    if (type !== 'reference') {
      // 复制
      const group = objec3d.clone();
      group.castShadow = true;
      group.receiveShadow = true;
      this.viewer.scene.add(group);
      return group;
    }
    if (this.object3dInfo.has(objec3d)) return this.object3dInfo.get(objec3d);

    const group = this.createGroup(objec3d.name);
    const meshs = [];
    const isJointAnimation = objec3d.animationType === AnimationType.Joint;
    if (isJointAnimation) {
      utilsArrAdd(this.instancedAnimations, objec3d);
    }
    let geometry;
    objec3d.traverse(obj => {
      const el = obj;
      if (el.isMesh) {
        if (isJointAnimation) {
          if (!el.originGeometry) el.originGeometry = el.geometry.clone();
          geometry = el.originGeometry;
        } else geometry = el.geometry.clone().applyMatrix4(el.matrixWorld);
        const mesh = new InstancedMesh(geometry, el.material, 0);
        if (isJointAnimation) mesh.from = el;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        meshs.push(mesh);
        group.add(mesh);
      }
    });

    group.count = 0;
    this.object3dInfo.set(objec3d, group);
    group.isInstancedGroup = true;
    this.add(group);
    return group;
  }

  createIcon(objec3d, type) {
    const group = objec3d.clone();
    if (type === 'reference') {
      group.fromNode = objec3d; // 记录标志 同步引用的图标
    }
    this.add(group);
    return group;
  }

  createGroup(name) {
    const group = new Group();
    group.name = name;

    return group;
  }
}
