/* eslint-disable import/extensions */
/* eslint-disable camelcase */
/*
 * @Description:
 * @Autor: cy
 * @Date: 2022-02-22 15:07:35
 *
 * @LastEditors: cy
 * @LastEditTime: 2023-06-13 16:05:15
 */
/* eslint-disable import/no-unresolved */
import * as THREE from 'three';
import TWEEN from '@tweenjs/tween.js';
import Entity from '../entity';
import { extend } from '../../Util/common';

class ExtrudeMap extends Entity {
  /**
   *
   * @param {object} opts -参数。包括geojson点集、canvas宽和高，维度、热力图参数、3d热力图高度
   * @param {Array} opts.features -geojson点集
   * @param {Array} opts.featureColors -geojson点集
   * @param {number} opts.mainMapExtrude -拉伸高
   * @param {string} opts.mapUrl -贴图图片
   * @param {string} opts.normalMap -法线贴图图片
   * @param {number} opts.size -大小,
   * @param {number} opts.mainSideOpacity -侧边透明度,
   * @param {string} opts.mainSideColor -侧边颜色,
   * @param {number} opts.SelectedHeight -选中后上升高度,
   * @param {string} opts.selectedColor -选中颜色,
   * @param {object} opts.featureColors -为单个features赋色,
   * @param {string} opts.borderColor -边线颜色,
   * @param {number} opts.borderWidth -边线宽度,
   * @param {string} opts.hoverColor -鼠标悬浮颜色，为false时无悬浮颜色,
   * @param {boolean} opts.isBorder -是否需要边线,
   * @param {Function} opts.onBorderCreated -当一个区域被创建，回调参数为区域group,
   * @param {Function} opts.onselected -当一个区域被选中，回调参数为区域group
   * @example
   * ftthree.ftHeatMap({
      features,
      canvasWidth,
      canvasHeight,
      dimension,
      heatmapOption,
      height
    })
   * @returns {fthree.Group} 返回的热力图对象
   */

  constructor(opts) {
    const defaultopts = {
      mainMapExtrude: 500,
      mainSideOpacity: 0.5,
      mainSideColor: 0xff0000,
      size: 100,
      SelectedHeight: 3,
      selectedColor: 0xff0000,
      featureColors: {},
      borderColor: 0xffffff,
      borderWidth: 5,
      hoverColor: 0x00ffff,
      isBorder: true
    };
    const curOpt = { ...defaultopts, ...opts };
    super('extrudemap', curOpt);
    extend(this, curOpt);
    this.texLoader = new THREE.TextureLoader();
    this.topmeshList = [];
    this.addEventListener('entity_add', info => {
      this.group = info.group;
      this.add();
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });
  }

  add() {
    this.id = this.createUuid();

    const curgroup = this.addBasicBorder(this.features);
    // app.removeChild(heatmapCanvans);
    this.entities.push(curgroup);
    this.group.add(curgroup);
    if (this.viewer.canvas) {
      this.initMouseMoveEvent(this.topmeshList);
    }
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.group.remove(this.entities[0]);
  }

