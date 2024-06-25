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
      enable: true,
      strength: 0.332,
      radius: 0.3,
      threshold: 0.2
    },
    edgeBlur: {
      enable: false,
      opacity: 1,
      resolution: 1024,
      scale: 0.01
    },
    dof: {
      enable: false,
      quality: 0.5, // 虚化强度
      focalDistance: 0.5, // 景深范围
      focusDistance: 0 // 孔径
    },
    ssr: {
      enable: false,
      opacity: 0.3,
      thickness: 0.1,
      maxDistance: 10
    },
    ssao: {
      enable: false,
      radius: 1,
      intensity: 1,
      samples: 1
    },
    lut: {
      enable: false,
      intensity: 1,
      type: 'Arabica 12',
      url: 'http://10.0.3.243:60034/version-test/assets/scene/lut'
    },
    colorCorrect: {
      enable: false,
      exposure: 0,
      brightness: -0.15,
      contrast: 0.2,
      saturation: 0.09,
      temperature: 0, // 色温
      tint: 0,
      hue: 0
    },
    smaa: {
      enable: true
    },
    fxaa: {
      enable: false,
      samples: 16,
      minEdgeThreshold: 0.1,
      maxEdgeThreshold: 1,
      subpixelQuality: 1
    },
    msaa: {
      enable: false,
      samples: 4
    },
    outline: {
      enable: false,
      strength: 10,
      pulsePeriod: 0,
      visColor: 0xff9600,
      hidColor: 0x2b0d00
    },
    flow: {
      enable: false,
      intensity: 1,
      color: 0x3e706a,
      position: [0, 0, 0],
      speed: 0.5,
      radius: 5000
    },
    sweepTop: {
      enable:false,
      color: 0x3e706a,
      speed:100,
      width:20
    }
  }
};

export default postprocessingParams;
