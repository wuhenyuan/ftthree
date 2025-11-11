import { LineCurve3, CurvePath, Vector3, MathUtils, Matrix4, CatmullRomCurve3, Quaternion } from 'three';
import BaseController from './BaseController';
import { MathTool, ObjectUtils, BaseUtils } from '../utils';
import { DirectY } from '../constants';

const _position = new Vector3();
const _tangent = new Vector3();
const _quaternion = new Quaternion();
const _forward = new Vector3(0, 0, 1);
const _negateForward = new Vector3(0, 0, -1);
const _nextPosition = new Vector3();
const _matrix = new Matrix4();
const _dir = new Vector3();
const _rotationMatrix = new Matrix4();

const Animations = ['translate', 'rotate', 'follow'];

const _v3 = new Vector3();
// 节点动画控制器
export default class NodeTransformAnimationControls extends BaseController {
  constructor(app) {
    super(app);
    this._animationNodes = new Set();

    this.app.animationManager.regist(
      'NodeTransformAnimationControlsRender',
      this.render.bind(this)
    );

    this._accuIndex = 0;
  }

  get properties() {
    return this.app.properties;
  }

  /**
   * @description 注册动画
   * @param {Object3D} node - o3d对象
   * @param {object} state - 状态数据
   * @param {string} state.animationType - 动画类型 translate移动动画 rotate旋转动画
   * @param {Function} state.change - 动画开关状态发生变化时触发事件
   * @param {Function} state.onStart - 动画开启时触发事件
   * @param {Function} state.onEnd - 动画结束时触发事件
   */
  register(node, state) {
    if (!node || !state || !Animations.includes(state.animationType)) return;
    const { animationType } = state;
    const props = this.properties.get(node);
    this.initProps(props, animationType);
    const animationProps = props[animationType];
    if (animationProps.node === undefined) {
      animationProps.node = node;
      animationProps.t = 0.0;
    } else {
      this.reset(node, animationType);
    }
    this._animationNodes.add(node);
    animationProps.state = state;
    animationProps.type = animationType;
    this.setEnabled(node, animationType, true);

    if (animationType === 'translate') this.setupTranslate(node, animationType);
    if (animationType === 'rotate') this.setupRotate(node, animationType);
    if (animationType === 'follow') this.setupFollow(node, animationType);
  }

  initProps(data, animationType) {
    if (!data[animationType]) data[animationType] = {};
  }

  // 移除动画
  unregister(node, animationType) {
    const props = this.properties.get(node);
    // delete props[animationType];
    props[animationType] = undefined;
    if (!Object.keys(props).length) {
      this.properties.remove(node);

      this._animationNodes.delete(node);
    }
  }

  // 设置动画开关
  setEnabled(node, animationType, value) {
    const props = this.properties.get(node);
    const animationProps = props[animationType];
    animationProps.enabled = !!value;
    // props[animationType] = animationProps.enabled;

    if (animationProps.state.change) {
      animationProps.state.change(node, animationProps.enabled, animationProps.state);
    }

    const callback = value ? animationProps.state.onStart : animationProps.state.onEnd;
    if (typeof callback === 'function') {
      callback({ animationProps });
    }
  }

  // 设置动作状态
  setActionState(node, animationType, actionState) {
    const props = this.properties.get(node);
    const animationProps = props[animationType];
    if (!animationProps) {
      return;
    }
    animationProps.actionState = actionState;
    if (animationProps.actionState === 'resume') {
      this.setEnabled(node, animationType, true);
      if (animationType === 'follow') this.setupFollow(node, animationType);
    }
    if (animationProps.actionState === 'pause') {
      this.setEnabled(node, animationType, false);
      if (animationType === 'follow') {
        this.orbit.enablePan = animationProps.oldEnablePan;
      }
    }
    if (animationProps.actionState === 'stop') {
      this.reset(node, animationType);
      this.setEnabled(node, animationType, false);
    }
  }

