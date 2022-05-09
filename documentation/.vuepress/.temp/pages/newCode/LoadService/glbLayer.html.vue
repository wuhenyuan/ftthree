<template>
  <h1 id="glblayer" tabindex="-1">
    <a class="header-anchor" href="#glblayer" aria-hidden="true">#</a> glbLayer
  </h1>
  <p><a name="GlbLayer"></a></p>
  <h2 id="glblayer-1" tabindex="-1">
    <a class="header-anchor" href="#glblayer-1" aria-hidden="true">#</a> GlbLayer
  </h2>
  <p><strong>Kind</strong>: global class</p>
  <ul>
    <li>
      <a href="#GlbLayer">GlbLayer</a>
      <ul>
        <li><a href="#new_GlbLayer_new">new GlbLayer(name)</a></li>
        <li><a href="#GlbLayer+addGltfModel">.addGltfModel(url, key, config, callback)</a></li>
      </ul>
    </li>
  </ul>
  <p><a name="new_GlbLayer_new"></a></p>
  <h3 id="new-glblayer-name" tabindex="-1">
    <a class="header-anchor" href="#new-glblayer-name" aria-hidden="true">#</a> new GlbLayer(name)
  </h3>
  <p>glb 模型图层</p>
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
        <td>图层组名称</td>
      </tr>
    </tbody>
  </table>
  <p><a name="GlbLayer+addGltfModel"></a></p>
  <h3 id="glblayer-addgltfmodel-url-key-config-callback" tabindex="-1">
    <a
      class="header-anchor"
      href="#glblayer-addgltfmodel-url-key-config-callback"
      aria-hidden="true"
      >#</a
    >
    glbLayer.addGltfModel(url, key, config, callback)
  </h3>
  <p>加载 glb 或者是 gltf 格式的模型</p>
  <p>
    <strong>Kind</strong>: instance method of <a href="#GlbLayer"><code>GlbLayer</code></a>
  </p>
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
        <td><code>*</code></td>
        <td>glb 地址</td>
      </tr>
      <tr>
        <td>key</td>
        <td><code>*</code></td>
        <td>glb 图层名称</td>
      </tr>
      <tr>
        <td>config</td>
        <td><code>*</code></td>
        <td>需要存储在 glb 的要素信息</td>
      </tr>
      <tr>
        <td>callback</td>
        <td><code>*</code></td>
        <td>回调函数（返回模型以及模型动画）</td>
      </tr>
    </tbody>
  </table>
</template>
