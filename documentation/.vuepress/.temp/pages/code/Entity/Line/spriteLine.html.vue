<template><h1 id="精灵图飞线" tabindex="-1"><a class="header-anchor" href="#精灵图飞线" aria-hidden="true">#</a> 精灵图飞线</h1>
<p><a name="SpriteLine"></a></p>
<h2 id="精灵图飞线-spriteline" tabindex="-1"><a class="header-anchor" href="#精灵图飞线-spriteline" aria-hidden="true">#</a> 精灵图飞线(SpriteLine)</h2>
<p><strong>Kind</strong>: global class</p>
<ul>
<li><a href="#%E7%B2%BE%E7%81%B5%E5%9B%BE%E9%A3%9E%E7%BA%BF">精灵图飞线</a>
<ul>
<li><a href="#%E7%B2%BE%E7%81%B5%E5%9B%BE%E9%A3%9E%E7%BA%BFspriteline">精灵图飞线(SpriteLine)</a>
<ul>
<li><a href="#new-spritelineoptions">new SpriteLine(options)</a></li>
<li><a href="#spritelinegetlinemateriallinewidth-map--material">spriteLine.getLineMaterial(lineWidth, map) ⇒ <code>material</code></a></li>
<li><a href="#spritelinecreatelinegeometrypath--geometry">spriteLine.createLineGeometry(path) ⇒ <code>geometry</code></a></li>
</ul>
</li>
</ul>
</li>
</ul>
<p><a name="new_SpriteLine_new"></a></p>
<h3 id="new-spriteline-options" tabindex="-1"><a class="header-anchor" href="#new-spriteline-options" aria-hidden="true">#</a> new SpriteLine(options)</h3>
<p>精灵图飞线</p>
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
<td><code>*</code></td>
<td>参数</td>
</tr>
</tbody>
</table>
<p><a name="SpriteLine+getLineMaterial"></a></p>
<h3 id="spriteline-getlinematerial-linewidth-map-⇒-material" tabindex="-1"><a class="header-anchor" href="#spriteline-getlinematerial-linewidth-map-⇒-material" aria-hidden="true">#</a> spriteLine.getLineMaterial(lineWidth, map) ⇒ <code>material</code></h3>
<p>获取线的材质</p>
<p><strong>Kind</strong>: instance method of <a href="#SpriteLine"><code>SpriteLine</code></a><br>
<strong>Returns</strong>: <code>material</code> - 材质</p>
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
<td>lineWidth</td>
<td><code>*</code></td>
<td>线宽</td>
</tr>
<tr>
<td>map</td>
<td><code>*</code></td>
<td>纹理图路径</td>
</tr>
</tbody>
</table>
<p><a name="SpriteLine+createLineGeometry"></a></p>
<h3 id="spriteline-createlinegeometry-path-⇒-geometry" tabindex="-1"><a class="header-anchor" href="#spriteline-createlinegeometry-path-⇒-geometry" aria-hidden="true">#</a> spriteLine.createLineGeometry(path) ⇒ <code>geometry</code></h3>
<ul>
<li><strong>Kind</strong>: instance method of <a href="#SpriteLine"><code>SpriteLine</code></a><br>
<strong>Returns</strong>: <code>geometry</code> - 线几何</li>
</ul>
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
<td>path</td>
<td><code>*</code></td>
<td>飞线路径</td>
</tr>
</tbody>
</table>
<hr>
<p><strong>运行示例</strong></p>
<!-- ::: details 运行效果 -->
<iframe
  :src="$withBase('/mapExamples/spriteLine.html')"
  width="100%"
  height="500px"
  frameborder="0"
  scrolling="No"
  leftmargin="0"
  topmargin="0"
