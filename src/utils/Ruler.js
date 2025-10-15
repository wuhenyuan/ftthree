/* eslint-disable no-inner-declarations */
import { Vector3 } from 'three';
import ObjectUtils from './ObjectUtils';

const rulerMask = document.createElement('div');
rulerMask.className = 'popup mask';
rulerMask.style.width = `100%`;
rulerMask.style.heigth = `100%`;
rulerMask.style.display = 'none';
rulerMask.id = 'rulerMask';
rulerMask.innerHTML = ` 
<input type="text" class="positiveInt" id="rulerDiv" maxlength="6" autocomplete="off" 
style="position: fixed; width: 50px; padding: 2px;box-sizing: border-box;display:
 inline-block; text-align: center"/>`;
setTimeout(() => {
  document.body.appendChild(rulerMask);
}, 500);

/**
 * @param element
 */
function createCanvas(element) {
  const cvs = document.createElement('canvas');
  cvs.style.position = 'absolute';
  cvs.style.left = '0';
  cvs.style.top = '0';
  // cvs.style.zIndex = '-5';
  element.appendChild(cvs);
  cvs.className = 'ruler_canvas';
  return cvs;
}

export default class Ruler {
  constructor(options) {
    const scope = this;
    if (!options.element) return;
    scope.element = options.element;
    scope.canvas = createCanvas(scope.element);

    scope.target = options.target;
    scope.camera = options.camera;
    scope.domRect = options.domRect;

    scope.txtWidth = 60;
    scope.txtHeight = 20;

    scope.offsetX = scope.domRect.left; // 364
    scope.offsetY = scope.domRect.top;
    scope.balls = []; // 文本坐标信息

    scope.rulerData = [];

    scope.boundOnDblclickHandler = scope.onDblclick.bind(scope);

    scope.element.addEventListener('dblclick', scope.boundOnDblclickHandler);
  }

  dispose() {
    if (this.canvas.parentElement)
      this.canvas.parentElement.removeChild(this.canvas);
    this.element.removeEventListener('dblclick', this.boundOnDblclickHandler);

    if (rulerMask && rulerMask.parentElement) rulerMask.parentElement.removeChild(rulerMask);
  }

  update(cacheable) {
    const scope = this;
    const { canvas } = this;
    scope.offsetX = scope.domRect.left;

    // scope.radio = renderer.getPixelRatio();
    scope.radio = 1.0;
    // 更新画布大小
    canvas.width = scope.element.firstChild.width * scope.radio;
    canvas.height = scope.element.firstChild.height * scope.radio;
    // canvas.style.left = this.domrect.left + 'px';
    // canvas.style.top = this.domrect.top + 'px';
    canvas.style.width = `${scope.element.firstChild.width}px`;
    canvas.style.height = `${scope.element.firstChild.height}px`;
    this.context = canvas.getContext('2d');
    this.context.clearRect(0, 0, canvas.width, canvas.height);

    if (!scope.target || !scope.target.parent.getRulerData) return;

    scope.rulerData = cacheable ? scope.rulerData : scope.target.parent.getRulerData();

    scope.balls = []; // 初始化
    if (!scope.rulerData.length) {
      return;
    }
    for (let i = 0; i < scope.rulerData.length; i++) {
      this.updateRuler(scope.rulerData[i]); // 更新文本内容
    }

    Object.keys(scope.target.parent.objData.distance).forEach(el => {
      if (!scope.rulerData.find(el2 => el2.val === `${el}:`)) {
        scope.target.parent.objData.distance[el] = -1;
      }
    });
  }

