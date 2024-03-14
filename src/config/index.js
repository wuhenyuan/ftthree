const postprocessingParams = {
  postEffect: {
    // If enable post effects.
    enable: true, // Configuration about bloom post effect
    bloom: {
      // If enable bloom
      enable: false, // Intensity of bloom
      strength: 0.14,
      radius: 0.4,
      threshold: 0.7
    }, // Configuration about screen space ambient occulusion
    globalBloom: {
        enable: true,
        strength: 10,
        radius: 0.85,
        threshold: 0.4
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
      minDistance: 1,
      maxDistance: 10
    },
    dof: {
      enable: false,
      focus: 10,
      aperture: 10,
      maxBlur: 10
    },
    lut: {
      enable: false,
      intensity: 10,
      type: '',
      url: ''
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
      enable: false
    },
    msaa: {
      enable: false,
      samples: 4
    },
    outline: {
      enable: false,
      strength: 0.3,
      edgeGlow: 0.1,
      edgeThickness: 0.2,
      pulsePeriod: 0,
      visColor: 0xff9600,
      hidColor: 0x2b0d00
    }
  }
};

export default postprocessingParams;
