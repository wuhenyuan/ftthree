<template><h1 id="eventable" tabindex="-1"><a class="header-anchor" href="#eventable" aria-hidden="true">#</a> eventAble</h1>
<h2 id="classes" tabindex="-1"><a class="header-anchor" href="#classes" aria-hidden="true">#</a> Classes</h2>
<dl>
<dt><a href="#Eventable">Eventable</a></dt>
<dd></dd>
</dl>
<h2 id="functions" tabindex="-1"><a class="header-anchor" href="#functions" aria-hidden="true">#</a> Functions</h2>
<dl>
<dt><a href="#addEventListener">addEventListener(eventName, callbackFn)</a></dt>
<dd><p>添加监听</p>
</dd>
<dt><a href="#hasEventListener">hasEventListener(eventName)</a> ⇒ <code>boolean</code></dt>
<dd><p>是否存在监听</p>
</dd>
<dt><a href="#removeEventListener">removeEventListener(eventName, callbackFn)</a></dt>
<dd><p>移除监听</p>
</dd>
<dt><a href="#fireEvent">fireEvent(e)</a></dt>
<dd><p>响应事件监听</p>
</dd>
</dl>
<p><a name="Eventable"></a></p>
<h2 id="eventable-1" tabindex="-1"><a class="header-anchor" href="#eventable-1" aria-hidden="true">#</a> Eventable</h2>
<p><strong>Kind</strong>: global class<br>
<a name="new_Eventable_new"></a></p>
<h3 id="new-eventable-base" tabindex="-1"><a class="header-anchor" href="#new-eventable-base" aria-hidden="true">#</a> new Eventable(Base)</h3>
<p>事件监听</p>
<table>
<thead>
<tr>
<th>Param</th>
<th>Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>Base</td>
<td>基类</td>
</tr>
</tbody>
</table>
<p><a name="addEventListener"></a></p>
<h2 id="addeventlistener-eventname-callbackfn" tabindex="-1"><a class="header-anchor" href="#addeventlistener-eventname-callbackfn" aria-hidden="true">#</a> addEventListener(eventName, callbackFn)</h2>
<p>添加监听</p>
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
<td>eventName</td>
<td><code>string</code></td>
<td>事件名称</td>
</tr>
<tr>
<td>callbackFn</td>
<td></td>
<td>回调事件</td>
</tr>
</tbody>
</table>
<p><a name="hasEventListener"></a></p>
<h2 id="haseventlistener-eventname-⇒-boolean" tabindex="-1"><a class="header-anchor" href="#haseventlistener-eventname-⇒-boolean" aria-hidden="true">#</a> hasEventListener(eventName) ⇒ <code>boolean</code></h2>
<p>是否存在监听</p>
<p><strong>Kind</strong>: global function<br>
<strong>Returns</strong>: <code>boolean</code> - -</p>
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
<td>eventName</td>
<td><code>string</code></td>
<td>事件名称</td>
</tr>
</tbody>
</table>
<p><a name="removeEventListener"></a></p>
<h2 id="removeeventlistener-eventname-callbackfn" tabindex="-1"><a class="header-anchor" href="#removeeventlistener-eventname-callbackfn" aria-hidden="true">#</a> removeEventListener(eventName, callbackFn)</h2>
<p>移除监听</p>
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
<td>eventName</td>
<td><code>string</code></td>
<td>事件名称</td>
</tr>
<tr>
<td>callbackFn</td>
<td></td>
<td>回调事件</td>
</tr>
</tbody>
</table>
<p><a name="fireEvent"></a></p>
<h2 id="fireevent-e" tabindex="-1"><a class="header-anchor" href="#fireevent-e" aria-hidden="true">#</a> fireEvent(e)</h2>
<p>响应事件监听</p>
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
<td>e</td>
<td><code>object</code></td>
<td>事件类型</td>
</tr>
</tbody>
</table>
</template>
