<template><h1 id="reflector" tabindex="-1"><a class="header-anchor" href="#reflector" aria-hidden="true">#</a> reflector</h1>
<p><a name="Reflector"></a></p>
<h2 id="reflector-1" tabindex="-1"><a class="header-anchor" href="#reflector-1" aria-hidden="true">#</a> Reflector</h2>
<p><strong>Kind</strong>: global class</p>
<ul>
<li><a href="#Reflector">Reflector</a>
<ul>
<li><a href="#new_Reflector_new">new Reflector(viewer)</a></li>
<li><a href="#Reflector+initReflector">.initReflector(selects, opacity, maxDistance, width, enabled)</a> ⇒</li>
</ul>
</li>
</ul>
<p><a name="new_Reflector_new"></a></p>
<h3 id="new-reflector-viewer" tabindex="-1"><a class="header-anchor" href="#new-reflector-viewer" aria-hidden="true">#</a> new Reflector(viewer)</h3>
<p>指定物体对周边环境的镜面反射</p>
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
<td>viewer</td>
<td><code>object</code></td>
<td>场景类</td>
</tr>
</tbody>
</table>
<p><a name="Reflector+initReflector"></a></p>
<h3 id="reflector-initreflector-selects-opacity-maxdistance-width-enabled-⇒" tabindex="-1"><a class="header-anchor" href="#reflector-initreflector-selects-opacity-maxdistance-width-enabled-⇒" aria-hidden="true">#</a> reflector.initReflector(selects, opacity, maxDistance, width, enabled) ⇒</h3>
<p>开启反射</p>
<p><strong>Kind</strong>: instance method of <a href="#Reflector"><code>Reflector</code></a><br>
<strong>Returns</strong>: reflector</p>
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
<td>selects</td>
<td><code>Array</code></td>
<td>网格数组，指定反射的网格</td>
</tr>
<tr>
<td>opacity</td>
<td><code>number</code></td>
<td>反射通透率 0-1</td>
</tr>
<tr>
<td>maxDistance</td>
<td><code>number</code></td>
<td>反射周边物体的距离</td>
</tr>
<tr>
<td>width</td>
<td><code>number</code></td>
<td>反射平面宽度</td>
</tr>
<tr>
<td>enabled</td>
<td><code>boolean</code></td>
<td>反射功能是否开启</td>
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
<div class="language-html ext-html line-numbers-mode"><pre v-pre class="language-html"><code>&lt;!--
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-15 16:09:45
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-05-13 12:37:54
--&gt;
&lt;html lang=&quot;en&quot;&gt;
  &lt;head&gt;
    &lt;meta charset=&quot;UTF-8&quot; /&gt;
    &lt;meta charset=&quot;utf-8&quot; /&gt;
    &lt;meta
      name=&quot;viewport&quot;
      content=&quot;width=device-width, user-scalable=no, minimum-scale=1.0, maximum-scale=1.0&quot;
    /&gt;
    &lt;meta http-equiv=&quot;X-UA-Compatible&quot; content=&quot;ie=edge&quot; /&gt;
    &lt;title&gt;环境反射- y轴向上&lt;/title&gt;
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
    &lt;script src=&quot;../lib/three.js&quot;&gt;&lt;/script&gt;
    &lt;script src=&quot;../lib/dat.gui.min.js&quot;&gt;&lt;/script&gt;
    &lt;script&gt;
      let container = document.getElementById('three-container');
      let viewer = new ftthree.Viewer(container, {
        center: [-432.2158948074132, -3636.962874656804],
        height: 2696.66269005516,
        up: 'y'
      });
      window.viewer = viewer;

      viewer.camera.near = 0.1;
      viewer.camera.far = 10000;

      viewer.scene.fog = new THREE.Fog(0x443333, 4000, 10000);
      viewer.scene.background = new THREE.Color(0x443333);

      viewer.ambientLight.visible = false; // 隐藏基础灯光

      // ground
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(6000, 6000),
        new THREE.MeshPhongMaterial({
          color: 0x999999,
          specular: 0x101010
        })
      );
      plane.rotation.x = -Math.PI / 2;
      plane.position.y = -0.0001;
      viewer.scene.add(plane);

      // 场景灯光
      const hemiLight = new THREE.HemisphereLight(0x443333, 0x111122);
      viewer.scene.add(hemiLight);

      const spotLight = new THREE.SpotLight(0xffffff);
      spotLight.angle = Math.PI / 16;
      spotLight.penumbra = 0.5;
      spotLight.position.set(0, 8000, 1000);
      viewer.scene.add(spotLight);

      let geometry, material, mesh;
      let selects = [];
      const otherMeshes = [];

      // 需要反射的物体
      geometry = new THREE.BoxGeometry(500, 500, 500);
      material = new THREE.MeshStandardMaterial({
        color: 'green'
      });
      mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(50, 300, 400);
      viewer.scene.add(mesh);
      otherMeshes.push(mesh);
      selects.push(mesh);

      geometry = new THREE.IcosahedronGeometry(250, 400);
      material = new THREE.MeshStandardMaterial({
        color: 'cyan'
      });
      mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(-600, 400, 100);
      viewer.scene.add(mesh);
      selects.push(mesh);

      geometry = new THREE.ConeGeometry(250, 500, 640);
      material = new THREE.MeshStandardMaterial({
        color: 'yellow'
      });
      mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(800, 400, 300);
      viewer.scene.add(mesh);
      selects.push(mesh);

      const reflector = new ftthree.Reflector(viewer);
      const ssrPass = reflector.initReflector(selects, 0.7, 0.5, 6000, true);
      this.viewer.composer.addPass(ssrPass);
    &lt;/script&gt;
  &lt;/body&gt;
