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
<td>反射通透率0-1</td>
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
</template>
