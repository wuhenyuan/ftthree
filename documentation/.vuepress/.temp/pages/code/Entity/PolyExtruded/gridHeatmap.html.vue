<template><h1 id="网格热力-gridheatmap" tabindex="-1"><a class="header-anchor" href="#网格热力-gridheatmap" aria-hidden="true">#</a> 网格热力 (gridHeatmap)</h1>
<p><a name="GridHeatMap"></a></p>
<h2 id="网格热力-gridheatmap-1" tabindex="-1"><a class="header-anchor" href="#网格热力-gridheatmap-1" aria-hidden="true">#</a> 网格热力 (gridHeatmap)</h2>
<p><strong>Kind</strong>: global class<br>
<strong>Version</strong>: 1.0.0</p>
<ul>
<li><a href="#%E7%BD%91%E6%A0%BC%E7%83%AD%E5%8A%9B-gridheatmap">网格热力 (gridHeatmap)</a>
<ul>
<li><a href="#%E7%BD%91%E6%A0%BC%E7%83%AD%E5%8A%9B-gridheatmap-1">网格热力 (gridHeatmap)</a>
<ul>
<li><a href="#new-gridheatmapobj">new GridHeatMap(obj)</a></li>
<li><a href="#gridheatmapupdategridgrid-data-gradient-isanimation-animationtime-callback">GridHeatMap.updateGrid(grid, data, gradient, isAnimation, animationTime, callback)</a></li>
</ul>
</li>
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
<p><strong>运行示例</strong></p>
<iframe
  :src="$withBase('/mapExamples/gridHeatMap.html')"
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
    &lt;title&gt;网格热力&lt;/title&gt;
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
      window.viewer = viewer;
      const features = [];
      for (let i = 0; i &lt; 100; i += 1) {
        for (let j = 0; j &lt; 100; j++) {
          features.push({
            coordinates: [i * 2, j * 2],
            properties: {
              value: ((i + j) * Math.random()) / 20
            }
          });
        }
      }
      const gridheatmap = new ftthree.GridHeatMap({
        data: features,
        space: 10
      });

      viewer.addEntity(gridheatmap);

      setTimeout(() =&gt; {
        const features1 = [];
        for (let i = 0; i &lt; 100; i += 1) {
          for (let j = 0; j &lt; 100; j++) {
            features1.push({
              coordinates: [i * 2, j * 2],
              properties: {
                value: ((i + j) * Math.random()) / 20
              }
            });
          }
        }
        ftthree.GridHeatMap.updateGrid({
          gridheatmap: gridheatmap,
          data: features1,
          isAnimation: true,
          space: 10,
          callback: () =&gt; {
            console.log('完成渲染');
          }
        });
      }, 3000);
    &lt;/script&gt;
    &lt;style&gt;
      #three-container {
        width: 100%;
        height: 400px;
      }
    &lt;/style&gt;
  &lt;/body&gt;
&lt;/html&gt;
</code></pre><div class="line-numbers" aria-hidden="true"><span class="line-number">1</span><br><span class="line-number">2</span><br><span class="line-number">3</span><br><span class="line-number">4</span><br><span class="line-number">5</span><br><span class="line-number">6</span><br><span class="line-number">7</span><br><span class="line-number">8</span><br><span class="line-number">9</span><br><span class="line-number">10</span><br><span class="line-number">11</span><br><span class="line-number">12</span><br><span class="line-number">13</span><br><span class="line-number">14</span><br><span class="line-number">15</span><br><span class="line-number">16</span><br><span class="line-number">17</span><br><span class="line-number">18</span><br><span class="line-number">19</span><br><span class="line-number">20</span><br><span class="line-number">21</span><br><span class="line-number">22</span><br><span class="line-number">23</span><br><span class="line-number">24</span><br><span class="line-number">25</span><br><span class="line-number">26</span><br><span class="line-number">27</span><br><span class="line-number">28</span><br><span class="line-number">29</span><br><span class="line-number">30</span><br><span class="line-number">31</span><br><span class="line-number">32</span><br><span class="line-number">33</span><br><span class="line-number">34</span><br><span class="line-number">35</span><br><span class="line-number">36</span><br><span class="line-number">37</span><br><span class="line-number">38</span><br><span class="line-number">39</span><br><span class="line-number">40</span><br><span class="line-number">41</span><br><span class="line-number">42</span><br><span class="line-number">43</span><br><span class="line-number">44</span><br><span class="line-number">45</span><br><span class="line-number">46</span><br><span class="line-number">47</span><br><span class="line-number">48</span><br><span class="line-number">49</span><br><span class="line-number">50</span><br><span class="line-number">51</span><br><span class="line-number">52</span><br><span class="line-number">53</span><br><span class="line-number">54</span><br><span class="line-number">55</span><br><span class="line-number">56</span><br><span class="line-number">57</span><br><span class="line-number">58</span><br><span class="line-number">59</span><br><span class="line-number">60</span><br><span class="line-number">61</span><br><span class="line-number">62</span><br><span class="line-number">63</span><br><span class="line-number">64</span><br><span class="line-number">65</span><br><span class="line-number">66</span><br><span class="line-number">67</span><br><span class="line-number">68</span><br></div></div></details>
</template>
