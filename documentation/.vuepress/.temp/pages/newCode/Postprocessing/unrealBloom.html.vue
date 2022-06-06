<template><h1 id="unrealbloom" tabindex="-1"><a class="header-anchor" href="#unrealbloom" aria-hidden="true">#</a> unrealBloom</h1>
<h2 id="functions" tabindex="-1"><a class="header-anchor" href="#functions" aria-hidden="true">#</a> Functions</h2>
<dl>
<dt><a href="#createUnrealBloomPass">createUnrealBloomPass(canvas, options)</a></dt>
<dd><p>创建辉光通道</p>
</dd>
<dt><a href="#createShaderPass">createShaderPass(bloomComposer)</a></dt>
<dd><p>ShaderPass，自定义着色器pass</p>
</dd>
<dt><a href="#createSmaaPass">createSmaaPass(renderer, canvas)</a></dt>
<dd></dd>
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
<p><a name="createUnrealBloomPass"></a></p>
<h2 id="createunrealbloompass-canvas-options" tabindex="-1"><a class="header-anchor" href="#createunrealbloompass-canvas-options" aria-hidden="true">#</a> createUnrealBloomPass(canvas, options)</h2>
<p>创建辉光通道</p>
<p><strong>Kind</strong>: global function</p>
<table>
<thead>
<tr>
<th>Param</th>
</tr>
</thead>
<tbody>
<tr>
<td>canvas</td>
</tr>
<tr>
<td>options</td>
</tr>
</tbody>
</table>
<p><a name="createShaderPass"></a></p>
<h2 id="createshaderpass-bloomcomposer" tabindex="-1"><a class="header-anchor" href="#createshaderpass-bloomcomposer" aria-hidden="true">#</a> createShaderPass(bloomComposer)</h2>
<p>ShaderPass，自定义着色器pass</p>
<p><strong>Kind</strong>: global function</p>
<table>
<thead>
<tr>
<th>Param</th>
</tr>
</thead>
<tbody>
<tr>
<td>bloomComposer</td>
</tr>
</tbody>
</table>
<p><a name="createSmaaPass"></a></p>
<h2 id="createsmaapass-renderer-canvas" tabindex="-1"><a class="header-anchor" href="#createsmaapass-renderer-canvas" aria-hidden="true">#</a> createSmaaPass(renderer, canvas)</h2>
<p><strong>Kind</strong>: global function</p>
<table>
<thead>
<tr>
<th>Param</th>
</tr>
</thead>
<tbody>
<tr>
<td>renderer</td>
</tr>
<tr>
<td>canvas</td>
</tr>
</tbody>
</table>
<p><a name="darkenNonBloomed"></a></p>
<h2 id="darkennonbloomed-bloomlayer-materials" tabindex="-1"><a class="header-anchor" href="#darkennonbloomed-bloomlayer-materials" aria-hidden="true">#</a> darkenNonBloomed(bloomLayer, materials)</h2>
<p>存储当前网格对象材质</p>
<p><strong>Kind</strong>: global function</p>
<table>
<thead>
<tr>
<th>Param</th>
</tr>
</thead>
<tbody>
<tr>
<td>bloomLayer</td>
</tr>
<tr>
<td>materials</td>
</tr>
</tbody>
</table>
<p><a name="restoreMaterial"></a></p>
<h2 id="restorematerial-materials" tabindex="-1"><a class="header-anchor" href="#restorematerial-materials" aria-hidden="true">#</a> restoreMaterial(materials)</h2>
<p>恢复场景网格对象材质，材质颜色写入设置为true</p>
<p><strong>Kind</strong>: global function</p>
<table>
<thead>
<tr>
<th>Param</th>
</tr>
</thead>
<tbody>
<tr>
<td>materials</td>
</tr>
</tbody>
</table>
<p><a name="createBloomPass"></a></p>
<h2 id="createbloompass-sceneobj-options" tabindex="-1"><a class="header-anchor" href="#createbloompass-sceneobj-options" aria-hidden="true">#</a> createBloomPass(sceneObj, options)</h2>
<p>创建后处理辉光通道</p>
<p><strong>Kind</strong>: global function</p>
<table>
<thead>
<tr>
<th>Param</th>
</tr>
</thead>
<tbody>
<tr>
<td>sceneObj</td>
</tr>
<tr>
<td>options</td>
</tr>
</tbody>
</table>
<p><a name="createLayer"></a></p>
<h2 id="createlayer-num" tabindex="-1"><a class="header-anchor" href="#createlayer-num" aria-hidden="true">#</a> createLayer(num)</h2>
<p>创建图层，用于区分发光物体</p>
<p><strong>Kind</strong>: global function</p>
<table>
<thead>
<tr>
<th>Param</th>
</tr>
</thead>
<tbody>
<tr>
<td>num</td>
</tr>
</tbody>
</table>
</template>
