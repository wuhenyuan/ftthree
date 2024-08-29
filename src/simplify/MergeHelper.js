import { Mesh, Group, Object3D } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils';
import GeometryUtils from '../utils/GeometryUtils';
import MaterialUtils from '../utils/MaterialUtils';
import { MatrixAutoUpdate } from '../enum';

/**
 * @description MergeHelper 类用于合并给定对象的子对象
 */
export default class MergeHelper {
  counter = 0; // used to avoid printing too many logs

  constructor(object, num) {
    this.object = object;
    this.mergeNum = num;
  }

  /**
   * @description 合并给定对象的子对象。
   * @param {boolean }deepMerge - 将 deepMerge 设置为 false，它会尝试合并同一级别且具有相同父级的对象；
   * 当 deepMerge 为 true 时，它​​会尝试合并整个根对象中的所有级别
   */
  merge(deepMerge = true) {
    this.counter = 0;
    const startTime = Date.now();
    this.mergeInner(this.object);
    if (deepMerge) {
      this.deepMerge(this.object);
    }
    console.log(this.object.name, `[Merge] merge() costed ${(Date.now() - startTime) / 1000}s`);
  }

  /**
   * @param object
   * @description 合并给定对象的子对象。如果物体材质相同，可以合并。
   */
  mergeInner(object) {
    if (!object.children || object.children.length === 0) {
      return;
    }
    const childCount = object.children.length;

    // 对可以合并的索引进行分组。例如{0: { 索引: [0, 3, 4]}}
    // 表示0、3、4具有相同材质可以合并
    const dict = {};
    // 存储能够但尚未找到相同材料的对象的索引。
    // 使用 nonMergeIndexes是为了提高性能（空间换时间），这样可以检查更少的对象。
    const nonMergeIndexes = [];
    for (let i = 0; i < childCount; ++i) {
      const oi = object.children[i]; // object i
      // 递归调用，深度优先，先处理后代
      this.mergeInner(oi);

      if (oi.children && oi.children.length > 0) continue; // 只合并叶子节点，跳过父节点
      if (!oi.geometry) continue; // 跳过没有几何的节点

      let foundMergeableObject = false;
      // 为了获得更好的命中率（性能），首先查找字典中是否存在相同的几何体和材质
      const values = Object.values(dict);
      for (let j = values.length - 1; j >= 0; --j) {
        const k = values[j].indexes[0];

        if (values[j].indexs < this.mergeNum) return;
        foundMergeableObject = this.tryHandleMergeableObjects(object, i, k, dict, nonMergeIndexes);
        if (foundMergeableObject) {
          break;
        }
      }

      for (let j = nonMergeIndexes.length - 1; !foundMergeableObject && j >= 0; --j) {
        const k = nonMergeIndexes[j];
        foundMergeableObject = this.tryHandleMergeableObjects(object, i, k, dict, nonMergeIndexes);
        if (foundMergeableObject) {
          break;
        }
      }
      if (!foundMergeableObject) {
        nonMergeIndexes.push(i);
      }
    }
    if (Object.keys(dict).length <= 0) {
      return;
    }
    // console.log(dict)

    // 创建新的合并几何体
    const mergedMeshes = [];
    const indexesToBeRemoved = []; // 存储稍后要删除的所有索引
    Object.values(dict).forEach(value => {
      const {indexes} = value;
      const firstObj = object.children[indexes[0]];
      let geometries = [];
      indexes.forEach(index => {
        const obj = object.children[index];
        if (obj instanceof Mesh) {
          const geom = obj.geometry.clone(); // 需要克隆几何体，因为一个几何体可以被许多对象共享
          GeometryUtils.tryConvertInterleavedBufferAttributes(geom);
          geom.applyMatrix4(obj.matrix);
          geometries.push(geom);
          indexesToBeRemoved.push(index);
        }
      });
      if (geometries.length > 0) {
        const mergedBufferGeometry = mergeGeometries(geometries);
        geometries.forEach(geom => geom.dispose()); // 释放几何
        geometries = [];
        const mergedMesh = new Mesh(mergedBufferGeometry, firstObj.material);
        mergedMesh.name = `mergeMesh${firstObj.name}`; // 使用第一个对象的名称
        mergedMesh.userData.selectable = false; // 将 selectable 设置为 false，因为选择合并对象没有意义
        mergedMesh.matrixAutoUpdate = MatrixAutoUpdate;
        if (!MatrixAutoUpdate) {
          mergedMesh.updateMatrix();
        }
        mergedMesh.updateMatrixWorld(true);
        mergedMesh.updateWorldMatrix(true, true);
        mergedMeshes.push(mergedMesh);
      }
    });

    // 删除原始对象
    indexesToBeRemoved.sort((a, b) => b - a); // 需要从后往前删除，顺序降序
    indexesToBeRemoved.forEach(i => {
      const o = object.children[i];
      object.remove(o);
      if (o instanceof Mesh || o instanceof Object3D) {
        o.material.dispose();
        o.geometry.dispose();
      }
    });

    // add new meshes
    mergedMeshes.forEach(mesh => {
      // object.children.push() 比 object.add() 具有更好的性能，因为前者没有调度事件等
      // eslint-disable-next-line no-param-reassign
      mesh.parent = object;
      object.children.push(mesh);
    });
    object.updateMatrix(); // 需要调用它，因为 object.matrixAutoUpdate 为 false
    if (this.counter++ < this.mergeNum) {
      console.log(
        `[Merge] ${indexesToBeRemoved.length}(out of ${childCount}) objects merged to ${mergedMeshes.length} Meshes`
      );
    } else {
      console.log(`[Merge] ${indexesToBeRemoved.length}/${childCount} -> ${mergedMeshes.length}`);
    }
  }

