import { Mesh, CylinderGeometry, MeshBasicMaterial } from 'three';
import DrawPathHelp from './drawPathHelp';

class SurveyLengthTool {
  /**
   * @description 多点距离测量
   * @param {Viewer} viewer - 场景类
   */
  constructor(viewer) {
    // const scope = this;
    let objs = [];
    let points = [];
    let lines = null;
    let distanceSW = false;

    /**
     * @description 测量开关
     * @param {string} Boolean - 布尔值
     */
    SurveyLengthTool.enabled = Boolean => {
      distanceSW = Boolean;
      if (Boolean === false) {
        points = [];
        for (let i = 0; i < objs.length; i++) {
          viewer.scene.remove(objs[i]);
        }
        objs = [];
        if (lines != null) {
          lines.remove();
        }
      }
    };

    /**
     * @description 添加标识点
     * @param {Array} point -数组，标识点的坐标。
     */
    // eslint-disable-next-line consistent-return
    SurveyLengthTool.addPoint = point => {
      if (distanceSW === false) {
        return false;
      }
      const temp = new Mesh(
        new CylinderGeometry(0.5, 0.5, 2, 6),
        // new CylinderGeometry(10, 10, 2, 6),
        new MeshBasicMaterial({ color: 0xff0000 })
      );
      temp.position.set(point[0], point[1], point[2]);
      viewer.scene.add(temp);
      objs.push(temp);
      points.push(point);

      if (lines != null) {
        lines.remove();
      }

      const options = {
        color: 0xff0000,
        high: 0.5,
        tension: 0,
        position: [points],
        closed: false
      };
      lines = new DrawPathHelp(viewer, options);
    };

    /**
     * @description 返回长度和对应线段的中心点坐标
     * @returns   distance - 数字，距离长度。
     *  @returns   数组，线段的中心点坐标
     */
    SurveyLengthTool.result = () => {
      const Ha = [];
      const Hb = [];
      const Hc = [];
      const Hd = [];
      const He = [];
      const pos = [];
      const totals = [];
      for (let i = 0; i < points.length - 1; i++) {
        Ha[i] = Math.abs(points[i][0] - points[i + 1][0]);
        Hb[i] = Math.abs(points[i][2] - points[i + 1][2]);
        Hd[i] = Math.abs(points[i][1] - points[i + 1][1]);
        Hc[i] = Math.sqrt(Ha[i] * Ha[i] + Hb[i] * Hb[i]);
        He[i] = Math.sqrt(Hc[i] * Hc[i] + Hd[i] * Hd[i]);
        pos[i] = [
          points[i][0] - (points[i][0] - points[i + 1][0]) * 0.5,
          points[i][1] - (points[i][1] - points[i + 1][1]) * 0.5,
          points[i][2] - (points[i][2] - points[i + 1][2]) * 0.5
        ];
        const jsonData = {
          distance: He[i],
          position: pos[i]
        };
        totals.push(jsonData);
      }
      distanceSW = false;
      return totals;
    };
  }
}

export default SurveyLengthTool;
