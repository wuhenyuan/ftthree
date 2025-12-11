/* eslint-disable no-bitwise */
import { MathUtils, Vector3, Vector2 } from 'three';

const EquatorialRadius = 6378137.0; // 赤道半径
const EquatorialPerimeterHalf = 20037508.3427892; // 赤道一半周长
const mercator = {
  center: {
    // 场景原点处经纬度和墨卡托信息
    lon: 116.40969,
    lat: 39.89945,
    alt: 0,
    x: 12958667.41420283,
    y: 4851341.367759771,
    z: 0
  },
  scale: [1, 1, 1],
  YScale: 1.0, // 高度系数
  rotationY: 0, // 旋转
  opacity: 0.6
};
class MathTool {
  /**
   * @description 匹配数字是否一致
   * @param {number} v1 - The first number.
   * @param {number} v2 - The second number.
   * @param {number} [epsilon=0.001] - The epsilon range.
   */
  static equalsNumber(v1, v2, epsilon) {
    let eps = epsilon;
    if (epsilon === undefined) {
      eps = 0.0001;
    }
    return MathUtils.abs(v1 - v2) < eps;
  }

  /**
   * 角度转弧度
   *
   * @param {number} angle - 角度
   * @returns {number}
   */
  static angleToRadian(angle) {
    return MathUtils.degToRad(angle);
  }

  /**
   * 弧度转角度
   *
   * @param {number} radian - 弧度
   * @returns {number}
   */
  static radianToAngle(radian) {
    return MathUtils.radToDeg(radian);
  }

  /**
   * @description 批量转换角度到弧度
   * @param {Array<number>} angles - 角度数组
   * @returns {Array<number>} - 弧度数组
   */
  static anglesToRadians(angles) {
    return angles.map(angle => {
      return MathUtils.degToRad(angle);
    });
  }

  /**
   * @description 批量转换弧度到角度
   * @param {Array<number>} radians - The radians.
   * @returns {Array<number>}
   */
  static radiansToAngles(radians) {
    return radians.map(radian => {
      return MathUtils.radToDeg(radian);
    });
  }

  /**
   * @description 检测是否为质数
   * @param {number} value - 数字.
   * @returns {boolean}  - 布尔值，是否为质数
   */
  static isPrime(value) {
    for (let i = 2, s = Math.sqrt(value); i <= s; i++) {
      if (value % i === 0) {
        return false;
      }
    }
    return value > 1;
  }

  /**
   * @description 获取最大对齐值
   * @param {number} value - 数值.
   * @param {number} alignedValue - 你想要对齐的数值
   * @returns {number}
   */
  static ceilAlign(value, alignedValue) {
    const temp = value % alignedValue;
    if (temp) {
      return value + alignedValue - temp;
    }
    return value;
  }

  /**
   * @description 获取最小对齐值
   * @param {number} value - 数值.
   * @param {number} alignedValue - 对齐数值.
   * @returns {number}
   */
  static floorAlign(value, alignedValue) {
    return value - (value % alignedValue);
  }

  /**
   * @description 检查是否2的n次幂
   * @param {number} value
   * @returns {boolean}
   */
  static isPowerOfTwo(value) {
    return (value && value - 1) === 0 && value !== 0;
  }

  /**
   * @description 获得2的n次幂最大值
   * @param {number} value - 数值
   * @returns {number}
   */
  static ceilPowerOfTwo(value) {
    // eslint-disable-next-line no-restricted-properties
    return Math.pow(2, Math.ceil(Math.log(value) / Math.LN2));
  }

  /**
   * @description 将数字转换为整数
   * @param {number} value - 数字
   * @returns {number}
   */
  static toInteger(value) {
    let uValue = value;
    uValue = +value;
    if (uValue !== value) {
      // isNaN
      uValue = 0;
    } else if (uValue !== 0 && uValue !== 1 / 0 && uValue !== -(1 / 0)) {
      uValue = (value > 0 || -1) * Math.floor(Math.abs(value));
    }
    return uValue;
  }

  /**
   *
   * @description 获取数字的小数点后部分
   * @param {number} x - 数字
   * @returns {number}
   */
  static fract(x) {
    return x - Math.floor(x);
  }

  /**
   * @description 交换数组的元素
   * @param {Array} arr - 数组
   * @param {number} index1 - 第一个元素下标
   * @param {number} index2 - 第二个元素下标
   * @returns {Array} - 数组
   */
  static swapArray(arr, index1, index2) {
    const list = arr;
    // eslint-disable-next-line prefer-destructuring
    list[index1] = arr.splice(index2, 1, arr[index1])[0];
    return arr;
  }

