<!--
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2021-10-22 15:37:43
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-05-23 17:54:48
 * @FilePath: \ftthree\README.md
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

# ftthree

three 132 版本 扩展 api

#### 软件架构

结合常用的业务场景，基于 three，提供了一些快捷的 api 接口和方法提高开发人员的开发效率

- ftthree.Viewer 场景初始化类
- ftthree.MathUtils 辅助工具类 提供了坐标转换方法
- ftthree.DrawHelper 标绘类
- ftthree.LayerService 地图瓦片类
- ftthree.Pop 弹窗类
- ftthree.Entity 几何要素类
- ftthree.LoadService 加载模型类

#### 更新文档

yarn run jsdocs2md

更新后会在 newcode 文件夹下生成最新的文档，再替换到 code 文件夹下的对应目录

#### 生成文档

yarn run docs:dev

#### 打包构建

yarn run build

#### 打包发布

yarn publish

name：发布的包名，默认是上级文件夹名。不得与现在 npm 中的包名重复。包名不能有大写字母/空格/下滑线!
version：你这个包的版本，默认是 1.0.0。对于 npm 包的版本号有着一系列的规则，模块的版本号采用 X.Y.Z 的格式，具体体现为：
1、修复 bug，小改动，增加 z。
2、增加新特性，可向后兼容，增加 y
3、有很大的改动，无法向下兼容,增加 x
description：项目简介
mian：入口文件，默认是 Index.js，可以修改成自己的文件
scripts：包含各种脚本执行命令
