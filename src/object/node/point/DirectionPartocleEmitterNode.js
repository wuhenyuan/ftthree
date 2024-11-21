import { Color, Euler, Vector3 } from 'three';
import ParticleEmitterNode from './ParticleEmitterNode';

const AreaType = {
  spherical: 'spherical',
  rectangle: 'rectangle',
  rotundity: 'rotundity'
};

// 随机获取椭圆球上的一点
// const getSphericalPoint = ({ center, radius }) => {
//   // const { x, y, z } = center;
//   const { x: a, y: b, z: c } = radius;
//   // 生成0到1之间的随机数
//   const u = Math.random();
//   const v = Math.random();
//   const w = Math.random();

//   // 计算单位球体内的随机点
//   const r = Math.cbrt(u); // 立方根，确保点在球内均匀分布
//   const theta = Math.acos(2 * v - 1); // 极角θ（从0到π）
//   const phi = 2 * Math.PI * w; // 方位角φ（从0到2π）

//   // 转换为笛卡尔坐标系
//   const x = r * Math.sin(theta) * Math.cos(phi);
//   const y = r * Math.sin(theta) * Math.sin(phi);
//   const z = r * Math.cos(theta);

//   // 根据椭球体的半轴长度进行缩放
//   const scaledX = center.x + x * a;
//   const scaledY = center.y + y * b;
//   const scaledZ = center.z + z * c;

//   return { x: scaledX, y: scaledY, z: scaledZ };
// };

// 随机获取椭圆球上的一点
const getSphericalPoint = ({ radius }) => {
  const { x: a, y: b, z: c } = radius;
  // a, b, c 分别是椭球在 x, y, z 轴上的半轴长
  const u = Math.random();
  const v = Math.random();

  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);

  const x = a * Math.cos(theta) * Math.sin(phi);
  const y = b * Math.sin(theta) * Math.sin(phi);
  const z = c * Math.cos(phi);

  return new Vector3(x, y, z);
};

const getRectanglePoint = ({ radius }) => {
  // 随机选择一条边 (1: 上, 2: 右, 3: 下, 4: 左)
  const side = Math.floor(Math.random() * 4) + 1;

  const { x: w, y: h } = radius;
  // 根据选择的边，随机生成点
  let x;
  let y;
  if (side === 1) {
    // 上边
    x = Math.random() * 2 * w - w;
    y = h;
  } else if (side === 2) {
    // 右边
    x = w;
    y = Math.random() * 2 * h - h;
  } else if (side === 3) {
    // 下边
    x = Math.random() * 2 * w - w;
    y = -h;
  } else {
    // 左边
    x = -w;
    y = Math.random() * 2 * h - h;
  }

  // return { x: l * radius.x, y: w * radius.y, z: 0 };
  return new Vector3(x, y, 0);
};

const getRotundityPoint = ({ radius }) => {
  // 生成0到1之间的随机数
  // const u = Math.random();
  // const v = Math.random();

  // // 计算半径（确保点在圆内均匀分布）
  // const r = Math.sqrt(u); // 平方根

  // // 计算角度θ（从0到2π）
  // const theta = 2 * Math.PI * v;

  // // 转换为笛卡尔坐标系
  // const x = center.x + r * Math.cos(theta) * radius.x;
  // const y = center.y + r * Math.sin(theta) * radius.y;

  // 生成一个随机角度 theta，范围在 0 到 2π 之间
  const theta = Math.random() * 2 * Math.PI;

  // 生成一个随机数 r，范围在 0 到 1 之间
  const { x: a, y: b } = radius;

  // 计算椭圆上的点的坐标，考虑椭圆的长半轴和短半轴
  const x = a * Math.cos(theta);
  const y = b * Math.sin(theta);

  return new Vector3(x, y, 0);
};

