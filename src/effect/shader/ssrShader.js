const ssrFragment = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tDiffuse;
uniform sampler2D tDepth;
uniform sampler2D tNormal;
uniform sampler2D tMetalness;
uniform float cameraNear;
uniform float cameraFar;
uniform mat4 cameraProjectionMatrix;
uniform mat4 cameraInverseProjectionMatrix;
uniform float maxDistance;
uniform float thickness;
uniform float opacity;
uniform float resolutionScale;

float pointToLineDistance(vec3 x0, vec3 x1, vec3 x2) {
  return length(cross(x0 - x1, x0 - x2)) / length(x2 - x1);
}

float pointPlaneDistance(vec3 point, vec3 planePoint, vec3 planeNormal) {
  float a = planeNormal.x, b = planeNormal.y, c = planeNormal.z;
  float x0 = point.x, y0 = point.y, z0 = point.z;
  float x = planePoint.x, y = planePoint.y, z = planePoint.z;
  float d = -(a * x + b * y + c * z);
  float distance = (a * x0 + b * y0 + c * z0 + d) / sqrt(a * a + b * b + c * c);
  return distance;
}

float getViewZ(vec2 uv) {
  float orthDepth = texture2D(tDepth, uv).r;
  return orthographicDepthToViewZ(orthDepth, cameraNear, cameraFar);

}

// float getDepth(const in float depth){
//   return viewZToPerspectiveDepth(depth, cameraNear, cameraFar);
// }

float getDepth(vec2 uv) {
  // return unpackRGBAToDepth(texture2D(tDepth, uv));
  return texture2D(tDepth, uv).r;
}

float getViewZ(const in float depth){
  return perspectiveDepthToViewZ(depth, cameraNear, cameraFar);
}

vec3 getViewPosition(const in vec2 uv, const in float depth, const in float clipW){
  vec4 clipPosition = vec4((vec3(uv,depth) - .5) * 2., 1.);
  clipPosition *= clipW;
  return (cameraInverseProjectionMatrix * clipPosition).xyz;
}

vec3 getViewNormal(const in vec2 uv){
    return unpackRGBToNormal(texture2D(tNormal, uv).xyz);
}

vec2 viewPositionToXY(vec3 viewPosition){
    vec2 xy;
    vec4 clip = cameraProjectionMatrix * vec4(viewPosition, 1);
    xy = clip.xy;
    float clipW = clip.w;
    xy /= clipW;
    xy = (xy + 1.) / 2.;
    xy *= resolution;
    return xy;
}

