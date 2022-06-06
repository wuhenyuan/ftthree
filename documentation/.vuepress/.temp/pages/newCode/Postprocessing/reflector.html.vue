<template><h1 id="reflector" tabindex="-1"><a class="header-anchor" href="#reflector" aria-hidden="true">#</a> reflector</h1>
<p><a name="Reflector"></a></p>
<h2 id="reflector-1" tabindex="-1"><a class="header-anchor" href="#reflector-1" aria-hidden="true">#</a> Reflector</h2>
<p><strong>Kind</strong>: global class</p>
<ul>
<li><a href="#Reflector">Reflector</a>
<ul>
<li><a href="#new_Reflector_new">new Reflector(viewer)</a></li>
<li><a href="#Reflector.addSelectObject">.addSelectObject(composer, selects)</a></li>
<li><a href="#Reflector.ssrDistance">.ssrDistance(composer, distance)</a></li>
<li><a href="#Reflector.ssrThickness">.ssrThickness(composer, ssrThickness)</a></li>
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
<p><a name="Reflector.addSelectObject"></a></p>
<h3 id="reflector-addselectobject-composer-selects" tabindex="-1"><a class="header-anchor" href="#reflector-addselectobject-composer-selects" aria-hidden="true">#</a> Reflector.addSelectObject(composer, selects)</h3>
<p>加入场景反射对象</p>
<p><strong>Kind</strong>: static method of <a href="#Reflector"><code>Reflector</code></a></p>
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
<p><a name="Reflector.ssrDistance"></a></p>
<h3 id="reflector-ssrdistance-composer-distance" tabindex="-1"><a class="header-anchor" href="#reflector-ssrdistance-composer-distance" aria-hidden="true">#</a> Reflector.ssrDistance(composer, distance)</h3>
<p>环境反射距离</p>
<p><strong>Kind</strong>: static method of <a href="#Reflector"><code>Reflector</code></a></p>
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
<p><a name="Reflector.ssrThickness"></a></p>
<h3 id="reflector-ssrthickness-composer-ssrthickness" tabindex="-1"><a class="header-anchor" href="#reflector-ssrthickness-composer-ssrthickness" aria-hidden="true">#</a> Reflector.ssrThickness(composer, ssrThickness)</h3>
<p>环境反射强度</p>
<p><strong>Kind</strong>: static method of <a href="#Reflector"><code>Reflector</code></a></p>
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
</template>
