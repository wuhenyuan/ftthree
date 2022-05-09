---
title: unrealBloom
---

# unrealBloom

## Functions

<dl>
<dt><a href="#createUnrealBloomPass">createUnrealBloomPass(canvas, options)</a></dt>
<dd><p>创建辉光通道</p>
</dd>
<dt><a href="#createShaderPass">createShaderPass(bloomComposer)</a></dt>
<dd><p>ShaderPass，自定义着色器pass</p>
</dd>
<dt><a href="#createFxaaPass">createFxaaPass(renderer, canvas)</a></dt>
<dd><p>抗锯齿，fxaa、smaa、ssaa都可以抗锯齿，抗锯齿效果依次减弱</p>
</dd>
<dt><a href="#darkenNonBloomed">darkenNonBloomed(bloomLayer, materials)</a></dt>
<dd><p>存储当前网格对象材质</p>
</dd>
<dt><a href="#restoreMaterial">restoreMaterial(materials)</a></dt>
<dd><p>恢复场景网格对象材质，材质颜色写入设置为true</p>
</dd>
</dl>

<a name="createUnrealBloomPass"></a>

## createUnrealBloomPass(canvas, options)

创建辉光通道

**Kind**: global function

| Param   |
| ------- |
| canvas  |
| options |

<a name="createShaderPass"></a>

## createShaderPass(bloomComposer)

ShaderPass，自定义着色器 pass

**Kind**: global function

| Param         |
| ------------- |
| bloomComposer |

<a name="createFxaaPass"></a>

## createFxaaPass(renderer, canvas)

抗锯齿，fxaa、smaa、ssaa 都可以抗锯齿，抗锯齿效果依次减弱

**Kind**: global function

| Param    |
| -------- |
| renderer |
| canvas   |

<a name="darkenNonBloomed"></a>

## darkenNonBloomed(bloomLayer, materials)

存储当前网格对象材质

**Kind**: global function

| Param      |
| ---------- |
| bloomLayer |
| materials  |

<a name="restoreMaterial"></a>

## restoreMaterial(materials)

恢复场景网格对象材质，材质颜色写入设置为 true

**Kind**: global function

| Param     |
| --------- |
| materials |
