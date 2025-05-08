import { Vector3, BufferAttribute } from 'three';
import EffectProxy from './EffectProxy';
import { StyleMappingType } from '../../enum';
import { ObjectUtils } from '../../utils';

/**
 * 公共代理（模型子节点）
 */
export default class CommonProxy extends EffectProxy {
  static type = 'Common';

  constructor(app, params) {
    super(app, params);

    this.isCommon = true;
    this._useStyle = true;
    this._styleType = StyleMappingType[this.constructor.type]; // 当前样式类型， 需设置useStyle为true
    this.isFirst = true;
    this.originalChildPosition = {};
  }

  /**
   * 设置模型原点
   */
  set centerType(value) {
    this._centerType = value;
    this.setModelNodeCenterType(value);
  }

  get centerType() {
    return this._centerType;
  }

  get position() {
    return super.position;
  }

  set position(value) {
    super.position = value;
    if (this.needsUpdateLastPosition) {
      this.lastPosition = JSON.parse(JSON.stringify(value));
    } else this.needsUpdateLastPosition = true;
    // this.setBoxLocal(this.node);
  }

  set model(value) {
    this._model = value;
  }

  get model() {
    return this._model;
  }

  setBoxLocal(target, force = true) {
    ObjectUtils.utilsSetBoxLocal(
      target,
      o => {
        return o.isSprite || o.isBoxHelper; // 排除计算的内容
      },
      undefined,
      force
    );
  }

  // 更新包围盒
  updateBoxLocal() {
    this.setBoxLocal(this.node);
    this.app.helpers.setupBoxHelpers(this.node);
  }

  // 设置模型节点原点
  setModelNodeCenterType(type) {
    if (this.node && type === '') this.isFirst = false;
    if (!(this.node && type)) return;
    const { isMesh, position, matrix } = this.node;
    this.setBoxLocal(this.node);
    let box3;
    if (isMesh) {
      this.node.geometry.computeBoundingBox();
      box3 = this.node.geometry.boundingBox;
    } else {
      box3 = this.node.boxLocal;
    }
    const origin = new Vector3();
    const matrixOrigin = new Vector3();
    const size = new Vector3();
    const center = new Vector3();
    box3.getCenter(center);
    const matrixCenter = center.clone();
    matrixCenter.applyMatrix4(matrix);

    box3.getSize(size);
    origin.copy(center);
    matrixOrigin.copy(matrixCenter);

    let extraHeight = 0;
    const halfSize = size.y / 2;
    switch (type) {
      case 'center':
        extraHeight = halfSize * this.node.scale.y;
        break;
      case 'top':
        origin.y += halfSize;
        matrixOrigin.y += halfSize * this.node.scale.y;
        extraHeight = size.y * this.node.scale.y;
        break;
      case 'bottom':
        origin.y -= halfSize;
        matrixOrigin.y -= halfSize * this.node.scale.y;
        break;
      default:
        origin.set(0, 0, 0);
    }
    origin.multiplyScalar(-1);
    matrixOrigin.multiplyScalar(-1);

    // 矩阵变换过的原点与位置点的差值
    const matrixSub = new Vector3().addVectors(
      matrixOrigin,
      this.lastPosition ? new Vector3(...this.lastPosition) : position
    );
    if (!this.lastPosition) this.lastPosition = JSON.parse(JSON.stringify(this.position));

    if (isMesh) {
      const { geometry } = this.node;
      // 该node为mesh时 存储其原始顶点信息用于默认类型恢复
      if (!this.originalGeometryPosition) {
        this.originalGeometryPosition = geometry.attributes.position;
      }
      if (type === 'default') {
        // 恢复顶点
        geometry.setAttribute('position', this.originalGeometryPosition);
        geometry.attributes.position.needsUpdate = true;
        // 恢复代理位置
        this.position = [...this.lastPosition];
        // 更新包围盒
        this.updateBoxLocal();
        return;
      }
    }
    // 递归子节点更改顶点
    this.node.traverse(child => {
      if (child.isMesh) {
        const { geometry, id } = child;
        // 该node为非mesh时 存储其节点的原始顶点信息 用于选择默认时恢复顶点信息
        if (!isMesh) {
          if (!this.originalChildPosition[id]) {
            this.originalChildPosition[id] = geometry.attributes.position;
          }
          // 类型为默认时
          if (type === 'default') {
            // 恢复顶点
            geometry.setAttribute('position', this.originalChildPosition[id]);
            geometry.attributes.position.needsUpdate = true;
            // 恢复代理位置
            this.position = [...this.lastPosition];
            // 更新包围盒
            this.updateBoxLocal();
            return;
          }
        }
        // 获取顶点位置
        const positionAttribute = geometry.attributes.position;

        // 创建用来存储更新后的顶点位置
        const newPositions = new Float32Array(positionAttribute.array.length);

        // 遍历所有顶点并更新 Y 轴坐标
        for (let i = 0; i < positionAttribute.array.length; i += 3) {
          const { x, y, z } = origin;
          newPositions[i] = positionAttribute.array[i] + x;
          newPositions[i + 1] = positionAttribute.array[i + 1] + y;
          newPositions[i + 2] = positionAttribute.array[i + 2] + z;
        }
        // 更新顶点位置属性
        geometry.setAttribute('position', new BufferAttribute(newPositions, 3));
        geometry.attributes.position.needsUpdate = true;
      }
    });

    // }
    if (!isMesh && type === 'default') return;
    this.needsUpdateLastPosition = false;
    const { x, y, z } = matrixSub;
    // 首次初始化时需要额外处理位置点
    if (this.isFirst) {
      this.lastPosition = [
        this.lastPosition[0] + x,
        this.lastPosition[1] + y + (this.node.scale.y === 1 ? extraHeight : 0),
        this.lastPosition[2] + z
      ];
    }
    // 顶点位置的更改 代理要反向改为去 保持对象原来的位置不变
    this.position = [this.lastPosition[0] - x, this.lastPosition[1] - y, this.lastPosition[2] - z];
    // 更新包围盒
    this.updateBoxLocal();
    this.isFirst = false;
  }

  async deserialize(data) {
    super.deserialize(data);
    this.resetProperty('centerType', data);
    // 灯光目标点
    if (data.isLightTarget) {
      this.isLightTarget = true;
    }
  }
}
