/*
 * @Author: error: error: git config user.name & please set dead value or install git && error: git config user.email & please set dead value or install git & please set dead value or install git
 * @Date: 2024-02-18 10:51:41
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-20 15:49:53
 * @FilePath: \ftthree\test\initScene1.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
// eslint-disable-next-line import/no-unresolved
import Stats from 'three/addons/libs/stats.module';
// eslint-disable-next-line import/no-unresolved
import App from '../src/App/App';
import config from './baseConfig';
import pointPng from '../src/assets/texture/point.png';

const container = document.querySelector('#app');
const stats = new Stats();
stats.domElement.style.position = 'absolute';
stats.domElement.style.top = '0px';
container.appendChild(stats.domElement);

const app = new App(container, config);

const update = () => {
  stats.update();
};
app.animationManager.regist(`111stats`, update);

console.log(app);

window.ftApp = app;

// const data = {
//   index: '粒子系统1',
//   common: {
//     useDepth: true,
//     layer: 0
//   },
//   basic: {
//     texture: pointPng,
//     maxCount: 2000,
//     lifetime: {
//       value: 100,
//       offset: 0
//     },
//     start: {
//       size: {
//         width: {
//           value: 2,
//           offset: 0
//         },
//         height: {
//           value: 2,
//           offset: 0
//         }
//       },
//       color: {
//         type: 'linear',
//         pure: '#f7a01e',
//         linear: {
//           // stops: [
//           // {
//           //   offset: 100,
//           //   color: '#ff8200'
//           // },
//           // {
//           //   color: '#f5d15c',
//           //   offset: 0
//           // }
//           // ],
//           colors: ['#ff8200', '#f5d15c'],
//           angle: 0,
//           opacity: 1
//         }
//       },
//       rotate: {
//         value: 0,
//         offset: 0
//       },
//       opacity: {
//         value: 0.5,
//         offset: 0.25
//       }
//     },
//     end: {
//       size: {
//         width: {
//           value: 0.4,
//           offset: 0
//         },
//         height: {
//           value: 0.4,
//           offset: 0
//         }
//       },
//       color: {
//         type: 'pure',
//         pure: '#f7a01e',
//         linear: {
//           stops: [
//             {
//               offset: 0,
//               color: '#f7a01e'
//             },
//             {
//               offset: 100,
//               color: '#ffdfc9'
//             }
//           ],
//           angle: 0,
//           opacity: 1
//         }
//       },
//       rotate: {
//         value: 0,
//         offset: 0
//       },
//       opacity: {
//         value: 0,
//         offset: 0.1
//       }
//     },
//     transform: {
//       translate: {
//         x: 200,
//         y: 0,
//         z: 0
//       },
//       rotation: {
//         x: 0,
//         y: 0,
//         z: 0
//       },
//       scale: {
//         x: 1,
//         y: 1,
//         z: 1
//       }
//     }
//   },
//   emit: {
//     rate: 20,
//     area: {
//       shape: '球形',
//       x: {
//         value: 10,
//         offset: 0
//       },
//       y: {
//         value: 10,
//         offset: 0
//       },
//       z: {
//         value: 10,
//         offset: 0
//       },
//       rotate: {
//         x: 0,
//         y: 0,
//         z: 0
//       }
//     },
//     // 初始速度
//     initVelocity: {
//       value: {
//         value: 20,
//         offset: 3
//       },
//       direction: {
//         x: {
//           value: -1,
//           offset: 0
//         },
//         y: {
//           value: 0,
//           offset: 0
//         },
//         z: {
//           value: 0,
//           offset: 0
//         }
//       }
//     },
//     // 加速度
//     constantAcceleration: {
//       value: {
//         value: 0,
//         offset: 0
//       },
//       direction: {
//         x: {
//           value: 0,
//           offset: 0
//         },
//         y: {
//           value: 0,
//           offset: 0
//         },
//         z: {
//           value: 0,
//           offset: 0
//         }
//       },
//       show: false
//     },
//     // 向心加速度
//     centripetalAcceleration: {
//       position: {
//         x: 0,
//         y: 80,
//         z: 0
//       },
//       value: {
//         value: 100,
//         offset: 0
//       },
//       show: false
//     }
//   }
// };

const data2 = {
  index: '粒子系统1',
  // useDepth: true,
  // layer: 0,
  texture: pointPng,
  maxCount: 2000,
  lifetime: {
    value: 30,
    offset: 0
  },
  width: {
    value: 20,
    offset: 0
  },
  height: {
    value: 20,
    offset: 0
  },
  // color: '#ff8200',

  color: {
    type: 'linear-gradient',
    angle: '0',
    colors: [
      {
        // color: '#ff8200',
        color: '#ffff00',
        per: 30.6
      },
      {
        // color: '#f5d15c',
        color: '#ffffff',
        per: 70
      }
    ]
  },
  rotate: {
    value: 0,
    offset: 0
  },
  opacity: {
    value: 0.2,
    offset: 0.25
  },
  endWidth: {
    value: 20,
    offset: 0
  },
  endHeight: {
    value: 20,
    offset: 0
  },
  endColor: '#f7a01e',
  endOpacity: {
    value: 0.25,
    offset: 0.05
  },
  endRotate: {
    value: 0,
    offset: 0
  },

  position: [0, 0, 0],
  rotation: [0, 0, 0],
  scale: [2, 2, 2],

  // emit
  rate: 10,
  area: {
    shape: 'spherical',
    x: {
      value: 30,
      offset: 0
    },
    y: {
      value: 30,
      offset: 0
    },
    z: {
      value: 30,
      offset: 0
    },
    rotate: {
      x: 60,
      y: 60,
      z: 0
    }
  },
  // 初始速度
  velocity: {
    value: {
      value: 10,
      offset: 0
    },
    direction: {
      x: {
        value: -1,
        offset: 0
      },
      y: {
        value: 0,
        offset: 0
      },
      z: {
        value: 0,
        offset: 0
      }
    }
  },
  // 加速度
  acceleration: {
    value: {
      value: 0,
      offset: 0
    },
    direction: {
      x: {
        value: 0,
        offset: 0
      },
      y: {
        value: 0,
        offset: 0
      },
      z: {
        value: 1,
        offset: 0
      }
    },
    show: true
  }
  // 向心加速度
  // centripetalAcceleration: {
  //   position: {
  //     x: 0,
  //     y: 80,
  //     z: 0
  //   },
  //   value: {
  //     value: 100,
  //     offset: 0
  //   },
  //   show: false
  // }
};

setTimeout(() => {
  app.create({
    ...data2,
    type: 'particle',
    // type: 'DirectionParticleEmitter',
    // type: 'model',
    name: data2.index,
    id: data2.index,
    visible: true
  });
}, 1000);
