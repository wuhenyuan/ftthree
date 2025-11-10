/* ------------------App---------------------*/
export const _sceneLoadingEvent = { type: 'sceneLoading' }; // 场景加载触发事件

export const _clickSelectedEvent = { type: 'clickSelected' }; // 全局点击选择物体触发事件(左键)

export const _keyDownEvent = { type: 'keyDown' }; // 键盘按下事件

export const _keyUpEvent = { type: 'keyUp' }; // 键盘松开事件

export const _pointerDownEvent = { type: 'pointerDown' }; // 指针进入活跃状态，比如触摸了屏幕或者鼠标按下(左键)

export const _pointerUpEvent = { type: 'pointerUp' }; // 指针取消活动状态，比如手指离开了屏幕或者鼠标松开(左键)

export const _pointerHoverEvent = { type: 'pointerHover' }; // 指针悬停事件，指针不需要进入活跃状态亦可触发

export const _pointerMoveEvent = { type: 'pointerMove' }; // 指针移动事件，指针需进入活跃状态后才会触发

export const _historyChangedEvent = { type: 'historyChanged' }; // 历史记录发生改变后触发事件

export const _deleteTrackForObject3dEvent = { type: 'deleteTrackForObject3d' }; // 动画属性跟随对象的被移除触发事件

export const _sceneInitializedEvent = { type: 'sceneInitialized' }; // app初始化结束后触发事件

export const _skyTimeChangeEvent = { type: 'skyTimeChange' }; // 天气时间变化事件

/* ------------------Proxy Object | Object3d | TransformController---------------------*/
export const _transformEvent = { type: 'transform' }; // 对象矩阵发生变换触发事件

/* ------------------Proxy Object | TransformController---------------------*/
export const _transformEndEvent = { type: 'transformEnd' }; // 对象矩阵变换结束触发事件
export const _transformStartEvent = { type: 'transformStart' }; // 对象矩阵变换开始触发事件

/* ------------------Proxy Object---------------------*/
export const _clickEvent = { type: 'click' }; // 鼠标点击物体触发事件

export const _hoverInEvent = { type: 'hoverIn' }; // 鼠标悬停到物体上触发事件

export const _hoverOutEvent = { type: 'hoverOut' }; // 鼠标离开物体上触发事件

export const _removeFromParentEvent = { type: 'removeFromParent' }; // 物体被父级移除触发事件

export const _iconSizeChangedEvent = { type: 'iconSizeChanged' }; // 物体图标大小改变触发事件

/* ------------------Material---------------------*/
export const _onBuildsEvent = { type: 'onBuilds' }; // 材质构建事件

/* ------------------Object3d---------------------*/
export const _onAfterRenderEvent = { type: 'onAfterRender' }; // 材质构建事件

export const _onBeforeRenderEvent = { type: 'onBeforeRender' }; // 材质构建事件
/**
 * onBeforeRenderObservable
 *
 */

/* ------------------Perspective Mode---------------------*/
export const _perspectiveModeEnterEvent = { type: 'perspectiveModeEnter' }; // 进入透视模式事件
export const _perspectiveModeExitEvent = { type: 'perspectiveModeExit' }; // 退出透视模式事件

/* ------------------Error---------------------*/
export const _loadingError = { type: 'loadingError' }; // 模型加载失败事件

/* ------------------Light---------------------*/
export const _lightAddedEvent = { type: 'lightAdded' }; // 灯光添加到场景事件
export const _lightRemovedEvent = { type: 'lightRemoved' }; // 灯光从场景移除事件

/** --------------MultisamplesChange----------- */
export const _multisamplesChange = { type: 'multisamplesChagne' }; // msaa改变事件

/** ------------------ 材质更新------------------- */
export const _materialNeedUpdate = { type: 'materialNeedUpdate' }; // 灯光添加到场景事件