  // 重置
  reset(node, animationType) {
    const props = this.properties.get(node);
    const animationProps = props[animationType];
    switch (animationProps.type) {
      case 'translate':
        this.resetTranslate(animationProps);
        break;
      case 'rotate':
        break;
      case 'follow':
        this.resetFollow(animationProps);
        break;
      default:
        break;
    }

    node.position.set(...node._getOriginalPosition());
    node.rotation.set(...node._getOriginalRotation());

    if (node.isCamera && animationProps.target) {
      this.orbit.target.set(...animationProps.target);
      this.app.camera.update(true);
    }
  }

  get orbit() {
    return this.app.camera.orbit;
  }

  render(dt) {
    // console.log(dt);
    this._animationNodes.forEach(node => {
      const props = this.properties.get(node);
      Animations.forEach(el => {
        if (props[el] && props[el].enabled) this.execute(node, props, el, dt);
      });
    });
  }

  execute(node, props, animationType, dt) {
    const animationProps = props[animationType];
    if (animationProps.type === 'translate') {
      const { speed, isRotate, pitchRad } = animationProps.state;
      const { length, curve } = animationProps;
      const delta = (dt * speed) / length;

      const t = this.getT(node, animationType);
      if (t > 1.0) return;

      // 更新位置
      curve.getPointAt(t, _position);
      node.position.copy(_position);

      if (!props.rotate || !props.rotate.enabled) {
        if (isRotate) {
          // 用 tangent 代替 lookAt
          const tangent = curve.getTangentAt(t, _tangent).normalize();
          if (node.isCamera)
            _quaternion.setFromUnitVectors(_negateForward, tangent);
          else
            _quaternion.setFromUnitVectors(_forward, tangent);
          node.quaternion.copy(_quaternion);

          // pitch 叠加
          if (pitchRad) {
            _matrix.makeRotationX(pitchRad);
            _quaternion.setFromRotationMatrix(_matrix);
            node.quaternion.multiply(_quaternion);

            // node.updateMatrix();
            // _matrix.makeRotationX(pitchRad);
            // const m = ObjectUtils.utilsMultiplies(_matrix, node.matrix);

            // node.quaternion.setFromRotationMatrix(m);
            
          }

          if (node.isCamera) {
            // node.updateMatrixWorld(true);
            // const _dir2 = new Vector3().setFromMatrixColumn(node.matrix, 2);
            // _dir2.negate();
            // _nextPosition.copy(node.position).addScaledVector(_dir2, 100);
            _nextPosition.copy(node.position).addScaledVector(tangent, 100);
            this.orbit.target.copy(_nextPosition);
          }
        } else {
          node.rotation.set(...node._getOriginalRotation());
        }
      }
      animationProps.t += delta * animationProps.direction;
    } else if (animationProps.type === 'rotate') {
      const { deltaX, deltaY, deltaZ } = animationProps;

      if (deltaX) {
        this.executeRotate(node, deltaX * dt, animationProps.directionX, 'x');
      }
      if (deltaY) {
        this.executeRotate(node, deltaY * dt, animationProps.directionY, 'y');
      }
      if (deltaZ) {
        this.executeRotate(node, deltaZ * dt, animationProps.directionY, 'z');
      }
    } else if (animationProps.type === 'follow') {
      // 跟随
      const { followTarget } = animationProps.state;
      if (animationProps.__position.distanceTo(followTarget.position) < 0.001) return;

      node.position.add(_position.copy(followTarget.position).sub(animationProps.__position));

      if (node.isCamera) {
        this.orbit.target.copy(followTarget.position);
        this.app.camera.update(true);
      }

      if (!animationProps.__position) animationProps.__position = followTarget.position.clone();
      else animationProps.__position.copy(followTarget.position);
    }
  }

  executeRotate(node, delta, direction, dimensionality) {
    node.rotation[dimensionality] += delta * direction;
  }

