<template><h1 id="ftheatmap" tabindex="-1"><a class="header-anchor" href="#ftheatmap" aria-hidden="true">#</a> ftHeatmap</h1>
<p><a name="ftHeatMap"></a></p>
<h2 id="ftheatmap-1" tabindex="-1"><a class="header-anchor" href="#ftheatmap-1" aria-hidden="true">#</a> ftHeatMap</h2>
<p><strong>Kind</strong>: global class<br>
<strong>Version</strong>: 1.0.0<br>
<a name="new_ftHeatMap_new"></a></p>
<h3 id="new-ftheatmap-obj" tabindex="-1"><a class="header-anchor" href="#new-ftheatmap-obj" aria-hidden="true">#</a> new ftHeatMap(obj)</h3>
<p>生成热力图</p>
<p><strong>Returns</strong>: <code>Mesh</code> - 根据参数返回热力图</p>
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
<td>obj</td>
<td><code>object</code></td>
<td>参数。包括geojson点集、canvas宽和高，维度、热力图参数、3d热力图高度</td>
</tr>
</tbody>
</table>
<p><strong>Example</strong></p>
<div class="language-javascript ext-js line-numbers-mode"><pre v-pre class="language-javascript"><code>ftHeatMap({
      features,
      canvasWidth,
      canvasHeight,
      dimension,
      heatmapOption,
      meshHeight
    })
</code></pre><div class="line-numbers" aria-hidden="true"><span class="line-number">1</span><br><span class="line-number">2</span><br><span class="line-number">3</span><br><span class="line-number">4</span><br><span class="line-number">5</span><br><span class="line-number">6</span><br><span class="line-number">7</span><br><span class="line-number">8</span><br></div></div></template>
