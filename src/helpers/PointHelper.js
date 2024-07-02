import {
  Vector3,
  Sprite,
  Group,
  SpriteMaterial,
  CanvasTexture,
  Object3D,
  TextureLoader
} from 'three';
import BaseHelper from './BaseHelper';
import pointPath from '../assets/texture/point.png';
import addPointPath from '../assets/texture/add.png';
import delPointPath from '../assets/texture/delete.png';
import { ObjectUtils } from '../utils';

/**
 * @description 辅助点工具
 */
export default class PointHelper extends BaseHelper {
  constructor(app) {
    super();
    this.app = app;
    this.visible = false;
    this._position = [0, 0, 0];
    this.pointItems = [];
    this.pointItemsAllIndex = 0; // 所有点下标
    this.pointItemsIndex = 0; // 定位点下标
    this.pointSize = 0.02;
    this.textureLoader = new TextureLoader();
    this.init();
    this.ignoreRaycast = false;
  }

  async loadPointTexture(texture, name) {
    let map;
    if (texture.isTexture) map = texture;
    else map = await this.textureLoader.loadAsync(texture);

    // map.encoding = this.app.renderer.outputEncoding;
    map.colorSpace = this.object.app.renderer.outputColorSpace;

    const newMaterial = new SpriteMaterial({
      map,
      depthTest: false,
      depthWrite: false,
      sizeAttenuation: false,
      transparent: true
    });
    newMaterial.name = name;
    if (name === 'delPoint') newMaterial.color.r = 2;
    this[`${name}Material`] = newMaterial;
  }

  createPonit(name, material) {
    const obj = new Object3D();
    const point = new Sprite(material);
    obj.node = point;
    obj.add(point);
    point.rayLevel = 10;
    point.scale.setScalar(this.pointSize);
    point.renderOrder = 3;
    this.pointItems[this.pointItemsAllIndex] = point;
    point._isPoint = true;
    point.name = name;
    return obj;
  }

  setNextPoint(type, position, complete) {
    let point = this.pointItems[this.pointItemsAllIndex];
    const material = this[`${type}Material`];
    if (point === undefined) point = this.createPonit(type, material).node;
    else if (point.material !== this.highlightMaterial) {
      // 保留高亮选中点材质
      point.material = material;
      point.visible = true;
      point.name = type;
    }

    if (material) {
      if (material.id === this.pointMaterial.id) {
        point._pointIndex = this.pointItemsIndex; // 标记
        this.pointItemsIndex++;
      } else if (material.id === this.delPointMaterial.id)
        point._pointIndex = this.pointItemsIndex - 1;
      // 标记
      else if (material.id === this.addPointMaterial.id) point._pointIndex = this.pointItemsIndex; // 标记
    }
    this.pointItemsAllIndex++;

    point.position.set(position[0], position[1], position[2]);
    this.node.add(point.parent);

    if (complete) complete(point);
  }

