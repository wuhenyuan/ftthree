---
title: composer
---

# composer

<a name="Composer"></a>

## Composer

**Kind**: global class

- [Composer](#Composer)
  - [new Composer(sceneObj, opts, dofFocus, dofAperture, dofMaxblur, lutEnabled, lutIntensity, lutType)](#new_Composer_new)
  - [.enableComposer(enable)](#Composer+enableComposer)
  - [.enableGammaCorrect(enable)](#Composer+enableGammaCorrect)
  - [.enableSaoPass(enable)](#Composer+enableSaoPass)
  - [.enableOutlinePass(enable)](#Composer+enableOutlinePass)
  - [.enableSsrPass(enable)](#Composer+enableSsrPass)
  - [.enableUnrealBloomPass(param)](#Composer+enableUnrealBloomPass)
  - [.enableFxaaPass(enable)](#Composer+enableFxaaPass)
  - [.enableSsaoPass(enable)](#Composer+enableSsaoPass)
  - [.enableFocusPass(enable, dofOpts)](#Composer+enableFocusPass)
  - [.enableSmaaPass(enable)](#Composer+enableSmaaPass)
  - [.enableLUTPass(lutEnabled, lutIntensity, lutType)](#Composer+enableLUTPass)
  - [.setPostProcessing(opts, dofFocus, dofAperture, dofMaxblur, lutEnabled, lutIntensity, lutType)](#Composer+setPostProcessing)

<a name="new_Composer_new"></a>

### new Composer(sceneObj, opts, dofFocus, dofAperture, dofMaxblur, lutEnabled, lutIntensity, lutType)

后期处理类

| Param                   | Type                 | Description                    |
| ----------------------- | -------------------- | ------------------------------ |
| sceneObj                | <code>object</code>  | 场景对象                       |
| opts                    | <code>object</code>  | 后处理参数                     |
| opts.outlineEnabled     | <code>boolean</code> | 是否泛光                       |
| opts.bloomRadius        | <code>number</code>  | 泛光半径                       |
| opts.bloomStrength      | <code>number</code>  | 泛光强度                       |
| opts.bloomThreshold     | <code>number</code>  | 泛光线性衰减程度               |
| opts.dofEnabled         | <code>boolean</code> | 是否开启景深                   |
| opts.unrealBloomEnabled | <code>boolean</code> | 是否开启泛光                   |
| opts.saoEnabled         | <code>boolean</code> | 是否开 sao                     |
| opts.ssaoEnabled        | <code>boolean</code> | 环境光遮蔽                     |
| opts.ssrDistance        | <code>number</code>  | 环境反射距离                   |
| opts.ssrThickness       | <code>number</code>  | 环境反射强度                   |
| opts.ssrEnabled         | <code>boolean</code> | 是否开启环境反射               |
| opts.gammaEnabled       | <code>boolean</code> | 是否开启颜色校正               |
| opts.smaaEnabled        | <code>boolean</code> | 是否开启 smaa 抗锯齿           |
| opts.circleSweepEnabled | <code>boolean</code> | 是否开启光圈扩散               |
| opts.sweepCenter        | <code>number</code>  | 光圈中心                       |
| opts.sweepInRadius      | <code>number</code>  | 光圈内圈半径                   |
| opts.sweepOutRadius     | <code>number</code>  | 光圈外圈半径                   |
| opts.fillType           | <code>number</code>  | 填充类型 pure 0 linear 1       |
| opts.fillColor          | <code>number</code>  | 光圈填充颜色                   |
| dofFocus                | <code>number</code>  | 焦距，调整远近，对焦时才会清晰 |
| dofAperture             | <code>number</code>  | 孔径，类似相机孔径调节         |
| dofMaxblur              | <code>number</code>  | 最大模糊程度                   |
| lutEnabled              | <code>boolean</code> | 是否开启                       |
| lutIntensity            | <code>number</code>  | lut 强度                       |
| lutType                 | <code>number</code>  | lut 滤镜类型                   |

<a name="Composer+enableComposer"></a>

### composer.enableComposer(enable)

是否开启后处理效果合成器

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param  | Type                 |
| ------ | -------------------- |
| enable | <code>boolean</code> |

<a name="Composer+enableGammaCorrect"></a>

### composer.enableGammaCorrect(enable)

是否开启颜色校正

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param  | Type            |
| ------ | --------------- |
| enable | <code>\*</code> |

<a name="Composer+enableSaoPass"></a>

### composer.enableSaoPass(enable)

sao 开关

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param  | Type                 |
| ------ | -------------------- |
| enable | <code>boolean</code> |

<a name="Composer+enableOutlinePass"></a>

### composer.enableOutlinePass(enable)

是否开启外轮廓高亮

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param  | Type                 |
| ------ | -------------------- |
| enable | <code>boolean</code> |

<a name="Composer+enableSsrPass"></a>

### composer.enableSsrPass(enable)

环境反射开关

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param  | Type                 | Description      |
| ------ | -------------------- | ---------------- |
| enable | <code>boolean</code> | 是否开启环境反射 |

<a name="Composer+enableUnrealBloomPass"></a>

### composer.enableUnrealBloomPass(param)

开启泛光

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param                    | Type                 | Description      |
| ------------------------ | -------------------- | ---------------- |
| param                    | <code>\*</code>      | -泛光参数        |
| param.unrealBloomEnabled | <code>boolean</code> | 是否开启单个泛光 |
| param.bloomRadius        | <code>number</code>  | 泛光半径         |
| param.bloomStrength      | <code>number</code>  | 泛光强度         |
| param.bloomThreshold     | <code>number</code>  | 泛光强度         |

<a name="Composer+enableFxaaPass"></a>

### composer.enableFxaaPass(enable)

开启 fxaa 抗锯齿

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param  | Type                 | Description |
| ------ | -------------------- | ----------- |
| enable | <code>boolean</code> | 是否开启    |

<a name="Composer+enableSsaoPass"></a>

### composer.enableSsaoPass(enable)

环境光遮蔽是否开启

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param  | Type                 | Description |
| ------ | -------------------- | ----------- |
| enable | <code>boolean</code> | 是否开启    |

<a name="Composer+enableFocusPass"></a>

### composer.enableFocusPass(enable, dofOpts)

是否开启景深模糊，突出中心主要目标的视觉效果，目标中心清晰，周边模糊。

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param            | Type                 | Description                    |
| ---------------- | -------------------- | ------------------------------ |
| enable           | <code>boolean</code> | 是否开启                       |
| dofOpts          | <code>object</code>  | 景深后处理参数配置             |
| dofOpts.focus    | <code>number</code>  | 焦距，调整远近，对焦时才会清晰 |
| dofOpts.aperture | <code>number</code>  | 孔径，类似相机孔径调节         |
| dofOpts.maxblur  | <code>number</code>  | 最大模糊程度                   |

<a name="Composer+enableSmaaPass"></a>

### composer.enableSmaaPass(enable)

是否开启 smaa 抗锯齿

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param  | Type                 |
| ------ | -------------------- |
| enable | <code>boolean</code> |

<a name="Composer+enableLUTPass"></a>

### composer.enableLUTPass(lutEnabled, lutIntensity, lutType)

lut 滤镜

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param        | Type                 | Default                | Description  |
| ------------ | -------------------- | ---------------------- | ------------ |
| lutEnabled   | <code>boolean</code> |                        | 是否开启     |
| lutIntensity | <code>number</code>  | <code>1</code>         | lut 强度     |
| lutType      | <code>number</code>  | <code>Lenox 340</code> | lut 滤镜类型 |

<a name="Composer+setPostProcessing"></a>

### composer.setPostProcessing(opts, dofFocus, dofAperture, dofMaxblur, lutEnabled, lutIntensity, lutType)

设置后处理参数

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param                   | Type                 | Description                    |
| ----------------------- | -------------------- | ------------------------------ |
| opts                    | <code>object</code>  | 后处理参数                     |
| opts.outlineEnabled     | <code>boolean</code> | 是否泛光                       |
| opts.bloomRadius        | <code>number</code>  | 泛光半径                       |
| opts.bloomStrength      | <code>number</code>  | 泛光强度                       |
| opts.bloomThreshold     | <code>number</code>  | 泛光线性衰减程度               |
| opts.dofEnabled         | <code>boolean</code> | 是否开启景深                   |
| opts.unrealBloomEnabled | <code>boolean</code> | 是否开启泛光                   |
| opts.saoEnabled         | <code>boolean</code> | 是否开 sao                     |
| opts.ssaoEnabled        | <code>boolean</code> | 环境光遮蔽                     |
| opts.ssrDistance        | <code>number</code>  | 环境反射距离                   |
| opts.ssrThickness       | <code>number</code>  | 环境反射强度                   |
| opts.ssrEnabled         | <code>boolean</code> | 是否开启环境反射               |
| opts.gammaEnabled       | <code>boolean</code> | 是否开启颜色校正               |
| opts.smaaEnabled        | <code>boolean</code> | 是否开启 smaa 抗锯齿           |
| opts.circleSweepEnabled | <code>boolean</code> | 是否开启光圈扩散               |
| opts.sweepCenter        | <code>number</code>  | 光圈中心                       |
| opts.sweepInRadius      | <code>number</code>  | 光圈内圈半径                   |
| opts.sweepOutRadius     | <code>number</code>  | 光圈外圈半径                   |
| opts.fillType           | <code>number</code>  | 填充类型 pure 0 linear 1       |
| opts.fillColor          | <code>number</code>  | 光圈填充颜色                   |
| dofFocus                | <code>number</code>  | 焦距，调整远近，对焦时才会清晰 |
| dofAperture             | <code>number</code>  | 孔径，类似相机孔径调节         |
| dofMaxblur              | <code>number</code>  | 最大模糊程度                   |
| lutEnabled              | <code>boolean</code> | 是否开启                       |
| lutIntensity            | <code>number</code>  | lut 强度                       |
| lutType                 | <code>number</code>  | lut 滤镜类型                   |
