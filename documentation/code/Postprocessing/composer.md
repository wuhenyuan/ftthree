---
title: composer
---

# composer

<a name="Composer"></a>

## Composer

**Kind**: global class

- [Composer](#Composer)
  - [new Composer(opts)](#new_Composer_new)
  - [.enableComposer(enable)](#Composer+enableComposer)
  - [.enableGammaCorrect(enable)](#Composer+enableGammaCorrect)
  - [.enableSaoPass(enable)](#Composer+enableSaoPass)
  - [.enableOutlinePass(enable)](#Composer+enableOutlinePass)
  - [.enableSsrPass(enable)](#Composer+enableSsrPass)
  - [.enableUnrealBloomPass(unrealBloomEnabled, bloomRadius, bloomStrength, bloomThreshold)](#Composer+enableUnrealBloomPass)
  - [.setBloomPassEnabled(unrealBloomEnabled)](#Composer+setBloomPassEnabled)
  - [.setBloomPassRadius(bloomRadius)](#Composer+setBloomPassRadius)
  - [.setBloomPassThreshold(bloomThreshold)](#Composer+setBloomPassThreshold)
  - [.setBloomPassStrength(bloomStrength)](#Composer+setBloomPassStrength)
  - [.enableSsaoPass(ssaoEnabled, ssaoRadius, ssaoMinDistance, ssaoMaxDistance)](#Composer+enableSsaoPass)
  - [.setSSAOEnabled(ssaoEnabled)](#Composer+setSSAOEnabled)
  - [.setSSAORadius(ssaoRadius)](#Composer+setSSAORadius)
  - [.setSsaoMaxDistance(ssaoMaxDistance)](#Composer+setSsaoMaxDistance)
  - [.setSsaoMinDistance(ssaoMinDistance)](#Composer+setSsaoMinDistance)
  - [.enableFocusPass(dofEnabled, dofFocus, dofAperture, dofMaxblur)](#Composer+enableFocusPass)
  - [.setFocusEnabled(dofEnabled)](#Composer+setFocusEnabled)
  - [.setDofFocus(dofFocus)](#Composer+setDofFocus)
  - [.setDofAperture(dofAperture)](#Composer+setDofAperture)
  - [.setDofMaxblur(dofMaxblur)](#Composer+setDofMaxblur)
  - [.enableSmaaPass(enable)](#Composer+enableSmaaPass)
  - [.enableLUTPass(lutEnabled, lutIntensity, lutType, lutUrl)](#Composer+enableLUTPass)
  - [.setlutEnabled(lutEnabled)](#Composer+setlutEnabled)
  - [.setLutIntensity(lutIntensity)](#Composer+setLutIntensity)
  - [.setLutType(lutType)](#Composer+setLutType)
  - [.setPostProcessing(opts)](#Composer+setPostProcessing)

<a name="new_Composer_new"></a>

### new Composer(opts)

后期处理类

| Param                   | Type                 | Description          |
| ----------------------- | -------------------- | -------------------- |
| opts                    | <code>object</code>  | 后处理参数           |
| opts.ssrEnabled         | <code>boolean</code> | 是否开启环境反射     |
| opts.ssrDistance        | <code>number</code>  | 环境反射距离         |
| opts.ssrThickness       | <code>number</code>  | 环境反射强度         |
| opts.ssaoEnabled        | <code>boolean</code> | 全局阴影             |
| opts.ssaoRadius         | <code>number</code>  | 全局投影半径         |
| opts.ssaoMinDistance    | <code>number</code>  | 全局投影最小距离     |
| opts.ssaoMaxDistance    | <code>number</code>  | 全局投影最大距离     |
| opts.dofEnabled         | <code>boolean</code> | 是否开启景深模糊     |
| opts.dofFocus           | <code>number</code>  | 景深焦距             |
| opts.dofAperture        | <code>number</code>  | 景深孔径             |
| opts.dofMaxblur         | <code>number</code>  | 景深最大模糊程度     |
| opts.unrealBloomEnabled | <code>boolean</code> | 是否开启泛光         |
| opts.bloomRadius        | <code>number</code>  | 泛光半径             |
| opts.bloomStrength      | <code>number</code>  | 泛光强度             |
| opts.bloomThreshold     | <code>number</code>  | 泛光线性衰减程度     |
| opts.lutEnabled         | <code>boolean</code> | 是否开启             |
| opts.lutIntensity       | <code>number</code>  | lut 强度             |
| opts.lutType            | <code>number</code>  | lut 滤镜类型         |
| opts.lutUrl             | <code>string</code>  | lut 滤镜素材地址     |
| opts.outlineEnabled     | <code>boolean</code> | 是否泛光             |
| opts.gammaEnabled       | <code>boolean</code> | 是否开启颜色校正     |
| opts.smaaEnabled        | <code>boolean</code> | 是否开启 smaa 抗锯齿 |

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

### composer.enableUnrealBloomPass(unrealBloomEnabled, bloomRadius, bloomStrength, bloomThreshold)

开启泛光

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param              | Type                 | Description      |
| ------------------ | -------------------- | ---------------- |
| unrealBloomEnabled | <code>boolean</code> | 是否开启泛光     |
| bloomRadius        | <code>number</code>  | 泛光半径         |
| bloomStrength      | <code>number</code>  | 泛光强度         |
| bloomThreshold     | <code>number</code>  | 泛光线性衰减程度 |

<a name="Composer+setBloomPassEnabled"></a>

### composer.setBloomPassEnabled(unrealBloomEnabled)

是否开启泛光

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param              | Type                 | Description |
| ------------------ | -------------------- | ----------- |
| unrealBloomEnabled | <code>boolean</code> | 是否开启    |

<a name="Composer+setBloomPassRadius"></a>

### composer.setBloomPassRadius(bloomRadius)

设置泛光半径

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param       | Type                | Description |
| ----------- | ------------------- | ----------- |
| bloomRadius | <code>number</code> | 泛光半径    |

<a name="Composer+setBloomPassThreshold"></a>

### composer.setBloomPassThreshold(bloomThreshold)

设置泛光线性衰减程度

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param          | Type                | Description      |
| -------------- | ------------------- | ---------------- |
| bloomThreshold | <code>number</code> | 泛光线性衰减程度 |

<a name="Composer+setBloomPassStrength"></a>

### composer.setBloomPassStrength(bloomStrength)

设置泛光强度

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param         | Type                | Description |
| ------------- | ------------------- | ----------- |
| bloomStrength | <code>number</code> | 泛光强度    |

<a name="Composer+enableSsaoPass"></a>

### composer.enableSsaoPass(ssaoEnabled, ssaoRadius, ssaoMinDistance, ssaoMaxDistance)

全局投影是否开启

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param           | Type                 | Default            | Description      |
| --------------- | -------------------- | ------------------ | ---------------- |
| ssaoEnabled     | <code>boolean</code> |                    | 全局投影开关     |
| ssaoRadius      | <code>number</code>  | <code>12.32</code> | 全局投影半径     |
| ssaoMinDistance | <code>number</code>  | <code>0.001</code> | 全局投影最小距离 |
| ssaoMaxDistance | <code>number</code>  | <code>0.3</code>   | 全局投影最大距离 |

<a name="Composer+setSSAOEnabled"></a>

### composer.setSSAOEnabled(ssaoEnabled)

设置全局阴影是否开启

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param       | Type                 | Description      |
| ----------- | -------------------- | ---------------- |
| ssaoEnabled | <code>boolean</code> | 全局阴影是否开启 |

<a name="Composer+setSSAORadius"></a>

### composer.setSSAORadius(ssaoRadius)

设置全局投影半径

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param      | Type                | Description  |
| ---------- | ------------------- | ------------ |
| ssaoRadius | <code>number</code> | 全局阴影半径 |

<a name="Composer+setSsaoMaxDistance"></a>

### composer.setSsaoMaxDistance(ssaoMaxDistance)

设置全局投影最大距离

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param           | Type                | Description      |
| --------------- | ------------------- | ---------------- |
| ssaoMaxDistance | <code>number</code> | 全局投影最大距离 |

<a name="Composer+setSsaoMinDistance"></a>

### composer.setSsaoMinDistance(ssaoMinDistance)

设置全局投影最小距离

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param           | Type                | Description      |
| --------------- | ------------------- | ---------------- |
| ssaoMinDistance | <code>number</code> | 全局投影最小距离 |

<a name="Composer+enableFocusPass"></a>

### composer.enableFocusPass(dofEnabled, dofFocus, dofAperture, dofMaxblur)

是否开启景深模糊

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param       | Type                 | Description      |
| ----------- | -------------------- | ---------------- |
| dofEnabled  | <code>boolean</code> | 景深开关         |
| dofFocus    | <code>number</code>  | 景深焦距         |
| dofAperture | <code>number</code>  | 景深孔径         |
| dofMaxblur  | <code>number</code>  | 景深最大模糊程度 |

<a name="Composer+setFocusEnabled"></a>

### composer.setFocusEnabled(dofEnabled)

设置是否开启景深

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param      | Type                 | Description |
| ---------- | -------------------- | ----------- |
| dofEnabled | <code>boolean</code> | 景深开关    |

<a name="Composer+setDofFocus"></a>

### composer.setDofFocus(dofFocus)

设置景深孔径

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param    | Type                | Description |
| -------- | ------------------- | ----------- |
| dofFocus | <code>number</code> | 景深孔径    |

<a name="Composer+setDofAperture"></a>

### composer.setDofAperture(dofAperture)

设置景深焦距

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param       | Type                | Description |
| ----------- | ------------------- | ----------- |
| dofAperture | <code>number</code> | 景深焦距    |

<a name="Composer+setDofMaxblur"></a>

### composer.setDofMaxblur(dofMaxblur)

设置景深最大模糊程度

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param      | Type                | Description      |
| ---------- | ------------------- | ---------------- |
| dofMaxblur | <code>number</code> | 景深最大模糊程度 |

<a name="Composer+enableSmaaPass"></a>

### composer.enableSmaaPass(enable)

是否开启 smaa 抗锯齿

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param  | Type                 |
| ------ | -------------------- |
| enable | <code>boolean</code> |

<a name="Composer+enableLUTPass"></a>

### composer.enableLUTPass(lutEnabled, lutIntensity, lutType, lutUrl)

lut 滤镜

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param        | Type                 | Default                | Description      |
| ------------ | -------------------- | ---------------------- | ---------------- |
| lutEnabled   | <code>boolean</code> |                        | 是否开启         |
| lutIntensity | <code>number</code>  | <code>1</code>         | lut 强度         |
| lutType      | <code>number</code>  | <code>Lenox 340</code> | lut 滤镜类型     |
| lutUrl       | <code>string</code>  |                        | lut 滤镜素材地址 |

<a name="Composer+setlutEnabled"></a>

### composer.setlutEnabled(lutEnabled)

是否开启 lut 滤镜

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param      | Type                 | Description |
| ---------- | -------------------- | ----------- |
| lutEnabled | <code>boolean</code> | 是否开启    |

<a name="Composer+setLutIntensity"></a>

### composer.setLutIntensity(lutIntensity)

设置 lut 滤镜

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param        | Type                | Description  |
| ------------ | ------------------- | ------------ |
| lutIntensity | <code>number</code> | lut 滤镜强度 |

<a name="Composer+setLutType"></a>

### composer.setLutType(lutType)

设置 lut 滤镜类型

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param   | Type                | Description  |
| ------- | ------------------- | ------------ |
| lutType | <code>string</code> | lut 滤镜类型 |

<a name="Composer+setPostProcessing"></a>

### composer.setPostProcessing(opts)

设置后处理参数

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param                   | Type                 | Description          |
| ----------------------- | -------------------- | -------------------- |
| opts                    | <code>object</code>  | 后处理参数           |
| opts.ssrEnabled         | <code>boolean</code> | 是否开启环境反射     |
| opts.ssrDistance        | <code>number</code>  | 环境反射距离         |
| opts.ssrThickness       | <code>number</code>  | 环境反射强度         |
| opts.ssaoEnabled        | <code>boolean</code> | 全局阴影             |
| opts.ssaoRadius         | <code>number</code>  | 全局投影半径         |
| opts.ssaoMinDistance    | <code>number</code>  | 全局投影最小距离     |
| opts.ssaoMaxDistance    | <code>number</code>  | 全局投影最大距离     |
| opts.dofEnabled         | <code>boolean</code> | 是否开启景深模糊     |
| opts.dofFocus           | <code>number</code>  | 景深焦距             |
| opts.dofAperture        | <code>number</code>  | 景深孔径             |
| opts.dofMaxblur         | <code>number</code>  | 景深最大模糊程度     |
| opts.unrealBloomEnabled | <code>boolean</code> | 是否开启泛光         |
| opts.bloomRadius        | <code>number</code>  | 泛光半径             |
| opts.bloomStrength      | <code>number</code>  | 泛光强度             |
| opts.bloomThreshold     | <code>number</code>  | 泛光线性衰减程度     |
| opts.lutEnabled         | <code>boolean</code> | 是否开启             |
| opts.lutIntensity       | <code>number</code>  | lut 强度             |
| opts.lutType            | <code>number</code>  | lut 滤镜类型         |
| opts.lutUrl             | <code>string</code>  | lut 滤镜素材地址     |
| opts.outlineEnabled     | <code>boolean</code> | 是否泛光             |
| opts.gammaEnabled       | <code>boolean</code> | 是否开启颜色校正     |
| opts.smaaEnabled        | <code>boolean</code> | 是否开启 smaa 抗锯齿 |
