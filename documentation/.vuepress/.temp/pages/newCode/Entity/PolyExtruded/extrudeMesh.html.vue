<template><h1 id="extrudemesh" tabindex="-1"><a class="header-anchor" href="#extrudemesh" aria-hidden="true">#</a> extrudeMesh</h1>
<p><a name="ExtrudeMesh"></a></p>
<h2 id="extrudemesh-1" tabindex="-1"><a class="header-anchor" href="#extrudemesh-1" aria-hidden="true">#</a> ExtrudeMesh</h2>
<p><strong>Kind</strong>: global class<br>
<strong>Version</strong>: 1.0.0<br>
<a name="new_ExtrudeMesh_new"></a></p>
<h3 id="new-extrudemesh-options" tabindex="-1"><a class="header-anchor" href="#new-extrudemesh-options" aria-hidden="true">#</a> new ExtrudeMesh(options)</h3>
<p>生成拉伸体</p>
<p><strong>Returns</strong>: <code>Entity</code> - 根据 vector3 点数组生成拉伸体</p>
<table>
<thead>
<tr>
<th>Param</th>
<th>Type</th>
<th>Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>options</td>
<td><code>object</code></td>
<td>传入参数</td>
</tr>
</tbody>
</table>
<p><strong>Example</strong></p>
<div class="language-javascript ext-js line-numbers-mode"><pre v-pre class="language-javascript"><code>ExtrudeMesh({
  ShapePoint,
  position,
  color,
  height,
  holepaths
});
</code></pre><div class="line-numbers" aria-hidden="true"><span class="line-number">1</span><br><span class="line-number">2</span><br><span class="line-number">3</span><br><span class="line-number">4</span><br><span class="line-number">5</span><br><span class="line-number">6</span><br><span class="line-number">7</span><br></div></div></template>
