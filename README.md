<img src="src/icons/svg/logo.svg" width="64" height="64" alt="叠页标志">

# Folio · 叠页

## 简介

个人开发学习仓库，收录 Vue 组件、交互原型、三维场景和 AI 应用实验。

## 备注

### 字体引入不生效的问题

[亲身踩坑 多种方法帮你解决 Failed to decode downloaded font VUE 引入字体没有效果](https://blog.csdn.net/Youweretrouble/article/details/129451853)

## 备选 table 插件

[vxe-table](https://vxetable.cn/#/table/start/install)

## 技术栈

- highlight.js
- typed-js
- markdown-it
- md-editor-v3
- 流式传输：@microsoft/fetch-event-source

## 大屏组件拖动

1. [vue-draggable-resizable](https://www.npmjs.com/package/vue-draggable-resizable)
2. [可视化数据大屏](https://vue.jeesite.com/js/visual/view/1)

## 滚动条

1. [simplebar-vue](https://github.com/Grsmto/simplebar/blob/master/packages/simplebar/README.md#options)
2. perfect-scrollbar
3. vue3-perfect-scrollbar

测试下来，第一个更好，尤其是在大屏缩放的时候，不会出现滚动条样式异常的问题【参考docs文件夹】
第二个的优点是可以封装成自定义指令
第三个就是借用 `perfect-scrollbar` 进行封装的。还不太好用

## 内容滚动

1. [vue-seamless-scroll](https://chenxuan0000.github.io/vue-seamless-scroll/guide/#npm)
2. [vue3-seamless-scroll](https://www.npmjs.com/package/vue3-seamless-scroll)

