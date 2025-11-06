# 项目

## 简介

集成应用平台

## 备注

### 字体引入不生效的问题

[亲身踩坑 多种方法帮你解决 Failed to decode downloaded font VUE 引入字体没有效果](https://blog.csdn.net/Youweretrouble/article/details/129451853)

### 备选 table 插件

[vxe-table](https://vxetable.cn/#/table/start/install)

## 技术栈

- highlight.js
- typed-js
- markdown-it
- md-editor-v3
- 流式传输：@microsoft/fetch-event-source


## 参考资料

- https://gitee.com/open4jj/fetch-event-source/blob/main/src/hooks/useChatStream.ts
- https://blog.csdn.net/weixin_42050406/article/details/146207957
- [参考网站](https://pdsuwwz.github.io/chatgpt-vue3-light-mvp/#/chat)
- [vue3-deepseek-chat](https://github.com/yangjiajin1/vue3-deepseek-chat/blob/main/src/views/chat/components/Message/Text.vue)
- [deepseek-chat](https://euzhi.com/)
- [vue3-markdown-it](https://github.com/JanGuillermo/vue3-markdown-it)
- [chatgpt-web](https://github.com/Chanzhaoyu/chatgpt-web/blob/main/src/views/chat/index.vue)

## 滚动条

1. simplebar-vue
2. perfect-scrollbar
3. vue3-perfect-scrollbar

测试下来，第一个更好，尤其是在大屏缩放的时候，不会出现滚动条样式异常的问题【参考docs文件夹】
第二个的优点是可以封装成自定义指令
第三个就是借用 `perfect-scrollbar` 进行封装的。还不太好用

