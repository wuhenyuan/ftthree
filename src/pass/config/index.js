/** 调整过的默认效果参数 */
const DefaultAOParameters = {
  radius: 0.29,
  distanceExponent: 2.41,
  thickness: 10,
  distanceFallOff: 1,
  scale: 1.58,
  samples: 16,
  screenSpaceRadius: true
};
/** 调整过的默认效果参数 */
const DefaultPDParameters = {
  lumaPhi: 10.41,
  depthPhi: 6.24,
  normalPhi: 5.01,
  radius: 0,
  radiusExponent: 4,
  rings: 1,
  samples: 16
};

// eslint-disable-next-line import/prefer-default-export
export const GtaoDefaultParameters = {
  DefaultAOParameters,
  DefaultPDParameters
};
