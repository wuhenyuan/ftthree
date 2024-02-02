import {
  BufferGeometry,
  PlaneBufferGeometry,
  Mesh,
  LineBasicMaterial,
  Vector3,
  CatmullRomCurve3,
  Line
} from 'three';

class DrawPathHelp {
  constructor(viewer, parameter) {
    console.log(1111213232132);
    const thisColor = parameter.color;
    const { high } = parameter;
    const { tension } = parameter;
    const scope = this;

    const basic = new Mesh(new PlaneBufferGeometry(0.001, 0.001));
    basic.visible = true;
    viewer.scene.add(basic);
    const material = new LineBasicMaterial({ color: thisColor });

    let positions = [];
    let line = [];
    let geometry = [];
    for (let i = 0; i < parameter.position.length; i++) {
      positions[i] = [];
      line[i] = [];
      geometry[i] = new BufferGeometry();
      for (let j = 0; j < parameter.position[i].length; j++) {
        positions[i].push(
          new Vector3(
            parameter.position[i][j][0],
            parameter.position[i][j][1],
            parameter.position[i][j][2]
          )
        );
      }

      for (let j = 0; j < parameter.position[i].length; j++) {
        const curve = new CatmullRomCurve3(positions[i]);
        curve.curveType = 'catmullrom';
        curve.closed = parameter.closed;
        curve.tension = tension;

        if (parameter.position[i].length > 1) {
          geometry[i] = new BufferGeometry().setFromPoints(
            curve.getPoints(positions[i].length * 10)
          );
          line[i] = new Line(geometry[i], material);
          line[i].position.y = high;
          basic.add(line[i]);
        }
      }
    }

    scope.enabled = Boolean => {
      basic.visible = false;
      viewer.scene.remove(basic);
      if (Boolean === true) {
        basic.visible = true;
        viewer.scene.add(basic);
      }
    };

    scope.remove = () => {
      for (let i = 0; i < line.length; i++) {
        geometry[i].dispose();
        basic.remove(line[i]);
      }
      viewer.scene.remove(basic);
      material.dispose();
      positions = [];
      line = [];
      geometry = [];
    };
  }
}

export default DrawPathHelp;
