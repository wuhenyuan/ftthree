/**
 * InstantiateHelper class is used to instantiate child objects for a given object
 */

import { Material, InstancedMesh } from 'three';

class InstantiateHelper {
  constructor(object) {
    this.object = object;
  }

  /**
   * Instatiates child objects for given object.
   */
  instantiate() {
    const startTime = Date.now();
    this.instantiateInner(this.object);
    console.log(`[Instantiate] instantiate() costed ${(Date.now() - startTime) / 1000}s`);
  }

  /**
   * Instatiates child objects of given object.
   * If objects' geometry and material are the same, they can be instanced.
   *
   * @param object
   */
  instantiateInner(object) {
    if (!object.children || object.children.length === 0) {
      return;
    }

    // to group the index that can be instanced. e.g. {0: { indexes: [0, 3, 4]}}
    // means 0, 3, 4 have the same geometry and material can be instanced
    const dict = {};
    // store indexes of objects that are able to but didn't find the same geometry and material yet.
    // nonInstIndexes is used in order to improve performance (space for time), with this, it can check less objects.
    const nonInstIndexes = [];
    for (let i = 0; i < object.children.length; ++i) {
      const oi = object.children[i]; // object i
      // recursive call, depth-first, handle descendants first
      this.instantiateInner(oi);

      // eslint-disable-next-line no-continue
      //   if (oi.children && oi.children.length > 0) continue; // only instantiate leaf nodes, skip parent nodes
      //   // eslint-disable-next-line no-continue
      //   if (!oi.geometry) continue; // skit any one without geometry

      let foundInstantableObject = false;
      // for a better hit rate(performance), firstly find out if there is the same geometry and material in the dict
      const values = Object.values(dict);
      for (let j = values.length - 1; j >= 0; --j) {
        // search from back to front for a better hit rate
        const k = values[j].indexes[0];
        const ok = object.children[k]; // object k
        // if geometry and material are the same, then they can be instanced
        if (oi.geometry === ok.geometry && oi.material === ok.material) {
          if (!dict[k]) {
            dict[k] = { indexes: [k] };
            this.removeFromArray(nonInstIndexes, k);
          }
          dict[k].indexes.push(i);
          foundInstantableObject = true;
          break; // break, since already found the same instance
        }
      }

      for (let j = nonInstIndexes.length - 1; !foundInstantableObject && j >= 0; --j) {
        const k = nonInstIndexes[j];
        const ok = object.children[k]; // object k
        // if geometry and material are the same, then they can be instanced
        if (oi.geometry === ok.geometry && oi.material === ok.material) {
          if (!dict[k]) {
            dict[k] = { indexes: [k] };
            this.removeFromArray(nonInstIndexes, k);
          }
          dict[k].indexes.push(i);
          foundInstantableObject = true;
          break; // break, since already found the same instance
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

    // creates new instances
    const instances = [];
    const indexesToBeRemoved = []; // store all indexes to be removed later
    Object.values(dict).forEach(value => {
      const { indexes } = value;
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
      instance.name = `[Instanced] ${firstObj.name}`; // for now, used the first object's name
      for (let i = 0; i < indexes.length; ++i) {
        const index = indexes[i];
        instance.setMatrixAt(i, object.children[index].matrix);
      }
      instances.push(instance);
    });

    // remove original objects
    indexesToBeRemoved.sort((a, b) => b - a); // need to delete from back to front, order descending
    indexesToBeRemoved.forEach(i => object.remove(object.children[i]));

    // add new instances
    instances.forEach(instance => object.add(instance));
    console.log(
      `[Instantiate] ${indexesToBeRemoved.length} objects instanced to ${instances.length} InstancedMesh`
    );
    console.log(instances);
  }

  /**
   * Removes a number from array
   *
   * @param arr
   * @param toBeRemoved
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
}

export default InstantiateHelper;
