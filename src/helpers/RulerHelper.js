/* eslint-disable import/extensions */
import {
  Group,
  Line,
  LineBasicMaterial,
  Vector3,
  Color,
  Mesh,
  BufferGeometry,
  BufferAttribute,
  MeshPhongMaterial
} from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import BaseHelper from './BaseHelper';
import { ObjectUtils } from '../utils';
import { Layers } from '../enum';

export default class RulerHelper extends BaseHelper {
  constructor(app) {
    super();
    this.app = app;
    this.node = new Group();
    ObjectUtils.utilsSetLayers(this.node, Layers.ignoreRaycast);
    this.node.isRulerHelper = true;
    this.ignoreRaycast = true;
    this.node.ignoreOBB = true;
    this.enableSSR = false;
    this.node.ignoreTraverse = true;
    this.fontSize = 15;
    this.fontHeight = 5; // 字体深度
    this.subLineLength = 10;

    this.faceCamera = false;

    this.lineMaterial = new LineBasicMaterial({
      color: new Color('#ffffff')
    });
    // this.textMaterial = new MeshBasicMaterial({
    //   color: 0xc9c9c9,
    //   depthTest: false,
    //   depthWrite: false
    // });

    this.textMaterial = new MeshPhongMaterial({
      color: new Color('#ffffff'),
      flatShading: true
    });

    // 存储标尺线和文本
    this.rulerLines = [];
    this.rulerTexts = [];

    this.fontLoader = new FontLoader();

    this.loadFont();
  }

  setRulerHelperStyle(rulerStyle) {
    const { lineColor, textColor, subLineLength, fontSize, fontHeight, faceCamera } = rulerStyle;

    let needRecreateTexts = false;
    let needRecreateLines = false;

    if (lineColor !== undefined) {
      this.lineMaterial.color = new Color(lineColor);
    }

    if (textColor !== undefined) {
      this.textMaterial.color = new Color(textColor);
    }

    if (subLineLength !== undefined) {
      this.subLineLength = subLineLength;
      needRecreateLines = true;
    }

    if (fontSize !== undefined) {
      this.fontSize = fontSize;
      needRecreateTexts = true;
    }

    if (fontHeight !== undefined) {
      this.fontHeight = fontHeight;
      needRecreateTexts = true;
    }

    // 更新字体朝向相机的设置
    if (faceCamera !== undefined) {
      this.faceCamera = faceCamera;
    }

    // 如果当前有包围盒数据，则根据需要进行更新
    if (this.currentBox3) {
      const { min, max } = this.currentBox3;
      const size = new Vector3();
      this.currentBox3.getSize(size);

      // 如果需要重新创建标尺线或文本，先清除现有的
      if (needRecreateLines || needRecreateTexts) {
        // 保存现有的标尺线和文本
        const existingLines = [...this.rulerLines];
        const existingTexts = [...this.rulerTexts];

        // 清除所有标尺线和文本
        this.clearRulers();

        // 如果需要重新创建标尺线，重新创建
        if (needRecreateLines) {
          this.createRulerLines(min, max);
        } else {
          // 如果不需要重新创建标尺线，恢复现有的标尺线
          existingLines.forEach(line => {
            this.node.add(line);
            this.rulerLines.push(line);
          });
        }

        // 如果需要重新创建文本，重新创建
        if (needRecreateTexts) {
          this.createSizeTexts(min, max, size);
        } else {
          // 如果不需要重新创建文本，恢复现有的文本
          existingTexts.forEach(text => {
            this.node.add(text);
            this.rulerTexts.push(text);
          });
        }
      }
    }
  }

  /**
   * 加载字体
   */
  loadFont() {
    const fontUrl = `${
      this.app.publicPath ? `${this.app.publicPath}version-test/assets` : 'public'
    }/fonts/helvetiker_regular.typeface.json`;
    this.fontLoader.load(fontUrl, font => {
      this.font = font;
      // 如果已经有包围盒数据，重新创建文本
      if (this.currentBox3) {
        this.createSizeTexts(this.currentBox3.min, this.currentBox3.max, this.currentSize);
      }
    });
  }

  /**
   * 根据包围盒更新标尺
   *
   * @param box3 - THREE.Box3对象
   * @returns {RulerHelper}
   */
  setFromBox3(box3) {
    if (box3.isEmpty()) return this;

    // 清除现有的标尺
    this.clearRulers();

    const { min, max } = box3;
    const size = new Vector3();
    box3.getSize(size);

    // 保存当前包围盒和尺寸，以便字体加载后重新创建文本
    this.currentBox3 = box3;
    this.currentSize = size.clone();

    // 根据模型大小动态调整标尺参数
    this.adjustRulerParameters(size);

    // 创建标尺线
    this.createRulerLines(min, max);

    // 创建尺寸文本
    this.createSizeTexts(min, max, size);

    return this;
  }

