/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-06-22 10:59:08
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-05-22 15:04:43
 */

import { Viewer } from '../src/Viewer';

import { SurveyAreaTool } from '../src/DrawHelper';
import { GlbLayer } from '../src/LoadService';
import { MouseDownEvent, mapped3to2 } from '../src/Handle';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [2000, 2000],
  height: 2000
});

window.viewer = viewer;

const glbLayer = new GlbLayer(viewer.renderer);

const childs = [];
glbLayer.addGltfModel(
  'http://10.0.3.10/ftthree/model/zhongzhuanzhan.glb',
  'zhongzhuanzhan',
  null,
  model => {
    viewer.scene.add(model);
    model.scale.set(10, 10, 10);

    model.traverse(child => {
      if (child.isMesh) {
        childs.push(child);
      }
    });
  }
);

// eslint-disable-next-line no-unused-vars
const surveys = new SurveyAreaTool(viewer);

// 返回计算结果
let jsonData = null;
// 用于标注数字的div
let divInfo = null;
// 鼠标单击场景中的模型
const onDown = (name, buttons, position) => {
  // 右键点击
  if (buttons === 'right') {
    SurveyAreaTool.addPoint(position); // 单击鼠标右键添加关键点，得到当前点击场景的坐标点
  }
};

// 鼠标双击场景中的模型
const onDouble = (name, buttons) => {
  // 左键双击得到结果
  if (buttons === 'left') {
    jsonData = SurveyAreaTool.result(); // 双击鼠标左键结束，输出计算结果
    // 创建标注信息框
    divInfo = document.createElement('div');
    divInfo.className = 'infoBox';
    divInfo.innerHTML = `${'区域面积<br>'}${jsonData.area.toFixed(2)}`; // 标注信息
    document.body.appendChild(divInfo);
  }
};

// eslint-disable-next-line no-unused-vars
const mouseDown = new MouseDownEvent(viewer, onDown, onDouble, childs); // 初始化鼠标点击事件
SurveyAreaTool.enabled(true); // true开， false关

const update = () => {
  if (divInfo != null) {
    const vector = mapped3to2(viewer, jsonData.position);
    divInfo.style.bottom = `${vector.y}px`;
    divInfo.style.left = `${vector.x - 50}px`;
  }
};

// 开启动画
viewer.animationManager.regist('111', update.bind(this));
