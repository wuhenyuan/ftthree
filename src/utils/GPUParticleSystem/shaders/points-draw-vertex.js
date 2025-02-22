export default `

#define LAMBERT
#define USE_SHADOWMAP
#define USE_UV



#include <common>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

//自定义
uniform sampler2D tPosition;
uniform sampler2D tVelocity;
uniform sampler2D tSpawn;
uniform sampler2D tDiffuse;
uniform vec2 uTime;
uniform vec3 worldOffset; 
varying vec4 vColor;
varying vec4 vSpawn; //存储粒子的生成信息，包括生命周期和状态
varying vec3 vViewPosition;
uniform float snowStrength;


// varying vec3 vNormal;

// https://github.com/glslify/glsl-easings/blob/master/exponential-in-out.glsl
// 实现指数缓入缓出的插值，用于平滑过渡效果
float exponentialInOut(float t) {
    if( t == 0.0 || t == 1.0 ) {
        return t;
    }

    float t20 = 20.0 * t;

    if( t < 0.5 ) {
        return 0.5 * pow( 2.0, t20 - 10.0 );
    }

    return -0.5 * pow( 2.0, 10.0 - t20 ) + 1.0;
}




void main() {
    // 通过将 gl_VertexID 转换为浮动的 vec2 生成随机值
    float randValue = fract(sin(float(gl_VertexID) * 12.9898 + 78.233) * 43758.5453);
    if (randValue > snowStrength) {
         gl_Position = vec4(0.0,-1000000.0, 0.0 , 1.0); // 将粒子丢到远处,裁剪掉
    }else if(snowStrength == 0.0){
        gl_Position = vec4(0.0,-1000000.0, 0.0,  1.0); 
    }else{
        #include <uv_vertex>
        #include <color_vertex>
        #include <morphcolor_vertex>

        vec4 posTemp = texture2D( tPosition, uv );
        vec4 velTemp = texture2D( tVelocity, uv );
        vec3 pos = posTemp.xyz;
        float posSize = posTemp.w;

        #include <beginnormal_vertex>
        // vec3 cameraPosition = worldOffset;
        
        #include <morphnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <defaultnormal_vertex>
        #include <normal_vertex>

        #include <begin_vertex>

        vec4 spawn = texture2D( tSpawn, uv );
        vSpawn = spawn;
        float age = spawn.x; //生命周期
        float maxAge = spawn.y;//最大生命周期
        float alive = spawn.z;//是否存活
        float index = spawn.w; 

        vec3 startColor = vec3( 1.0, 1.0, 1.0 );
        vec3 endColor = vec3(1.0);
        float normalisedAge = max( age / maxAge, 0.0 );
        vec3 color = mix( startColor, endColor, normalisedAge );

        vColor = vec4(
            color,
            1.0
            // alive * ( ( 1.0 - normalisedAge ) )
            // alive * ( normalisedAge >= 0.5 ? mix( 1.0, 0.0, ( normalisedAge - 0.5 ) * 10.0 ) : 1.0 )
        );

        transformed = pos.xyz + cameraPosition;
        #include <morphtarget_vertex>
        #include <skinning_vertex>
        #include <displacementmap_vertex>
        // #include <project_vertex>
        vec4 mvPosition = vec4( transformed, 1.0 );
        #ifdef USE_BATCHING
            mvPosition = batchingMatrix * mvPosition;
        #endif
        #ifdef USE_INSTANCING
            mvPosition = instanceMatrix * mvPosition;
        #endif
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;


        #include <logdepthbuf_vertex>
        #include <clipping_planes_vertex>


        // 通过调整比例和添加平滑，使粒子大小与深度的关系更平衡
        float sizeFactor = 1.0 / (-mvPosition.z + 1.0); // 增加常数避免除以0
        float adjustedSize = posSize * sizeFactor * 60.0; // 100.0 是一个新的比例因子，可以调整大小的灵敏度

        // 限制粒子大小的范围
        gl_PointSize = clamp(adjustedSize, 1.0, 20.0); // 设定最大最小值

        #include <worldpos_vertex>
        #include <envmap_vertex>
        #include <shadowmap_vertex>
        #include <fog_vertex>
    }

}


`;