  // 获取t [0, 1]
  getT(node, animationType, curT) {
    const props = this.properties.get(node);
    const animationProps = props[animationType];
    const { loopMode } = animationProps.state;
    let t = curT !== undefined ? curT : animationProps.t;
    if (loopMode === 'round') {
      // yoyo
      if (t > 1.0 || t < 0.0) {
        animationProps.direction *= -1;
        if (t < 0.0) {
          t = Math.abs(t % 1.0);
          animationProps.t = t;
        }
        if (t > 1.0) {
          t = 1.0 - (t % 1.0);
          animationProps.t = t;
        }
      }
    } else if (loopMode === 'repeat') {
      if (t > 1.0) {
        t %= 1.0;
        animationProps.t = t;
      }
    } else if (t > 1.0) {
      // none动画到达终点停止
      this.setEnabled(node, animationType, false);
      if (animationProps.state.pitch && animationProps.state.pitch > 80) {
        // 解决lookat 万向锁问题
        const dx = _v3.setFromMatrixColumn(this.orbit.object.matrix, 0); // curX
        const dz = dx.cross(DirectY).normalize();
        dz.y += 100000;
        dz.normalize().negate();
        this.orbit.target.copy(node.position).addScaledVector(dz, 100);
      }
    }

    return t;
  }

  setupTranslate(node, animationType) {
    const props = this.properties.get(node);
    const animationProps = props[animationType];
    if (animationProps.state.points && animationProps.state.points.length) {
      let _curve = new CurvePath();
      const points = [];
      let _v1;
      let _v2;
      animationProps.curve = _curve;
      if (BaseUtils.isArray(animationProps.state.points[0])) {
        // 数组嵌数组
        const l = animationProps.state.points.length - 1;
        for (let i = 0; i < l; i++) {
          _v1 = new Vector3().fromArray(animationProps.state.points[i]);
          _v2 = new Vector3().fromArray(animationProps.state.points[i + 1]);

          points.push(_v1);
          if (i === l - 1) points.push(_v2);
          this.generateCurvePathLine3(_v1, _v2, animationProps.state.height, _curve);
        }
      } else {
        const l = animationProps.state.points.length / 3 - 1;
        for (let i = 0; i < l; i++) {
          _v1 = new Vector3().fromArray(animationProps.state.points, i * 3);
          _v2 = new Vector3().fromArray(animationProps.state.points, (i + 1) * 3);

          points.push(_v1);
          if (i === l - 1) points.push(_v2);
          this.generateCurvePathLine3(_v1, _v2, animationProps.state.height, _curve);
        }
      }

      if (
        (animationProps.state.line && animationProps.state.line.isCurveLine) ||
        animationProps.state.line?.node?.lineGeometry.hasRadius
      ) {
        animationProps.curvePath = _curve;
        if (animationProps.state.line.isCurveLine) {
          _curve = new CatmullRomCurve3(points);
        } else {
          const { lineGeometry } = animationProps.state.line.node;
          const newPoints = [];
          const divisions = 30; // 40
          for (let i = 0; i < points.length; i++) {
            const j = i === points.length - 1 ? 0 : i + 1;
            const isRrcI = lineGeometry.isArcRange(i);
            const isRrcj = lineGeometry.isArcRange(j);

            if (((!isRrcI && !isRrcj) || (isRrcI && !isRrcj) || (!isRrcI && isRrcj)) && j !== 0) {
              for (let d = 0; d < divisions; d++) {
                newPoints.push(_v3.clone().lerpVectors(points[i], points[j], d / divisions));
              }
            } else {
              newPoints.push(points[i]);
            }
          }
          _curve = new CatmullRomCurve3(newPoints);
        }

        animationProps.curve = _curve;
      }

      animationProps.state.line = null;

      animationProps.length = _curve.getLength();

      this.pitchDeg2Rad(animationProps, 0, 89);

      //   animationProps.time = animationProps.length / animationProps.state.speed;
      //   animationProps.t = animationProps.length / animationProps.state.speed;

      this.resetTranslate(animationProps);

      node._getOriginalRotation();
      node._getOriginalPosition();

      if (node.isCamera) {
        animationProps.target = this.orbit.target.toArray();
      }
    }
  }

