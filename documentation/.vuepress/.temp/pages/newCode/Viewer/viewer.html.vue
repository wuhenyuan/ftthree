<template><h1 id="viewer" tabindex="-1"><a class="header-anchor" href="#viewer" aria-hidden="true">#</a> viewer</h1>
<p><a name="Viewer"></a></p>
<h2 id="viewer-1" tabindex="-1"><a class="header-anchor" href="#viewer-1" aria-hidden="true">#</a> Viewer</h2>
<p><strong>Kind</strong>: global class</p>
<ul>
<li><a href="#Viewer">Viewer</a>
<ul>
<li><a href="#new_Viewer_new">new Viewer(dom, options)</a></li>
<li><a href="#Viewer+canvas">.canvas</a> : <code>HTMLCanvasElement</code></li>
<li><a href="#Viewer+scene">.scene</a> : <code>THREE.Scene</code></li>
<li><a href="#Viewer+ambientLight">.ambientLight</a> : <code>THREE.AmbientLight</code></li>
<li><a href="#Viewer+camera">.camera</a> : <code>THREE.PerspectiveCamera</code></li>
<li><a href="#Viewer+cameraControl">.cameraControl</a> : <code>FTCameraControl</code></li>
<li><a href="#Viewer+renderer">.renderer</a> : <code>THREE.WebGLRenderer</code></li>
<li><a href="#Viewer+animationManager">.animationManager</a> : <code>animationManager</code></li>
<li><a href="#Viewer+openPostprocessing">.openPostprocessing</a> : <code>boolean</code></li>
<li><a href="#Viewer+composer">.composer</a> : <code>Composer</code></li>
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
<<<<<<< Updated upstream
<div class="language-javascript ext-js line-numbers-mode"><pre v-pre class="language-javascript"><code>const container = document.getElementById(&quot;map&quot;);
const viewer = new Viewer(container,{center: [0, 0],height: 100, up:'z'})
</code></pre><div class="line-numbers" aria-hidden="true"><span class="line-number">1</span><br><span class="line-number">2</span><br></div></div><p><a name="Viewer+canvas"></a></p>
<h3 id="viewer-canvas-htmlcanvaselement" tabindex="-1"><a class="header-anchor" href="#viewer-canvas-htmlcanvaselement" aria-hidden="true">#</a> viewer.canvas : <code>HTMLCanvasElement</code></h3>
<p>场景canvas对象</p>
<p><strong>Kind</strong>: instance property of <a href="#Viewer"><code>Viewer</code></a><br>
<a name="Viewer+scene"></a></p>
<h3 id="viewer-scene-three-scene" tabindex="-1"><a class="header-anchor" href="#viewer-scene-three-scene" aria-hidden="true">#</a> viewer.scene : <code>THREE.Scene</code></h3>
=======
<div class="language-javascript ext-js line-numbers-mode"><pre v-pre class="language-javascript"><code>const container = document.getElementById('map');
const viewer = new Viewer(container, { center: [0, 0], height: 100, pitch: 0, bearing: 45 });
</code></pre><div class="line-numbers" aria-hidden="true"><span class="line-number">1</span><br><span class="line-number">2</span><br></div></div><p><a name="Viewer+scene"></a></p>
<h3 id="viewer-scene-scene" tabindex="-1"><a class="header-anchor" href="#viewer-scene-scene" aria-hidden="true">#</a> viewer.scene : <code>scene</code></h3>
>>>>>>> Stashed changes
<p>场景</p>
<p><strong>Kind</strong>: instance property of <a href="#Viewer"><code>Viewer</code></a><br>
<a name="Viewer+ambientLight"></a></p>
<h3 id="viewer-ambientlight-three-ambientlight" tabindex="-1"><a class="header-anchor" href="#viewer-ambientlight-three-ambientlight" aria-hidden="true">#</a> viewer.ambientLight : <code>THREE.AmbientLight</code></h3>
<p>基础灯光</p>
<p><strong>Kind</strong>: instance property of <a href="#Viewer"><code>Viewer</code></a><br>
<a name="Viewer+camera"></a></p>
<h3 id="viewer-camera-three-perspectivecamera" tabindex="-1"><a class="header-anchor" href="#viewer-camera-three-perspectivecamera" aria-hidden="true">#</a> viewer.camera : <code>THREE.PerspectiveCamera</code></h3>
<p>透视相机</p>
<p><strong>Kind</strong>: instance property of <a href="#Viewer"><code>Viewer</code></a><br>
<a name="Viewer+cameraControl"></a></p>
<h3 id="viewer-cameracontrol-ftcameracontrol" tabindex="-1"><a class="header-anchor" href="#viewer-cameracontrol-ftcameracontrol" aria-hidden="true">#</a> viewer.cameraControl : <code>FTCameraControl</code></h3>
<p>相机控制器</p>
<p><strong>Kind</strong>: instance property of <a href="#Viewer"><code>Viewer</code></a><br>
<a name="Viewer+renderer"></a></p>
<h3 id="viewer-renderer-three-webglrenderer" tabindex="-1"><a class="header-anchor" href="#viewer-renderer-three-webglrenderer" aria-hidden="true">#</a> viewer.renderer : <code>THREE.WebGLRenderer</code></h3>
<p>渲染器</p>
<p><strong>Kind</strong>: instance property of <a href="#Viewer"><code>Viewer</code></a><br>
<a name="Viewer+animationManager"></a></p>
<h3 id="viewer-animationmanager-animationmanager" tabindex="-1"><a class="header-anchor" href="#viewer-animationmanager-animationmanager" aria-hidden="true">#</a> viewer.animationManager : <code>animationManager</code></h3>
<p>动画控制器</p>
<p><strong>Kind</strong>: instance property of <a href="#Viewer"><code>Viewer</code></a><br>
<a name="Viewer+openPostprocessing"></a></p>
<h3 id="viewer-openpostprocessing-boolean" tabindex="-1"><a class="header-anchor" href="#viewer-openpostprocessing-boolean" aria-hidden="true">#</a> viewer.openPostprocessing : <code>boolean</code></h3>
<p>是否开启后处理</p>
<p><strong>Kind</strong>: instance property of <a href="#Viewer"><code>Viewer</code></a><br>
<a name="Viewer+composer"></a></p>
<h3 id="viewer-composer-composer" tabindex="-1"><a class="header-anchor" href="#viewer-composer-composer" aria-hidden="true">#</a> viewer.composer : <code>Composer</code></h3>
<p>后处理效果合成器</p>
<p><strong>Kind</strong>: instance property of <a href="#Viewer"><code>Viewer</code></a></p>
</template>
