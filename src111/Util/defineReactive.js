/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-09 17:43:22
 * @LastEditors: xjh
 * @LastEditTime: 2021-09-14 11:58:32
 */
/**
 * 事件监听
 *
 * @param Base -基类
 * @class
 * @name DefineReactive
 */
class DefineReactive {
  addPropertyListener(propertyName, callbackFn) {
    const curObj = this;
    curObj['_'.concat(propertyName)] = curObj[propertyName];
    Object.defineProperty(curObj, propertyName, {
      get: () => {
        return curObj['_'.concat(propertyName)];
      },
      set: newValue => {
        curObj['_'.concat(propertyName)] = newValue;
        callbackFn(newValue);
      }
    });
  }
}

export default DefineReactive;
