import { Vuepress } from '@vuepress/client';

const routeItems = [
  ['v-8daa1a0e', '/', { title: 'fte' }, ['/index.html', '/README.md']],
  ['v-146a1089', '/code/', { title: 'fte 开发文档' }, ['/code/index.html', '/code/README.md']],
  [
    'v-343684db',
    '/code/DrawHelper/__index__.html',
    { title: '__index__' },
    ['/code/DrawHelper/__index__', '/code/DrawHelper/__index__.md']
  ],
  [
    'v-5bdcaf47',
    '/code/Handle/clickHandle.html',
    { title: 'clickHandle' },
    ['/code/Handle/clickHandle', '/code/Handle/clickHandle.md']
  ],
  [
    'v-7d5a19da',
    '/code/Entity/entity.html',
    { title: '基础要素类' },
    ['/code/Entity/entity', '/code/Entity/entity.md']
  ],
  [
    'v-66b8c32c',
    '/code/Entity/__index__.html',
    { title: '__index__' },
    ['/code/Entity/__index__', '/code/Entity/__index__.md']
  ],
  [
    'v-43d666c9',
    '/code/LayerService/__index__.html',
    { title: '__index__' },
    ['/code/LayerService/__index__', '/code/LayerService/__index__.md']
  ],
  [
    'v-21c4ae7c',
    '/code/LoadService/glbLayer.html',
    { title: 'glbLayer' },
    ['/code/LoadService/glbLayer', '/code/LoadService/glbLayer.md']
  ],
  [
    'v-af52d4e0',
    '/code/LoadService/tile3dLayer.html',
    { title: 'tile3dLayer' },
    ['/code/LoadService/tile3dLayer', '/code/LoadService/tile3dLayer.md']
  ],
  [
    'v-77f76d5e',
    '/code/LoadService/walkman.html',
    { title: 'walkman' },
    ['/code/LoadService/walkman', '/code/LoadService/walkman.md']
  ],
  [
    'v-1608f682',
    '/code/LoadService/__index__%20.html',
    { title: '__index__' },
    [
      '/code/LoadService/__index__ .html',
      '/code/LoadService/__index__%20',
      '/code/LoadService/__index__ .md',
      '/code/LoadService/__index__%20.md'
    ]
  ],
  [
    'v-456c2d98',
    '/code/MapUtils/__index__.html',
    { title: '__index__' },
    ['/code/MapUtils/__index__', '/code/MapUtils/__index__.md']
  ],
  [
    'v-4eebfb99',
    '/code/Popup/popup.html',
    { title: 'popup' },
    ['/code/Popup/popup', '/code/Popup/popup.md']
  ],
  [
    'v-039d649a',
    '/code/Popup/__index__.html',
    { title: '__index__' },
    ['/code/Popup/__index__', '/code/Popup/__index__.md']
  ],
  [
    'v-0775b7ee',
    '/code/Postprocessing/bloom.html',
    { title: 'bloom' },
    ['/code/Postprocessing/bloom', '/code/Postprocessing/bloom.md']
  ],
  [
    'v-44ba2f86',
    '/code/Postprocessing/composer.html',
    { title: 'composer' },
    ['/code/Postprocessing/composer', '/code/Postprocessing/composer.md']
  ],
  [
    'v-23a7a12f',
    '/code/Postprocessing/focusShader.html',
    { title: '' },
    ['/code/Postprocessing/focusShader', '/code/Postprocessing/focusShader.md']
  ],
  [
    'v-79ac05c0',
    '/code/Postprocessing/groundMirror.html',
    { title: 'groundMirror' },
    ['/code/Postprocessing/groundMirror', '/code/Postprocessing/groundMirror.md']
  ],
  [
    'v-9e81ef6c',
    '/code/Postprocessing/outLine.html',
    { title: 'outLine' },
    ['/code/Postprocessing/outLine', '/code/Postprocessing/outLine.md']
  ],
  [
    'v-78be5c66',
    '/code/Postprocessing/perspectiveMode.html',
    { title: 'perspectiveMode' },
    ['/code/Postprocessing/perspectiveMode', '/code/Postprocessing/perspectiveMode.md']
  ],
  [
    'v-65ab1d68',
    '/code/Postprocessing/reflector.html',
    { title: 'reflector' },
    ['/code/Postprocessing/reflector', '/code/Postprocessing/reflector.md']
  ],
  [
    'v-e5f43caa',
    '/code/Postprocessing/sao.html',
    { title: 'sao' },
    ['/code/Postprocessing/sao', '/code/Postprocessing/sao.md']
  ],
  [
    'v-2eaedd50',
    '/code/Postprocessing/ssao.html',
    { title: '' },
    ['/code/Postprocessing/ssao', '/code/Postprocessing/ssao.md']
  ],
  [
    'v-1fa91e40',
    '/code/Postprocessing/unrealBloom.html',
    { title: 'unrealBloom' },
    ['/code/Postprocessing/unrealBloom', '/code/Postprocessing/unrealBloom.md']
  ],
  [
    'v-5b48c88f',
    '/code/Renderer/circleSweepPass.html',
    { title: 'circleSweepPass' },
    ['/code/Renderer/circleSweepPass', '/code/Renderer/circleSweepPass.md']
  ],
  [
    'v-84f685f6',
    '/code/Renderer/css3dRenderer.html',
    { title: 'css3dRenderer' },
    ['/code/Renderer/css3dRenderer', '/code/Renderer/css3dRenderer.md']
  ],
  [
    'v-11b303ca',
    '/code/Renderer/__index__.html',
    { title: '__index__' },
    ['/code/Renderer/__index__', '/code/Renderer/__index__.md']
  ],
  [
    'v-c511e42c',
    '/code/Util/common.html',
    { title: 'common' },
    ['/code/Util/common', '/code/Util/common.md']
  ],
  [
    'v-7b3c37a1',
    '/code/Util/defineReactive.html',
    { title: 'defineReactive' },
    ['/code/Util/defineReactive', '/code/Util/defineReactive.md']
  ],
  [
    'v-3e1b8249',
    '/code/Util/destroyAble.html',
    { title: 'destroyAble' },
    ['/code/Util/destroyAble', '/code/Util/destroyAble.md']
  ],
  ['v-2805e38a', '/code/Util/dom.html', { title: 'dom' }, ['/code/Util/dom', '/code/Util/dom.md']],
  [
    'v-f05ca6ae',
    '/code/Util/eventAble.html',
    { title: 'eventAble' },
    ['/code/Util/eventAble', '/code/Util/eventAble.md']
  ],
  [
    'v-93d77baa',
    '/code/Util/__index__.html',
    { title: '__index__' },
    ['/code/Util/__index__', '/code/Util/__index__.md']
  ],
  [
    'v-420b67dc',
    '/code/Viewer/animationManager.html',
    { title: '全局动画管理器' },
    ['/code/Viewer/animationManager', '/code/Viewer/animationManager.md']
  ],
  [
    'v-5a3311fc',
    '/code/Viewer/ftCameraControls.html',
    { title: 'ftCameraControls' },
    ['/code/Viewer/ftCameraControls', '/code/Viewer/ftCameraControls.md']
  ],
  [
    'v-0260df37',
    '/code/Viewer/hdr.html',
    { title: 'hdr' },
    ['/code/Viewer/hdr', '/code/Viewer/hdr.md']
  ],
  [
    'v-4942a1e7',
    '/code/Viewer/loadScene.html',
    { title: 'viewer' },
    ['/code/Viewer/loadScene', '/code/Viewer/loadScene.md']
  ],
  [
    'v-75682fb5',
    '/code/Viewer/skyUtils.html',
    { title: 'skyUtils' },
    ['/code/Viewer/skyUtils', '/code/Viewer/skyUtils.md']
  ],
  [
    'v-2330a9f3',
    '/code/Viewer/viewer.html',
    { title: 'viewer' },
    ['/code/Viewer/viewer', '/code/Viewer/viewer.md']
  ],
  [
    'v-2a9f674a',
    '/code/Viewer/__index__.html',
    { title: '__index__' },
    ['/code/Viewer/__index__', '/code/Viewer/__index__.md']
  ],
  [
    'v-ff69d134',
    '/code/WeatherChange/cubeSkyBox.html',
    { title: 'cubeSkyBox' },
    ['/code/WeatherChange/cubeSkyBox', '/code/WeatherChange/cubeSkyBox.md']
  ],
  [
    'v-5771a5d6',
    '/code/WeatherChange/dayNightConvert.html',
    { title: 'dayNightConvert' },
    ['/code/WeatherChange/dayNightConvert', '/code/WeatherChange/dayNightConvert.md']
  ],
  [
    'v-390d130a',
    '/code/WeatherChange/modelConvert.html',
    { title: 'modelConvert' },
    ['/code/WeatherChange/modelConvert', '/code/WeatherChange/modelConvert.md']
  ],
  [
    'v-7c38e19b',
    '/code/WeatherChange/__index__.html',
    { title: '__index__' },
    ['/code/WeatherChange/__index__', '/code/WeatherChange/__index__.md']
  ],
  [
    'v-bb721034',
    '/code/Entity/Line/baseWall.html',
    { title: 'baseWall' },
    ['/code/Entity/Line/baseWall', '/code/Entity/Line/baseWall.md']
  ],
  [
    'v-25e9d9bc',
    '/code/Entity/Line/flowGlowPlaneLine.html',
    { title: '发光流动线' },
    ['/code/Entity/Line/flowGlowPlaneLine', '/code/Entity/Line/flowGlowPlaneLine.md']
  ],
  [
    'v-6f00fb82',
    '/code/Entity/Line/flowLine.html',
    { title: 'flowLine' },
    ['/code/Entity/Line/flowLine', '/code/Entity/Line/flowLine.md']
  ],
  [
    'v-5b44a269',
    '/code/Entity/Line/flowTrailPlaneLine.html',
    { title: 'flowTrailPlaneLine' },
    ['/code/Entity/Line/flowTrailPlaneLine', '/code/Entity/Line/flowTrailPlaneLine.md']
  ],
  [
    'v-aa424b48',
    '/code/Entity/Line/repeatWall.html',
    { title: 'repeatWall' },
    ['/code/Entity/Line/repeatWall', '/code/Entity/Line/repeatWall.md']
  ],
  [
    'v-c703ad32',
    '/code/Entity/Line/rippleWall.html',
    { title: 'rippleWall' },
    ['/code/Entity/Line/rippleWall', '/code/Entity/Line/rippleWall.md']
  ],
  [
    'v-a804634a',
    '/code/Entity/Line/skyflyline.html',
    { title: 'skyflyline' },
    ['/code/Entity/Line/skyflyline', '/code/Entity/Line/skyflyline.md']
  ],
  [
    'v-41b7a1b8',
    '/code/Entity/Line/soildLine.html',
    { title: 'soildLine' },
    ['/code/Entity/Line/soildLine', '/code/Entity/Line/soildLine.md']
  ],
  [
    'v-a0a53ef0',
    '/code/Entity/Line/spriteLine.html',
    { title: '精灵图飞线' },
    ['/code/Entity/Line/spriteLine', '/code/Entity/Line/spriteLine.md']
  ],
  [
    'v-a7f179bc',
    '/code/Entity/Line/textureLine.html',
    { title: '贴图飞线' },
    ['/code/Entity/Line/textureLine', '/code/Entity/Line/textureLine.md']
  ],
  [
    'v-4b22ca5f',
    '/code/Entity/Line/__index__.html',
    { title: '__index__' },
    ['/code/Entity/Line/__index__', '/code/Entity/Line/__index__.md']
  ],
  [
    'v-42b33f65',
    '/code/Entity/Other/CSS3dBoard.html',
    { title: 'CSS3dBoard' },
    ['/code/Entity/Other/CSS3dBoard', '/code/Entity/Other/CSS3dBoard.md']
  ],
  [
    'v-1c23ed91',
    '/code/Entity/Other/electricShield.html',
    { title: 'electricShield' },
    ['/code/Entity/Other/electricShield', '/code/Entity/Other/electricShield.md']
  ],
  [
    'v-1116891e',
    '/code/Entity/Plane/ftHeatmap.html',
    { title: '热力图' },
    ['/code/Entity/Plane/ftHeatmap', '/code/Entity/Plane/ftHeatmap.md']
  ],
  [
    'v-5554439e',
    '/code/Entity/Plane/ocean.html',
    { title: 'ocean' },
    ['/code/Entity/Plane/ocean', '/code/Entity/Plane/ocean.md']
  ],
  [
    'v-488d527a',
    '/code/Entity/Plane/planeWebm.html',
    { title: 'planeWebm' },
    ['/code/Entity/Plane/planeWebm', '/code/Entity/Plane/planeWebm.md']
  ],
  [
    'v-df659f46',
    '/code/Entity/Plane/__index__.html',
    { title: '__index__' },
    ['/code/Entity/Plane/__index__', '/code/Entity/Plane/__index__.md']
  ],
  [
    'v-27958b16',
    '/code/Entity/Point/lineText.html',
    { title: '线性文字' },
    ['/code/Entity/Point/lineText', '/code/Entity/Point/lineText.md']
  ],
  [
    'v-5b48193d',
    '/code/Entity/Point/marker.html',
    { title: '图标类' },
    ['/code/Entity/Point/marker', '/code/Entity/Point/marker.md']
  ],
  [
    'v-39c469a3',
    '/code/Entity/Point/rain.html',
    { title: 'rain' },
    ['/code/Entity/Point/rain', '/code/Entity/Point/rain.md']
  ],
  [
    'v-556766a9',
    '/code/Entity/Point/__index__.html',
    { title: '__index__' },
    ['/code/Entity/Point/__index__', '/code/Entity/Point/__index__.md']
  ],
  [
    'v-bea14ff0',
    '/code/Entity/PolyExtruded/extrudeMesh.html',
    { title: 'extrudeMesh' },
    ['/code/Entity/PolyExtruded/extrudeMesh', '/code/Entity/PolyExtruded/extrudeMesh.md']
  ],
  [
    'v-1d6e5874',
    '/code/Entity/PolyExtruded/gridHeatmap.html',
    { title: '网格热力' },
    ['/code/Entity/PolyExtruded/gridHeatmap', '/code/Entity/PolyExtruded/gridHeatmap.md']
  ],
  [
    'v-02af9728',
    '/code/Entity/PolyExtruded/__index__.html',
    { title: '__index__' },
    ['/code/Entity/PolyExtruded/__index__', '/code/Entity/PolyExtruded/__index__.md']
  ],
  [
    'v-40926e02',
    '/code/Entity/Polygon/__index__.html',
    { title: '__index__' },
    ['/code/Entity/Polygon/__index__', '/code/Entity/Polygon/__index__.md']
  ],
  [
    'v-bf5fe72a',
    '/code/LoadService/threejs-3d-tiles/three-tileset.html',
    { title: 'three-tileset' },
    [
      '/code/LoadService/threejs-3d-tiles/three-tileset',
      '/code/LoadService/threejs-3d-tiles/three-tileset.md'
    ]
  ],
  [
    'v-1be025c4',
    '/code/LoadService/threejs-3d-tiles/tile-header.html',
    { title: 'tile-header' },
    [
      '/code/LoadService/threejs-3d-tiles/tile-header',
      '/code/LoadService/threejs-3d-tiles/tile-header.md'
    ]
  ],
  [
    'v-b4eca666',
    '/code/LoadService/threejs-3d-tiles/tile-parsers.html',
    { title: 'tile-parsers' },
    [
      '/code/LoadService/threejs-3d-tiles/tile-parsers',
      '/code/LoadService/threejs-3d-tiles/tile-parsers.md'
    ]
  ],
  [
    'v-bea14ff0',
    '/code/Entity/PolyExtruded/extrudeMesh.html',
    { title: 'extrudeMesh' },
    ['/code/Entity/PolyExtruded/extrudeMesh', '/code/Entity/PolyExtruded/extrudeMesh.md']
  ],
  [
    'v-1d6e5874',
    '/code/Entity/PolyExtruded/gridHeatmap.html',
    { title: '网格热力' },
    ['/code/Entity/PolyExtruded/gridHeatmap', '/code/Entity/PolyExtruded/gridHeatmap.md']
  ],
  [
    'v-02af9728',
    '/code/Entity/PolyExtruded/__index__.html',
    { title: '__index__' },
    ['/code/Entity/PolyExtruded/__index__', '/code/Entity/PolyExtruded/__index__.md']
  ],
  ['v-3706649a', '/404.html', { title: '' }, ['/404']]
];

export const pagesRoutes = routeItems.reduce(
  (result, [name, path, meta, redirects]) => {
    result.push(
      {
        name,
        path,
        component: Vuepress,
        meta
      },
      ...redirects.map(item => ({
        path: item,
        redirect: path
      }))
    );
    return result;
  },
  [
    {
      name: '404',
      path: '/:catchAll(.*)',
      component: Vuepress
    }
  ]
);
