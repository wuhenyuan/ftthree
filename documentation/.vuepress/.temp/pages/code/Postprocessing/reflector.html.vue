<template><h1 id="reflector" tabindex="-1"><a class="header-anchor" href="#reflector" aria-hidden="true">#</a> reflector</h1>
<h2 id="functions" tabindex="-1"><a class="header-anchor" href="#functions" aria-hidden="true">#</a> Functions</h2>
<dl>
<dt><a href="#addReflectorObject">addReflectorObject(composer, selects)</a></dt>
<dd><p>加入场景反射对象</p>
</dd>
<dt><a href="#setSsrDistance">setSsrDistance(composer, distance)</a></dt>
<dd><p>环境反射距离</p>
</dd>
<dt><a href="#setSsrThickness">setSsrThickness(composer, ssrThickness)</a></dt>
<dd><p>环境反射强度</p>
</dd>
</dl>
<p><a name="addReflectorObject"></a></p>
<h2 id="addreflectorobject-composer-selects" tabindex="-1"><a class="header-anchor" href="#addreflectorobject-composer-selects" aria-hidden="true">#</a> addReflectorObject(composer, selects)</h2>
<p>加入场景反射对象</p>
<p><strong>Kind</strong>: global function</p>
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
<td>composer</td>
<td><code>Composer</code></td>
<td>后处理效果类</td>
</tr>
<tr>
<td>selects</td>
<td><code>Array</code></td>
<td>网格数组，指定反射的网格</td>
</tr>
</tbody>
</table>
<p><a name="setSsrDistance"></a></p>
<h2 id="setssrdistance-composer-distance" tabindex="-1"><a class="header-anchor" href="#setssrdistance-composer-distance" aria-hidden="true">#</a> setSsrDistance(composer, distance)</h2>
<p>环境反射距离</p>
<p><strong>Kind</strong>: global function</p>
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
<td>composer</td>
<td><code>Composer</code></td>
<td>后处理效果类</td>
</tr>
<tr>
<td>distance</td>
<td><code>Float</code></td>
<td>环境反射距离</td>
</tr>
</tbody>
</table>
<p><a name="setSsrThickness"></a></p>
<h2 id="setssrthickness-composer-ssrthickness" tabindex="-1"><a class="header-anchor" href="#setssrthickness-composer-ssrthickness" aria-hidden="true">#</a> setSsrThickness(composer, ssrThickness)</h2>
<p>环境反射强度</p>
<p><strong>Kind</strong>: global function</p>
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
<td>composer</td>
<td><code>Composer</code></td>
<td>后处理效果类</td>
</tr>
<tr>
<td>ssrThickness</td>
<td><code>Float</code></td>
<td>环境反射强度</td>
</tr>
</tbody>
</table>
<h2 id="运行示例" tabindex="-1"><a class="header-anchor" href="#运行示例" aria-hidden="true">#</a> <strong>运行示例</strong></h2>
<iframe
  :src="$withBase('/mapExamples/reflector.html')"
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
    &lt;meta charset=&quot;utf-8&quot; /&gt;
    &lt;meta
      name=&quot;viewport&quot;
      content=&quot;width=device-width, user-scalable=no, minimum-scale=1.0, maximum-scale=1.0&quot;
    /&gt;
    &lt;meta http-equiv=&quot;X-UA-Compatible&quot; content=&quot;ie=edge&quot; /&gt;
    &lt;title&gt;环境反射&lt;/title&gt;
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
        center: [-432.2158948074132, -3636.962874656804],
        height: 2696.66269005516,
        composer: {
          enabled: true, // 是否开启后处理
          outlineEnabled: false, // 是否开启外轮廓高亮
          bloomRadius: 0, // 泛光半径
          bloomStrength: 0, // 泛光强度
          dofEnabled: false, // 景深
          unrealBloomEnabled: false, // 是否开启泛光
          saoEnabled: false,
          smaaEnabled: true, // 是否开启抗锯齿
          ssaoEnabled: false, // 环境光遮蔽
          ssrDistance: 0.5,
          ssrThickness: 0.018,
          ssrEnabled: true, // 是否开启环境反射
          gammaEnabled: false
        }
      });
      window.viewer = viewer;

      viewer.camera.near = 0.01;
      viewer.camera.far = 10000;

      viewer.scene.background = new ftthree.Color(0x443333);

      viewer.ambientLight.visible = false; // 隐藏基础灯光

      // ground
      const plane = new ftthree.Mesh(
        new ftthree.PlaneGeometry(6000, 6000),
        new ftthree.MeshPhongMaterial({
          color: 0x999999,
          specular: 0x101010
        })
      );
      plane.rotation.x = -Math.PI / 2;
      plane.position.y = -0.0001;
      viewer.scene.add(plane);

      // 场景灯光
      const hemiLight = new ftthree.HemisphereLight(0x443333, 0x111122);
      viewer.scene.add(hemiLight);

      const spotLight = new ftthree.SpotLight(0xffffff);
      spotLight.angle = Math.PI / 16;
      spotLight.penumbra = 0.5;
      spotLight.position.set(0, 8000, 1000);
      viewer.scene.add(spotLight);

      let geometry, material, mesh;
      let selects = [];

      // 需要反射的物体
      geometry = new ftthree.BoxGeometry(500, 500, 500);
      material = new ftthree.MeshStandardMaterial({
        color: 'green'
      });
      mesh = new ftthree.Mesh(geometry, material);
      mesh.position.set(50, 300, 400);
      viewer.scene.add(mesh);
      selects.push(mesh);

      geometry = new ftthree.IcosahedronGeometry(250, 400);
      material = new ftthree.MeshStandardMaterial({
        color: 'cyan'
      });
      mesh = new ftthree.Mesh(geometry, material);
      mesh.position.set(-600, 400, 100);
      viewer.scene.add(mesh);
      // selects.push(mesh);

      geometry = new ftthree.ConeGeometry(250, 500, 640);
      material = new ftthree.MeshStandardMaterial({
        color: 'yellow'
      });
      mesh = new ftthree.Mesh(geometry, material);
      mesh.position.set(800, 400, 300);
      viewer.scene.add(mesh);
      selects.push(mesh);

      // const reflector = new ftthree.Reflector(viewer);
      // const reflectorPass = reflector.initReflector(selects, 0.7, 0.5, 6000, true);
      // this.viewer.composer.addPass(reflectorPass);
      ftthree.addReflectorObject(viewer.composer, [selects]);
    &lt;/script&gt;
  &lt;/body&gt;
