<template><h1 id="热力图" tabindex="-1"><a class="header-anchor" href="#热力图" aria-hidden="true">#</a> 热力图</h1>
<p><a name="ftHeatMap"></a></p>
<h2 id="热力图-ftheatmap" tabindex="-1"><a class="header-anchor" href="#热力图-ftheatmap" aria-hidden="true">#</a> 热力图(ftHeatMap)</h2>
<ul>
<li><a href="#%E7%83%AD%E5%8A%9B%E5%9B%BE">热力图</a>
<ul>
<li><a href="#%E7%83%AD%E5%8A%9B%E5%9B%BEftheatmap">热力图(ftHeatMap)</a>
<ul>
<li><a href="#new-ftheatmapobj">new ftHeatMap(obj)</a></li>
</ul>
</li>
</ul>
</li>
</ul>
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
<td>参数。包括 geojson 点集、canvas 宽和高，维度、热力图参数、3d 热力图高度</td>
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
});
</code></pre><div class="line-numbers" aria-hidden="true"><span class="line-number">1</span><br><span class="line-number">2</span><br><span class="line-number">3</span><br><span class="line-number">4</span><br><span class="line-number">5</span><br><span class="line-number">6</span><br><span class="line-number">7</span><br><span class="line-number">8</span><br></div></div><p><strong>运行示例</strong></p>
<iframe
  :src="$withBase('/mapExamples/heatmap.html')"
  width="100%"
  height="400"
  frameborder="0"
  scrolling="No"
  leftmargin="0"
  topmargin="0"
/>
<details class="custom-block details"><summary>示例代码</summary>
<div class="language-html ext-html line-numbers-mode"><pre v-pre class="language-html"><code>&lt;html&gt;
  &lt;head&gt;
    &lt;meta charset=&quot;UTF-8&quot; /&gt;
    &lt;meta name=&quot;viewport&quot; content=&quot;width=device-width, initial-scale=1.0&quot; /&gt;
    &lt;meta http-equiv=&quot;X-UA-Compatible&quot; content=&quot;ie=edge&quot; /&gt;
    &lt;title&gt;热力图&lt;/title&gt;
  &lt;/head&gt;
  &lt;body&gt;
    &lt;div id=&quot;three-container&quot;&gt;&lt;/div&gt;
    &lt;script src=&quot;http://10.0.9.140:5500/build/ftthree.js&quot;&gt;&lt;/script&gt;
    &lt;script&gt;
      let container = document.getElementById('three-container');
      let viewer = new ftthree.Viewer(container, {
        center: [0, 0],
        height: 100,
        pitch: 0,
        bearing: 45
      });
      const features = [];
      for (i = 0; i &lt; 1500; i += 1) {
        features.push({
          coordinates: [Math.random() * 100, Math.random() * 100],
          properties: {
            value: Math.random() * 60
          }
        });
      }
      const heatmap = new ftthree.ftHeatMap({
        features,
        canvasWidth: container.clientWidth,
        canvasHeight: container.clientHeight,
        dimension: '3d',
        heatmapOption: null,
        meshHeight: 0.5,
        center: new ftthree.Vector3(100, 100, 0)
      });
      viewer.addEntity(heatmap);
    &lt;/script&gt;
    &lt;style&gt;
      #three-container {
        width: 100%;
        height: 400px;
      }
    &lt;/style&gt;
  &lt;/body&gt;
&lt;/html&gt;
</code></pre><div class="line-numbers" aria-hidden="true"><span class="line-number">1</span><br><span class="line-number">2</span><br><span class="line-number">3</span><br><span class="line-number">4</span><br><span class="line-number">5</span><br><span class="line-number">6</span><br><span class="line-number">7</span><br><span class="line-number">8</span><br><span class="line-number">9</span><br><span class="line-number">10</span><br><span class="line-number">11</span><br><span class="line-number">12</span><br><span class="line-number">13</span><br><span class="line-number">14</span><br><span class="line-number">15</span><br><span class="line-number">16</span><br><span class="line-number">17</span><br><span class="line-number">18</span><br><span class="line-number">19</span><br><span class="line-number">20</span><br><span class="line-number">21</span><br><span class="line-number">22</span><br><span class="line-number">23</span><br><span class="line-number">24</span><br><span class="line-number">25</span><br><span class="line-number">26</span><br><span class="line-number">27</span><br><span class="line-number">28</span><br><span class="line-number">29</span><br><span class="line-number">30</span><br><span class="line-number">31</span><br><span class="line-number">32</span><br><span class="line-number">33</span><br><span class="line-number">34</span><br><span class="line-number">35</span><br><span class="line-number">36</span><br><span class="line-number">37</span><br><span class="line-number">38</span><br><span class="line-number">39</span><br><span class="line-number">40</span><br><span class="line-number">41</span><br><span class="line-number">42</span><br><span class="line-number">43</span><br><span class="line-number">44</span><br><span class="line-number">45</span><br><span class="line-number">46</span><br></div></div></details>
</template>
