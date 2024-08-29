import { Material, InstancedMesh } from 'three';
import { MatrixAutoUpdate } from '../enum';
import GeometryUtils from '../utils/GeometryUtils';
import MaterialUtils from '../utils/MaterialUtils';

/**
 * InstantiateHelper 类用于实例化给定对象的子对象
 */
export default class InstantiateHelper {
  constructor(object) {
    this.object = object;
  }

  /**
   * Instatiates child objects for given object.
   */
  instantiate() {
    const startTime = Date.now();
    this.instantiateInner(this.object);
    console.log(`${this.object.name  }[Inst] instantiate() costed ${(Date.now() - startTime) / 1000}s`);
  }

  /**
   * Instatiates child objects of given object.
   * If objects' geometry and material are the same, they can be instanced.
   * @param object
   */
  instantiateInner(object) {
    if (!object.children || object.children.length === 0) {
      return;
    }
    const childCount = object.children.length;

    // 对可以实例化的索引进行分组。例如{0: { 索引: [0, 3, 4]}}
    // 表示 0、3、4 具有相同的几何形状和材质，可以实例化
    const dict = {};
    // 存储能够但尚未找到相同几何形状和材质的对象的索引。
    // 使用nonInstIndexes是为了提高性能（空间换时间），这样可以检查更少的对象。
    const nonInstIndexes = [];
    for (let i = 0; i < childCount; ++i) {
      const oi = object.children[i]; // object i
      // 递归调用，深度优先，先处理后代
      this.instantiateInner(oi);

      if (oi.children && oi.children.length > 0) continue; // 只实例化叶子节点，跳过父节点
      if (!oi.geometry) continue; // 跳过没有几何的

      let foundInstantableObject = false;
      // 为了获得更好的命中率（性能），首先查找字典中是否存在相同的几何体和材质
      const values = Object.values(dict);
      for (let j = values.length - 1; j >= 0; --j) {
        // search from back to front for a better hit rate
        const k = values[j].indexes[0];
        const ok = object.children[k]; // object k
        // 如果几何形状和材料相同，则可以实例化它们
        if (
          this.geometryEquals(oi.geometry, ok.geometry) &&
          MaterialUtils.materialsEquals(oi.material, ok.material)
        ) {
          if (!dict[k]) {
            dict[k] = { indexes: [k] };
            this.removeFromArray(nonInstIndexes, k);
          }
          dict[k].indexes.push(i);
          foundInstantableObject = true;
          break; // 中断，因为已经找到相同的实例
        }
      }

      for (let j = nonInstIndexes.length - 1; !foundInstantableObject && j >= 0; --j) {
        const k = nonInstIndexes[j];
        const ok = object.children[k]; // object k
        // 如果几何形状和材质相同，则可以实例化它们
        if (
          this.geometryEquals(oi.geometry, ok.geometry) &&
          MaterialUtils.materialsEquals(oi.material, ok.material)
        ) {
          if (!dict[k]) {
            dict[k] = { indexes: [k] };
            this.removeFromArray(nonInstIndexes, k);
          }
          dict[k].indexes.push(i);
          foundInstantableObject = true;
          break; // 中断，因为已经找到相同的实例
        }
      }
      if (!foundInstantableObject) {
        nonInstIndexes.push(i);
      }
    }
    if (Object.keys(dict).length <= 0) {
      return;
    }
    // console.log(dict)

    // 创建新的实例
    const instances = [];
    const indexesToBeRemoved = []; // store all indexes to be removed later
    Object.values(dict).forEach(value => {
      const {indexes} = value;
      indexesToBeRemoved.push(...indexes);
      const firstObj = object.children[indexes[0]];
      let mat = firstObj.material;
      if (mat instanceof Material) {
        mat = mat.clone();
      } else if (Array.isArray(mat)) {
        const arr = [];
        mat.forEach(m => arr.push(m.clone()));
        mat = arr;
      }
      const instance = new InstancedMesh(firstObj.geometry, mat, indexes.length);
      instance.name = `[Instanced] ${firstObj.name}`;
      for (let i = 0; i < indexes.length; ++i) {
        const index = indexes[i];
        const obj = object.children[index];
        obj.updateMatrix(); // 需要更新矩阵，否则某些模型会出错
        instance.setMatrixAt(i, obj.matrix);
      }
      instance.matrixAutoUpdate = MatrixAutoUpdate;
      if (!MatrixAutoUpdate) {
        instance.updateMatrix();
      }
      instances.push(instance);
    });

    // 移除掉原始对象
    indexesToBeRemoved.sort((a, b) => b - a); // 需要从后往前删除，顺序降序
    indexesToBeRemoved.forEach(i => object.remove(object.children[i]));

    // 增加新实例
    instances.forEach(instance => {
      // object.children.push() 比 object.add() 具有更好的性能，因为前者没有调度事件等。
      // eslint-disable-next-line no-param-reassign
      instance.parent = object;
      object.children.push(instance);
    });
    object.updateMatrix();
    console.log(
      `[Inst] ${indexesToBeRemoved.length}(out of ${childCount}) objects instanced to ${instances.length} InstancedMesh`
    );
  }

  // eslint-disable-next-line no-unused-vars
  deepInstance(object)  {

  }

  
  dispose()  {

  }

  /**
   * Removes a number from array
   */
  removeFromArray(arr, toBeRemoved) {
    for (let i = arr.length - 1; i >= 0; --i) {
      // do from back to front for a better hit rate
      if (arr[i] === toBeRemoved) {
        arr.splice(i, 1);
        return;
      }
    }
  }

  /**
   * 检查两个几何是否一致
   */
  geometryEquals(g1, g2) {
    // return g1 === g2
    return GeometryUtils.geometryEquals(g1, g2);
  }
}