  /**
   * 根据模型大小动态调整标尺参数
   *
   * @param {Vector3} size - 模型尺寸
   */
  adjustRulerParameters(size) {
    const maxSize = Math.max(size.x, size.y, size.z);

    // 根据模型大小动态调整参数
    if (maxSize < 1) {
      this.subLineLength = 0.1;
      this.fontSize = 0.2;
      this.fontHeight = 0.1;
    } else if (maxSize < 10) {
      this.subLineLength = 0.5;
      this.fontSize = 1;
      this.fontHeight = 0.2;
    } else if (maxSize < 100) {
      this.subLineLength = 4;
      this.fontSize = 5;
      this.fontHeight = 1;
    } else {
      this.subLineLength = 10;
      this.fontSize = 8;
      this.fontHeight = 1.6;
    }
  }

  /**
   * 清除所有标尺
   */
  clearRulers() {
    // 移除所有标尺线
    this.rulerLines.forEach(line => {
      if (line.parent) line.parent.remove(line);
      line.geometry.dispose();
      line.material.dispose();
    });
    this.rulerLines = [];

    // 移除所有文本
    this.rulerTexts.forEach(text => {
      if (text.parent) text.parent.remove(text);
      text.geometry.dispose();
      text.material.dispose();
    });
    this.rulerTexts = [];
  }

  /**
   * 创建标尺线
   *
   * @param {Vector3} min - 包围盒最小点
   * @param {Vector3} max - 包围盒最大点
   */
  createRulerLines(min, max) {
    // 创建X轴标尺线
    this.createAxisRuler(min, max, 'x');

    // 创建Y轴标尺线
    this.createAxisRuler(max, min, 'y');

    // 创建Z轴标尺线
    this.createAxisRuler(min, max, 'z');
  }

  /**
   * 创建某一轴的标尺线
   *
   * @param {Vector3} min - 包围盒最小点
   * @param {Vector3} max - 包围盒最大点
   * @param {string} axis - 轴名称 ('x', 'y', 'z')
   */
  createAxisRuler(min, max, axis) {
    // const offset = 10; // 标尺线偏移量

    // 根据轴选择坐标
    let start;
    let end;
    let straight1;

    if (axis === 'x') {
      const centerY = (min.y + max.y) / 2;
      start = new Vector3(min.x, centerY, min.z);
      end = new Vector3(max.x, centerY, min.z);
      straight1 = new Vector3(0, 1, 0); // Y轴方向
    } else if (axis === 'y') {
      const centerZ = (min.z + max.z) / 2;
      start = new Vector3(min.x, min.y, centerZ);
      end = new Vector3(min.x, max.y, centerZ);
      straight1 = new Vector3(1, 0, 0); // X轴方向
    } else if (axis === 'z') {
      const centerY = (min.y + max.y) / 2;
      start = new Vector3(min.x, centerY, min.z);
      end = new Vector3(min.x, centerY, max.z);
      straight1 = new Vector3(1, 0, 0); // X轴方向
    }

    // 创建主标尺线
    const mainLine = this.createLine(start, end);
    this.node.add(mainLine);
    this.rulerLines.push(mainLine);

    // 创建起点和终点的短线段，起点的两根短线平行拼成一根长线，终点的两根短线也平行拼成一根长线
    // 起点的两根短线
    const startLine1 = this.createLine(
      start,
      start.clone().add(straight1.clone().multiplyScalar(this.subLineLength))
    );
    const startLine2 = this.createLine(
      start,
      start.clone().add(straight1.clone().multiplyScalar(-this.subLineLength))
    );

    // 终点的两根短线
    const endLine1 = this.createLine(
      end,
      end.clone().add(straight1.clone().multiplyScalar(this.subLineLength))
    );
    const endLine2 = this.createLine(
      end,
      end.clone().add(straight1.clone().multiplyScalar(-this.subLineLength))
    );

    this.node.add(startLine1, startLine2, endLine1, endLine2);
    this.rulerLines.push(startLine1, startLine2, endLine1, endLine2);
  }

