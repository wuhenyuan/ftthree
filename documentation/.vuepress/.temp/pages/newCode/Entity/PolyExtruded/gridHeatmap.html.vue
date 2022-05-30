<template><h1 id="gridheatmap" tabindex="-1"><a class="header-anchor" href="#gridheatmap" aria-hidden="true">#</a> gridHeatmap</h1>
<p><a name="GridHeatMap"></a></p>
<h2 id="gridheatmap-1" tabindex="-1"><a class="header-anchor" href="#gridheatmap-1" aria-hidden="true">#</a> GridHeatMap</h2>
<p><strong>Kind</strong>: global class<br>
<strong>Version</strong>: 1.0.0</p>
<ul>
<li><a href="#GridHeatMap">GridHeatMap</a>
<ul>
<li><a href="#new_GridHeatMap_new">new GridHeatMap(obj)</a></li>
<li><a href="#GridHeatMap.updateGrid">.updateGrid(grid, data, gradient, isAnimation, animationTime, callback)</a></li>
</ul>
</li>
</ul>
<p><a name="new_GridHeatMap_new"></a></p>
<h3 id="new-gridheatmap-obj" tabindex="-1"><a class="header-anchor" href="#new-gridheatmap-obj" aria-hidden="true">#</a> new GridHeatMap(obj)</h3>
<p>生成网格热力图</p>
<p><strong>Returns</strong>: <code>Group</code> - 根据参数返回网格热力图</p>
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
<td>需要绘制的数据,GeoJSON 点数组</td>
</tr>
</tbody>
</table>
<p><strong>Example</strong></p>
<div class="language-javascript ext-js line-numbers-mode"><pre v-pre class="language-javascript"><code>GridHeatMap({
  data: [
    {
      geometry: {
        coordinates: [112, 23]
      },
      properties: {
        value: 'value'
      }
    }
  ],
  gradient: {
    '.1': '#00008B',
    '.25': '#00FF00',
    '.5': '#00FF00',
    '.55': '#FFFF33',
    // '.75': '#FF6600',
    '.8': '#FF3333'
  },
  space: 10
});
</code></pre><div class="line-numbers" aria-hidden="true"><span class="line-number">1</span><br><span class="line-number">2</span><br><span class="line-number">3</span><br><span class="line-number">4</span><br><span class="line-number">5</span><br><span class="line-number">6</span><br><span class="line-number">7</span><br><span class="line-number">8</span><br><span class="line-number">9</span><br><span class="line-number">10</span><br><span class="line-number">11</span><br><span class="line-number">12</span><br><span class="line-number">13</span><br><span class="line-number">14</span><br><span class="line-number">15</span><br><span class="line-number">16</span><br><span class="line-number">17</span><br><span class="line-number">18</span><br><span class="line-number">19</span><br><span class="line-number">20</span><br><span class="line-number">21</span><br></div></div><p><a name="GridHeatMap.updateGrid"></a></p>
<h3 id="gridheatmap-updategrid-grid-data-gradient-isanimation-animationtime-callback" tabindex="-1"><a class="header-anchor" href="#gridheatmap-updategrid-grid-data-gradient-isanimation-animationtime-callback" aria-hidden="true">#</a> GridHeatMap.updateGrid(grid, data, gradient, isAnimation, animationTime, callback)</h3>
<p>更新网格。如果需要动态变化，需要调用 TWEEN 库</p>
<p><strong>Kind</strong>: static method of <a href="#GridHeatMap"><code>GridHeatMap</code></a></p>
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
<td>grid</td>
<td><code>Group</code></td>
<td>需要更新的网格</td>
</tr>
<tr>
<td>data</td>
<td><code>Array</code></td>
<td>用来更新网格的数据,需要与创建时的数据除了数值 value 之外其他相同</td>
</tr>
<tr>
<td>gradient</td>
<td><code>object</code></td>
<td>颜色分层对象,默认使用内置的分层</td>
</tr>
<tr>
<td>isAnimation</td>
<td><code>boolean</code></td>
<td>是否动态变化，默认为否</td>
</tr>
<tr>
<td>animationTime</td>
<td><code>number</code></td>
<td>动态变化时间 默认为 1000 毫秒</td>
</tr>
<tr>
<td>callback</td>
<td><code>function</code></td>
<td>回调函数，完成修改后调用</td>
</tr>
</tbody>
</table>
</template>
