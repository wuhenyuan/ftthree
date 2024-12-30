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
import config from './config/cloudConfig';

const container = document.querySelector('#app');

const app = new App(container, config);

app.camera.position = [-258.2257243844586, 13.288449495856343, -188.80735357003095];
app.camera.target = [-116.25941671237582, 3.5025813888236044e-15, -57.13561777530809];
window.ftApp = app;
