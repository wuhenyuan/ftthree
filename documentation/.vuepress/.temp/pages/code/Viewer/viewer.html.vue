<template><h1 id="场景视图" tabindex="-1"><a class="header-anchor" href="#场景视图" aria-hidden="true">#</a> 场景视图</h1>
<p><a name="Viewer"></a></p>
<h2 id="场景视图-viewer" tabindex="-1"><a class="header-anchor" href="#场景视图-viewer" aria-hidden="true">#</a> 场景视图(Viewer)</h2>
<p><strong>Kind</strong>: global class<br>
<strong>Version</strong>: 1.0.0</p>
<ul>
<li><a href="#%E5%9C%BA%E6%99%AF%E8%A7%86%E5%9B%BE">场景视图</a>
<ul>
<li><a href="#%E5%9C%BA%E6%99%AF%E8%A7%86%E5%9B%BEviewer">场景视图(Viewer)</a>
<ul>
<li><a href="#new-viewerdom-options">new Viewer(dom, options)</a></li>
<li><a href="#viewerscene--scene">viewer.scene : <code>scene</code></a></li>
<li><a href="#viewerambientlight--camera">viewer.ambientLight : <code>camera</code></a></li>
<li><a href="#viewercamera--camera">viewer.camera : <code>camera</code></a></li>
<li><a href="#viewerrenderer--renderer">viewer.renderer : <code>renderer</code></a></li>
<li><a href="#vieweranimationmanager--animationmanager">viewer.animationManager : <code>animationManager</code></a></li>
</ul>
</li>
</ul>
</li>
</ul>
<p><a name="new_Viewer_new"></a></p>
<h3 id="new-viewer-dom-options" tabindex="-1"><a class="header-anchor" href="#new-viewer-dom-options" aria-hidden="true">#</a> new Viewer(dom, options)</h3>
<p>初始化场景</p>
<p><strong>Returns</strong>: <a href="#Viewer"><code>Viewer</code></a> - 返回场景 viewer</p>
<table>
<thead>
<tr>
<th>Param</th>
<th>Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>dom</td>
<td>dom 元素或者 domid</td>
</tr>
<tr>
<td>options</td>
<td>场景初始化参数</td>
</tr>
</tbody>
</table>
<p><strong>Example</strong></p>
<div class="language-javascript ext-js line-numbers-mode"><pre v-pre class="language-javascript"><code>const container = document.getElementById('map');
const viewer = new Viewer(container, { center: [0, 0], height: 100, pitch: 0, bearing: 45 });
</code></pre><div class="line-numbers" aria-hidden="true"><span class="line-number">1</span><br><span class="line-number">2</span><br></div></div><p><a name="Viewer+scene"></a></p>
<h3 id="viewer-scene-scene" tabindex="-1"><a class="header-anchor" href="#viewer-scene-scene" aria-hidden="true">#</a> viewer.scene : <code>scene</code></h3>
<p>场景</p>
<p><strong>Kind</strong>: instance property of <a href="#Viewer"><code>Viewer</code></a><br>
<a name="Viewer+ambientLight"></a></p>
<h3 id="viewer-ambientlight-camera" tabindex="-1"><a class="header-anchor" href="#viewer-ambientlight-camera" aria-hidden="true">#</a> viewer.ambientLight : <code>camera</code></h3>
<p>基础灯光</p>
<p><strong>Kind</strong>: instance property of <a href="#Viewer"><code>Viewer</code></a><br>
<a name="Viewer+camera"></a></p>
<h3 id="viewer-camera-camera" tabindex="-1"><a class="header-anchor" href="#viewer-camera-camera" aria-hidden="true">#</a> viewer.camera : <code>camera</code></h3>
<p>透视相机</p>
<p><strong>Kind</strong>: instance property of <a href="#Viewer"><code>Viewer</code></a><br>
<a name="Viewer+renderer"></a></p>
<h3 id="viewer-renderer-renderer" tabindex="-1"><a class="header-anchor" href="#viewer-renderer-renderer" aria-hidden="true">#</a> viewer.renderer : <code>renderer</code></h3>
<p>渲染器</p>
<p><strong>Kind</strong>: instance property of <a href="#Viewer"><code>Viewer</code></a><br>
<a name="Viewer+animationManager"></a></p>
<h3 id="viewer-animationmanager-animationmanager" tabindex="-1"><a class="header-anchor" href="#viewer-animationmanager-animationmanager" aria-hidden="true">#</a> viewer.animationManager : <code>animationManager</code></h3>
<p>动画控制器</p>
<p><strong>Kind</strong>: instance property of <a href="#Viewer"><code>Viewer</code></a></p>
</template>