/>
<!-- ::: -->
<details class="custom-block details"><summary>示例代码</summary>
<div class="language-html ext-html line-numbers-mode"><pre v-pre class="language-html"><code>&lt;html&gt;
  &lt;head&gt;
    &lt;meta charset=&quot;UTF-8&quot; /&gt;
    &lt;meta name=&quot;viewport&quot; content=&quot;width=device-width, initial-scale=1.0&quot; /&gt;
    &lt;meta http-equiv=&quot;X-UA-Compatible&quot; content=&quot;ie=edge&quot; /&gt;
    &lt;title&gt;贴图飞线&lt;/title&gt;
  &lt;/head&gt;
  &lt;body&gt;
    &lt;div id=&quot;three-container&quot;&gt;&lt;/div&gt;
    &lt;script src=&quot;http://10.0.9.140:5500/build/ftthree.js&quot;&gt;&lt;/script&gt;
    &lt;script src=&quot;http://10.0.9.140:5500/build/dat.gui.min.js&quot;&gt;&lt;/script&gt;
    &lt;script&gt;
      const gui = new dat.GUI();
      let container = document.getElementById('three-container');
      let viewer = new ftthree.Viewer(container, {
        center: [0, 0],
        height: 100,
        pitch: 0,
        bearing: 45
      });
      const data1 = [-101.744384, 39.32155, 0, 101, 39.330048, 0];
      let spriteLine = new ftthree.SpriteLine({
        canvas: container,
        lineWidth: 5,
        map: 'http://10.0.3.10/three_simple_studio/assets/images/road.png',
        // color: '#9999FF',
        path: data1,
        speed: 0.2
      });
      console.log(spriteLine);
      viewer.addEntity(spriteLine);

      gui
        .add(
          {
            速度: 0.05
          },
          '速度',
          0,
          5
        )
        .onChange(function (value) {
          //设置速度
          spriteLine.speed = value;
        });

      gui
        .add(
          {
            透明度: 1.0
          },
          '透明度',
          0,
          1
        )
        .onChange(function (value) {
          //设置透明度
          spriteLine.entities[0].material.transparent = true;
          spriteLine.entities[0].material.uniforms.opacity.value = value;
        });
    &lt;/script&gt;
    &lt;style&gt;
      #three-container {
        width: 100%;
        height: 400px;
      }
    &lt;/style&gt;
  &lt;/body&gt;
&lt;/html&gt;
</code></pre><div class="line-numbers" aria-hidden="true"><span class="line-number">1</span><br><span class="line-number">2</span><br><span class="line-number">3</span><br><span class="line-number">4</span><br><span class="line-number">5</span><br><span class="line-number">6</span><br><span class="line-number">7</span><br><span class="line-number">8</span><br><span class="line-number">9</span><br><span class="line-number">10</span><br><span class="line-number">11</span><br><span class="line-number">12</span><br><span class="line-number">13</span><br><span class="line-number">14</span><br><span class="line-number">15</span><br><span class="line-number">16</span><br><span class="line-number">17</span><br><span class="line-number">18</span><br><span class="line-number">19</span><br><span class="line-number">20</span><br><span class="line-number">21</span><br><span class="line-number">22</span><br><span class="line-number">23</span><br><span class="line-number">24</span><br><span class="line-number">25</span><br><span class="line-number">26</span><br><span class="line-number">27</span><br><span class="line-number">28</span><br><span class="line-number">29</span><br><span class="line-number">30</span><br><span class="line-number">31</span><br><span class="line-number">32</span><br><span class="line-number">33</span><br><span class="line-number">34</span><br><span class="line-number">35</span><br><span class="line-number">36</span><br><span class="line-number">37</span><br><span class="line-number">38</span><br><span class="line-number">39</span><br><span class="line-number">40</span><br><span class="line-number">41</span><br><span class="line-number">42</span><br><span class="line-number">43</span><br><span class="line-number">44</span><br><span class="line-number">45</span><br><span class="line-number">46</span><br><span class="line-number">47</span><br><span class="line-number">48</span><br><span class="line-number">49</span><br><span class="line-number">50</span><br><span class="line-number">51</span><br><span class="line-number">52</span><br><span class="line-number">53</span><br><span class="line-number">54</span><br><span class="line-number">55</span><br><span class="line-number">56</span><br><span class="line-number">57</span><br><span class="line-number">58</span><br><span class="line-number">59</span><br><span class="line-number">60</span><br><span class="line-number">61</span><br><span class="line-number">62</span><br><span class="line-number">63</span><br><span class="line-number">64</span><br><span class="line-number">65</span><br><span class="line-number">66</span><br><span class="line-number">67</span><br><span class="line-number">68</span><br><span class="line-number">69</span><br></div></div></details>
</template>
