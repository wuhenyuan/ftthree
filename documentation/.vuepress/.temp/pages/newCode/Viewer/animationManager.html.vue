<template><h1 id="animationmanager" tabindex="-1"><a class="header-anchor" href="#animationmanager" aria-hidden="true">#</a> animationManager</h1>
<p><a name="AnimationManager"></a></p>
<h2 id="animationmanager-1" tabindex="-1"><a class="header-anchor" href="#animationmanager-1" aria-hidden="true">#</a> AnimationManager</h2>
<p><strong>Kind</strong>: global class</p>
<ul>
<li><a href="#AnimationManager">AnimationManager</a>
<ul>
<li><a href="#new_AnimationManager_new">new AnimationManager()</a></li>
<li><a href="#AnimationManager+regist">.regist(name, func)</a> ⇒ <code>Array</code></li>
<li><a href="#AnimationManager+unload">.unload(name)</a> ⇒ <code>boolean</code></li>
<li><a href="#AnimationManager+pause">.pause(name)</a> ⇒ <code>boolean</code></li>
<li><a href="#AnimationManager+resume">.resume(name)</a> ⇒ <code>boolean</code></li>
</ul>
</li>
</ul>
<p><a name="new_AnimationManager_new"></a></p>
<h3 id="new-animationmanager" tabindex="-1"><a class="header-anchor" href="#new-animationmanager" aria-hidden="true">#</a> new AnimationManager()</h3>
<p>全局动画管理器</p>
<p><a name="AnimationManager+regist"></a></p>
<h3 id="animationmanager-regist-name-func-⇒-array" tabindex="-1"><a class="header-anchor" href="#animationmanager-regist-name-func-⇒-array" aria-hidden="true">#</a> animationManager.regist(name, func) ⇒ <code>Array</code></h3>
<p>动画注册</p>
<p><strong>Kind</strong>: instance method of <a href="#AnimationManager"><code>AnimationManager</code></a><br>
<strong>Returns</strong>: <code>Array</code> - 动画数组</p>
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
<td>name</td>
<td><code>*</code></td>
<td>动画名字</td>
</tr>
<tr>
<td>func</td>
<td><code>*</code></td>
<td>执行动画的方法</td>
</tr>
</tbody>
</table>
<p><strong>Example</strong></p>
<div class="language-javascript ext-js line-numbers-mode"><pre v-pre class="language-javascript"><code>this.viewer.animationManager.regist(
  ''.concat('electricShield', 'Update_').concat(this.id),
  this.update.bind(this)
);
</code></pre><div class="line-numbers" aria-hidden="true"><span class="line-number">1</span><br><span class="line-number">2</span><br><span class="line-number">3</span><br><span class="line-number">4</span><br></div></div><p><a name="AnimationManager+unload"></a></p>
<h3 id="animationmanager-unload-name-⇒-boolean" tabindex="-1"><a class="header-anchor" href="#animationmanager-unload-name-⇒-boolean" aria-hidden="true">#</a> animationManager.unload(name) ⇒ <code>boolean</code></h3>
<p>取消动画的注册</p>
<p><strong>Kind</strong>: instance method of <a href="#AnimationManager"><code>AnimationManager</code></a><br>
<strong>Returns</strong>: <code>boolean</code> - false</p>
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
<td>name</td>
<td><code>*</code></td>
<td>动画名称</td>
</tr>
</tbody>
</table>
<p><strong>Example</strong></p>
<div class="language-javascript ext-js line-numbers-mode"><pre v-pre class="language-javascript"><code>this.viewer.animationManager.unload(''.concat('electricShield', 'Update_').concat(this.id));
</code></pre><div class="line-numbers" aria-hidden="true"><span class="line-number">1</span><br></div></div><p><a name="AnimationManager+pause"></a></p>
<h3 id="animationmanager-pause-name-⇒-boolean" tabindex="-1"><a class="header-anchor" href="#animationmanager-pause-name-⇒-boolean" aria-hidden="true">#</a> animationManager.pause(name) ⇒ <code>boolean</code></h3>
<p>暂停动画</p>
<p><strong>Kind</strong>: instance method of <a href="#AnimationManager"><code>AnimationManager</code></a><br>
<strong>Returns</strong>: <code>boolean</code> - false</p>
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
<td>name</td>
<td><code>*</code></td>
<td>动画名称</td>
</tr>
</tbody>
</table>
<p><a name="AnimationManager+resume"></a></p>
<h3 id="animationmanager-resume-name-⇒-boolean" tabindex="-1"><a class="header-anchor" href="#animationmanager-resume-name-⇒-boolean" aria-hidden="true">#</a> animationManager.resume(name) ⇒ <code>boolean</code></h3>
<p>恢复动画</p>
<p><strong>Kind</strong>: instance method of <a href="#AnimationManager"><code>AnimationManager</code></a><br>
<strong>Returns</strong>: <code>boolean</code> - true</p>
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
<td>name</td>
<td><code>*</code></td>
<td>动画名称</td>
</tr>
</tbody>
</table>
</template>
