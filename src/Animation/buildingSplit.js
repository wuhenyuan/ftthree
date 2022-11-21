/**
 * @param {Viewer} viewer -  场景类
 * @param {string} childName -  需要拆分的网格名字
 * @param {Array} position - 偏移量数组[x,y,z]
 * @param {number} time - 动画持续时间，单位：毫秒
 */
function buildingSplit(viewer, childName, position, time) {
  viewer.scene.traverse(child => {
    if (child.name.indexOf(childName) === 0) {
      viewer.createTween({
        startObject: child.position,
        endObject: {
          x: child.userData.oldPos.x + position[0],
          y: child.userData.oldPos.y + position[1],
          z: child.userData.oldPos.z + position[2]
        },
        update() {},
        duration: time,
        done() {}
      });
    }
  });
}

export default buildingSplit;
