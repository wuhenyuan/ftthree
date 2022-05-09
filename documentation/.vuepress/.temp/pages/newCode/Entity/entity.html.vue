<template><h1 id="entity" tabindex="-1"><a class="header-anchor" href="#entity" aria-hidden="true">#</a> entity</h1>
<p><a name="Entity"></a></p>
<h2 id="entity-1" tabindex="-1"><a class="header-anchor" href="#entity-1" aria-hidden="true">#</a> Entity</h2>
<p><strong>Kind</strong>: global class<br>
<strong>Version</strong>: 1.0.0</p>
<ul>
<li><a href="#Entity">Entity</a>
<ul>
<li><a href="#new_Entity_new">new Entity(id, options)</a></li>
<li><a href="#Entity+lookAt">.lookAt(target)</a></li>
<li><a href="#Entity+createEntity">.createEntity(options)</a> ⇒ <code>Mesh</code></li>
<li><a href="#Entity+createGemetry">.createGemetry(options)</a> ⇒ <code>geometry</code></li>
</ul>
</li>
</ul>
<p><a name="new_Entity_new"></a></p>
<h3 id="new-entity-id-options" tabindex="-1"><a class="header-anchor" href="#new-entity-id-options" aria-hidden="true">#</a> new Entity(id, options)</h3>
<p>基础要素类</p>
<p><strong>Returns</strong>: <a href="#Entity"><code>Entity</code></a> - 返回基础要素</p>
<table>
<thead>
<tr>
<th>Param</th>
<th>Type</th>
<th>Default</th>
<th>Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>id</td>
<td><code>string</code> | <code>HTMLElement</code> | <code>object</code></td>
<td></td>
<td>The container to create the map on, can be:<br> 1. A HTMLElement container.<br/> 2. ID of a HTMLElement container.<br/> 3. Any canvas compatible container</td>
</tr>
<tr>
<td>options</td>
<td><code>object</code></td>
<td></td>
<td>construct options</td>
</tr>
<tr>
<td>options.center</td>
<td><code>Array.&lt;number&gt;</code> | <code>Coordinate</code></td>
<td></td>
<td>initial center of the map.</td>
</tr>
<tr>
<td>options.zoom</td>
<td><code>number</code></td>
<td></td>
<td>initial zoom of the map.</td>
</tr>
<tr>
<td>[options.spatialReference]</td>
<td><code>object</code></td>
<td><code></code></td>
<td>map's spatial reference, default is using projection EPSG:3857 with resolutions used by google map/osm.</td>
</tr>
<tr>
<td>[options.baseLayer]</td>
<td><code>Layer</code></td>
<td><code></code></td>
<td>base layer that will be set to map initially.</td>
</tr>
<tr>
<td>[options.layers]</td>
<td><code>Array.&lt;Layer&gt;</code></td>
<td><code></code></td>
<td>layers that will be added to map initially.</td>
</tr>
</tbody>
</table>
<p><a name="Entity+lookAt"></a></p>
<h3 id="entity-lookat-target" tabindex="-1"><a class="header-anchor" href="#entity-lookat-target" aria-hidden="true">#</a> entity.lookAt(target)</h3>
<p>创建网格对象</p>
<p><strong>Kind</strong>: instance method of <a href="#Entity"><code>Entity</code></a></p>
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
<td>target</td>
<td><code>Vector3</code></td>
<td>空间坐标点</td>
</tr>
</tbody>
</table>
<p><a name="Entity+createEntity"></a></p>
<h3 id="entity-createentity-options-⇒-mesh" tabindex="-1"><a class="header-anchor" href="#entity-createentity-options-⇒-mesh" aria-hidden="true">#</a> entity.createEntity(options) ⇒ <code>Mesh</code></h3>
<p>创建网格对象</p>
<p><strong>Kind</strong>: instance method of <a href="#Entity"><code>Entity</code></a><br>
<strong>Returns</strong>: <code>Mesh</code> - 返回网格对象</p>
<table>
<thead>
<tr>
<th>Param</th>
<th>Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>options</td>
<td>参数</td>
</tr>
</tbody>
</table>
<p><a name="Entity+createGemetry"></a></p>
<h3 id="entity-creategemetry-options-⇒-geometry" tabindex="-1"><a class="header-anchor" href="#entity-creategemetry-options-⇒-geometry" aria-hidden="true">#</a> entity.createGemetry(options) ⇒ <code>geometry</code></h3>
<p>创建几何要素</p>
<p><strong>Kind</strong>: instance method of <a href="#Entity"><code>Entity</code></a><br>
<strong>Returns</strong>: <code>geometry</code> - 传入了坐标信息的几何要素</p>
<table>
<thead>
<tr>
<th>Param</th>
<th>Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>options</td>
<td>几何要素参数</td>
</tr>
</tbody>
</table>
</template>
