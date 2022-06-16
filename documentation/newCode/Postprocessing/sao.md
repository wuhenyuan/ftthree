---
title: sao
---

# sao

## Functions

<dl>
<dt><a href="#setSaoParams">setSaoParams(composer, root0)</a></dt>
<dd><p>设置sao参数</p>
</dd>
<dt><a href="#setSsaoParams">setSsaoParams(composer, root0)</a></dt>
<dd><p>设置环境光遮蔽参数</p>
</dd>
</dl>

<a name="setSaoParams"></a>

## setSaoParams(composer, root0)

设置 sao 参数

**Kind**: global function

| Param                  | Type                  | Description |
| ---------------------- | --------------------- | ----------- |
| composer               | <code>Composer</code> | 后处理类    |
| root0                  | <code>object</code>   | 参数        |
| root0.saoBias          | <code>number</code>   | bias        |
| root0.saoIntensity     | <code>number</code>   | 强度        |
| root0.saoScale         | <code>number</code>   | 比例        |
| root0.saoKernelRadius  | <code>number</code>   | 半径        |
| root0.saoMinResolution | <code>number</code>   | 分辨率      |

<a name="setSsaoParams"></a>

## setSsaoParams(composer, root0)

设置环境光遮蔽参数

**Kind**: global function

| Param              | Type                  | Description |
| ------------------ | --------------------- | ----------- |
| composer           | <code>Composer</code> | 后处理类    |
| root0              | <code>object</code>   | 参数        |
| root0.kernelRadius | <code>number</code>   | 半径        |
| root0.maxDistance  | <code>number</code>   | 最大距离    |
| root0.minDistance  | <code>number</code>   | 最小距离    |