&lt;/html&gt;
</code></pre><div class="line-numbers" aria-hidden="true"><span class="line-number">1</span><br><span class="line-number">2</span><br><span class="line-number">3</span><br><span class="line-number">4</span><br><span class="line-number">5</span><br><span class="line-number">6</span><br><span class="line-number">7</span><br><span class="line-number">8</span><br><span class="line-number">9</span><br><span class="line-number">10</span><br><span class="line-number">11</span><br><span class="line-number">12</span><br><span class="line-number">13</span><br><span class="line-number">14</span><br><span class="line-number">15</span><br><span class="line-number">16</span><br><span class="line-number">17</span><br><span class="line-number">18</span><br><span class="line-number">19</span><br><span class="line-number">20</span><br><span class="line-number">21</span><br><span class="line-number">22</span><br><span class="line-number">23</span><br><span class="line-number">24</span><br><span class="line-number">25</span><br><span class="line-number">26</span><br><span class="line-number">27</span><br><span class="line-number">28</span><br><span class="line-number">29</span><br><span class="line-number">30</span><br><span class="line-number">31</span><br><span class="line-number">32</span><br><span class="line-number">33</span><br><span class="line-number">34</span><br><span class="line-number">35</span><br><span class="line-number">36</span><br><span class="line-number">37</span><br><span class="line-number">38</span><br><span class="line-number">39</span><br><span class="line-number">40</span><br><span class="line-number">41</span><br><span class="line-number">42</span><br><span class="line-number">43</span><br><span class="line-number">44</span><br><span class="line-number">45</span><br><span class="line-number">46</span><br><span class="line-number">47</span><br><span class="line-number">48</span><br><span class="line-number">49</span><br><span class="line-number">50</span><br><span class="line-number">51</span><br><span class="line-number">52</span><br><span class="line-number">53</span><br><span class="line-number">54</span><br><span class="line-number">55</span><br><span class="line-number">56</span><br><span class="line-number">57</span><br><span class="line-number">58</span><br><span class="line-number">59</span><br><span class="line-number">60</span><br><span class="line-number">61</span><br><span class="line-number">62</span><br><span class="line-number">63</span><br><span class="line-number">64</span><br><span class="line-number">65</span><br><span class="line-number">66</span><br><span class="line-number">67</span><br><span class="line-number">68</span><br><span class="line-number">69</span><br><span class="line-number">70</span><br><span class="line-number">71</span><br><span class="line-number">72</span><br><span class="line-number">73</span><br><span class="line-number">74</span><br><span class="line-number">75</span><br><span class="line-number">76</span><br><span class="line-number">77</span><br><span class="line-number">78</span><br><span class="line-number">79</span><br><span class="line-number">80</span><br><span class="line-number">81</span><br><span class="line-number">82</span><br><span class="line-number">83</span><br><span class="line-number">84</span><br><span class="line-number">85</span><br><span class="line-number">86</span><br><span class="line-number">87</span><br><span class="line-number">88</span><br><span class="line-number">89</span><br><span class="line-number">90</span><br><span class="line-number">91</span><br><span class="line-number">92</span><br><span class="line-number">93</span><br><span class="line-number">94</span><br><span class="line-number">95</span><br><span class="line-number">96</span><br><span class="line-number">97</span><br><span class="line-number">98</span><br><span class="line-number">99</span><br><span class="line-number">100</span><br><span class="line-number">101</span><br><span class="line-number">102</span><br><span class="line-number">103</span><br><span class="line-number">104</span><br><span class="line-number">105</span><br><span class="line-number">106</span><br><span class="line-number">107</span><br><span class="line-number">108</span><br><span class="line-number">109</span><br><span class="line-number">110</span><br><span class="line-number">111</span><br><span class="line-number">112</span><br><span class="line-number">113</span><br><span class="line-number">114</span><br><span class="line-number">115</span><br><span class="line-number">116</span><br><span class="line-number">117</span><br><span class="line-number">118</span><br><span class="line-number">119</span><br><span class="line-number">120</span><br><span class="line-number">121</span><br><span class="line-number">122</span><br><span class="line-number">123</span><br><span class="line-number">124</span><br><span class="line-number">125</span><br><span class="line-number">126</span><br><span class="line-number">127</span><br></div></div></details>
</template>
