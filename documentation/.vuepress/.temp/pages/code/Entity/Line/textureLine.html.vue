<template><h1 id="贴图飞线-textureline" tabindex="-1"><a class="header-anchor" href="#贴图飞线-textureline" aria-hidden="true">#</a> 贴图飞线(textureLine)</h1>
<p><a name="TextureLine"></a></p>
<h2 id="textureline" tabindex="-1"><a class="header-anchor" href="#textureline" aria-hidden="true">#</a> TextureLine</h2>
<p><strong>Kind</strong>: global class<br>
<a name="new_TextureLine_new"></a></p>
<h3 id="new-textureline-obj" tabindex="-1"><a class="header-anchor" href="#new-textureline-obj" aria-hidden="true">#</a> new TextureLine(obj)</h3>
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
<td>参数</td>
</tr>
</tbody>
</table>
<p><strong>Example</strong></p>
<div class="language-javascript ext-js line-numbers-mode"><pre v-pre class="language-javascript"><code>LineText({ path, fontsize, fontcolor, fontscale, fonturl });
</code></pre><div class="line-numbers" aria-hidden="true"><span class="line-number">1</span><br></div></div><p><strong>运行示例</strong></p>
<iframe
  :src="$withBase('/mapExamples/textureLine.html')"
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
    &lt;title&gt;贴图飞线&lt;/title&gt;
  &lt;/head&gt;
  &lt;body&gt;
    &lt;div id=&quot;three-container&quot;&gt;&lt;/div&gt;
    &lt;script src=&quot;http://10.0.9.140:5500/build/ftthree.js&quot;&gt;&lt;/script&gt;
    &lt;script src=&quot;http://10.0.9.140:5500/build/dat.gui.min.js&quot;&gt;&lt;/script&gt;
    &lt;script&gt;
      let container = document.getElementById('three-container');
      let viewer = new ftthree.Viewer(container, {
        center: [-587.5491406825575, -1063.6509724382145],
        height: 92.1739201278533,
        pitch: 0,
        bearing: 45
      });
      const coordinates = [
        [-1000.008544, 39.010647],
        [-99.865722, 39.00211]
      ];
      const path = [];
      coordinates.forEach(coor =&gt; {
        path.push(new ftthree.Vector3(coor[0], coor[1], 0));
      });
      console.log(coordinates);
      let linetext = new ftthree.TextureLine({
        path: path,
        opacity: 1,
        textureUrl: 'http://10.0.3.10/modelTest/image/line11.png',
        textureDistance: 50,
        lineWidth: 20
      });
      console.log(linetext);
      viewer.addEntity(linetext);
      //   const geometry = new THREE.PlaneGeometry(10000, 10000);
      //   const material = new THREE.MeshBasicMaterial({ color: 0xffff00, side: THREE.DoubleSide });
      //   const plane = new THREE.Mesh(geometry, material);
      //   viewer.scene.add(plane);
      setTimeout(() =&gt; {
        linetext.entities[0].position.set(0, 0, 0);
        // linetext.entities[0].scale.set(110, 110, 110);
      }, 1000);
    &lt;/script&gt;
    &lt;style&gt;
      #three-container {
        width: 100%;
        height: 400px;
      }
    &lt;/style&gt;
  &lt;/body&gt;
&lt;/html&gt;
</code></pre><div class="line-numbers" aria-hidden="true"><span class="line-number">1</span><br><span class="line-number">2</span><br><span class="line-number">3</span><br><span class="line-number">4</span><br><span class="line-number">5</span><br><span class="line-number">6</span><br><span class="line-number">7</span><br><span class="line-number">8</span><br><span class="line-number">9</span><br><span class="line-number">10</span><br><span class="line-number">11</span><br><span class="line-number">12</span><br><span class="line-number">13</span><br><span class="line-number">14</span><br><span class="line-number">15</span><br><span class="line-number">16</span><br><span class="line-number">17</span><br><span class="line-number">18</span><br><span class="line-number">19</span><br><span class="line-number">20</span><br><span class="line-number">21</span><br><span class="line-number">22</span><br><span class="line-number">23</span><br><span class="line-number">24</span><br><span class="line-number">25</span><br><span class="line-number">26</span><br><span class="line-number">27</span><br><span class="line-number">28</span><br><span class="line-number">29</span><br><span class="line-number">30</span><br><span class="line-number">31</span><br><span class="line-number">32</span><br><span class="line-number">33</span><br><span class="line-number">34</span><br><span class="line-number">35</span><br><span class="line-number">36</span><br><span class="line-number">37</span><br><span class="line-number">38</span><br><span class="line-number">39</span><br><span class="line-number">40</span><br><span class="line-number">41</span><br><span class="line-number">42</span><br><span class="line-number">43</span><br><span class="line-number">44</span><br><span class="line-number">45</span><br><span class="line-number">46</span><br><span class="line-number">47</span><br><span class="line-number">48</span><br><span class="line-number">49</span><br><span class="line-number">50</span><br><span class="line-number">51</span><br><span class="line-number">52</span><br><span class="line-number">53</span><br><span class="line-number">54</span><br></div></div></details>
</template>
