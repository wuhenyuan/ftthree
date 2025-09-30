/* eslint-disable no-console */
/* eslint-disable no-param-reassign */
/* eslint-disable no-shadow */
/* eslint-disable no-undef */
import { Box3, Euler, Group, MathUtils, Sphere, Vector3 } from 'three';
import { EPS } from '../../constants';
import createTween from '../../animation/TweenTool';
import { dyno } from '@ft/gaussian-splatting';
import BaseProxy from './BaseProxy';
import { ProxyMappingType } from '../../enum';

export default class GaussianSplattingProxy extends BaseProxy {
  static type = ProxyMappingType.gaussianSplattingV2;

  constructor(app, params) {
    super(app, params);
    this.isGaussianSplattingV2 = true;
    this.box = new Box3();
    this._url = null;
    this._removed = false;
    this.signRegistUpdate = false;
    this.animationKey = `${this.constructor.type}_Update_${this.uuid.toLocaleUpperCase()}`;
    this.lastRotation = new Euler();
    this.octreeBoxesHelper = new Group();
    this.activeCamera = app.activeCamera;
    this.cameraController = app.camera;
    this.app.scene.add(this.octreeBoxesHelper);
    this.animateT = dyno.dynoFloat(0);
    this.app.animationManager.regist(this.animationKey, this.update.bind(this));
    this.baseTime = 0;
    this.splatMeshs = [];
  }