  generateCurvePathLine3(v1, v2, height, curvePath) {
    if (height) {
      // eslint-disable-next-line no-param-reassign
      v1.y += height;
      // eslint-disable-next-line no-param-reassign
      v2.y += height;
    }
    const _curve = new LineCurve3(v1, v2);

    curvePath.add(_curve);
  }

  pitchDeg2Rad(data, min, max) {
    // 向下的俯仰角
    if (data.state && data.state.pitch) {
      if (!data.state.pitchRad)
        data.state.pitchRad = MathTool.angleToRadian(-MathUtils.clamp(data.state.pitch, min, max));
      // 转弧度
    }
  }

  headingDeg2Rad(data, min, max) {
    // 偏航角
    if (data.state && data.state.heading) {
      // 转弧度
      if (!data.state.headingRad)
        data.state.headingRad = MathTool.angleToRadian(
          MathUtils.clamp(data.state.heading, min, max)
        );
    }
  }

  resetTranslate(data) {
    data.t = 0.0;
    data.direction = 1.0; // 1正向 -1反向
  }

  resetFollow(data) {
    // animationProps.t = -1;
    this.orbit.enablePan = data.oldEnablePan;
    data.oldEnablePan = undefined;
  }

  setupRotate(node, animationType) {
    const props = this.properties.get(node);
    const animationProps = props[animationType];
    const { state } = animationProps;
    animationProps.tx = 0.0;
    animationProps.ty = 0.0;
    animationProps.tz = 0.0;
    if (state.durationX) animationProps.deltaX = (Math.PI * 2.0) / state.durationX;
    else animationProps.deltaX = 0;
    if (state.durationY) animationProps.deltaY = (Math.PI * 2.0) / state.durationY;
    else animationProps.deltaY = 0;
    if (state.durationZ) animationProps.deltaZ = (Math.PI * 2.0) / state.durationZ;
    else animationProps.deltaZ = 0;

    if (state.directionX === 'clockwise') animationProps.directionX = -1.0; // 顺时针
    if (state.directionX === 'counterclockwise') animationProps.directionX = 1.0; // 逆时针

    if (state.directionY === 'clockwise') animationProps.directionY = -1.0;
    if (state.directionY === 'counterclockwise') animationProps.directionY = 1.0;

    if (state.directionZ === 'clockwise') animationProps.directionZ = -1.0;
    if (state.directionZ === 'counterclockwise') animationProps.directionZ = 1.0;

    node._getOriginalRotation();
  }

  setupFollow(node, animationType) {
    const props = this.properties.get(node);
    const animationProps = props[animationType];
    // animationProps.orientation = animationProps.state.followTarget.getWorldDirection(_dir).clone(); // 朝向
    animationProps.orientation = new Vector3(0, 0, 1); // 朝向
    this.pitchDeg2Rad(animationProps, 5, 89);
    this.headingDeg2Rad(animationProps, 0, 365);

    animationProps.oldEnablePan = this.orbit.enablePan;
    this.orbit.enablePan = false;

    animationProps.target = this.orbit.target.toArray();

    const target = animationProps.state.followTarget.position;
    const position = animationProps.state.followTarget.position
      .clone()
      .addScaledVector(animationProps.orientation, animationProps.state.distance);

    animationProps.__position = animationProps.state.followTarget.position.clone();

    const { pitchRad, headingRad } = animationProps.state;
    if (pitchRad) {
      _rotationMatrix.lookAt(position, target, node.up);
      _matrix.makeRotationX(pitchRad);
      _matrix.premultiply(_matrix.clone().makeRotationY(headingRad));
      const m = ObjectUtils.utilsMultiplies(_matrix, _rotationMatrix);

      _dir.setFromMatrixColumn(m, 2);
      position.copy(
        animationProps.state.followTarget.position
          .clone()
          .addScaledVector(_dir, animationProps.state.distance)
      );
    }

    node._getOriginalPosition();

    this.app.camera.flyTo({
      position: position.toArray(),
      target: target.toArray(),
      time: 1
    });
  }

  dispose() {
    this._animationNodes.clear();
    this.orbit.enablePan = true;
  }
}