  /**
   * @description 将数字四舍五入
   * @param {number} value - 数字.
   * @param {number} length - The length of fraction.
   * @returns {number}
   */
  static roundUp(value, length) {
    let sLength = length;
    if (typeof value === 'number') {
      let t = 1;
      for (; length > 0; t *= 10, sLength--);
      for (; length < 0; t /= 10, sLength++);
      return Math.round(value * t) / t;
    }
    return value;
  }

  /**
   * @description 将数字转换为十六进制字符串格式
   * @param {number} value - 数字.
   * @param {string} [pattern="00000000"] - The pattern, default is 32 bits mode.
   * @returns {string}
   */
  static toHexNumberString(value, pattern) {
    let sPattern = null;
    let sValue = null;
    if (pattern === undefined) {
      sPattern = '00000000';
    }
    const sign = value < 0;
    sValue = value.toString(16);
    if (sign) {
      sValue = value.substring(1);
    }
    let hexString = sPattern + sValue;
    hexString = hexString.substring(sValue.length, hexString.length);
    if (sign) {
      hexString = `-${hexString}`;
    }
    return hexString;
  }

  /**
   * @description 获取向量之间的距离（平方）
   * @param {Array<number>} v1 - 第一个坐标点
   * @param {Array<number>} v2 - 第二个坐标点
   * @returns {number}
   */
  static getDistanceToSquared(v1, v2) {
    let dx;
    let dy;
    if (v1.length === 2 && v2.length === 2) {
      dx = v1[0] - v2[0];
      dy = v1[1] - v2[1];
      return dx * dx + dy * dy;
    }
    dx = v1[0] - v2[0];
    dy = v1[1] - v2[1];
    const dz = v1[2] - v2[2];
    return dx * dx + dy * dy + dz * dz;
  }

  /**
   * @description 获取两点之间的距离
   * @param {Array<number>} v1 - 第一个坐标点.
   * @param {Array<number>} v2 - 第二个坐标点
   * @returns {number}
   */
  static getDistance(v1, v2) {
    return Math.sqrt(MathUtils.getDistanceToSquared(v1, v2));
  }

  /**
   * @description 按速度获取持续时间
   * @param {Array<Array<number>>} path - 路径数组.
   * @param {number} speed - 速度 (m/s)
   * @param {boolean} [closure=false] - True表示它是闭合线。默认值为false。
   * @returns {number}  - 持续时间
   * @example
   * let box = new ftthree.Box();
   * let path = [[0, 0, 0], [10, 0, 0]]
   * box.movePath({
   * 	path,
   * 	duration: ftthree.MathUtils.getDurationFromSpeed(path, 4)
   * })
   */ static getDurationFromSpeed(path, speed, closure) {
    let clo = closure;
    if (closure === undefined) {
      clo = false;
    }
    if (!path || !speed || speed <= 0) {
      return 0;
    }
    const totalDistance = MathUtils.getDistanceFromPoints(path, clo);
    return (totalDistance / speed) * 1000;
  }

  /**
   * @description 生成[min，max]范围内的随机矢量坐标
   * @param {Array<number>} min - 最小坐标点.
   * @param {Array<number>} max - 最大坐标点.
   * @returns {Array<number>} - 随机矢量坐标
   */
  static randomVector(min, max) {
    if (min.length === 2) {
      return [MathUtils.randomFloat(min[0], max[0]), MathUtils.randomFloat(min[1], max[1])];
    }
    if (min.length === 3) {
      return [
        MathUtils.randomFloat(min[0], max[0]),
        MathUtils.randomFloat(min[1], max[1]),
        MathUtils.randomFloat(min[2], max[2])
      ];
    }
    return null;
  }

  /**
   * @description 生成[min，max]范围内的随机二维坐标点
   * @param {number} min - 最小值.
   * @param {number} max - 最大值.
   * @returns {Array<number>} - 返回数组形式的二维坐标
   */
  static randomVector2Range(min, max) {
    return MathUtils.randomVector([min, min], [max, max]);
  }

  /**
   *
   *@description 生成[min，max]范围内的随机三维坐标点
   * @param {number} min - 最小值.
   * @param {number} max - 最大值.
   * @returns {Array<number>}  - 返回数组形式的三维坐标
   */
  static randomVector3Range(min, max) {
    return MathUtils.randomVector([min, min, min], [max, max, max]);
  }

