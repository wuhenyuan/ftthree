<template>
  <!--
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-06 10:55:43
 * @LastEditors: xjh
 * @LastEditTime: 2022-06-13 19:59:25
 * @FilePath: \ftthree\documentation\code\README.md
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
  <h1 id="fte-开发文档" tabindex="-1">
    <a class="header-anchor" href="#fte-开发文档" aria-hidden="true">#</a> fte 开发文档
  </h1>
  <ul>
    <li>
      <a href="#fte-%E5%BC%80%E5%8F%91%E6%96%87%E6%A1%A3">fte 开发文档</a>
      <ul>
        <li><a href="#%E6%A0%B8%E5%BF%83%E7%B1%BB">核心类</a></li>
        <li><a href="#%E9%95%9C%E5%A4%B4%E6%8E%A7%E5%88%B6%E7%B1%BB">镜头控制类</a></li>
        <li><a href="#%E6%95%88%E6%9E%9C%E7%B1%BB">效果类</a></li>
      </ul>
    </li>
  </ul>
  <h2 id="核心类" tabindex="-1">
    <a class="header-anchor" href="#核心类" aria-hidden="true">#</a> 核心类
  </h2>
  <table>
    <thead>
      <tr>
        <th>序号</th>
        <th style="text-align: center">内容</th>
        <th style="text-align: center">说明</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>1</td>
        <td style="text-align: center">
          <RouterLink to="/code/Viewer/viewer.html">new ftThree.Viewer</RouterLink>
        </td>
        <td style="text-align: center">初始化场景</td>
      </tr>
      <tr>
        <td>2</td>
        <td style="text-align: center">
          <RouterLink to="/code/Entity/entity.html">new ftThree.Entity</RouterLink>
        </td>
        <td style="text-align: center">基础实体类</td>
      </tr>
      <tr>
        <td>3</td>
        <td style="text-align: center">
          <RouterLink to="/code/Viewer/animationManager.html"
            >new ftThree.AnimationManager</RouterLink
          >
        </td>
        <td style="text-align: center">全局动画管理器</td>
      </tr>
      <tr>
        <td>4</td>
        <td style="text-align: center">
          <RouterLink to="/code/LoadService/glbLayer.html">new ftThree.GlbLayer</RouterLink>
        </td>
        <td style="text-align: center">glb 图层类</td>
      </tr>
      <tr>
        <td>5</td>
        <td style="text-align: center">
          <RouterLink to="/code/Viewer/skyUtils.html">new ftThree.SkyUtils</RouterLink>
        </td>
        <td style="text-align: center">天空盒子</td>
      </tr>
      <tr>
        <td>6</td>
        <td style="text-align: center">
          <RouterLink to="/code/Postprocessing/composer.html">new ftThree.Composer</RouterLink>
        </td>
        <td style="text-align: center">后期处理类</td>
      </tr>
    </tbody>
  </table>
  <hr />
  <h2 id="镜头控制类" tabindex="-1">
    <a class="header-anchor" href="#镜头控制类" aria-hidden="true">#</a> 镜头控制类
  </h2>
  <table>
    <thead>
      <tr>
        <th>序号</th>
        <th style="text-align: center">内容</th>
        <th style="text-align: center">说明</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>1</td>
        <td style="text-align: center">
          <RouterLink to="/code/Viewer/ftCameraControls.html"
            >new ftThree.FTCameraControls</RouterLink
          >
        </td>
        <td style="text-align: center">相机控制器</td>
      </tr>
      <tr>
        <td>2</td>
        <td style="text-align: center">
          <RouterLink to="/code/Viewer/animationManager.html"
            >new ftThree.AnimationManager</RouterLink
          >
        </td>
        <td style="text-align: center">全局动画管理器</td>
      </tr>
    </tbody>
  </table>
  <hr />
  <h2 id="效果类" tabindex="-1">
    <a class="header-anchor" href="#效果类" aria-hidden="true">#</a> 效果类
  </h2>
  <table>
    <thead>
      <tr>
        <th>序号</th>
        <th style="text-align: center">内容</th>
        <th style="text-align: center">说明</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>1</td>
        <td style="text-align: center">
          <RouterLink to="/code/Postprocessing/reflector.html">Reflector</RouterLink>
        </td>
        <td style="text-align: center">环境反射</td>
      </tr>
      <tr>
        <td>2</td>
        <td style="text-align: center">
          <RouterLink to="/code/Postprocessing/outLine.html">Outline</RouterLink>
        </td>
        <td style="text-align: center">轮廓高亮效果设置</td>
      </tr>
      <tr>
        <td>3</td>
        <td style="text-align: center">
          <RouterLink to="/code/Postprocessing/bloom.html">Bloom</RouterLink>
        </td>
        <td style="text-align: center">泛光设置</td>
      </tr>
      <tr>
        <td>4</td>
        <td style="text-align: center">
          <RouterLink to="/code/Postprocessing/sao.html">Sao</RouterLink>
        </td>
        <td style="text-align: center">sao 设置</td>
      </tr>
      <tr>
        <td>5</td>
        <td style="text-align: center">
          <RouterLink to="/code/Postprocessing/ssao.html">Ssao</RouterLink>
        </td>
        <td style="text-align: center">环境光遮蔽设置</td>
      </tr>
      <tr>
        <td>6</td>
        <td style="text-align: center">
          <RouterLink to="/code/Postprocessing/focusShader.html">FocusPass</RouterLink>
        </td>
        <td style="text-align: center">景深模糊</td>
      </tr>
    </tbody>
  </table>
  <h2 id="动画" tabindex="-1">
    <a class="header-anchor" href="#动画" aria-hidden="true">#</a> 动画
  </h2>
  <table>
    <thead>
      <tr>
        <th>序号</th>
        <th style="text-align: center">内容</th>
        <th style="text-align: center">说明</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>1</td>
        <td style="text-align: center">
          <RouterLink to="/code/Entity/Point/marker.html">new ftThree.Marker</RouterLink>
        </td>
        <td style="text-align: center">点标记</td>
      </tr>
      <tr>
        <td>2</td>
        <td style="text-align: center">
          <RouterLink to="/code/Entity/Point/lineText.html">new ftThree.LineText</RouterLink>
        </td>
        <td style="text-align: center">线性文字</td>
      </tr>
      <tr>
        <td>3</td>
        <td style="text-align: center">
          <RouterLink to="/code/Entity/Line/spriteLine.html">new ftThree.SpriteLine</RouterLink>
        </td>
        <td style="text-align: center">精灵图飞线</td>
      </tr>
      <tr>
        <td>4</td>
        <td style="text-align: center">
          <RouterLink to="/code/Entity/Line/textureLine.html">new ftThree.TextureLine</RouterLink>
        </td>
        <td style="text-align: center">贴图飞线</td>
      </tr>
      <tr>
        <td>5</td>
        <td style="text-align: center">
          <RouterLink to="/code/Entity/Line/flowGlowPlaneLine.html"
            >new ftThree.FlowGlowPlaneLine</RouterLink
          >
        </td>
        <td style="text-align: center">发光流动线</td>
      </tr>
      <tr>
        <td>6</td>
        <td style="text-align: center">
          <RouterLink to="/code/Entity/Plane/ftHeatMap.html">new ftThree.ftHeatMap</RouterLink>
        </td>
        <td style="text-align: center">热力图</td>
      </tr>
      <tr>
        <td>7</td>
        <td style="text-align: center">
          <RouterLink to="/code/Entity/PolyExtruded/gridHeatmap.html"
            >new ftThree.GridHeatMap</RouterLink
          >
        </td>
        <td style="text-align: center">网格热力图</td>
      </tr>
      <tr>
        <td>8</td>
        <td style="text-align: center">
          <RouterLink to="/code/Entity/Plane/ocean.html">new ftThree.Ocean</RouterLink>
        </td>
        <td style="text-align: center">海洋材质</td>
      </tr>
    </tbody>
  </table>
</template>
