---
title: 基础要素类
---

# 基础要素类

<a name="Entity"></a>

## 基础要素类(Entity)

**Kind**: global class  
**Version**: 1.0.0

- [基础要素类](#基础要素类)
  - [基础要素类(Entity)](#基础要素类entity)
    - [new Entity(id, options)](#new-entityid-options)
    - [entity.lookAt(target)](#entitylookattarget)
    - [entity.createEntity(options) ⇒ <code>Mesh</code>](#entitycreateentityoptions--mesh)
    - [entity.createGemetry(options) ⇒ <code>geometry</code>](#entitycreategemetryoptions--geometry)

<a name="new_Entity_new"></a>

### new Entity(id, options)

基础要素类

**Returns**: [<code>Entity</code>](#Entity) - 返回基础要素

| Param                      | Type                                                                   | Default       | Description                                                                                                                                                |
| -------------------------- | ---------------------------------------------------------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| id                         | <code>string</code> \| <code>HTMLElement</code> \| <code>object</code> |               | The container to create the map on, can be:<br> 1. A HTMLElement container.<br/> 2. ID of a HTMLElement container.<br/> 3. Any canvas compatible container |
| options                    | <code>object</code>                                                    |               | construct options                                                                                                                                          |
| options.center             | <code>Array.&lt;number&gt;</code> \| <code>Coordinate</code>           |               | initial center of the map.                                                                                                                                 |
| options.zoom               | <code>number</code>                                                    |               | initial zoom of the map.                                                                                                                                   |
| [options.spatialReference] | <code>object</code>                                                    | <code></code> | map's spatial reference, default is using projection EPSG:3857 with resolutions used by google map/osm.                                                    |
| [options.baseLayer]        | <code>Layer</code>                                                     | <code></code> | base layer that will be set to map initially.                                                                                                              |
| [options.layers]           | <code>Array.&lt;Layer&gt;</code>                                       | <code></code> | layers that will be added to map initially.                                                                                                                |

<a name="Entity+lookAt"></a>

### entity.lookAt(target)

创建网格对象

**Kind**: instance method of [<code>Entity</code>](#Entity)

| Param  | Type                 | Description |
| ------ | -------------------- | ----------- |
| target | <code>Vector3</code> | 空间坐标点  |

<a name="Entity+createEntity"></a>

### entity.createEntity(options) ⇒ <code>Mesh</code>

创建网格对象

**Kind**: instance method of [<code>Entity</code>](#Entity)  
**Returns**: <code>Mesh</code> - 返回网格对象

| Param   | Description |
| ------- | ----------- |
| options | 参数        |

<a name="Entity+createGemetry"></a>

### entity.createGemetry(options) ⇒ <code>geometry</code>

创建几何要素

**Kind**: instance method of [<code>Entity</code>](#Entity)  
**Returns**: <code>geometry</code> - 传入了坐标信息的几何要素

| Param   | Description  |
| ------- | ------------ |
| options | 几何要素参数 |

<!-- ::: demo [vanilla]
```html
<html>
  <div id="vanilla-box"></div>
</html>
<script>
  var box = document.getElementById('vanilla-box')
  box.innerHTML = 'Hello World!'
</script>
<style>
#vanilla-box {
  color: red;
  height: 500px;
}
</style>
```
::: -->