void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {

  // outputColor = texture2D(tMetalness, uv);
  // return;

  vec4 normalValue = vec4(unpackRGBToNormal(texture2D(tNormal, uv).xyz), 1.0);
  float snowRatio = normalValue.g - normalValue.r - normalValue.b;
  if (snowRatio < 0.0) {
    snowRatio = 0.0;
  }
  // normalValue = cameraInverseProjectionMatrix * normalValue;
  // outputColor = normalValue;
  // return;

  float metalness = texture2D(tMetalness, uv).r;
  // if (metalness == 0.) {
  //   outputColor = inputColor;
  //   return;
  // }

  // 更新ssr判断方式, 判断法线颜色是不是 0x7777ff
  if (length(normalValue.xyz) >= 1.03) {
    outputColor = inputColor;
    return;
  }

  vec4 reflectColor;
  float depthValue = getDepth(uv);
  float viewZ = getViewZ(depthValue);
//  float viewZ = getDepth(uv);
//  float depthValue = viewZToPerspectiveDepth(viewZ, cameraNear, cameraFar);
    // float viewZ = getViewZ(uv);
    // float depthValue = getDepth(viewZ);
    if(-viewZ >= cameraFar) {
    outputColor = inputColor;
    return;
  }

  float clipW = cameraProjectionMatrix[2][3] * viewZ + cameraProjectionMatrix[3][3];
  vec3 viewPosition = getViewPosition(vUv, depthValue, clipW);

  vec2 d0 = gl_FragCoord.xy;
  vec2 d1;

  vec3 viewNormal = getViewNormal(vUv);

#ifdef PERSPECTIVE_CAMERA
  vec3 viewIncidentDir = normalize(viewPosition);
  vec3 viewReflectDir = reflect(viewIncidentDir, viewNormal);
#else
  vec3 viewIncidentDir = vec3(0, 0, -1);
  vec3 viewReflectDir = reflect(viewIncidentDir, viewNormal);
#endif

  float maxReflectRayLen = maxDistance / dot(-viewIncidentDir, viewNormal);

  vec3 d1viewPosition = viewPosition + viewReflectDir * maxReflectRayLen;

#ifdef PERSPECTIVE_CAMERA
  if(d1viewPosition.z > -cameraNear){
    float t = (-cameraNear-viewPosition.z) / viewReflectDir.z;
    d1viewPosition = viewPosition + viewReflectDir * t;
  }
#endif

  d1 = viewPositionToXY(d1viewPosition);

  float totalLen = length(d1 - d0);
  float xLen = d1.x - d0.x;
  float yLen = d1.y - d0.y;
  float totalStep = max(abs(xLen), abs(yLen));
  float xSpan = xLen / totalStep;
  float ySpan = yLen / totalStep;

  for(float i = 0.0; i < float(768); i++){
    if(i >= totalStep) {
      break;
    }
    vec2 xy = vec2(d0.x + i * xSpan, d0.y + i * ySpan);
    if(xy.x < 0. || xy.x > resolution.x || xy.y < 0. || xy.y > resolution.y) {
      break;
    }
    float s = length(xy - d0) / totalLen;
    vec2 uv = xy / resolution;
    float d = getDepth(uv);
    float vZ = getViewZ(d);
    // float vZ = getViewZ(uv);
    // float d = getDepth(vZ);
    if(-vZ >= cameraFar) {
      continue;
    }
    float cW = cameraProjectionMatrix[2][3] * vZ + cameraProjectionMatrix[3][3];
    vec3 vP = getViewPosition(uv, d, cW);

#ifdef PERSPECTIVE_CAMERA
    float recipVPZ = 1. / viewPosition.z;
    float viewReflectRayZ = 1. / (recipVPZ + s * (1. / d1viewPosition.z - recipVPZ));
#else
    float viewReflectRayZ = viewPosition.z + s * (d1viewPosition.z - viewPosition.z);
#endif

    if(viewReflectRayZ <= vZ) {

      bool hit;

      float away=pointToLineDistance(vP, viewPosition, d1viewPosition);

      float minThickness;
      vec2 xyNeighbor = xy;
      xyNeighbor.x += 1.;
      vec2 uvNeighbor = xyNeighbor / resolution;
      vec3 vPNeighbor = getViewPosition(uvNeighbor, d, cW);
      minThickness = vPNeighbor.x - vP.x;
      minThickness *= 3.;
      float tk = max(minThickness, thickness);

      hit = away <= tk;

      if(hit) {
        vec3 vN = getViewNormal(uv);

        if(dot(viewReflectDir,vN) >= 0.) {
          continue;
        }

        float distance = pointPlaneDistance(vP, viewPosition, viewNormal);

        if(distance > maxDistance) {
          break;
        }

        float op = opacity;


        float ratio = 1.0 - (distance / maxDistance);
        float attenuation = ratio * ratio;
        op = opacity * attenuation;



        float fresnelCoe = (dot(viewIncidentDir, viewReflectDir) + 1.) / 2.;
\t\t\t\top *= fresnelCoe;

        reflectColor = texture2D(tDiffuse, uv);
        reflectColor.a = op;
        break;
      }
    }
  }

  outputColor = mix(inputColor, reflectColor, reflectColor.a);
  // outputColor = mix(outputColor, vec4(1.0, 1.0, 1.0, 1.0), snowRatio);

}

`;

export default ssrFragment;