  /**
   * @param object - 父节点
   * @param i object.children[] 的索引
   * @param k object.children[] 的索引
   * @param dict 存储可合并对象
   * @param nonMergeIndexes 用于提高性能
   */
  tryHandleMergeableObjects(object, i, k, dict, nonMergeIndexes) {
    // 如果材料相同，则可以合并
    let foundMergeableObject = false;
    const oi = object.children[i];
    const ok = object.children[k];
    if (MaterialUtils.materialsEquals(oi.material, ok.material)) {
      // 仅为深度合并调用 MaterialUtils.materialsEquals()
      if (!dict[k]) {
        // eslint-disable-next-line no-param-reassign
        dict[k] = { indexes: [k] };
        this.removeFromArray(nonMergeIndexes, k);
      }
      dict[k].indexes.push(i);
      foundMergeableObject = true;
    }
    return foundMergeableObject;
  }

  /**
   * @param object
   * @description 合并给定对象的所有对象，不仅是直接子对象，还包括后代（跨所有级别）。 
   * 对象的材质是一致的将会被合并
   * 先调用 mergeInner 然后调用 deepMerge 以获得更好的性能
   */
  deepMerge(object) {
    // 对可以合并的对象进行分组。例如{objectId0: { 对象: [object0, object2, object8]}}
    // 表示object0、object2、object8具有相同的材质可以合并。
    // 这里我们存储Object3D而不是id，因为当对象很多时它更快。
    const dict = {};
    // 首先遍历所有对象找到可合并的对象
    let totalCount = 0
    object.traverse(obj => {
      if (!(obj instanceof Mesh) || !obj.geometry || !obj.material) {
        return;
      }
      GeometryUtils.tryConvertInterleavedBufferAttributes(obj.geometry); // 尝试处理 InterleavedBufferAttributes
      let foundMergeableObject = false;
      const values = Object.values(dict);
      for (let i = values.length - 1; i >= 0; --i) {
        // 从后往前搜索，命中率更高
        if (MaterialUtils.materialsEquals(values[i].material, obj.material)) {
          values[i].objects.push(obj);
          foundMergeableObject = true;
          break;
        }
      }
      if (!foundMergeableObject) {
        dict[obj.id] = {
          material: obj.material,
          objects: [obj] /* , geometries: [obj.geometry.clone()] */
        };
      }
      totalCount++;
    });

    // 由于我们将把几何体移动到组下的另一个合并网格，因此结构如下：
    // - 根对象
    // - 合并对象组
    // - 合并对象 1
    // 需要考虑每个祖先级别的几何矩阵
    const applyMatrix = (geom, obj) => {
      geom.applyMatrix4(obj.matrix);
      if (obj.parent && obj.parent !== object) {
        // 应用父级矩阵，直到找到对象
        applyMatrix(geom, obj.parent);
      }
      return geom;
    };

    // create merged meshes
    const group = new Group();
    const values = Object.values(dict).filter(value => value.objects.length > this.mergeNum); // 仅当材质被超过 mergenum 个对象使用时才合并
    // group.name = `Merged objects (${values.length})`;
    group.name = 'mergeObjects';
    for (let i = values.length - 1; i >= 0; --i) {
      // 从后往前搜索，命中率更高
      const value = values[i];
      let geometries = [];
      for (let j = 0; j < value.objects.length; ++j) {
        const obj = value.objects[j];
        const geom = applyMatrix(obj.geometry.clone(), obj); // 需要克隆几何体，因为一个几何体可以被许多对象共享
        geometries.push(geom);
      }
      const geom = mergeGeometries(geometries);
      geometries.forEach(_geom => _geom.dispose()); // 尽可能释放掉
      geometries = [];
      if (geom) {
        const mergedMesh = new Mesh(geom, value.material);
        mergedMesh.name = `merge${object.name}`; // 使用第一个对象的名称
        mergedMesh.userData.selectable = false; // 将 selectable 设置为 false，选择合并对象没有意义
        mergedMesh.matrixAutoUpdate = MatrixAutoUpdate;
        if (!MatrixAutoUpdate) {
          mergedMesh.updateMatrix();
        }
        mergedMesh.parent = group;
        group.children.push(mergedMesh);
      } else {
        // 由于 InterleavedBufferAttributes、位置等原因，合并可能会失败。
        // 在这种情况下，清理 ids，这样就不会删除这些对象
        value.objects = [];
      }
    }

    // delete original meshes
    let removedCount = 0;
    for (let i = values.length - 1; i >= 0; --i) {
      // 从后往前搜索，命中率更高
      // eslint-disable-next-line no-loop-func
      values[i].objects.forEach(obj => {
        if (obj instanceof Mesh) {
          if(obj.parent instanceof Object3D && obj.parent.children.length===1){
            obj.parent.removeFromParent();
          }
          obj.removeFromParent();
          obj.material.dispose();
          obj.geometry.dispose();
          removedCount++;
        }
      });
      values[i].objects = [];
    }

    if (group.children.length) {
      group.matrixAutoUpdate = MatrixAutoUpdate;
      if (!MatrixAutoUpdate) {
        group.updateMatrix();
      }
      group.parent = object;
      object.children.push(group);
    }

    console.log(
      `[Merge] ${removedCount}(out of ${totalCount}) objects merged to ${group.children.length} Meshes during deepMerge`
    );
  }

    
  dispose()  {
    
  }

  /**
   * 从数组中删除一个数字
   */
  removeFromArray(arr, toBeRemoved) {
    for (let i = arr.length - 1; i >= 0; --i) {
      // 从后向前进行以获得更好的命中率
      if (arr[i] === toBeRemoved) {
        arr.splice(i, 1);
        return;
      }
    }
  }
}
