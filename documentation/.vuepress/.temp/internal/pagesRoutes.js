import { Vuepress } from '@vuepress/client';

const routeItems = [
  ['v-8daa1a0e', '/', { title: 'ftThree' }, ['/index.html', '/README.md']],
  ['v-146a1089', '/code/', { title: 'ftThree 开发文档' }, ['/code/index.html', '/code/README.md']],
  [
    'v-3a542818',
    '/newCode/babel.config.html',
    { title: 'babel.config' },
    ['/newCode/babel.config', '/newCode/babel.config.md']
  ],
  ['v-2734641b', '/newCode/', { title: '' }, ['/newCode/index.html', '/newCode/README.md']],
  [
    'v-056b1ca2',
    '/newCode/__index__.html',
    { title: '__index__' },
    ['/newCode/__index__', '/newCode/__index__.md']
  ],
  [
    'v-343684db',
    '/code/DrawHelper/__index__.html',
    { title: '__index__' },
    ['/code/DrawHelper/__index__', '/code/DrawHelper/__index__.md']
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
    'v-5bdcaf47',
    '/code/Handle/clickHandle.html',
    { title: 'clickHandle' },
    ['/code/Handle/clickHandle', '/code/Handle/clickHandle.md']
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
    'v-48012250',
    '/code/LoadService/__index__.html',
    { title: '__index__' },
    ['/code/LoadService/__index__', '/code/LoadService/__index__.md']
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
    'v-44ba2f86',
    '/code/Postprocessing/composer.html',
    { title: 'composer' },
    ['/code/Postprocessing/composer', '/code/Postprocessing/composer.md']
  ],
  [
    'v-9e81ef6c',
    '/code/Postprocessing/outLine.html',
    { title: 'outLine' },
    ['/code/Postprocessing/outLine', '/code/Postprocessing/outLine.md']
  ],
  [
    'v-65ab1d68',
    '/code/Postprocessing/reflector.html',
    { title: 'reflector' },
    ['/code/Postprocessing/reflector', '/code/Postprocessing/reflector.md']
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
    'v-7c90f989',
    '/newCode/DrawHelper/__index__.html',
    { title: '__index__' },
    ['/newCode/DrawHelper/__index__', '/newCode/DrawHelper/__index__.md']
  ],
  [
    'v-030b73b6',
    '/newCode/Entity/entity.html',
    { title: 'entity' },
    ['/newCode/Entity/entity', '/newCode/Entity/entity.md']
  ],
  [
    'v-4fdf9a18',
    '/newCode/Entity/__index__.html',
    { title: '__index__' },
    ['/newCode/Entity/__index__', '/newCode/Entity/__index__.md']
  ],
  [
    'v-00087775',
    '/newCode/Handle/clickHandle.html',
    { title: 'clickHandle' },
    ['/newCode/Handle/clickHandle', '/newCode/Handle/clickHandle.md']
  ],
  [
    'v-41333012',
    '/newCode/LayerService/__index__.html',
    { title: '__index__' },
    ['/newCode/LayerService/__index__', '/newCode/LayerService/__index__.md']
  ],
  [
    'v-0af54362',
    '/newCode/LoadService/__index__.html',
    { title: '__index__' },
    ['/newCode/LoadService/__index__', '/newCode/LoadService/__index__.md']
  ],
  [
    'v-2cd01474',
    '/newCode/MapUtils/__index__.html',
    { title: '__index__' },
    ['/newCode/MapUtils/__index__', '/newCode/MapUtils/__index__.md']
  ],
  [
    'v-bcde29aa',
    '/newCode/Popup/popup.html',
    { title: 'popup' },
    ['/newCode/Popup/popup', '/newCode/Popup/popup.md']
  ],
  [
    'v-e25fb776',
    '/newCode/Popup/__index__.html',
    { title: '__index__' },
    ['/newCode/Popup/__index__', '/newCode/Popup/__index__.md']
  ],
  [
    'v-52dd363d',
    '/newCode/Renderer/circleSweepPass.html',
    { title: 'circleSweepPass' },
    ['/newCode/Renderer/circleSweepPass', '/newCode/Renderer/circleSweepPass.md']
  ],
  [
    'v-5914be33',
    '/newCode/Renderer/css3dRenderer.html',
    { title: 'css3dRenderer' },
    ['/newCode/Renderer/css3dRenderer', '/newCode/Renderer/css3dRenderer.md']
  ],
  [
    'v-94426810',
    '/newCode/Renderer/__index__.html',
    { title: '__index__' },
    ['/newCode/Renderer/__index__', '/newCode/Renderer/__index__.md']
  ],
  [
    'v-1fc80508',
    '/newCode/Util/common.html',
    { title: 'common' },
    ['/newCode/Util/common', '/newCode/Util/common.md']
  ],
  [
    'v-5c897533',
    '/newCode/Util/defineReactive.html',
    { title: 'defineReactive' },
    ['/newCode/Util/defineReactive', '/newCode/Util/defineReactive.md']
  ],
  [
    'v-7d510412',
    '/newCode/Util/destroyAble.html',
    { title: 'destroyAble' },
    ['/newCode/Util/destroyAble', '/newCode/Util/destroyAble.md']
  ],
  [
    'v-2b62d02e',
    '/newCode/Util/dom.html',
    { title: 'dom' },
    ['/newCode/Util/dom', '/newCode/Util/dom.md']
  ],
  [
    'v-20d68852',
    '/newCode/Util/eventAble.html',
    { title: 'eventAble' },
    ['/newCode/Util/eventAble', '/newCode/Util/eventAble.md']
  ],
  [
    'v-1dd75159',
    '/newCode/Util/__index__.html',
    { title: '__index__' },
    ['/newCode/Util/__index__', '/newCode/Util/__index__.md']
  ],
  [
    'v-187b8c6e',
    '/newCode/Viewer/animationManager.html',
    { title: 'animationManager' },
    ['/newCode/Viewer/animationManager', '/newCode/Viewer/animationManager.md']
  ],
  [
    'v-30a3368e',
    '/newCode/Viewer/ftCameraControls.html',
    { title: 'ftCameraControls' },
    ['/newCode/Viewer/ftCameraControls', '/newCode/Viewer/ftCameraControls.md']
  ],
  [
    'v-9b129536',
    '/newCode/Viewer/hdr.html',
    { title: 'hdr' },
    ['/newCode/Viewer/hdr', '/newCode/Viewer/hdr.md']
  ],
  [
    'v-6057fd05',
    '/newCode/Viewer/viewer.html',
    { title: 'viewer' },
    ['/newCode/Viewer/viewer', '/newCode/Viewer/viewer.md']
  ],
  [
    'v-6dec4809',
    '/newCode/Viewer/__index__.html',
    { title: '__index__' },
    ['/newCode/Viewer/__index__', '/newCode/Viewer/__index__.md']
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
    'v-bd43dedc',
    '/code/Entity/Plane/plane4Webm.html',
    { title: 'plane4Webm' },
    ['/code/Entity/Plane/plane4Webm', '/code/Entity/Plane/plane4Webm.md']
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
