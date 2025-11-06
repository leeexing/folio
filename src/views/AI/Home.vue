<template>
  <div class="m-home">
    <AiChat />
  </div>
</template>

<script setup lang="ts">
  import { h, ref, reactive, onMounted, onUnmounted } from 'vue'
  import {
    ArrowRightOutlined,
    SyncOutlined,
    CaretDownOutlined,
    CaretUpOutlined
  } from '@ant-design/icons-vue'
  import { message } from 'ant-design-vue'
  import OpenAI from "openai";
  import Markdown from "vue3-markdown-it"
  import AiChat from '../AI/AiChat.vue'

  // const question = ref('')
  // const answer = ref('')
  // const chat = ref(null)
  // const typed = ref()
  // const isThinking = ref(false)
  // const chatList: any = ref([])

  // const messages = ref([
  //   { role: "model", content: "vue属性传递的方法" },
  //   { role: "user", content: "vue属性传递的方法" }
  // ])
  // const openai = new OpenAI({
  //   baseURL: 'https://api.deepseek.com',
  //   apiKey: 'sk-191ea1ac74914f468e81b3d0636ca0e4',
  //   dangerouslyAllowBrowser: true
  // })
  // const handleQuestion = async () => {
  //   const completion = await openai.chat.completions.create({
  //     messages: [{ role: "system", content: "vue属性传递的方法" }],
  //     model: "deepseek-chat",
  //     stream: true,
  //   });
  //   for await (const chunk of completion) {
  //     answer.value += chunk.choices[0].delta.content
  //   }
  // }

  onMounted(() => {
  })
  onUnmounted(() => {
  })
</script>

<style lang="less">
.m-home {
  height: 100%;
  padding: 0 100px;
}
</style>
