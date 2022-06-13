<template>
  <h1 id="composer" tabindex="-1">
    <a class="header-anchor" href="#composer" aria-hidden="true">#</a> composer
  </h1>
  <p><a name="Composer"></a></p>
  <h2 id="composer-1" tabindex="-1">
    <a class="header-anchor" href="#composer-1" aria-hidden="true">#</a> Composer
  </h2>
  <p><strong>Kind</strong>: global class</p>
  <ul>
    <li>
      <a href="#Composer">Composer</a>
      <ul>
        <li><a href="#new_Composer_new">new Composer(sceneObj, opts)</a></li>
        <li><a href="#Composer+enableComposer">.enableComposer(enable)</a></li>
        <li><a href="#Composer+enableGammaCorrect">.enableGammaCorrect(enable)</a></li>
        <li><a href="#Composer+enableSaoPass">.enableSaoPass(enable)</a></li>
        <li><a href="#Composer+enableOutlinePass">.enableOutlinePass(enable)</a></li>
        <li><a href="#Composer+enableSsrPass">.enableSsrPass(enable)</a></li>
        <li><a href="#Composer+enableUnrealBloomPass">.enableUnrealBloomPass(param)</a></li>
        <li><a href="#Composer+enableFxaaPass">.enableFxaaPass(enable)</a></li>
        <li><a href="#Composer+enableSsaoPass">.enableSsaoPass(enable)</a></li>
        <li><a href="#Composer+enableFocusPass">.enableFocusPass(enable)</a></li>
        <li><a href="#Composer+setPostProcessing">.setPostProcessing(opts)</a></li>
      </ul>
    </li>
  </ul>
  <p><a name="new_Composer_new"></a></p>
  <h3 id="new-composer-sceneobj-opts" tabindex="-1">
    <a class="header-anchor" href="#new-composer-sceneobj-opts" aria-hidden="true">#</a> new
    Composer(sceneObj, opts)
  </h3>
  <p>后期处理类</p>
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
        <td>sceneObj</td>
        <td><code>object</code></td>
        <td>场景对象</td>
      </tr>
      <tr>
        <td>opts</td>
        <td><code>object</code></td>
        <td>后处理参数</td>
      </tr>
      <tr>
        <td>opts.outlineEnabled</td>
        <td><code>boolean</code></td>
        <td>是否泛光</td>
      </tr>
      <tr>
        <td>opts.bloomRadius</td>
        <td><code>number</code></td>
        <td>泛光半径</td>
      </tr>
      <tr>
        <td>opts.bloomStrength</td>
        <td><code>number</code></td>
        <td>泛光强度</td>
      </tr>
      <tr>
        <td>opts.dofEnabled</td>
        <td><code>boolean</code></td>
        <td>是否开启景深</td>
      </tr>
      <tr>
        <td>opts.unrealBloomEnabled</td>
        <td><code>boolean</code></td>
        <td>是否开启泛光</td>
      </tr>
      <tr>
        <td>opts.saoEnabled</td>
        <td><code>boolean</code></td>
        <td>是否开 sao</td>
      </tr>
      <tr>
        <td>opts.fxaaEnabled</td>
        <td><code>boolean</code></td>
        <td>是否开启抗锯齿</td>
      </tr>
      <tr>
        <td>opts.ssaoEnabled</td>
        <td><code>boolean</code></td>
        <td>环境光遮蔽</td>
      </tr>
      <tr>
        <td>opts.ssrDistance</td>
        <td><code>number</code></td>
        <td>环境反射距离</td>
      </tr>
      <tr>
        <td>opts.ssrThickness</td>
        <td><code>number</code></td>
        <td>环境反射强度</td>
      </tr>
      <tr>
        <td>opts.ssrEnabled</td>
        <td><code>boolean</code></td>
        <td>是否开启环境反射</td>
      </tr>
      <tr>
        <td>opts.gammaEnabled</td>
        <td><code>boolean</code></td>
        <td>-是否开启颜色校正</td>
      </tr>
    </tbody>
  </table>
  <p><a name="Composer+enableComposer"></a></p>
  <h3 id="composer-enablecomposer-enable" tabindex="-1">
    <a class="header-anchor" href="#composer-enablecomposer-enable" aria-hidden="true">#</a>
    composer.enableComposer(enable)
  </h3>
  <p>是否开启后处理效果合成器</p>
  <p>
    <strong>Kind</strong>: instance method of <a href="#Composer"><code>Composer</code></a>
  </p>
  <table>
    <thead>
      <tr>
        <th>Param</th>
        <th>Type</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>enable</td>
        <td><code>boolean</code></td>
      </tr>
    </tbody>
  </table>
  <p><a name="Composer+enableGammaCorrect"></a></p>
  <h3 id="composer-enablegammacorrect-enable" tabindex="-1">
    <a class="header-anchor" href="#composer-enablegammacorrect-enable" aria-hidden="true">#</a>
    composer.enableGammaCorrect(enable)
  </h3>
  <p>是否开启颜色校正</p>
  <p>
    <strong>Kind</strong>: instance method of <a href="#Composer"><code>Composer</code></a>
  </p>
  <table>
    <thead>
      <tr>
        <th>Param</th>
        <th>Type</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>enable</td>
        <td><code>*</code></td>
      </tr>
    </tbody>
  </table>
  <p><a name="Composer+enableSaoPass"></a></p>
  <h3 id="composer-enablesaopass-enable" tabindex="-1">
    <a class="header-anchor" href="#composer-enablesaopass-enable" aria-hidden="true">#</a>
    composer.enableSaoPass(enable)
  </h3>
  <p>sao 开关</p>
  <p>
    <strong>Kind</strong>: instance method of <a href="#Composer"><code>Composer</code></a>
  </p>
  <table>
    <thead>
      <tr>
        <th>Param</th>
        <th>Type</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>enable</td>
        <td><code>boolean</code></td>
      </tr>
    </tbody>
  </table>
  <p><a name="Composer+enableOutlinePass"></a></p>
  <h3 id="composer-enableoutlinepass-enable" tabindex="-1">
    <a class="header-anchor" href="#composer-enableoutlinepass-enable" aria-hidden="true">#</a>
    composer.enableOutlinePass(enable)
  </h3>
  <p>是否开启外轮廓高亮</p>
  <p>
    <strong>Kind</strong>: instance method of <a href="#Composer"><code>Composer</code></a>
  </p>
  <table>
    <thead>
      <tr>
        <th>Param</th>
        <th>Type</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>enable</td>
        <td><code>boolean</code></td>
      </tr>
    </tbody>
  </table>
  <p><a name="Composer+enableSsrPass"></a></p>
  <h3 id="composer-enablessrpass-enable" tabindex="-1">
    <a class="header-anchor" href="#composer-enablessrpass-enable" aria-hidden="true">#</a>
    composer.enableSsrPass(enable)
  </h3>
  <p>环境反射开关</p>
  <p>
    <strong>Kind</strong>: instance method of <a href="#Composer"><code>Composer</code></a>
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
        <td>enable</td>
        <td><code>boolean</code></td>
        <td>是否开启环境反射</td>
      </tr>
    </tbody>
  </table>
  <p><a name="Composer+enableUnrealBloomPass"></a></p>
  <h3 id="composer-enableunrealbloompass-param" tabindex="-1">
    <a class="header-anchor" href="#composer-enableunrealbloompass-param" aria-hidden="true">#</a>
    composer.enableUnrealBloomPass(param)
  </h3>
  <p>开启泛光</p>
  <p>
    <strong>Kind</strong>: instance method of <a href="#Composer"><code>Composer</code></a>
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
        <td>param</td>
        <td><code>*</code></td>
        <td>-泛光参数</td>
      </tr>
      <tr>
        <td>param.unrealBloomEnabled</td>
        <td><code>boolean</code></td>
        <td>是否开启单个泛光</td>
      </tr>
      <tr>
        <td>param.bloomRadius</td>
        <td><code>number</code></td>
        <td>泛光半径</td>
      </tr>
      <tr>
        <td>param.bloomStrength</td>
        <td><code>number</code></td>
        <td>泛光强度</td>
      </tr>
    </tbody>
  </table>
  <p><a name="Composer+enableFxaaPass"></a></p>
  <h3 id="composer-enablefxaapass-enable" tabindex="-1">
    <a class="header-anchor" href="#composer-enablefxaapass-enable" aria-hidden="true">#</a>
    composer.enableFxaaPass(enable)
  </h3>
  <p>开启 fxaa 抗锯齿</p>
  <p>
    <strong>Kind</strong>: instance method of <a href="#Composer"><code>Composer</code></a>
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
        <td>enable</td>
        <td><code>boolean</code></td>
        <td>是否开启</td>
      </tr>
    </tbody>
  </table>
  <p><a name="Composer+enableSsaoPass"></a></p>
  <h3 id="composer-enablessaopass-enable" tabindex="-1">
    <a class="header-anchor" href="#composer-enablessaopass-enable" aria-hidden="true">#</a>
    composer.enableSsaoPass(enable)
  </h3>
  <p>环境光遮蔽是否开启</p>
  <p>
    <strong>Kind</strong>: instance method of <a href="#Composer"><code>Composer</code></a>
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
        <td>enable</td>
        <td><code>boolean</code></td>
        <td>是否开启</td>
      </tr>
    </tbody>
  </table>
  <p><a name="Composer+enableFocusPass"></a></p>
  <h3 id="composer-enablefocuspass-enable" tabindex="-1">
    <a class="header-anchor" href="#composer-enablefocuspass-enable" aria-hidden="true">#</a>
    composer.enableFocusPass(enable)
  </h3>
  <p>是否开启景深模糊，突出中心主要目标的视觉效果，目标中心清晰，周边模糊。</p>
  <p>
    <strong>Kind</strong>: instance method of <a href="#Composer"><code>Composer</code></a>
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
        <td>enable</td>
        <td><code>boolean</code></td>
        <td>是否开启</td>
      </tr>
    </tbody>
  </table>
  <p><a name="Composer+setPostProcessing"></a></p>
  <h3 id="composer-setpostprocessing-opts" tabindex="-1">
    <a class="header-anchor" href="#composer-setpostprocessing-opts" aria-hidden="true">#</a>
    composer.setPostProcessing(opts)
  </h3>
  <p>设置后处理参数</p>
  <p>
    <strong>Kind</strong>: instance method of <a href="#Composer"><code>Composer</code></a>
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
        <td>opts</td>
        <td><code>object</code></td>
        <td>后处理参数</td>
      </tr>
      <tr>
        <td>opts.outlineEnabled</td>
        <td><code>boolean</code></td>
        <td>是否泛光</td>
      </tr>
      <tr>
        <td>opts.bloomRadius</td>
        <td><code>number</code></td>
        <td>泛光半径</td>
      </tr>
      <tr>
        <td>opts.bloomStrength</td>
        <td><code>number</code></td>
        <td>泛光强度</td>
      </tr>
      <tr>
        <td>opts.dofEnabled</td>
        <td><code>boolean</code></td>
        <td>是否开启景深</td>
      </tr>
      <tr>
        <td>opts.unrealBloomEnabled</td>
        <td><code>boolean</code></td>
        <td>是否开启泛光</td>
      </tr>
      <tr>
        <td>opts.saoEnabled</td>
        <td><code>boolean</code></td>
        <td>是否开 sao</td>
      </tr>
      <tr>
        <td>opts.fxaaEnabled</td>
        <td><code>boolean</code></td>
        <td>是否开启抗锯齿</td>
      </tr>
      <tr>
        <td>opts.ssaoEnabled</td>
        <td><code>boolean</code></td>
        <td>环境光遮蔽</td>
      </tr>
      <tr>
        <td>opts.ssrDistance</td>
        <td><code>number</code></td>
        <td>环境反射距离</td>
      </tr>
      <tr>
        <td>opts.ssrThickness</td>
        <td><code>number</code></td>
        <td>环境反射强度</td>
      </tr>
      <tr>
        <td>opts.ssrEnabled</td>
        <td><code>boolean</code></td>
        <td>是否开启环境反射</td>
      </tr>
      <tr>
        <td>opts.gammaEnabled</td>
        <td><code>boolean</code></td>
        <td>-是否开启颜色校正</td>
      </tr>
    </tbody>
  </table>
</template>
