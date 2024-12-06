import { Mesh, CylinderGeometry, MeshBasicMaterial } from 'three';
import DrawPathHelp from './drawPathHelp';
import { MathTool } from '../../utils';

class SurveyLengthTool {
  /**
   * @description 多点距离测量
   */
  constructor(app) {
    this.app = app;
    this.objs = [];
    this.points = [];
    this.lines = null;
    this.distanceSW = false;
    // 返回计算结果
    this.jsonData = [];
    // 用于标注数字的div
    this.divInfo = [];

    this.infoBoxStyle = `.infoBox{
        position: absolute;
        width: 100px;
        height: 50px;
        background-color: rgba(0, 62, 176, 0.5);
        border-radius: 8px;
        border: 1px solid #003eb0;
        z-index: 9;
        font-size: 14px;
        color: #ffffff;
        margin-top: 40px;
        text-align: center;
        line-height: 25px;
    }`;
  }

  // 测量开关
  get enable() {
    return this._enable;
  }
  set enable(value) {
    this._enable = value;

    if (value === false) {
      this.points = [];
      for (let i = 0; i < this.objs.length; i++) {
        this.app.scene.remove(this.objs[i]);
      }
      this.objs = [];
      if (this.lines != null) {
        this.lines.remove();
      }
      //删掉信息标注框
      for (let i = 0; i < this.divInfo.length; i++) {
        this.divInfo[i].parentNode.removeChild(this.divInfo[i]);
        console.log('移除成功了吗', this.divInfo[i].parentNode);
      }
      this.divInfo = [];
      this.jsonData = [];

      this.removeEvents();
    } else {
      this.createStyle(); // 创建测量结果弹窗样式
      this.addEvents();
    }
  }
  /**
   * @description 返回长度和对应线段的中心点坐标
   * @returns   distance - 数字，距离长度。
   *  @returns   数组，线段的中心点坐标
   */
  result() {
    const Ha = [];
    const Hb = [];
    const Hc = [];
    const Hd = [];
    const He = [];
    const pos = [];
    const totals = [];
    for (let i = 0; i < this.points.length - 1; i++) {
      Ha[i] = Math.abs(this.points[i][0] - this.points[i + 1][0]);
      Hb[i] = Math.abs(this.points[i][2] - this.points[i + 1][2]);
      Hd[i] = Math.abs(this.points[i][1] - this.points[i + 1][1]);
      Hc[i] = Math.sqrt(Ha[i] * Ha[i] + Hb[i] * Hb[i]);
      He[i] = Math.sqrt(Hc[i] * Hc[i] + Hd[i] * Hd[i]);
      pos[i] = [
        this.points[i][0] - (this.points[i][0] - this.points[i + 1][0]) * 0.5,
        this.points[i][1] - (this.points[i][1] - this.points[i + 1][1]) * 0.5,
        this.points[i][2] - (this.points[i][2] - this.points[i + 1][2]) * 0.5
      ];
      const jsonData = {
        distance: He[i],
        position: pos[i]
      };
      totals.push(jsonData);
    }
    this._enable = false;
    return totals;
  }
  /**
   * @description 添加标识点
   * @param {Array} point -数组，标识点的坐标。
   */
  addPoint(point) {
    if (!this.enable) return;
    const temp = new Mesh(
      new CylinderGeometry(0.5, 0.5, 2, 6),
      new MeshBasicMaterial({ color: 0xff0000 })
    );
    temp.position.set(point[0], point[1], point[2]);
    this.app.scene.add(temp);
    this.objs.push(temp);
    this.points.push(point);

    if (this.lines != null) this.lines.remove();

    const options = {
      color: 0xff0000,
      high: 0.5,
      tension: 0,
      position: [this.points],
      closed: false
    };
    this.lines = new DrawPathHelp(this.app, options);
  }

  handleMouseup({ position }) {
    this.addPoint(position);
  }

  handleKeyDown(e) {
    if (e.event.key === 'Escape' || e.event.keyCode === 27) {
      this.jsonData = this.result(); // 双击鼠标左键结束，输出计算结果
      for (let i = 0; i < this.jsonData.length; i++) {
        // 创建标注信息框
        this.divInfo[i] = document.createElement('div');
        this.divInfo[i].className = 'infoBox';
        this.divInfo[i].innerHTML = '线段' + i + this.jsonData[i].distance.toFixed(2); // 标注信息
        document.body.appendChild(this.divInfo[i]);
      }
    }
  }

  // 创建样式
  createStyle() {
    //获取样式文件
    let styleElement = document.getElementById('style_surveyLengthTool');

    if (!styleElement) {
      //新增样式文件
      styleElement = document.createElement('style');
      styleElement.type = 'text/css';
      styleElement.id = 'style_surveyLengthTool';
      document.getElementsByTagName('head')[0].appendChild(styleElement);
      //插入文档流
      styleElement.appendChild(document.createTextNode(this.infoBoxStyle));
    }
  }

  // 更新弹窗面板位置
  update() {
    if (this.jsonData.length > 0) {
      for (let i = 0; i < this.jsonData.length; i++) {
        const vector = MathTool.mapped3to2(this.app, this.jsonData[i].position);
        this.divInfo[i].style.bottom = vector.y + 'px';
        this.divInfo[i].style.left = vector.x - 50 + 'px';
      }
    }
  }

  // 注册事件
  addEvents() {
    // 暂存两个方法，才能正常移除
    this.handleMouseupFunction = this.handleMouseup.bind(this);
    this.handleKeyDownFunction = this.handleKeyDown.bind(this);

    this.app.on('clickSelected', this.handleMouseupFunction);
    this.app.on('keyDown', this.handleKeyDownFunction);
    this.app.animationManager.regist('surveyLengthTool', this.update.bind(this));
  }

  // 移除事件
  removeEvents() {
    this.app.off('clickSelected', this.handleMouseupFunction);
    this.app.off('keyDown', this.handleKeyDownFunction);
    this.app.animationManager.unload('surveyLengthTool', this.update.bind(this));
  }
}

export default SurveyLengthTool;