  /**
   * @description 生成随机颜色
   * @returns {number} - 返回16进制的颜色
   */
  static randomColor() {
    return MathUtils.randomInt(0, 0xffffff);
  }

  /**
   * @description 获取定位
   * @param {Array<number>} v1 - 开始坐标点.
   * @param {Array<number>} v2 - 结束坐标点
   * @returns {Array<number>}
   */
  static getDirection(v1, v2) {
    const dir = MathUtils.subVector(v2, v1);
    return MathUtils.normalizeVector(dir);
  }

  /**
   * @description 生成随机uuid
   *  @returns {string}
   */
  static generateUUID() {
    return MathUtils.generateUUID();
  }

  /**
   * @description 生成随机uuid 简短版
   *  @returns {string}
   */
  static generateUUID2() {
    return MathUtils.generateUUID2();
  }

  /**
   * @description 限制数值在范围内
   * @param {number}value - 当前值
   * @param {number}min - 最小值
   * @param {number}max - 最大值
   */
  static clamp(value, min, max) {
    return MathUtils.clamp(value, min, max);
  }

  static lonlatToMercator(lon, lat, alt = 0) {
    let x = (lon * EquatorialPerimeterHalf) / 180;
    let y = Math.log(Math.tan(((90 + lat) * Math.PI) / 360)) / (Math.PI / 180);
    y = (y * EquatorialPerimeterHalf) / 180;

    const { center } = mercator;
    let z = alt;
    x -= center.x;
    y -= center.y;
    z -= center.z;

    const { scale } = mercator;
    x *= scale[0];
    y *= scale[1];
    z *= scale[2];

    return [x, z, -y];
  }

  // 经纬度转化为平面坐标
  // 避免极点处投影异常问题
  static lngLatToXY(lng, lat) {
    let _lng = MathTool.demarcationLng(lng); // 经度
    let _lat = MathTool.demarcationLat(lat); // 纬度
    const _toRad = Math.PI / 180;
    _lng *= _toRad;
    _lat *= _toRad;

    const x = _lng * EquatorialRadius;
    const y = EquatorialRadius * Math.log(Math.tan(Math.PI / 4 + 0.5 * _lat));

    return { x, y };
  }

  // 限制经度
  static demarcationLng(lng) {
    return Math.abs(lng) <= 180 ? lng : lng - (lng < 0 ? -1 : 1) * 360;
  }

  // 限制维度
  static demarcationLat(lat) {
    let _lat = lat;
    if (lat > 89.999999) {
      _lat = 89.999999;
    } else if (lat < -89.999999) {
      _lat = -89.999999;
    }
    return _lat;
  }

  static randomNum(minNum, maxNum, decimalNum) {
    // 获取指定范围内的随机数, decimalNum指小数保留多少位
    let max = 0;
    let min = 0;
    if (minNum <= maxNum) {
      min = minNum;
      max = maxNum;
    } else {
      min = maxNum;
      max = minNum;
    }
    switch (arguments.length) {
      case 1:
        return Math.floor(Math.random() * (max + 1));
      case 2:
        return Math.floor(Math.random() * (max - min + 1) + min);
      case 3:
        return Number((Math.random() * (max - min) + min).toFixed(decimalNum));
      default:
        return Math.random();
    }
  }

  /**
   * @description 三维坐标映射二维坐标，使二维div浮于指定三维目标上
   * @param {App} app - app
   * @param {Array} array -当前坐标数组，[x,y,z]。
   * @returns   实时返回二维坐标，x对应left，y对应bottom，'null'在视野外了
   */
  static mapped3to2(app, array) {
    const halfWidth = app.domElement.clientWidth / 2;
    const halfHeight = app.domElement.clientHeight / 2;
    const objects = new Vector3(array[0], array[1], array[2]);

    const vector = objects.clone().project(app.activeCamera);
    let newObj;

    const vector2 = new Vector3(0, 0, 0);
    vector2.copy(objects);
    const tempV = vector2
      .applyMatrix4(app.activeCamera.matrixWorldInverse)
      .applyMatrix4(app.activeCamera.projectionMatrix);

    if (Math.abs(tempV.x) > 1 || Math.abs(tempV.y) > 1 || Math.abs(tempV.z) > 1) {
      newObj = 'null';
    } else {
      newObj = new Vector2(vector.x * halfWidth + halfWidth, vector.y * halfHeight + halfHeight);
    }

    return newObj;
  }
}

export default MathTool;
