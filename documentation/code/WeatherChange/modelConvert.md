<!--
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-06-28 10:55:15
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-07-06 15:11:48
 * @FilePath: \ftthree\documentation\code\WeatherChange\modelConvert.md
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

---

## title: modelConvert

# modelConvert

<a name="ModelConvert"></a>

## ModelConvert

**Kind**: global class

- [ModelConvert](#ModelConvert)
  - [new ModelConvert(viewer, opts)](#new_ModelConvert_new)
  - [.getShaderMaterial(texture1, texture2, repeatX, repeatY, isFlip)](#ModelConvert+getShaderMaterial)
  - [.loadPic(callback, url, url2, index, list)](#ModelConvert+loadPic)
  - [.loadImages(callback)](#ModelConvert+loadImages)

<a name="new_ModelConvert_new"></a>

### new ModelConvert(viewer, opts)

模型风格转换

| Param  | Type                | Description |
| ------ | ------------------- | ----------- |
| viewer | <code>Viewer</code> | 场景类      |
| opts   | <code>object</code> | 参数        |

<a name="ModelConvert+getShaderMaterial"></a>

### modelConvert.getShaderMaterial(texture1, texture2, repeatX, repeatY, isFlip)

初始化模型的两套日夜材质

**Kind**: instance method of [<code>ModelConvert</code>](#ModelConvert)

| Param    | Type                 | Description  |
| -------- | -------------------- | ------------ |
| texture1 | <code>Array</code>   | 纹理数组 1   |
| texture2 | <code>Array</code>   | 纹理数组 2   |
| repeatX  | <code>number</code>  | X 重复次数   |
| repeatY  | <code>number</code>  | Y 重复次数   |
| isFlip   | <code>boolean</code> | 纹理是否翻转 |

<a name="ModelConvert+loadPic"></a>

### modelConvert.loadPic(callback, url, url2, index, list)

读取纹理图加载

**Kind**: instance method of [<code>ModelConvert</code>](#ModelConvert)

| Param    | Type                  | Description |
| -------- | --------------------- | ----------- |
| callback | <code>function</code> | 回调函数    |
| url      | <code>string</code>   | 路径 1      |
| url2     | <code>string</code>   | 路径 2      |
| index    | <code>number</code>   | -           |
| list     | <code>Array</code>    |             |

<a name="ModelConvert+loadImages"></a>

### modelConvert.loadImages(callback)

加载模型纹理材质

**Kind**: instance method of [<code>ModelConvert</code>](#ModelConvert)

| Param    | Type            |
| -------- | --------------- |
| callback | <code>\*</code> |
