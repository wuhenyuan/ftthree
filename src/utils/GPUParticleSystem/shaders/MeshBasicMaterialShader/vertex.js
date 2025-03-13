export default `
#define USE_UV


varying vec3 vViewPosition;

uniform sampler2D tPosition;
uniform sampler2D tVelocity;
uniform sampler2D tSpawn;
attribute vec2 particleUV;
varying vec4 vSpawn;
uniform vec3 worldOffset; 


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


float angle(float x, float y){
	return atan(y, x);
}


vec2 getFoot(vec2 camera, vec2 normal, vec2 pos) {
    vec2 delta = camera - normal;   // 计算相对位移
    vec2 offset = pos - normal;    // 计算目标点到 normal 的位移
    float distanceLen = length(offset);  // 距离计算

    // 使用 atan2 替代 atan，直接处理正负坐标差值，避免额外分支
    float a = atan(delta.y, delta.x);

    // 利用符号函数代替条件判断，减少分支逻辑
    float angleOffset = 0.785 * sign(offset.x); // ±45度调整
    a += angleOffset;

    // 计算最终偏移位置
    vec2 result;
    result.x = cos(a) * distanceLen;
    result.y = sin(a) * distanceLen;

    return result + normal;  // 加回 normal 偏移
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

    vec3 particlePosition = texture2D( tPosition, particleUV ).xyz;
    vec4 particleSpawn = texture2D( tSpawn, particleUV );

    vSpawn = particleSpawn;


    
    //todo 后续扩展
    float age = particleSpawn.x;
    float maxAge = particleSpawn.y;
    float alive = particleSpawn.z;
    float index = particleSpawn.w;
    float normalisedAge = age / maxAge;
    float invertedNormalisedAge = 1.0 - normalisedAge;



    //y朝向相机（性能消耗较大暂不考虑)
	// vec2 foot = getFoot(vec2(cameraPosition.x, cameraPosition.z), vec2(normal.x, normal.z), vec2(position.x, position.z));
    // transformed = vec3(foot.x, position.y, foot.y);

    transformed = vec3( transformed + particlePosition );

   

	#include <morphtarget_vertex>
	#include <skinning_vertex>
	// #include <project_vertex>
    vec4 mvPosition = vec4( transformed, 1.0 );
    #ifdef USE_BATCHING
		mvPosition = batchingMatrix * mvPosition;
	#endif
	#ifdef USE_INSTANCING
		mvPosition = instanceMatrix * mvPosition;
        mvPosition.xyz += cameraPosition;
    
	#endif
    
    float distanceToCamera = length(mvPosition.xyz - cameraPosition);

    if (distanceToCamera < 8.0) {
        mvPosition.xyz = vec3(.0, -9999.0, .0);
    }

	mvPosition = modelViewMatrix * mvPosition ;
	gl_Position = projectionMatrix * mvPosition;


	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}
    `;