  async load(d) {
    const { url } = d;
    this._url = url;
    let splatMesh = null;

    if (url) {
      splatMesh = await this.app.loader.load(url);
      if (!splatMesh) {
        throw new Error('Model loading failed.');
      }

      splatMesh
        .buildSplatTree(
          [0.1],
          isUploading => {
            if (!isUploading) {
              console.log('uploading octree indexes...');
            } else {
              console.log('octree indexes uploaded.');
            }
          },
          isBuilding => {
            if (!isBuilding) {
              console.log('building octree...');
            } else {
              console.log('octree built.');
            }
          }
        )
        .then(() => {
          splatMesh.updateMatrixWorld();
          // 八叉树包围盒调试
          // const { matrixWorld } = splatMesh;

          // const { sceneMax, sceneMin } = splatMesh.baseSplatTree?.subTrees[0];
          // const minWorld = new Vector3(sceneMin.x, sceneMin.y, sceneMin.z).applyMatrix4(
          //   matrixWorld
          // );
          // const maxWorld = new Vector3(sceneMax.x, sceneMax.y, sceneMax.z).applyMatrix4(
          //   matrixWorld
          // );

          // function fixBox3MinMax(v1, v2) {
          //   return {
          //     min: new Vector3(Math.min(v1.x, v2.x), Math.min(v1.y, v2.y), Math.min(v1.z, v2.z)),
          //     max: new Vector3(Math.max(v1.x, v2.x), Math.max(v1.y, v2.y), Math.max(v1.z, v2.z))
          //   };
          // }
          // const { min, max } = fixBox3MinMax(minWorld, maxWorld);
          // const box = new Box3(min, max);

          // const helper = new Box3Helper(box, 0xffff00);
          // this.octreeBoxesHelper.add(helper);
          //   splatMesh.baseSplatTree?.subTrees.forEach(SplatSubTree => {
          //     SplatSubTree.nodesWithIndexes.forEach(node => {
          //       const { max, min } = node;
          //       const minWorld = new Vector3(min.x, min.y, min.z).applyMatrix4(matrixWorld);
          //       const maxWorld = new Vector3(max.x, max.y, max.z).applyMatrix4(matrixWorld);
          //       const { min: fixMin, max: fixMax } = fixBox3MinMax(minWorld, maxWorld);
          //       const box = new Box3(
          //         new Vector3(fixMin.x, fixMin.y, fixMin.z),
          //         new Vector3(fixMax.x, fixMax.y, fixMax.z)
          //       );
          //       const helper = new Box3Helper(box, 0xffff00);
          //       // this.octreeBoxesHelper.add(helper);
          //     });
          //   });
        });

      this.node.model = splatMesh;

      // this.baseTime = performance.now() / 1000;

      // splatMesh.objectModifier = dyno.dynoBlock(
      //   { gsplat: dyno.Gsplat },
      //   { gsplat: dyno.Gsplat },
      //   ({ gsplat }) => {
      //     const d = new dyno.Dyno({
      //       inTypes: {
      //         gsplat: dyno.Gsplat,
      //         t: 'float',
      //         effectType: 'int'
      //       },
      //       outTypes: {
      //         gsplat: dyno.Gsplat
      //       },
      //       globals: () => [
      //         dyno.unindent(`
      //           vec3 hash(vec3 p) {
      //             return fract(sin(p*123.456)*123.456);
      //           }

      //           mat2 rot(float a) {
      //             float s=sin(a),c=cos(a);
      //             return mat2(c,-s,s,c);
      //           }

      //           // 中心扩散显示效果生成函数
      //           // 参数：pos-位置，scale-缩放，t-时间
      //           vec4 centerReveal(vec3 pos, vec3 scale, float t) {
      //             // 计算到中心点的距离（在XZ平面上）
      //             float distanceFromCenter = length(pos.xz);

      //             // 计算扩散半径：时间乘以扩散速度
      //             float revealRadius = t * 10.0; // 扩散速度，可以调整

      //             // 计算显示强度：距离中心越近，越早显示
      //             // 使用smoothstep创建平滑的过渡效果，减小过渡宽度
      //             float revealStrength = smoothstep(revealRadius - 0.3, revealRadius + 0.3, distanceFromCenter);

      //             // 反转强度，使中心先显示
      //             revealStrength = 1.0 - revealStrength;

      //             // 添加一些随机性，使过渡更自然
      //             float h = hash(pos).x * 0.3 + 0.7; // 随机因子，0.7-1.0范围
      //             revealStrength = pow(revealStrength, h);

      //             // 保持原始位置不变，只返回显示强度
      //             return vec4(pos, revealStrength);
      //           }
      //         `)
      //       ],
      //       // 主要的着色器语句，定义如何处理每个splat点
      //       statements: ({ inputs, outputs }) =>
      //         dyno.unindentLines(`
      //         // 复制输入的splat数据到输出
      //         ${outputs.gsplat} = ${inputs.gsplat};

      //         // 提取splat的中心位置、缩放和颜色信息
      //         vec3 localPos = ${inputs.gsplat}.center;
      //         vec3 scale = ${inputs.gsplat}.scales;
      //         vec4 originalColor = ${inputs.gsplat}.rgba;

      //         // 声明效果结果变量
      //         vec4 effectResult;

      //         // 应用中心扩散显示效果，传入位置、缩放和时间参数
      //         effectResult = centerReveal(localPos, scale, ${inputs.t});
      //         float revealStrength = effectResult.w;

      //         // 保持原始位置不变
      //         ${outputs.gsplat}.center = effectResult.xyz;

      //         // 同时恢复大小和颜色：从点云状态恢复到原始高斯splat
      //         ${outputs.gsplat}.scales = mix(vec3(0.005), scale, revealStrength);

      //         // 颜色渐变：从灰色渐变到原始颜色
      //         vec3 grayColor = vec3(1.0, 1.0, 1.0); // 白色
      //         ${outputs.gsplat}.rgba.rgb = mix(grayColor, originalColor.rgb, revealStrength);

      //         // 透明度：所有splat都完全显示
      //         ${outputs.gsplat}.rgba.a = 1.0;
      //       `)
      //     });

      //     gsplat = d.apply({
      //       gsplat,
      //       t: this.animateT,
      //       effectType: dyno.dynoInt(1)
      //     }).gsplat;

      //     // 返回修改后的splat数据
      //     return { gsplat };
      //   }
      // );

      // splatMesh.updateGenerator();
      // this.splatMeshs.push(splatMesh);
    }

    return splatMesh;
  }