  /**
   * 创建线段
   *
   * @param {Vector3} start - 起点
   * @param {Vector3} end - 终点
   * @returns {Line} 线段对象
   */
  createLine(start, end) {
    const geometry = new BufferGeometry().setFromPoints([start, end]);
    const line = new Line(geometry, this.lineMaterial);
    return line;
  }

  /**
   * 创建尺寸文本
   *
   * @param {Vector3} min - 包围盒最小点
   * @param {Vector3} max - 包围盒最大点
   * @param {Vector3} size - 包围盒尺寸
   */
  createSizeTexts(min, max, size) {
    // 如果字体已加载，使用TextGeometry创建3D文本
    if (this.font) {
      // 计算中心点
      const centerX = (min.x + max.x) / 2;
      const centerY = (min.y + max.y) / 2;
      const centerZ = (min.z + max.z) / 2;

      // 计算文本偏移量，确保文本完全在包围盒外部
      const offset = Math.max(this.fontSize * 2, this.subLineLength * 2) * 1.1;
      const xText = this.createText3D(
        `${size.x.toFixed(2)} m`,
        new Vector3(centerX, centerY, min.z * 1.1)
      );

      const yText = this.createText3D(
        `${size.y.toFixed(2)} m`,
        new Vector3(max.x + offset, centerY, centerZ)
      );

      const zText = this.createText3D(
        `${size.z.toFixed(2)} m`,
        new Vector3(min.x - offset, centerY, centerZ)
      );

      this.node.add(xText, yText, zText);
      this.rulerTexts.push(xText, yText, zText);
    } else {
      // 如果字体未加载，使用简单几何体作为占位符
      // 计算中心点
      const centerX = (min.x + max.x) / 2;
      const centerY = (min.y + max.y) / 2;
      const centerZ = (min.z + max.z) / 2;

      // 计算文本偏移量，确保文本完全在包围盒外部
      const offset = Math.max(this.fontSize * 2, this.subLineLength * 2);

      // 创建X轴尺寸文本
      const xText = this.createText(
        size.x.toFixed(2),
        new Vector3(centerX, centerY + offset, min.z - offset)
      );

      // 创建Y轴尺寸文本
      const yText = this.createText(
        size.y.toFixed(2),
        new Vector3(max.x + offset, centerY, centerZ)
      );

      // 创建Z轴尺寸文本
      const zText = this.createText(
        size.z.toFixed(2),
        new Vector3(min.x - offset, centerY, centerZ + offset)
      );

      // this.node.add(xText, yText, zText);
      this.rulerTexts.push(xText, yText, zText);
    }
  }

  /**
   * 创建3D文本
   * @param {string} text - 文本内容
   * @param {Vector3} position - 位置
   * @returns {Mesh} 文本网格
   */

  createText3D(text, position) {
    const geometry = new TextGeometry(text, {
      font: this.font,
      size: this.fontSize,
      height: this.fontHeight,
      curveSegments: 12,
      bevelEnabled: false
    });

    // 计算中心点并居中几何体
    geometry.computeBoundingBox();
    const { boundingBox } = geometry;
    const center = new Vector3();
    boundingBox.getCenter(center);
    geometry.translate(-center.x, -center.y, -center.z); // 平移到中心原点

    const mesh = new Mesh(geometry, this.textMaterial);
    mesh.position.copy(position);

    return mesh;
  }

  /**
   * 创建文本占位符
   *
   * @param {string} text - 文本内容
   * @param {Vector3} position - 位置
   * @returns {Mesh} 文本网格
   */
  createText(text, position) {
    const geometry = new BufferGeometry();
    const vertices = new Float32Array([-0.1, -0.1, 0, 0.1, -0.1, 0, 0.1, 0.1, 0, -0.1, 0.1, 0]);
    geometry.setAttribute('position', new BufferAttribute(vertices, 3));

    const mesh = new Mesh(geometry, this.textMaterial);
    mesh.position.copy(position);
    mesh.scale.set(0.5, 0.5, 0.5);

    return mesh;
  }

  update() {
    if (this.faceCamera && this.rulerTexts.length > 0) {
      const camera = this.app.activeCamera;
      if (camera) {
        this.rulerTexts.forEach(text => {
          const worldPosition = new Vector3();
          text.getWorldPosition(worldPosition);

          const direction = new Vector3();
          direction.subVectors(camera.position, worldPosition).normalize();

          const angle = Math.atan2(direction.x, direction.z);

          // eslint-disable-next-line no-param-reassign
          text.rotation.y = angle;
        });
      }
    }
  }

  dispose() {
    this.clearRulers();
    this.lineMaterial.dispose();
    this.textMaterial.dispose();
  }
}
