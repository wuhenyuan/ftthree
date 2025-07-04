export default `

#define USE_UV

varying vec3 vViewPosition;

uniform sampler2D tPosition;
uniform sampler2D tVelocity;
uniform sampler2D tSpawn;
attribute vec2 particleUV;
varying vec4 vSpawn;
uniform vec3 worldOffset; 
uniform float rainStrength;

#include <common>
// #include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

vec3 applyBillboard(vec3 particlePosition, vec3 position, mat4 viewMatrix) {
    // 摄像机方向
    vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 camUp    = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);

    // 基于摄像机的方向偏移，构建面朝摄像机的矩形
    vec3 offset = position.x * camRight + position.y * camUp;

    return particlePosition + offset;
}



vec3 applyBillboardY(vec3 particlePosition, vec3 position, mat4 viewMatrix) {
    // 提取摄像机方向向量
    vec3 camForward = vec3(-viewMatrix[0][2], -viewMatrix[1][2], -viewMatrix[2][2]);
    vec3 camRight = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0])); // 只保留XZ分量
    vec3 camUp = vec3(0.0, 1.0, 0.0); // 保持Y轴不变

    // 构建 offset
    vec3 offset = position.x * camRight + position.y * camUp;

    return particlePosition + offset;
}

vec3 applyVelocityAlignedBillboard(vec3 particlePosition, vec3 position, vec3 velocity) {
    vec3 forward = normalize(velocity); // 雨滴下落方向
    vec3 up = vec3(0.0, 1.0, 0.0); // 世界 up

    // 确保 up 和 forward 不平行
    if (abs(dot(forward, up)) > 0.999) {
        up = vec3(1.0, 0.0, 0.0); // 使用备用方向
    }

    vec3 right = normalize(cross(up, forward));
    vec3 alignedUp = normalize(cross(forward, right));

    // 注意这里的映射是：
    // - position.y 沿着 velocity（就是雨滴长边）
    // - position.x 沿着横向
    vec3 offset = position.x * right + position.y * forward;

    return particlePosition + offset;
}



void main() {
    #include <uv_vertex>
    #include <color_vertex>
    // #include <morphinstance_vertex>
    #include <morphcolor_vertex>
    // #include <batching_vertex>

    #if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
        #include <beginnormal_vertex>
        #include <morphnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <defaultnormal_vertex>
    #endif

    #include <begin_vertex>

    vec3 particlePosition = texture2D(tPosition, particleUV).xyz;
    vec4 particleSpawn = texture2D(tSpawn, particleUV);
    vSpawn = particleSpawn;

    float age = particleSpawn.x;
    float maxAge = particleSpawn.y;
    float alive = particleSpawn.z;
    float index = particleSpawn.w;
    float normalisedAge = age / maxAge;

    vec3 centerPosition = transformed + particlePosition;

    #include <morphtarget_vertex>
    #include <skinning_vertex>

    vec3 billboarded = transformed;
    #ifdef USE_INSTANCING
        // billboarded = applyBillboard(particlePosition, position, viewMatrix);
    // billboarded = applyBillboardY(particlePosition, position, viewMatrix);

    vec3 velocity = texture2D(tVelocity, particleUV).xyz;
    billboarded = applyVelocityAlignedBillboard(particlePosition, position, velocity);
    // billboarded = applyBillboardY(particlePosition, position, viewMatrix);
     billboarded += cameraPosition;

    #endif

    vec4 mvPosition = vec4(billboarded, 1.0);

    #ifdef USE_BATCHING
        mvPosition = batchingMatrix * mvPosition;
    #endif
    #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
    #endif

    float distanceToCamera = length(mvPosition.xyz - cameraPosition);
    if (distanceToCamera < 20.0) {
        // mvPosition.xyz = 0vec3(0.0, -99999.0, 0.0);
        gl_Position = vec4(0.0); // 设置 w=0，自动被裁剪
        return;
    }

    mvPosition = modelViewMatrix * mvPosition;
    gl_Position = projectionMatrix * mvPosition;

    #include <logdepthbuf_vertex>
    #include <clipping_planes_vertex>
    #include <worldpos_vertex>
    #include <envmap_vertex>
    #include <fog_vertex>
}`;