&lt;/html&gt;
</code></pre><div class="line-numbers" aria-hidden="true"><span class="line-number">1</span><br><span class="line-number">2</span><br><span class="line-number">3</span><br><span class="line-number">4</span><br><span class="line-number">5</span><br><span class="line-number">6</span><br><span class="line-number">7</span><br><span class="line-number">8</span><br><span class="line-number">9</span><br><span class="line-number">10</span><br><span class="line-number">11</span><br><span class="line-number">12</span><br><span class="line-number">13</span><br><span class="line-number">14</span><br><span class="line-number">15</span><br><span class="line-number">16</span><br><span class="line-number">17</span><br><span class="line-number">18</span><br><span class="line-number">19</span><br><span class="line-number">20</span><br><span class="line-number">21</span><br><span class="line-number">22</span><br><span class="line-number">23</span><br><span class="line-number">24</span><br><span class="line-number">25</span><br><span class="line-number">26</span><br><span class="line-number">27</span><br><span class="line-number">28</span><br><span class="line-number">29</span><br><span class="line-number">30</span><br><span class="line-number">31</span><br><span class="line-number">32</span><br><span class="line-number">33</span><br><span class="line-number">34</span><br><span class="line-number">35</span><br><span class="line-number">36</span><br><span class="line-number">37</span><br><span class="line-number">38</span><br><span class="line-number">39</span><br><span class="line-number">40</span><br><span class="line-number">41</span><br><span class="line-number">42</span><br><span class="line-number">43</span><br><span class="line-number">44</span><br><span class="line-number">45</span><br><span class="line-number">46</span><br><span class="line-number">47</span><br><span class="line-number">48</span><br><span class="line-number">49</span><br><span class="line-number">50</span><br><span class="line-number">51</span><br><span class="line-number">52</span><br><span class="line-number">53</span><br><span class="line-number">54</span><br><span class="line-number">55</span><br><span class="line-number">56</span><br><span class="line-number">57</span><br><span class="line-number">58</span><br><span class="line-number">59</span><br><span class="line-number">60</span><br><span class="line-number">61</span><br><span class="line-number">62</span><br><span class="line-number">63</span><br><span class="line-number">64</span><br><span class="line-number">65</span><br><span class="line-number">66</span><br><span class="line-number">67</span><br><span class="line-number">68</span><br><span class="line-number">69</span><br><span class="line-number">70</span><br><span class="line-number">71</span><br><span class="line-number">72</span><br><span class="line-number">73</span><br><span class="line-number">74</span><br><span class="line-number">75</span><br><span class="line-number">76</span><br><span class="line-number">77</span><br><span class="line-number">78</span><br><span class="line-number">79</span><br><span class="line-number">80</span><br><span class="line-number">81</span><br><span class="line-number">82</span><br><span class="line-number">83</span><br><span class="line-number">84</span><br><span class="line-number">85</span><br><span class="line-number">86</span><br><span class="line-number">87</span><br><span class="line-number">88</span><br><span class="line-number">89</span><br><span class="line-number">90</span><br><span class="line-number">91</span><br><span class="line-number">92</span><br><span class="line-number">93</span><br><span class="line-number">94</span><br><span class="line-number">95</span><br><span class="line-number">96</span><br><span class="line-number">97</span><br><span class="line-number">98</span><br><span class="line-number">99</span><br><span class="line-number">100</span><br><span class="line-number">101</span><br><span class="line-number">102</span><br><span class="line-number">103</span><br><span class="line-number">104</span><br><span class="line-number">105</span><br><span class="line-number">106</span><br><span class="line-number">107</span><br><span class="line-number">108</span><br><span class="line-number">109</span><br><span class="line-number">110</span><br><span class="line-number">111</span><br><span class="line-number">112</span><br><span class="line-number">113</span><br><span class="line-number">114</span><br><span class="line-number">115</span><br><span class="line-number">116</span><br><span class="line-number">117</span><br><span class="line-number">118</span><br><span class="line-number">119</span><br><span class="line-number">120</span><br><span class="line-number">121</span><br><span class="line-number">122</span><br><span class="line-number">123</span><br></div></div></details>
</template>