  updateRuler(rulerData) {
    // return;
    const scope = this;
    const center = rulerData.center.clone();

    const screenCenter = ObjectUtils.utilsWorldToScreenPos(scope.camera, scope.domRect, center);
    let tangentialDir = rulerData.dir.clone();

    const screenOffsetPos = ObjectUtils.utilsWorldToScreenPos(
      scope.camera,
      scope.domRect,
      center.clone().add(tangentialDir.clone().multiplyScalar(1))
    );
    tangentialDir = screenOffsetPos.clone().sub(screenCenter).normalize();
    scope.rightDir = tangentialDir.clone();
    let d = new Vector3(1, 0, 0);
    if (Math.abs(tangentialDir.x) > Math.abs(tangentialDir.y)) {
      d = new Vector3(0, -1, 0);
    }
    tangentialDir.add(d).normalize();
    scope.tangentialDir2 = d;
    // console.log(tangentialDir);
    scope.tangentialDir = tangentialDir;

    const e0 = ObjectUtils.utilsWorldToScreenPos(scope.camera, scope.domRect, rulerData.points[0]);
    const e1 = ObjectUtils.utilsWorldToScreenPos(scope.camera, scope.domRect, rulerData.points[1]);
    // 屏幕距离
    const distance = e0.clone().distanceTo(e1);
    // 真实距离
    const worldDistance = rulerData.points[0].clone().distanceTo(rulerData.points[1]);

    const dir = screenCenter.clone().sub(e0).normalize();
    // var solution = utils_getSolution(tangentialDir, new THREE.Vector3(), new THREE.Vector3(1,0,0));
    // console.log(solution);
    // if((scope.txtWidth - distance) > 20) return;  // 太远显示过大就不绘制
    let dist;
    if (distance > scope.txtWidth) {
      dist = distance - scope.txtWidth;
    } else {
      dist = 1;
    }

    const s0 = e0.clone().add(dir.clone().multiplyScalar(dist / 2));
    const s1 = e1.clone().add(dir.clone().multiplyScalar(-dist / 2));
    const ctx = scope.context;
    // 清空变换
    ctx.restore();
    ctx.save();
    // 小于20不会显示但仍需计算距离
    // if (scope.txtWidth - distance < 0.1) {
      scope.drawLine(s0, e0, scope.tangentialDir, 6);
      scope.drawLine(s1, e1, scope.tangentialDir, 6);
      scope.drawLine(s0, e0, scope.tangentialDir2, 7);
      scope.drawLine(s1, e1, scope.tangentialDir2, 7);
      scope.drawText(
        worldDistance,
        s0.clone().add(s1).multiplyScalar(0.5),
        rulerData.val,
        rulerData.change
      );
    // }

    // eslint-disable-next-line no-param-reassign
    rulerData.distance = worldDistance;
    scope.saveMessage(rulerData);
  }

  drawLine(start, end, _tangentialDir, lineLength = 6.0) {
    const scope = this;
    // const { tangentialDir } = scope;
    const tangentialDir = _tangentialDir;
    if (Math.abs(tangentialDir.y) > 0.98) {
      tangentialDir.x = 0;
      if (tangentialDir.y < 0) tangentialDir.y = -1;
      else tangentialDir.y = 1;
    }

    const ctx = scope.context;
    const v = new Vector3(end.x - scope.offsetX, end.y);
    const tangentPoint0 = v.clone().add(tangentialDir.clone().multiplyScalar(lineLength));
    const tangentPoint1 = v.clone().add(tangentialDir.clone().negate().multiplyScalar(lineLength));
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#E9A600';
    ctx.shadowColor = '#E9A600';
    // 轻微模糊阴影
    ctx.shadowBlur = 0.5;
    ctx.beginPath();
    ctx.moveTo((start.x - scope.offsetX) * scope.radio, (start.y) * scope.radio);
    ctx.lineTo((end.x - scope.offsetX) * scope.radio, (end.y) * scope.radio);
    ctx.shadowBlur = 1.0;
    ctx.moveTo(tangentPoint0.x * scope.radio, tangentPoint0.y * scope.radio);
    ctx.lineTo(tangentPoint1.x * scope.radio, tangentPoint1.y * scope.radio);

    ctx.stroke();
  }

  drawText(distance, center, value, callBack) {
    const ctx = this.context;
    ctx.textAlign = 'center'; // 文本对齐方法
    ctx.textBaseline = 'middle'; // 文本垂直对齐方式，基线位置
    ctx.fillStyle = '#000000';
    ctx.font = `bold ${13}px Arial`;

    const val = value;

    const radian = Math.atan2(this.rightDir.y, this.rightDir.x) - Math.atan2(0, 1);

    let angle = (radian * 180) / Math.PI;
    if (Math.abs(angle) > 90) angle = -(180 - angle);
    if (val === 'U:' || val === 'D:') {
      angle = 90;
    }
    ctx.beginPath();
    ctx.translate((center.x - this.offsetX) * this.radio, (center.y) * this.radio);
    ctx.rotate((angle * this.radio * Math.PI) / 180);

    ctx.shadowBlur = 5;

    const _val = val + ObjectUtils.utilsToFixed(distance * 1000, 0);

    // 设置描边样式
    ctx.strokeStyle = '#ffffff'; // 描边颜色
    ctx.lineWidth = 2.5; // 描边宽度

    // 绘制描边文本
    ctx.strokeText(_val, 0, 0);

    // 绘制填充文本
    ctx.fillText(_val, 0, 0);

    this.balls.push({
      x: center.x,
      y: center.y,
      w: this.txtWidth,
      h: 15,
      r: (angle * this.radio * Math.PI) / 180,
      callBack,
      value: ObjectUtils.utilsToFixed(distance * 1000, 0)
    });
  }