  handleDelPoint(path, layer) {
    const delta = 30.0; // 偏移值
    const count = path.length / 3;
    const layerPosition = new Vector3(...layer.position);
    const isWall = layer?.isRepeatWall || false;
    this.node.traverse(el => {
      if (el.material && el.material.id === this.delPointMaterial.id) {
        const i = el._pointIndex;
        if (i !== undefined) {
          const vecLocal = new Vector3(path[i * 3], path[i * 3 + 1], path[i * 3 + 2]);
          if (isWall)
            // 围墙几何体高度为0
            vecLocal.y = 0;

          const vecWorld = vecLocal.clone().add(layerPosition);
          const vecProject = vecWorld.clone().project(this.app.activeCamera);
          if (
            vecProject.x < -1 ||
            vecProject.x > 1 ||
            vecProject.y < -1 ||
            vecProject.y > 1 ||
            vecProject.z < -1 ||
            vecProject.z > 1
          ) {
            el.visible = false;
            return;
          }
          el.visible = true;

          const vecScreen = ObjectUtils.utilsWorldToScreenPos(
            this.app.activeCamera,
            this.app.inputManager.boundingClientRect,
            vecWorld
          );
          let position = new Vector3();
          if (i === 0 && count === 1) {
            // 只有1个点情况
            // this.app.activeCamera.getWorldDirection(_z);
            // _z.y = 0;
            // _z.normalize();
            // worldOffset = vecWorld.clone().add(_z.multiplyScalar(10));
            // const screenOffset = utils_worldToScreenPos(this.app.activeCamera, this.app.inputManager.boundingClientRect, worldOffset);
            // const screenDir = screenOffset.clone().sub(vecScreen).normalize();
            position = vecScreen.add(new Vector3(0, -1, 0).multiplyScalar(delta));
            position = ObjectUtils.utilsScreenToWorldPos(
              this.app.activeCamera,
              this.app.inputManager.boundingClientRect,
              position
            );
          } else {
            let zDir;
            let xDir;
            const lastVecLocal = new Vector3(
              path[(i - 1) * 3],
              path[(i - 1) * 3 + 1],
              path[(i - 1) * 3 + 2]
            );
            const nextVecLocal = new Vector3(
              path[(i + 1) * 3],
              path[(i + 1) * 3 + 1],
              path[(i + 1) * 3 + 2]
            );

            if (i === 0) {
              // 第一个点
              zDir = nextVecLocal.clone().sub(vecLocal);
              zDir.normalize();
              xDir = new Vector3(0, 1, 0).cross(zDir);
            } else if (i === count - 1) {
              // 最后一个点
              zDir = vecLocal.clone().sub(lastVecLocal);
              zDir.normalize();
              xDir = new Vector3(0, 1, 0).cross(zDir);
            } else {
              // 其他点
              xDir = lastVecLocal
                .clone()
                .sub(vecLocal)
                .normalize()
                .add(nextVecLocal.clone().sub(vecLocal).normalize())
                .multiplyScalar(0.5)
                .negate()
                .normalize();
            }

            if (xDir.length() === 0) {
              zDir = nextVecLocal.sub(lastVecLocal).normalize();
              xDir = new Vector3(0, 1, 0).cross(zDir);
              xDir.normalize();
            }

            const worldOffset = vecWorld.clone().add(xDir.multiplyScalar(10));
            const screenOffset = ObjectUtils.utilsWorldToScreenPos(
              this.app.activeCamera,
              this.app.inputManager.boundingClientRect,
              worldOffset
            );
            const screenDir = screenOffset.clone().sub(vecScreen).normalize();
            position = vecScreen.add(screenDir.multiplyScalar(delta));
            position = ObjectUtils.utilsScreenToWorldPos(
              this.app.activeCamera,
              this.app.inputManager.boundingClientRect,
              position
            );
          }

          if (el.parent.parent.id === layer.id) position.sub(layerPosition);

          el.position.copy(position);
        }
      }
    });
  }

  async init() {
    this.node = new Group();

    const map = await this.textureLoader.loadAsync(pointPath);
    // map.encoding = this.app.renderer.outputEncoding;
    map.colorSpace = this.object.app.renderer.outputColorSpace;

    this.loadPointTexture(map, 'point');
    this.loadPointTexture(addPointPath, 'addPoint');
    this.loadPointTexture(delPointPath, 'delPoint');

    if (!this.highlightMaterial) {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const extend = 1.25;
      const w = map.source.data.width * extend;
      const h = map.source.data.height * extend;
      canvas.width = w;
      canvas.height = h;
      ctx.beginPath();
      ctx.fillStyle = '#ffff00';
      ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(
        map.source.data,
        (map.source.data.width * (extend - 1)) / 2,
        (map.source.data.height * (extend - 1)) / 2
      );
      const ht = new CanvasTexture(canvas); //
      this.highlightMaterial = new SpriteMaterial();
      this.highlightMaterial.setValues(this.pointMaterial);
      this.highlightMaterial.map = ht;
      this.highlightMaterial.extend = extend;
      this.highlightMaterial.name = 'highlight';
    }
  }

  clear() {
    this.pointItemsAllIndex = 0; // 所有点下标
    this.pointItemsIndex = 0; // 定位点下标
    this.node.clear();
  }
}