const getStartPosition = (type, data) => {
  let point;
  switch (type) {
    case AreaType.spherical:
      point = getSphericalPoint(data);
      break;
    case AreaType.rectangle:
      point = getRectanglePoint(data);
      break;
    case AreaType.rotundity:
      point = getRotundityPoint(data);
      break;
    default:
      break;
  }

  const { rotation } = data;
  const rotationEuler = new Euler(rotation.x, rotation.y, rotation.z, 'XYZ');
  point.applyEuler(rotationEuler);
  return point;
};

export default class DirectionParticleEmitterNode extends ParticleEmitterNode {
  static type = 'DirectionParticleEmitter';

  constructor(...args) {
    super(...args);

    this.direction = new Vector3();
    this.mixedColor = new Color();
    this.color1 = new Color();
    this.color2 = new Color();

    this.customParticleProperties.opacity = {
      itemSize: 1
    };
  }

  initStyle(point) {
    const particle = point;
    const {
      color,
      endColor,
      width,
      height,
      rotate,
      endWidth,
      endHeight,
      opacity,
      endOpacity,
      endRotate
    } = this;
    // todo 边界条件??
    particle.width = width;
    particle.height = height;
    particle.startWidth = width;
    particle.startHeight = height;
    particle.endWidth = endWidth;
    particle.endHeight = endHeight;
    particle.startRotate = rotate;
    particle.endRotate = endRotate;

    const getColor = c => {
      if (!c?.colors) {
        return c;
      }
      const [color1, color2] = c.colors;
      const { color1: c1, color2: c2, mixedColor } = this;
      c1.set(color1.color);
      c2.set(color2.color);
      const randomRatio = Math.random();
      mixedColor.lerpColors(c1, c2, randomRatio);
      return mixedColor.getHex();
    };

    particle.startColor = getColor(color);
    particle.endColor = getColor(endColor);

    particle.startOpacity = Math.max(0, Math.min(opacity, 1));
    particle.opacity = particle.startOpacity;
    particle.endOpacity = Math.max(0, Math.min(1, endOpacity));
  }

  /**
   * 每个 particle emitter 都需要定义它初始化粒子的方法
   *
   * @param {points} points
   */
  initParticle(points) {
    const particle = points;

    particle._age = 0.0;
    particle._normalizedAge = 0.0;
    const {
      lifetime,
      width,
      height,
      // rotate,
      opacity,
      velocitySpeed,
      velocityDir,
      accelerationSpeed,
      accelerationDir,
      accelerationShow,
      // centripetalAcceleration,
      areaType,
      areaBox,
      areaRotate
    } = this;

    // 更新life
    particle.life = lifetime;

    // todo rotation, particle.scale =  cos(rotate) * scale;
    // initColor
    this.initStyle(points);

    // debugger;
    // const center = this.position.getXYZ();
    const point = getStartPosition(areaType, {
      center: this.position,
      radius: areaBox,
      rotation: areaRotate
    });

    particle.position.x = point.x;
    particle.position.y = point.y;
    particle.position.z = point.z;

    // particle.scale.set(width, height, 1);

    // this.direction.set(direction.x, direction.y, direction.z);

    particle.velocity.copy(velocityDir);
    particle.velocity.multiplyScalar(velocitySpeed);

    particle.customProperties.opacity = opacity;
    // particle.acceleration = accelerationShow ? accelerationSpeed : 0;
    // particle.accelerationDirection = accelerationDir;
    particle.acceleration.copy(accelerationDir);
    const accSpeed = accelerationShow ? accelerationSpeed : 0;
    particle.acceleration.multiplyScalar(accSpeed);

    particle._update(0);
    // todo centripetalAcceleration
  }

  dispose() {
    this.dimensions = null;
    this.direction = null;
    this.minimumParticleSpeed = null;
    this.maximumParticleSpeed = null;
    this.minimumParticleOpacity = null;
    this.maximumParticleOpacity = null;
    this.customParticleProperties.opacity = null;
  }
}
