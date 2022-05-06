<template><h1 id="线性文字" tabindex="-1"><a class="header-anchor" href="#线性文字" aria-hidden="true">#</a> 线性文字</h1>
<p><a name="LineText"></a></p>
<h2 id="线性文字-linetext" tabindex="-1"><a class="header-anchor" href="#线性文字-linetext" aria-hidden="true">#</a> 线性文字(LineText)</h2>
<p><strong>Kind</strong>: global class<br>
<a name="new_LineText_new"></a></p>
<h3 id="new-linetext-obj" tabindex="-1"><a class="header-anchor" href="#new-linetext-obj" aria-hidden="true">#</a> new LineText(obj)</h3>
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
<div class="language-javascript ext-js line-numbers-mode"><pre v-pre class="language-javascript"><code>LineText({ features, showfield, fontsize, fontcolor, fontscale, fonturl });
</code></pre><div class="line-numbers" aria-hidden="true"><span class="line-number">1</span><br></div></div><p><strong>示例代码</strong></p>
<iframe
  :src="$withBase('/mapExamples/LineText.html')"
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
    &lt;title&gt;线性文字&lt;/title&gt;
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
      const coordinates = [
        [-0.744384, 0.32155],
        [-101.552124, 39.330048],
        [-101.403808, 39.330048],
        [-101.332397, 39.364032],
        [-101.041259, 39.368279],
        [-100.975341, 39.304549],
        [-100.914916, 39.245016],
        [-100.843505, 39.164141],
        [-100.805053, 39.104488],
        [-100.491943, 39.100226],
        [-100.437011, 39.095962],
        [-100.338134, 39.095962],
        [-100.195312, 39.027718],
        [-100.008544, 39.010647],
        [-99.865722, 39.00211],
        [-99.684448, 38.972221],
        [-99.51416, 38.929502],
        [-99.382324, 38.920955],
        [-99.321899, 38.895308],
        [-99.113159, 38.869651],
        [-99.0802, 38.85682],
        [-98.822021, 38.85682],
        [-98.448486, 38.848264],
        [-98.206787, 38.848264],
        [-98.020019, 38.878204],
        [-97.635498, 38.873928]
      ];
      const path = [];
      coordinates.forEach(coor =&gt; {
        path.push(new ftthree.Vector3(coor[0], coor[1], 0));
      });
      console.log(coordinates);
      let linetext = new ftthree.LineText({
        paths: [
          {
            path: path,
            text: '凡拓展馆研发五部'
          }
        ],
        fontcolor: '#fff',
        fonturl: 'http://10.0.3.10/smart_city_traffic/mapSources/font/font.typeface.json',
        fontsize: 1,
        fontscale: 1
      });
      console.log(linetext);

      viewer.addEntity(linetext);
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
</code></pre><div class="line-numbers" aria-hidden="true"><span class="line-number">1</span><br><span class="line-number">2</span><br><span class="line-number">3</span><br><span class="line-number">4</span><br><span class="line-number">5</span><br><span class="line-number">6</span><br><span class="line-number">7</span><br><span class="line-number">8</span><br><span class="line-number">9</span><br><span class="line-number">10</span><br><span class="line-number">11</span><br><span class="line-number">12</span><br><span class="line-number">13</span><br><span class="line-number">14</span><br><span class="line-number">15</span><br><span class="line-number">16</span><br><span class="line-number">17</span><br><span class="line-number">18</span><br><span class="line-number">19</span><br><span class="line-number">20</span><br><span class="line-number">21</span><br><span class="line-number">22</span><br><span class="line-number">23</span><br><span class="line-number">24</span><br><span class="line-number">25</span><br><span class="line-number">26</span><br><span class="line-number">27</span><br><span class="line-number">28</span><br><span class="line-number">29</span><br><span class="line-number">30</span><br><span class="line-number">31</span><br><span class="line-number">32</span><br><span class="line-number">33</span><br><span class="line-number">34</span><br><span class="line-number">35</span><br><span class="line-number">36</span><br><span class="line-number">37</span><br><span class="line-number">38</span><br><span class="line-number">39</span><br><span class="line-number">40</span><br><span class="line-number">41</span><br><span class="line-number">42</span><br><span class="line-number">43</span><br><span class="line-number">44</span><br><span class="line-number">45</span><br><span class="line-number">46</span><br><span class="line-number">47</span><br><span class="line-number">48</span><br><span class="line-number">49</span><br><span class="line-number">50</span><br><span class="line-number">51</span><br><span class="line-number">52</span><br><span class="line-number">53</span><br><span class="line-number">54</span><br><span class="line-number">55</span><br><span class="line-number">56</span><br><span class="line-number">57</span><br><span class="line-number">58</span><br><span class="line-number">59</span><br><span class="line-number">60</span><br><span class="line-number">61</span><br><span class="line-number">62</span><br><span class="line-number">63</span><br><span class="line-number">64</span><br><span class="line-number">65</span><br><span class="line-number">66</span><br><span class="line-number">67</span><br><span class="line-number">68</span><br><span class="line-number">69</span><br><span class="line-number">70</span><br><span class="line-number">71</span><br><span class="line-number">72</span><br><span class="line-number">73</span><br><span class="line-number">74</span><br><span class="line-number">75</span><br><span class="line-number">76</span><br><span class="line-number">77</span><br><span class="line-number">78</span><br><span class="line-number">79</span><br></div></div></details>
</template>
