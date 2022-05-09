<template>
  <h1 id="unrealbloom" tabindex="-1">
    <a class="header-anchor" href="#unrealbloom" aria-hidden="true">#</a> unrealBloom
  </h1>
  <h2 id="functions" tabindex="-1">
    <a class="header-anchor" href="#functions" aria-hidden="true">#</a> Functions
  </h2>
  <dl>
    <dt><a href="#createUnrealBloomPass">createUnrealBloomPass(canvas, options)</a></dt>
    <dd><p>创建辉光通道</p></dd>
    <dt><a href="#createShaderPass">createShaderPass(bloomComposer)</a></dt>
    <dd><p>ShaderPass，自定义着色器pass</p></dd>
    <dt><a href="#createFxaaPass">createFxaaPass(renderer, canvas)</a></dt>
    <dd><p>抗锯齿，fxaa、smaa、ssaa都可以抗锯齿，抗锯齿效果依次减弱</p></dd>
    <dt><a href="#darkenNonBloomed">darkenNonBloomed(bloomLayer, materials)</a></dt>
    <dd><p>存储当前网格对象材质</p></dd>
    <dt><a href="#restoreMaterial">restoreMaterial(materials)</a></dt>
    <dd><p>恢复场景网格对象材质，材质颜色写入设置为true</p></dd>
  </dl>
  <p><a name="createUnrealBloomPass"></a></p>
  <h2 id="createunrealbloompass-canvas-options" tabindex="-1">
    <a class="header-anchor" href="#createunrealbloompass-canvas-options" aria-hidden="true">#</a>
    createUnrealBloomPass(canvas, options)
  </h2>
  <p>创建辉光通道</p>
  <p><strong>Kind</strong>: global function</p>
  <table>
    <thead>
      <tr>
        <th>Param</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>canvas</td>
      </tr>
      <tr>
        <td>options</td>
      </tr>
    </tbody>
  </table>
  <p><a name="createShaderPass"></a></p>
  <h2 id="createshaderpass-bloomcomposer" tabindex="-1">
    <a class="header-anchor" href="#createshaderpass-bloomcomposer" aria-hidden="true">#</a>
    createShaderPass(bloomComposer)
  </h2>
  <p>ShaderPass，自定义着色器 pass</p>
  <p><strong>Kind</strong>: global function</p>
  <table>
    <thead>
      <tr>
        <th>Param</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>bloomComposer</td>
      </tr>
    </tbody>
  </table>
  <p><a name="createFxaaPass"></a></p>
  <h2 id="createfxaapass-renderer-canvas" tabindex="-1">
    <a class="header-anchor" href="#createfxaapass-renderer-canvas" aria-hidden="true">#</a>
    createFxaaPass(renderer, canvas)
  </h2>
  <p>抗锯齿，fxaa、smaa、ssaa 都可以抗锯齿，抗锯齿效果依次减弱</p>
  <p><strong>Kind</strong>: global function</p>
  <table>
    <thead>
      <tr>
        <th>Param</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>renderer</td>
      </tr>
      <tr>
        <td>canvas</td>
      </tr>
    </tbody>
  </table>
  <p><a name="darkenNonBloomed"></a></p>
  <h2 id="darkennonbloomed-bloomlayer-materials" tabindex="-1">
    <a class="header-anchor" href="#darkennonbloomed-bloomlayer-materials" aria-hidden="true">#</a>
    darkenNonBloomed(bloomLayer, materials)
  </h2>
  <p>存储当前网格对象材质</p>
  <p><strong>Kind</strong>: global function</p>
  <table>
    <thead>
      <tr>
        <th>Param</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>bloomLayer</td>
      </tr>
      <tr>
        <td>materials</td>
      </tr>
    </tbody>
  </table>
  <p><a name="restoreMaterial"></a></p>
  <h2 id="restorematerial-materials" tabindex="-1">
    <a class="header-anchor" href="#restorematerial-materials" aria-hidden="true">#</a>
    restoreMaterial(materials)
  </h2>
  <p>恢复场景网格对象材质，材质颜色写入设置为 true</p>
  <p><strong>Kind</strong>: global function</p>
  <table>
    <thead>
      <tr>
        <th>Param</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>materials</td>
      </tr>
    </tbody>
  </table>
</template>
