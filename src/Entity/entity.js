import { PlaneGeometry, ShaderMaterial, AdditiveBlending, DoubleSide, Mesh } from 'three';

/**
 * @description 基础要素类
 * @returns {Entity} 返回基础要素
 * @version 1.0.0
 */
class Entity {
  /**
   *
   **
   *
   *@description 创建网格对象
   * @param options - 参数
   * @returns {Mesh}返回网格对象
   */
  createEntity(options) {
    const uniform = options.uniforms;
    const vShader = options.vertexShader;
    const fShader = options.fragmentShader;
    const geometry = new PlaneGeometry(this.radius, this.radius, 2);
    const material = new ShaderMaterial({
      uniforms: uniform,
      vertexShader: vShader,
      fragmentShader: fShader,
      blending: AdditiveBlending,
      transparent: !0,
      depthWrite: !1,
      depthTest: !0,
      side: DoubleSide
      // fog: this.fog
    });
    const mesh = new Mesh(geometry, material);
    mesh.id = options.id;
    return mesh;
  }

  /**
   **
   *
   * @description 创建几何要素
   * @param type - 几何要素类型
   * @param options - 几何要素参数
   * @returns {geometry}传入了坐标信息的几何要素
   */
  createGemetry(type, options) {
    let geometry = null;
    switch (type) {
      case 'point':
        geometry = new PlaneGeometry(options.radius, options.radius, 2);
        break;
      //  case'line':
      //  break;
      //   case 'polyline':
      //     break;
      //   case 'polygon':
      //     break;
      case 'face':
        geometry = new PlaneGeometry(options.width, options.height, 2);
        break;
      default:
        break;
    }
    return geometry;
  }
}

export default Entity;
