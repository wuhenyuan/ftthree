<template><h1 id="图标类" tabindex="-1"><a class="header-anchor" href="#图标类" aria-hidden="true">#</a> 图标类</h1>
<p><a name="Marker"></a></p>
<h2 id="图标类-marker" tabindex="-1"><a class="header-anchor" href="#图标类-marker" aria-hidden="true">#</a> 图标类(Marker)</h2>
<p><strong>Kind</strong>: global class<br>
<strong>Version</strong>: 1.0.0<br>
<a name="new_Marker_new"></a></p>
<h3 id="new-marker" tabindex="-1"><a class="header-anchor" href="#new-marker" aria-hidden="true">#</a> new Marker()</h3>
<p>图标类</p>
<p><strong>Returns</strong>: <a href="#Marker"><code>Marker</code></a> - -返回图标对象</p>
<h2 id="运行示例" tabindex="-1"><a class="header-anchor" href="#运行示例" aria-hidden="true">#</a> <strong>运行示例</strong></h2>
<iframe
  :src="$withBase('/mapExamples/marker.html')"
  width="100%"
  height="400"
  frameborder="0"
  scrolling="No"
  leftmargin="0"
  topmargin="0"
/>
<details class="custom-block details"><summary>代码示例</summary>
<div class="language-html ext-html line-numbers-mode"><pre v-pre class="language-html"><code>&lt;html&gt;
  &lt;head&gt;
    &lt;meta charset=&quot;UTF-8&quot; /&gt;
    &lt;meta name=&quot;viewport&quot; content=&quot;width=device-width, initial-scale=1.0&quot; /&gt;
    &lt;meta http-equiv=&quot;X-UA-Compatible&quot; content=&quot;ie=edge&quot; /&gt;
    &lt;title&gt;点标记&lt;/title&gt;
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
      const geometry = new THREE.PlaneGeometry(50, 50);
      const material = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#0000FF')
      });
      const mesh = new THREE.Mesh(geometry, material);
      viewer.scene.add(mesh);
      const marker = new ftthree.Marker({
        name: 'marker',
        show: true,
        renderOrder: 22,
        position: new THREE.Vector3(0, 0, 10),
        scale: new THREE.Vector3(1, 1, 1),
        click: entity =&gt; {
          console.log(entity);
        }
      });
      viewer.addEntity(marker);
    &lt;/script&gt;
    &lt;style&gt;
      #three-container {
        width: 100%;
        height: 400px;
      }
    &lt;/style&gt;
  &lt;/body&gt;
&lt;/html&gt;
</code></pre><div class="line-numbers" aria-hidden="true"><span class="line-number">1</span><br><span class="line-number">2</span><br><span class="line-number">3</span><br><span class="line-number">4</span><br><span class="line-number">5</span><br><span class="line-number">6</span><br><span class="line-number">7</span><br><span class="line-number">8</span><br><span class="line-number">9</span><br><span class="line-number">10</span><br><span class="line-number">11</span><br><span class="line-number">12</span><br><span class="line-number">13</span><br><span class="line-number">14</span><br><span class="line-number">15</span><br><span class="line-number">16</span><br><span class="line-number">17</span><br><span class="line-number">18</span><br><span class="line-number">19</span><br><span class="line-number">20</span><br><span class="line-number">21</span><br><span class="line-number">22</span><br><span class="line-number">23</span><br><span class="line-number">24</span><br><span class="line-number">25</span><br><span class="line-number">26</span><br><span class="line-number">27</span><br><span class="line-number">28</span><br><span class="line-number">29</span><br><span class="line-number">30</span><br><span class="line-number">31</span><br><span class="line-number">32</span><br><span class="line-number">33</span><br><span class="line-number">34</span><br><span class="line-number">35</span><br><span class="line-number">36</span><br><span class="line-number">37</span><br><span class="line-number">38</span><br><span class="line-number">39</span><br><span class="line-number">40</span><br><span class="line-number">41</span><br><span class="line-number">42</span><br><span class="line-number">43</span><br><span class="line-number">44</span><br></div></div></details>
</template>
