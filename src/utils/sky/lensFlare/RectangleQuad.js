import { BufferGeometry, Mesh, BufferAttribute } from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass';

export class RectangleQuad extends FullScreenQuad {
  constructor(material) {
    super(material);
    this._mesh = new Mesh(this.getRectangle(), material);
  }

  getRectangle() {
    const geometry = new BufferGeometry(); // 顶点坐标数组（包含XY坐标，Z轴补0）
    const vertices = new Float32Array([
      1,
      1,
      0, // 右上顶点
      -1,
      1,
      0, // 左上顶点
      -1,
      -1,
      0, // 左下顶点
      1,
      -1,
      0 // 右下顶点
    ]);

    const uvs = new Float32Array([
      1,
      1, // 右上顶点UV (索引0)
      0,
      1, // 左上顶点UV (索引1)
      0,
      0, // 左下顶点UV (索引2)
      1,
      0 // 右下顶点UV (索引3)
    ]);

    const indices = [0, 1, 2, 0, 2, 3];

    const positionAttribute = new BufferAttribute(vertices, 3);
    // 创建UV属性（每组2个值表示一个UV坐标）
    geometry.setAttribute('uv', new BufferAttribute(uvs, 2));
    geometry.setAttribute('position', positionAttribute);
    geometry.setIndex(new BufferAttribute(new Uint16Array(indices), 1));
    return geometry;
  }
}
