<template><h1 id="glblayer" tabindex="-1"><a class="header-anchor" href="#glblayer" aria-hidden="true">#</a> glbLayer</h1>
<p><a name="GlbLayer"></a></p>
<h2 id="glblayer-1" tabindex="-1"><a class="header-anchor" href="#glblayer-1" aria-hidden="true">#</a> GlbLayer</h2>
<p><strong>Kind</strong>: global class</p>
<ul>
<li><a href="#GlbLayer">GlbLayer</a>
<ul>
<li><a href="#new_GlbLayer_new">new GlbLayer()</a></li>
<li><a href="#GlbLayer+addGltfModel">.addGltfModel(url, key, config, callback)</a></li>
</ul>
</li>
</ul>
<p><a name="new_GlbLayer_new"></a></p>
<h3 id="new-glblayer" tabindex="-1"><a class="header-anchor" href="#new-glblayer" aria-hidden="true">#</a> new GlbLayer()</h3>
<p>glb 模型图层</p>
<p><a name="GlbLayer+addGltfModel"></a></p>
<h3 id="glblayer-addgltfmodel-url-key-config-callback" tabindex="-1"><a class="header-anchor" href="#glblayer-addgltfmodel-url-key-config-callback" aria-hidden="true">#</a> glbLayer.addGltfModel(url, key, config, callback)</h3>
<p>加载 glb 或者是 gltf 格式的模型</p>
<p><strong>Kind</strong>: instance method of <a href="#GlbLayer"><code>GlbLayer</code></a></p>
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
<td>url</td>
<td><code>string</code></td>
<td>glb 地址</td>
</tr>
<tr>
<td>key</td>
<td><code>string</code></td>
<td>glb 图层名称</td>
</tr>
<tr>
<td>config</td>
<td><code>object</code></td>
<td>需要存储在 glb 的要素信息</td>
</tr>
<tr>
<td>callback</td>
<td><code>function</code></td>
<td>回调函数（返回模型以及模型动画）</td>
</tr>
</tbody>
</table>
<h2 id="运行示例" tabindex="-1"><a class="header-anchor" href="#运行示例" aria-hidden="true">#</a> <strong>运行示例</strong></h2>
<iframe
  :src="$withBase('/mapExamples/loadGlbModel.html')"
  width="100%"
  height="400"
  frameborder="0"
  scrolling="No"
  leftmargin="0"
  topmargin="0"
/>
<details class="custom-block details"><summary>代码示例</summary>
<div class="language-html ext-html line-numbers-mode"><pre v-pre class="language-html"><code>&lt;html lang=&quot;en&quot;&gt;
  &lt;head&gt;
    &lt;meta charset=&quot;UTF-8&quot; /&gt;
    &lt;meta name=&quot;viewport&quot; content=&quot;width=device-width, initial-scale=1.0&quot; /&gt;
    &lt;meta http-equiv=&quot;X-UA-Compatible&quot; content=&quot;ie=edge&quot; /&gt;
    &lt;title&gt;加载模型&lt;/title&gt;
    &lt;style&gt;
      * {
        margin: 0;
        padding: 0;
      }

      html,
      body {
        width: 100%;
        height: 100%;
      }

      #three-container {
        width: 100%;
        height: 100%;
        position: absolute;
        left: 0;
        top: 0;
      }
    &lt;/style&gt;
  &lt;/head&gt;

  &lt;body&gt;
    &lt;div id=&quot;three-container&quot;&gt;&lt;/div&gt;
    &lt;script src=&quot;../lib/ftthree.js&quot;&gt;&lt;/script&gt;
    &lt;script src=&quot;../lib/dat.gui.min.js&quot;&gt;&lt;/script&gt;
    &lt;script&gt;
      let container = document.getElementById('three-container');
      let viewer = new ftthree.Viewer(container, {
        center: [0, 0],
        height: 400
      });
      window.viewer = viewer;
      const skySphereBox = ftthree.SkyUtils.createSphereSkyBox(
        1000,
        'http://10.0.3.10/ftthree/image/skybox/night.jpg',
        0,
        Math.PI,
        '#ffffff'
      );
      skySphereBox.name = 'skybox';
      viewer.scene.add(skySphereBox);

      const glbLayer = new ftthree.GlbLayer();
      glbLayer.addGltfModel(
        'http://10.0.3.10/smart_city_traffic/mapSources/glb/szzz.glb',
        // 'http://10.0.3.10/hanlan_construction/glb/cesuo.glb',
        'museum',
        null,
        (model, animation) =&gt; {
          model.children.map(mesh =&gt; {
            mesh.position.set(0, 0, 0);
          });
          viewer.scene.add(model);
        }
      );
    &lt;/script&gt;
  &lt;/body&gt;
&lt;/html&gt;
</code></pre><div class="line-numbers" aria-hidden="true"><span class="line-number">1</span><br><span class="line-number">2</span><br><span class="line-number">3</span><br><span class="line-number">4</span><br><span class="line-number">5</span><br><span class="line-number">6</span><br><span class="line-number">7</span><br><span class="line-number">8</span><br><span class="line-number">9</span><br><span class="line-number">10</span><br><span class="line-number">11</span><br><span class="line-number">12</span><br><span class="line-number">13</span><br><span class="line-number">14</span><br><span class="line-number">15</span><br><span class="line-number">16</span><br><span class="line-number">17</span><br><span class="line-number">18</span><br><span class="line-number">19</span><br><span class="line-number">20</span><br><span class="line-number">21</span><br><span class="line-number">22</span><br><span class="line-number">23</span><br><span class="line-number">24</span><br><span class="line-number">25</span><br><span class="line-number">26</span><br><span class="line-number">27</span><br><span class="line-number">28</span><br><span class="line-number">29</span><br><span class="line-number">30</span><br><span class="line-number">31</span><br><span class="line-number">32</span><br><span class="line-number">33</span><br><span class="line-number">34</span><br><span class="line-number">35</span><br><span class="line-number">36</span><br><span class="line-number">37</span><br><span class="line-number">38</span><br><span class="line-number">39</span><br><span class="line-number">40</span><br><span class="line-number">41</span><br><span class="line-number">42</span><br><span class="line-number">43</span><br><span class="line-number">44</span><br><span class="line-number">45</span><br><span class="line-number">46</span><br><span class="line-number">47</span><br><span class="line-number">48</span><br><span class="line-number">49</span><br><span class="line-number">50</span><br><span class="line-number">51</span><br><span class="line-number">52</span><br><span class="line-number">53</span><br><span class="line-number">54</span><br><span class="line-number">55</span><br><span class="line-number">56</span><br><span class="line-number">57</span><br><span class="line-number">58</span><br><span class="line-number">59</span><br><span class="line-number">60</span><br><span class="line-number">61</span><br><span class="line-number">62</span><br><span class="line-number">63</span><br><span class="line-number">64</span><br><span class="line-number">65</span><br></div></div></details>
</template>
