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
    &lt;title&gt;创建场景&lt;/title&gt;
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
      const gui = new dat.GUI();
      let container = document.getElementById('three-container');
      let viewer = new ftthree.Viewer(container, {
        center: [0, 0],
        height: 400,
        pitch: 0,
        bearing: 0.5
      });
      window.viewer = viewer;
      const glbLayer = new ftthree.GlbLayer();
      glbLayer.addGltfModel(
        'http://10.0.3.10/smart_city_traffic/mapSources/glb/szzz.glb',
        'museum',
        null,
        (model, animation) =&gt; {
          model.children.map(mesh =&gt; {
            mesh.material.wireframe = true;
          });
          viewer.scene.add(model);
          gui
            .add(
              {
                启用线框模式: true
              },
              '启用线框模式'
            )
            .onChange(function (value) {
              model.children.map(mesh =&gt; {
                if (mesh.isMesh) mesh.material.wireframe = value;
              });
            });

          gui
            .addColor(
              {
                颜色: '#000000'
              },
              '颜色'
            )
            .onChange(function (value) {
              //设置颜色
              model.children.map(mesh =&gt; {
                if (mesh.isMesh) mesh.material.color.set(value);
              });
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
              model.children.map(mesh =&gt; {
                if (mesh.isMesh) {
                  mesh.material.transparent = true;
                  mesh.material.opacity = value;
                }
              });
            });
        }
      );
    &lt;/script&gt;
  &lt;/body&gt;
&lt;/html&gt;
</code></pre><div class="line-numbers" aria-hidden="true"><span class="line-number">1</span><br><span class="line-number">2</span><br><span class="line-number">3</span><br><span class="line-number">4</span><br><span class="line-number">5</span><br><span class="line-number">6</span><br><span class="line-number">7</span><br><span class="line-number">8</span><br><span class="line-number">9</span><br><span class="line-number">10</span><br><span class="line-number">11</span><br><span class="line-number">12</span><br><span class="line-number">13</span><br><span class="line-number">14</span><br><span class="line-number">15</span><br><span class="line-number">16</span><br><span class="line-number">17</span><br><span class="line-number">18</span><br><span class="line-number">19</span><br><span class="line-number">20</span><br><span class="line-number">21</span><br><span class="line-number">22</span><br><span class="line-number">23</span><br><span class="line-number">24</span><br><span class="line-number">25</span><br><span class="line-number">26</span><br><span class="line-number">27</span><br><span class="line-number">28</span><br><span class="line-number">29</span><br><span class="line-number">30</span><br><span class="line-number">31</span><br><span class="line-number">32</span><br><span class="line-number">33</span><br><span class="line-number">34</span><br><span class="line-number">35</span><br><span class="line-number">36</span><br><span class="line-number">37</span><br><span class="line-number">38</span><br><span class="line-number">39</span><br><span class="line-number">40</span><br><span class="line-number">41</span><br><span class="line-number">42</span><br><span class="line-number">43</span><br><span class="line-number">44</span><br><span class="line-number">45</span><br><span class="line-number">46</span><br><span class="line-number">47</span><br><span class="line-number">48</span><br><span class="line-number">49</span><br><span class="line-number">50</span><br><span class="line-number">51</span><br><span class="line-number">52</span><br><span class="line-number">53</span><br><span class="line-number">54</span><br><span class="line-number">55</span><br><span class="line-number">56</span><br><span class="line-number">57</span><br><span class="line-number">58</span><br><span class="line-number">59</span><br><span class="line-number">60</span><br><span class="line-number">61</span><br><span class="line-number">62</span><br><span class="line-number">63</span><br><span class="line-number">64</span><br><span class="line-number">65</span><br><span class="line-number">66</span><br><span class="line-number">67</span><br><span class="line-number">68</span><br><span class="line-number">69</span><br><span class="line-number">70</span><br><span class="line-number">71</span><br><span class="line-number">72</span><br><span class="line-number">73</span><br><span class="line-number">74</span><br><span class="line-number">75</span><br><span class="line-number">76</span><br><span class="line-number">77</span><br><span class="line-number">78</span><br><span class="line-number">79</span><br><span class="line-number">80</span><br><span class="line-number">81</span><br><span class="line-number">82</span><br><span class="line-number">83</span><br><span class="line-number">84</span><br><span class="line-number">85</span><br><span class="line-number">86</span><br><span class="line-number">87</span><br><span class="line-number">88</span><br><span class="line-number">89</span><br><span class="line-number">90</span><br><span class="line-number">91</span><br><span class="line-number">92</span><br><span class="line-number">93</span><br><span class="line-number">94</span><br><span class="line-number">95</span><br><span class="line-number">96</span><br><span class="line-number">97</span><br><span class="line-number">98</span><br><span class="line-number">99</span><br><span class="line-number">100</span><br><span class="line-number">101</span><br><span class="line-number">102</span><br></div></div></details>
</template>
