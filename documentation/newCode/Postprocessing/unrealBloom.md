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
<dt><a href="#darkenNonBloomed">darkenNonBloomed(bloomLayer, materials)</a></dt>
<dd><p>存储当前网格对象材质</p>
</dd>
<dt><a href="#restoreMaterial">restoreMaterial(materials)</a></dt>
<dd><p>恢复场景网格对象材质，材质颜色写入设置为true</p>
</dd>
<dt><a href="#createBloomPass">createBloomPass(sceneObj, options)</a></dt>
<dd><p>创建后处理辉光通道</p>
</dd>
<dt><a href="#createLayer">createLayer(num)</a></dt>
<dd><p>创建图层，用于区分发光物体</p>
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

<a name="createBloomPass"></a>

## createBloomPass(sceneObj, options)

创建后处理辉光通道

**Kind**: global function

| Param    |
| -------- |
| sceneObj |
| options  |

<a name="createLayer"></a>

## createLayer(num)

创建图层，用于区分发光物体

**Kind**: global function

| Param |
| ----- |
| num   |