  initMouseMoveEvent(mouseMoveObj) {
    const { canvas, camera } = this.viewer;
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    // 监听全局点击事件,通过ray检测选中哪一个object
    canvas.onmousemove = event => {
      if (mouseMoveObj.length > 1) {
        mouse.x = (event.offsetX / canvas.clientWidth) * 2 - 1;
        mouse.y = -(event.offsetY / canvas.clientHeight) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);

        const intersects = raycaster.intersectObjects(mouseMoveObj, true);
        this.topmeshList.forEach(top => {
          const curtop = top;
          if (intersects[0] && top.name === intersects[0].object.name && this.hoverColor) {
            curtop.material.color = new THREE.Color(this.hoverColor);
          } else if (this.curSelectBorder && top.name === this.curSelectBorder.name) {
            curtop.material.color = new THREE.Color(this.selectedColor);
          } else {
            curtop.material.color = curtop.formercolor;
          }
        });
      }
    };
  }

  // 新增
  addBasicBorder(data, type = 'add') {
    if (this.basicBorder) {
      this.removeBasicBorder(type === 'add');
    }
    const borderGroup = new THREE.Group();
    borderGroup.rotateX(-Math.PI / 2);
    const { mainSideColor, mainMapExtrude, mainSideOpacity } = this;

    let Xmaxvalue = -180;
    let Xminvalue = 180;
    let Ymaxvalue = -90;
    let Yminvalue = 90;
    // 获取Geojson的经纬度范围
    data.forEach(elem => {
      const { coordinates } = elem.geometry;
      coordinates.forEach(multiPolygon => {
        multiPolygon.forEach(polygon => {
          for (let i = 0; i < polygon.length; i += 1) {
            if (typeof polygon[i][0] === 'number') {
              Xmaxvalue = Math.max(Xmaxvalue, polygon[i][0]);
              Xminvalue = Math.min(Xminvalue, polygon[i][0]);
              Ymaxvalue = Math.max(Ymaxvalue, polygon[i][1]);
              Yminvalue = Math.min(Yminvalue, polygon[i][1]);
            } else {
              console.log('输入数据部分有错误，请检查后再试');
            }
          }
        });
      });
    });
    const center = [(Xmaxvalue + Xminvalue) / 2, (Ymaxvalue + Yminvalue) / 2];
    const xrange = Xmaxvalue - Xminvalue;
    const yrange = Ymaxvalue - Yminvalue;
    const radius = Math.max(Xmaxvalue - Xminvalue, Ymaxvalue - Yminvalue);
    data.forEach((elem, index) => {
      // 新建一个省份容器：用来存放省份对应的模型和轮廓线
      const { coordinates } = elem.geometry;
      const basicBorder = new THREE.Group();
      const curnamefields = this.nameFields ? this.nameFields : 'name';
      basicBorder.name = elem.properties[curnamefields];
      basicBorder.scale.set(this.size / radius, this.size / radius, this.size / radius);
      basicBorder.translateX(-((center[0] * this.size) / radius));
      basicBorder.translateY(-((center[1] * this.size) / radius));
      basicBorder.formerZ = basicBorder.position.z;
      borderGroup.add(basicBorder);
      coordinates.forEach(multiPolygon => {
        multiPolygon.forEach(polygon => {
          const heartShape = new THREE.Shape();
          heartShape.moveTo(polygon[0][0], polygon[0][1]);
          const linepoints = [];
          for (let i = 0; i < polygon.length; i += 1) {
            heartShape.lineTo(polygon[i][0], polygon[i][1]);
            linepoints.push(new THREE.Vector3(polygon[i][0], polygon[i][1], 0));
          }
          const topmesh = this.createTop(heartShape, { Xminvalue, Yminvalue, xrange, yrange });
          const sideMesh = this.createSide(heartShape, mainSideColor, mainSideOpacity, index);
          topmesh.translateZ((mainMapExtrude + 0.01) / 100);
          topmesh.username = basicBorder.name;
          topmesh.name = `${basicBorder.name}top`;
          const curcolor = this.featureColors[basicBorder.name];
          if (curcolor) {
            topmesh.material.color = new THREE.Color(curcolor);
          }
          this.topmeshList.push(topmesh);
          topmesh.formercolor = topmesh.material.color.clone();
          topmesh.click = m => {
            this.ontopClick(m);
          };
          basicBorder.add(sideMesh);
          basicBorder.add(topmesh);

          // 添加顶面边线
          if (this.isBorder) {
            const curve = new THREE.CatmullRomCurve3(linepoints);
            const bordermesh = this.createBorderLine(curve);
            bordermesh.translateZ((mainMapExtrude + 0.01) / 100);
            bordermesh.name = `${basicBorder.name}border`;
            basicBorder.add(bordermesh);
          }

          if (this.onBorderCreated) {
            this.onBorderCreated(basicBorder);
          }
        });
      });
    });
    return borderGroup;
  }

  createBorderLine(path) {
    const extrudeSettings = {
      steps: 1000,
      bevelEnabled: false,
      extrudePath: path
    };
    const lineShape = new THREE.Shape();
    lineShape.moveTo(-this.borderWidth / 200, this.borderWidth / 200);
    lineShape.lineTo(this.borderWidth / 200, this.borderWidth / 200);
    lineShape.lineTo(this.borderWidth / 200, -this.borderWidth / 200);
    lineShape.lineTo(-this.borderWidth / 200, -this.borderWidth / 200);
    const geometry = new THREE.ExtrudeGeometry(lineShape, extrudeSettings);
    const amaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(this.borderColor),
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(geometry, amaterial);
    return mesh;
  }

  ontopClick(topmesh) {
    const curtopmesh = topmesh;
    const tween = new TWEEN.Tween({ heightscale: 0 })
      .to({ heightscale: 1 }, 1000)
      .onUpdate(obj => {
        topmesh.parent.position.set(
          topmesh.parent.position.x,
          topmesh.parent.position.y,
          topmesh.parent.formerZ + obj.heightscale * this.SelectedHeight
        );
        if (this.curSelectBorder) {
          this.curSelectBorder.parent.position.set(
            this.curSelectBorder.parent.position.x,
            this.curSelectBorder.parent.position.y,
            this.curSelectBorder.parent.formerZ + (1 - obj.heightscale) * this.SelectedHeight
          );
        }
      })
      .onComplete(() => {
        if (this.selectedColor) {
          curtopmesh.material.color = new THREE.Color(this.selectedColor);
          curtopmesh.material.needsUpdate = true;
          if (this.curSelectBorder) {
            this.curSelectBorder.material.color = this.curSelectBorder.formercolor;
            this.curSelectBorder.material.needsUpdate = true;
          }
        }
        if (this.curSelectBorder && this.curSelectBorder.parent.name === topmesh.parent.name) {
          this.curSelectBorder = null;
        } else {
          this.curSelectBorder = topmesh;
        }

        if (this.onselected) {
          this.onselected(topmesh.parent);
        }
      });
    tween.start();
  }

  // // 修改
  // updateBasicBorder(option) {
  //   if (this.iconMesh) {
  //     const changeKeys = MapUtil.compareOption(option, this.option);
  //     this.updateBykeys(changeKeys, option);
  //   } else {
  //     this.addBasicBorder('update');
  //   }
  // }

  updateBykeys(changeKeys, newoption) {
    const shouldReplaceOpt = ['id', 'data', 'fileMapping'];
    let hasReplace = false;
    shouldReplaceOpt.forEach(opt => {
      if (changeKeys.indexOf(opt) !== -1) {
        hasReplace = true;
      }
    });
    if (hasReplace) {
      this.option = newoption;
      this.addBasicBorder('update');
    } else {
      const changeopt = {
        imgUrl: opt => {
          const maptexture = this.texLoader.load(opt);
          this.iconMesh.material.map = maptexture;
        },
        size: opt => {
          const scale = opt / this.option.size;
          const currentM = new THREE.Matrix4();
          for (let i = 0; i < this.option.data.length; i += 1) {
            this.iconMesh.getMatrixAt(i, currentM);
            currentM.makeScale(scale, scale, scale);
            this.iconMesh.setMatrixAt(i, currentM);
          }
          this.iconMesh.instanceMatrix.needsUpdate = true;
        },
        color: opt => {
          this.iconMesh.material.color = new THREE.Color(opt);
        }
      };
      changeKeys.forEach(key => {
        if (changeopt[key]) {
          changeopt[key](newoption[key]);
          this.option[key] = newoption[key];
        }
      });
    }
  }

  createTop(shape, rangeoption) {
    const WorldUVGenerator = {
      generateTopUV: (geometry, vertices, indexA, indexB, indexC) => {
        const a_x = vertices[indexA * 3];
        const a_y = vertices[indexA * 3 + 1];
        const b_x = vertices[indexB * 3];
        const b_y = vertices[indexB * 3 + 1];
        const c_x = vertices[indexC * 3];
        const c_y = vertices[indexC * 3 + 1];
        return [
          new THREE.Vector2(
            (a_x - rangeoption.Xminvalue) / rangeoption.xrange,
            (a_y - rangeoption.Yminvalue) / rangeoption.yrange
          ),
          new THREE.Vector2(
            (b_x - rangeoption.Xminvalue) / rangeoption.xrange,
            (b_y - rangeoption.Yminvalue) / rangeoption.yrange
          ),
          new THREE.Vector2(
            (c_x - rangeoption.Xminvalue) / rangeoption.xrange,
            (c_y - rangeoption.Yminvalue) / rangeoption.yrange
          )
        ];
      },

      generateSideWallUV: (geometry, vertices, indexA, indexB, indexC, indexD) => {
        const a_x = vertices[indexA * 3];
        const a_y = vertices[indexA * 3 + 1];
        const a_z = vertices[indexA * 3 + 2];
        const b_x = vertices[indexB * 3];
        const b_y = vertices[indexB * 3 + 1];
        const b_z = vertices[indexB * 3 + 2];
        const c_x = vertices[indexC * 3];
        const c_y = vertices[indexC * 3 + 1];
        const c_z = vertices[indexC * 3 + 2];
        const d_x = vertices[indexD * 3];
        const d_y = vertices[indexD * 3 + 1];
        const d_z = vertices[indexD * 3 + 2];

        if (Math.abs(a_y - b_y) < Math.abs(a_x - b_x)) {
          return [
            new THREE.Vector2(a_x, 1 - a_z),
            new THREE.Vector2(b_x, 1 - b_z),
            new THREE.Vector2(c_x, 1 - c_z),
            new THREE.Vector2(d_x, 1 - d_z)
          ];
          // eslint-disable-next-line no-else-return
        } else {
          return [
            new THREE.Vector2(a_y, 1 - a_z),
            new THREE.Vector2(b_y, 1 - b_z),
            new THREE.Vector2(c_y, 1 - c_z),
            new THREE.Vector2(d_y, 1 - d_z)
          ];
        }
      }
    };
    const extrudeSettings = {
      steps: 1,
      depth: 0.001,
      bevelEnabled: false,
      bevelThickness: 1,
      bevelSize: 0,
      bevelOffset: 0,
      bevelSegments: 1,
      UVGenerator: WorldUVGenerator
    };
    const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    const amaterial = new THREE.MeshStandardMaterial({
      //   color: 0xff0000,
      normalMap: this.normalMap ? this.texLoader.load(this.normalMap) : null,
      normalScale: new THREE.Vector2(5, 5),
      map: this.texLoader.load(this.mapUrl),
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(geometry, amaterial);
    return mesh;
  }

  createSide(shape, color, opacity, index) {
    const { mainMapExtrude } = this;
    const extrudeSettings = {
      steps: 1,
      depth: mainMapExtrude / 100,
      bevelEnabled: false,
      bevelThickness: 1,
      bevelSize: 0,
      bevelOffset: 0,
      bevelSegments: 1
    };
    const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    const amaterial = new THREE.MeshStandardMaterial({
      color,
      transparent: true,
      opacity,
      side: THREE.FrontSide,
      polygonOffset: true,
      polygonOffsetFactor: index,
      polygonOffsetUnits: index
    });
    const mesh = new THREE.Mesh(geometry, amaterial);
    return mesh;
  }
}

export default ExtrudeMap;