  // 保存距离信息
  saveMessage(rulerData = {}) {
    const direction = rulerData.val;
    const { distance } = rulerData;
    if (!direction) return;
    const direction_ = direction.split(':')[0];
    this.target.parent.objData.distance[direction_] = ObjectUtils.utilsToFixed(distance * 1000, 0);
    this.target.parent.objData[direction_].object = rulerData.object;
    this.target.parent.objData[direction_].instanceMesh = rulerData.instanceMesh;
    this.target.parent.objData[direction_].instanceId = rulerData.instanceId;
  }

  // 双击输入弹窗
  onDblclick(ev, isTest) {
    const scope = this;
    if (!scope.target || scope.target.isRoomStruct || scope.target.isPolygonMesh) return false;
    const ctx = scope.context;
    const { balls } = scope;
    const x = (ev.clientX - this.offsetX) * this.radio;
    const y = (ev.clientY - this.offsetY) * this.radio;

    // 移除事件
    let rulerDiv = document.getElementById('rulerDiv');
    const newRulerDiv = rulerDiv.cloneNode(true);
    rulerDiv.parentNode.replaceChild(newRulerDiv, rulerDiv);
    rulerDiv = newRulerDiv;

    for (let i = 0; i < balls.length; i++) {
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.translate(balls[i].x, balls[i].y);
      ctx.rotate(balls[i].r);
      ctx.rect(-balls[i].w / 2, -balls[i].h / 2, balls[i].w, balls[i].h);
      ctx.strokeStyle = '#f0f';
      /**
       * ctx.isPointInPath()：判断点是否在上面路径的区域内。
       * ctx.isPointInStroke()：判断点是否在上面路径的边缘线上。
       * */
      if (ctx.isPointInPath(x, y)) {
        console.log('选中了');
        if (!isTest) {
          rulerMask.style.display = 'block';
          rulerDiv.value = balls[i].value;
          rulerDiv.setAttribute('oldValue', balls[i].value);
          const domWidth = rulerDiv.offsetWidth;
          const domHeight = rulerDiv.offsetHeight;
          // 在body下
          rulerDiv.style.left = `${balls[i].x + scope.offsetX - domWidth / 2}px`;
          rulerDiv.style.top = `${balls[i].y + scope.offsetY - domHeight / 2}px`;

          /**
           * @param event
           */
          // eslint-disable-next-line no-inner-declarations
          function keydownHandler(event) {
            if (event.keyCode === 13 || event.keyCode === 27) {
              event.preventDefault(); // 阻止默认行为
              rulerDiv.blur();
            }
          }

          // eslint-disable-next-line jsdoc/require-jsdoc
          function blurHandler() {
            document.getElementById('rulerMask').style.display = 'none';
            balls[i].callBack(rulerDiv.value, rulerDiv.getAttribute('oldValue'));
            // 更新值
            rulerDiv.setAttribute('oldValue', rulerDiv.value);
            // 更新矩阵和选中控件
            if (scope.target) {
              scope.target.updateMatrixWorld(true);
            }
          }

          /**
           * @param event
           */
          function keyupHandler(event) {
            const amountInput = this;
            // 响应鼠标事件，允许左右方向键移动
            if (event.keyCode === 37 || event.keyCode === 39) {
              return;
            }
            // 先把非数字的都替换掉，除了数字和.
            amountInput.value = amountInput.value
              // 允许第一个输入值为0
              // .replace(/^[0]/gi, "")
              .replace(/[^\d.]/g, '')
              // 只允许一个小数点
              .replace(/^\./g, '')
              .replace(/\.{2,}/g, '.')
              // 只能输入小数点后两位
              .replace('.', '$#$')
              .replace(/\./g, '')
              .replace('$#$', '.')
              .replace(/^(\\-)*(\d+)\.(\d\d).*$/, '$1$2.$3');
          }

          rulerDiv.addEventListener('keydown', keydownHandler);
          rulerDiv.addEventListener('blur', blurHandler);
          rulerDiv.addEventListener('keyup', keyupHandler);

          rulerDiv.focus();
          rulerDiv.select();
          return false;
        }
        return true;
      }
    }
    console.log('未选中');
    return false;
  }
}
