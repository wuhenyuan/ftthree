/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2023-05-16 15:54:40
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-05-17 20:23:20
 * @FilePath: \ftthree\src\Handle\mouseChildEvent.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
class MouseChildEvent {
  /**
   * @description  添加场景模型中的子网格名称，后续对其进行鼠标事件监听
   * @param {Viewer} viewer - 场景类
   * @param {Array} eventMouse - 子网格名称数组
   */
  constructor(viewer, eventMouse) {
    const scope = this;
    const eventChilds = [];
    const models = viewer.scene.children;
    if (eventMouse.length > 0) {
      for (let i = 0; i < models.length; i++) {
        // eslint-disable-next-line no-loop-func
        models[i].traverse(child => {
          if (child.isMesh && typeof child.name === 'string') {
            for (let e = 0; e < eventMouse.length; e++) {
              if (child.name.indexOf(eventMouse[e]) === 0) {
                eventChilds.push(child);
              }
            }
          }
        });
      }
    }

    /**
     * @description 新增子网格名字的数组
     * @param {Array} mesh - 新增子网格名字的数组
     *
     */
    scope.addMesh = mesh => {
      for (let i = 0; i < models.length; i++) {
        // eslint-disable-next-line no-loop-func
        models[i].traverse(child => {
          if (child.isMesh && typeof child.name === 'string') {
            for (let e = 0; e < mesh.length; e++) {
              if (child.name.indexOf(mesh[e]) === 0) {
                if (eventChilds.indexOf(child) === -1) {
                  eventChilds.push(child);
                }
              }
            }
          }
        });
      }
    };

    /**
     * @description 需要删除的子网格名字数组。
     * @param {Array} mesh - 新增子网格名字的数组
     *
     */
    scope.removeMesh = mesh => {
      for (let e = 0; e < mesh.length; e++) {
        for (let i = eventChilds.length - 1; i > -1; i--) {
          if (eventChilds[i].name.indexOf(mesh[e]) === 0) {
            eventChilds.splice(i, 1);
          }
        }
      }
    };
  }
}

export default MouseChildEvent;
