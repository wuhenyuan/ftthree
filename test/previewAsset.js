import App from '../src/app/App';

const postprocessingParams = {
    postEffect: {
      // If enable post effects.
      enable: true, // Configuration about bloom post effect
      bloom: {
        // If enable bloom
        enable: false, // Intensity of bloom
        strength: 10,
        radius: 0.5,
        threshold: 0.3
      }, // Configuration about screen space ambient occulusion
      globalBloom: {
        enable: false,
        strength: 0.332,
        radius: 0.3,
        threshold: 0.2
      },
      ssr: {
        enable: false,
        position: [1, 1, 1],
        radius: 10,
        distance: 0,
        thickness: 0
      },
      ssao: {
        enable: false,
        radius: 1,
       intensity:100
      },
      dof: {
        enable: false,
        focus: 10,
        aperture: 10,
        maxBlur: 10
      },
      lut: {
        enable: false,
        intensity: 1,
        type: 'Arabica 12',
        url: 'http://10.0.3.243:60034/version-test/assets/scene/lut'
      },
      gamma: {
        enable: false
      },
      distort: {
        enable: false,
        intensity: 1
      },
      colorCorrect: {
        enable: false
      },
      edgeBlur: {
        enable: false,
        intensity: 10,
        radius: 10
      },
      smaa: {
        enable: false
      },
      fxaa: {
        enable: true,
        samples: 16,
        minEdgeThreshold: 0.1,
        maxEdgeThreshold: 1,
        subpixelQuality:1
      },
      msaa: {
        enable: false,
        samples: 8
      },
      outline: {
        enable: false,
        strength: 10,
        pulsePeriod: 0,
        visColor: 0xff9600,
        hidColor: 0x2b0d00
      }
    }
  };
  
  
  // 默认的环境设置(主要用于资产预览)
  const defaultEnvSetting = {
    environment: {
      background: {
        type: 'skyBox',
        value: 'http://10.0.3.243:60034/version-test/assets/scene/skyBox/lightsky.jpg'
      },
      envMap: {
        type:'neutral',
        path: '',
      },
      lights: [
        {
          type: 'ambientLight',
          intensity: 1.0,
          name: '主光源',
          color: 'rgba(255,255,255,1)',
          visible: false
        }
      ],
      postprocessing: postprocessingParams
    }
  }

// 资产预览
const container = document.querySelector('#app');
const app = new App(container, defaultEnvSetting);

const modelData = 
{
    url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/27/SM_honglvdeng_19.glb',
    renderOrder: 1,
    castShadow: false,
    receiveShadow: false,
    visible: true,
    type: 'model',
    name: '公交车1',
    id: 0,
    complete: (res) => {
        res.adjustCameraByBoundingBox();
    }
}
app.create(modelData);