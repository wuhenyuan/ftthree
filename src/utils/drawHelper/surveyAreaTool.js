import {
  Mesh,
  CylinderGeometry,
  MeshBasicMaterial,
  Vector2,
  Shape,
  ExtrudeGeometry,
  MeshPhongMaterial,
  DoubleSide
} from 'three';
import DrawPathHelp from './drawPathHelp';

class SurveyAreaTool {
  /**
   * @description  不规则凸形面积测量，正射投影面积   Tips: 该测量结果为三维空间的正射面积，需要按比例尺换算成实际长度单位。
   * @param {Viewer} viewer - 场景类
   */
  constructor(viewer) {
    let objs = [];
    let points = [];
    let lines = null;
    let areas;
    let acreageSW = false;

    /**
     * @description  测量开关
     * @param {boolean} Boolean - 布尔值， true为开启，false为关闭
     */
    SurveyAreaTool.enabled = Boolean => {
      acreageSW = Boolean;
      if (Boolean === false) {
        points = [];
        for (let i = 0; i < objs.length; i++) {
          viewer.scene.remove(objs[i]);
        }
        objs = [];
        if (lines != null) {
          lines.remove();
        }
        areas.geometry.dispose();
        areas.material.dispose();
        viewer.scene.remove(areas);

        //删掉信息标注框
        for (let i = 0; i < divInfo.length; i++) {
          divInfo[i].parentNode.removeChild(divInfo[i]);
          console.log('移除成功了吗', divInfo[i].parentNode);
        }
        divInfo = [];
        jsonData = [];
      }
    };

    /**
     * @description  添加标识点
     * @param {Array} point -   数组，标识点的坐标。
     */
    // eslint-disable-next-line consistent-return
    SurveyAreaTool.addPoint = point => {
      if (acreageSW === false) {
        return false;
      }
      const temp = new Mesh(
        new CylinderGeometry(0.5, 0.5, 2, 6),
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
     * @description 返回面积和对应正射中心点的坐标
     */
    SurveyAreaTool.result = () => {
      SurveyAreaTool.addPoint([points[0][0], points[0][1], points[0][2]]);

      const pts = [];
      for (let i = 0; i < points.length; i++) {
        pts[i] = new Vector2(points[i][0], points[i][2]);
      }
      const shape = new Shape(pts);
      const extrudeSettings = {
        depth: 10,
        steps: 1,
        bevelEnabled: false
      };

      const geometry = new ExtrudeGeometry(shape, extrudeSettings);
      areas = new Mesh(
        geometry,
        new MeshPhongMaterial({
          color: 0xff0000,
          transparent: true,
          opacity: 0.3,
          side: DoubleSide
        })
      );
      areas.rotation.set(Math.PI * 0.5, 0, 0);
      areas.position.set(0, points[0][1] + 8, 0);
      areas.renderOrde = 101;
      viewer.scene.add(areas);

      let xx = 0;
      let yy = 0;
      let zz = 0;
      for (let i = 0; i < points.length - 1; i++) {
        xx += points[i][0];
        yy += points[i][1];
        zz += points[i][2];
      }
      const pos = [xx / points.length, yy / points.length, zz / points.length];

      let total = 0;

      const getA = (x, y) => {
        const Ha = Math.abs(x[0] - y[0]);
        const Hb = Math.abs(x[2] - y[2]);
        return Math.sqrt(Ha * Ha + Hb * Hb);
      };
      for (let i = 0; i < points.length - 1; i++) {
        const a = getA(pos, points[i]);
        const b = getA(pos, points[i + 1]);
        const c = getA(points[i], points[i + 1]);
        const s = (1 / 4) * Math.sqrt((a + b + c) * (a + b - c) * (a + c - b) * (b + c - a));
        total += s;
      }

      const totals = {
        area: total,
        position: pos
      };
      acreageSW = false;
      return totals;
    };
  }
}

export default SurveyAreaTool;
