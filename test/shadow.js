/*
 * @Author: error: error: git config user.name & please set dead value or install git && error: git config user.email & please set dead value or install git & please set dead value or install git
 * @Date: 2024-02-18 10:51:41
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-20 15:49:53
 * @FilePath: \ftthree\test\initScene1.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
// eslint-disable-next-line import/no-unresolved
import App from '../src/app/App';
import config from './config/gtaoTestConfig';

const container = document.querySelector('#app');

const app = new App(container, config);



// app.create({
//   id: '柱状热力图',
//   type: 'barHeatMap',
//   index: '柱状热力图',
//   name: '柱状热力图',
//   title: '柱状热力图',
//   valueMax: 150, // 数据最大值上限
//   valueMin: 10, // 数据最小值下限
//   columnGap: 10, // 柱体间隙（单位：米）
//   columnWidth: 10, // 柱体宽度（单位：米）
//   colorMax: '#FFFF00', // 最大值颜色（HEX 颜色值）
//   colorMin: '#FF2626', // 最小值颜色（HEX 颜色值）
//   alpha: 1, // 透明度，0：完全透明；1：完全不透明
//   columnType: 'cube', // 柱体外观类别，cube：方柱；cylinder：圆柱
//   columnMinHeight: 10, // 柱体最小高度（单位：米）
//   columnMaxHeight: 100, // 柱体最大高度（单位：米）
//   points: [
//     { id: '1', position: [0, 0], label: '标题', value: 40 },
//     { id: '2', position: [20, 0], label: '标题', value: 50 },
//     { id: '3', position: [40, 0], label: '标题', value: 10 },
//     { id: '4', position: [60, 0], label: '标题', value: 33 },
//     { id: '5', position: [80, 0], label: '标题', value: 14 },
//     { id: '6', position: [100, 0], label: '标题', value: 69 },
//     { id: '7', position: [0, 20], label: '标题', value: 37 },
//     { id: '8', position: [20, 20], label: '标题', value: 64 },
//     { id: '9', position: [40, 20], label: '标题', value: 35 },
//     { id: '9', position: [60, 20], label: '标题', value: 35 },
//     { id: '10', position: [80, 20], label: '标题', value: 112 },
//     { id: '11', position: [100, 20], label: '标题', value: 96 },
//     { id: '12', position: [0, 40], label: '标题', value: 132 },
//     { id: '13', position: [20, 40], label: '标题', value: 97 },
//     { id: '14', position: [40, 40], label: '标题', value: 99 },
//     { id: '15', position: [60, 40], label: '标题', value: 85 },
//     { id: '16', position: [80, 40], label: '标题', value: 127 },
//     { id: '17', position: [100, 40], label: '标题', value: 82 },
//     { id: '18', position: [0, 60], label: '标题', value: 136 },
//     { id: '19', position: [20, 60], label: '标题', value: 106 },
//     { id: '20', position: [40, 60], label: '标题', value: 160 },
//     { id: '21', position: [60, 60], label: '标题', value: 112 },
//     { id: '22', position: [80, 60], label: '标题', value: 133 },
//     { id: '23', position: [100, 60], label: '标题', value: 123 }
//     // { id: '24', position: [4600, 0], label: '标题', value: 170 },
//     // { id: '25', position: [4800, 0], label: '标题', value: 147 },
//     // { id: '26', position: [5000, 0], label: '标题', value: 149 },
//     // { id: '27', position: [5200, 0], label: '标题', value: 122 },
//     // { id: '28', position: [5400, 0], label: '标题', value: 194 },
//     // { id: '29', position: [5600, 0], label: '标题', value: 147 },
//     // { id: '30', position: [5800, 0], label: '标题', value: 174 }
//   ],
//   visible: true
// });

window.ftApp = app;