  // 根据高斯包围盒调整相机与模型(资产预览专用)
  adjustCameraByBoundingBox() {
    if (!this.node?.model) return;

    const gaussian = this.node.model;
    const subTrees = gaussian.baseSplatTree?.subTrees;
    if (!subTrees || !subTrees.length) return;

    const boundingBox = new Box3();
    const tempMin = new Vector3();
    const tempMax = new Vector3();

    const computeBoundingBox = target => {
      gaussian.updateMatrixWorld(true);
      target.makeEmpty();
      let hasData = false;

      subTrees.forEach(tree => {
        const { sceneMin, sceneMax } = tree;
        if (!sceneMin || !sceneMax) return;

        tempMin.set(sceneMin.x, sceneMin.y, sceneMin.z).applyMatrix4(gaussian.matrixWorld);
        tempMax.set(sceneMax.x, sceneMax.y, sceneMax.z).applyMatrix4(gaussian.matrixWorld);
        target.expandByPoint(tempMin);
        target.expandByPoint(tempMax);
        hasData = true;
      });

      return hasData && !target.isEmpty();
    };

    const originalBox = new Box3();
    if (!computeBoundingBox(originalBox)) return;

    const originalSize = originalBox.getSize(new Vector3());
    const maxDimension = Math.max(originalSize.x, originalSize.y, originalSize.z) || 1;
    const previewSize = 100;
    const scaleFactor = previewSize / maxDimension;

    const previousScale = this.node.scale.clone();
    this.node.scale.setScalar(scaleFactor);
    this.node.updateMatrixWorld(true);
    gaussian.updateMatrixWorld(true);

    if (!computeBoundingBox(boundingBox)) {
      this.node.scale.copy(previousScale);
      this.node.updateMatrixWorld(true);
      gaussian.updateMatrixWorld(true);
      return;
    }

    const padding = 1.2;
    const paddedSize = boundingBox.getSize(new Vector3()).multiplyScalar(padding);
    const sphere = boundingBox.getBoundingSphere(new Sphere());
    if (!sphere) return;

    const center = sphere.center.clone();
    const radius = (sphere.radius || 1) * padding;

    this.node.scale.copy(previousScale);
    this.node.updateMatrixWorld(true);
    gaussian.updateMatrixWorld(true);

    const camera = this.activeCamera;
    if (!camera) return;

    const controls = this.cameraController?.controls;

    let distance = radius;
    if (camera.isPerspectiveCamera) {
      const verticalFov = MathUtils.degToRad(camera.fov || 50);
      const aspect = camera.aspect || 1;
      const horizontalFov = Math.atan(Math.tan(verticalFov / 2) * aspect) * 2;
      const vertical = radius / Math.tan(verticalFov / 2);
      const horizontal = radius / Math.tan(horizontalFov / 2);
      distance = Math.max(vertical, horizontal);
    } else if (camera.isOrthographicCamera) {
      const halfWidth = paddedSize.x / 2;
      const halfHeight = paddedSize.y / 2;
      camera.left = -halfWidth;
      camera.right = halfWidth;
      camera.top = halfHeight;
      camera.bottom = -halfHeight;
      camera.updateProjectionMatrix();
      distance = paddedSize.z / 2 + radius;
    } else {
      distance = Math.max(radius * 2, paddedSize.length());
    }

    const direction = new Vector3();
    if (controls?.target) {
      direction.copy(camera.position).sub(controls.target);
    } else {
      direction.set(0, 0, 1).applyQuaternion(camera.quaternion);
    }

    if (!direction.lengthSq() || direction.lengthSq() < EPS) {
      direction.set(0, 0, 1);
    }

    direction.normalize();

    const newPosition = center.clone().add(direction.multiplyScalar(distance || radius || 100));

    if (this._scaleTween) {
      this._scaleTween.stop();
      this._scaleTween = null;
    }

    const startValue = previousScale.x || scaleFactor;
    const scaleState = { value: startValue };

    this._scaleTween = createTween(scaleState, { value: scaleFactor }, 600, 0)
      .onUpdate(state => {
        this.node.scale.setScalar(state.value);
        this.node.updateMatrixWorld(true);
        gaussian.updateMatrixWorld(true);
      })
      .onComplete(() => {
        this.node.scale.setScalar(scaleFactor);
        this.node.updateMatrixWorld(true);
        gaussian.updateMatrixWorld(true);
        this._scaleTween = null;
      })
      .start();

    this.cameraController.phiAngleLimitRange = [0, 90];
    this.cameraController.flyTo({
      position: newPosition.toArray(),
      target: center.toArray(),
      time: 0.8
    });
  }

  /**
   *
   *  序列化方法
   */
  serialize() {}

  async deserialize(data) {
    if (data.url && (data.url !== this.url || !this.node)) {
      this.createNode(data);

      if (this.node) {
        try {
          await this.load({ ...data });

          super.deserialize(data);
          this.resetProperty('position', data);
          this.resetProperty('rotation', data);
          this.resetProperty('scale', data);

          if (this.node.isReady) {
            data.complete?.(this);
          }
        } catch (error) {
          data.error?.(this);
        }
      }
    } else {
      data.error?.(this);
    }
  }

  /**
   * 创建node
   *
   * @param data
   * @param {string} data.type - node类型
   */
  createNode(data) {
    const node = this.objects.createNode(data.type);
    this.node = node;
  }

  update() {
    // this.animateT.value = time2;
    // this.splatMeshs.forEach(splatMesh => {
    //   splatMesh.updateVersion();
    // });
  }
}
