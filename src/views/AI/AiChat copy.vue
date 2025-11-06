<template>
  <div class="m-ai-chat">
    <div class="chat-session">
    </div>
    <div class="chat-message">
      <div class="chat-header">
        <!-- <div class="chat-title">{{ chatTitle }}</div> -->
        <!-- <a-input
          v-model:value="chatTitle"
          style="max-width: 100%; width: 120px; margin-bottom: 10px;"
        ></a-input> -->
      </div>
      <div ref="contentRef" id="chat-content" class="content">
        <ChatMessages
          :messages="messages"
          :loading="loading"
          :isAnswering="isAnswering"
        />
      </div>
      <!-- <PerfectScrollbarPlugin>
      </PerfectScrollbarPlugin> -->
      <div class="chat-footer">
        <div class="foot-container" :class="{ focus: isFocused }">
          <div class="input-content">
            <a-textarea
              ref="inputRef"
              v-model:value="question"
              class="input-textarea"
              placeholder="请输入问题"
              :autoSize="{
                minRows: 2,
                maxRows: 4
              }"
              @change="handleChange"
              @keydown.enter.native="handleQuestion"
              @focus="isFocused = true"
              @blur="isFocused = false"
            />
            <div class="input-propup"></div>
          </div>
          <div class="oprs">
            <div class="left"></div>
            <div class="right">
              <a-button
                type="primary"
                :loading="loading"
                :icon="h(ArrowUpOutlined)"
                shape="circle"
                :disabled="!question || loading"
                @click="handleQuestion"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { h, ref, reactive, onMounted, onUnmounted, nextTick } from 'vue'
  import { ArrowUpOutlined } from '@ant-design/icons-vue'
  import ChatMessages from './ChatMessages.vue'
  import { message } from 'ant-design-vue'
  import OpenAI from "openai"
  import api from '@/api'
  import parseJson from 'parse-json'
  // import 'highlight.js/styles/github.css'

  const loading = ref(false)
  const chatTitle = ref('询问今天的天气')
  const question = ref('')
  const contentRef = ref()
  const inputRef = ref()
  const isAnswering = ref(false)
  const isFocused = ref(false)
  const messages: any = ref([
    { role: "user", content: "vue属性传递的方法" },
    { role: "assistant", content: "999" },
    { role: "user", content: "vue属性传递的方法" },
    { role: "assistant", content: "t looks like your message might be incomplete or unclear. Could you provide more details or clarify what you're asking? I'm happy to help with any questions or topics you have! 😊" },
    { role: "user", content: "vue属性传递的方法" },
    { role: "assistant", content: "2025年的端午节是6月2日（星期一），根据中国的法定节假日安排：端午节放假时间：5月31日（星期六）至6月2日（星期一），共3天。调休安排：由于端午节恰逢周一，与周末（5月31日、6月1日）自然连休，因此无需调休。你可以提前规划假期安排，出行或休息放松哦！如果有其他问题，欢迎随时问我~ 😊" },
    { role: "user", content: "vue属性传递的方法" },
    { role: "assistant", content: "t looks like your message might be incomplete or unclear. Could you provide more details or clarify what you're asking? I'm happy to help with any questions or topics you have! 😊" },
    { role: "user", content: "vue属性传递的方法" },
    { role: "assistant", content: "2025年的端午节是6月2日（星期一），根据中国的法定节假日安排：端午节放假时间：5月31日（星期六）至6月2日（星期一），共3天。调休安排：由于端午节恰逢周一，与周末（5月31日、6月1日）自然连休，因此无需调休。你可以提前规划假期安排，出行或休息放松哦！如果有其他问题，欢迎随时问我~ 😊" },
    { role: "user", content: "vue属性传递的方法" },
    { role: "assistant", content: "t looks like your message might be incomplete or unclear. Could you provide more details or clarify what you're asking? I'm happy to help with any questions or topics you have! 😊" },
    { role: "user", content: "vue属性传递的方法" },
    { role: "assistant", content: "2025年的端午节是6月2日（星期一），根据中国的法定节假日安排：端午节放假时间：5月31日（星期六）至6月2日（星期一），共3天。调休安排：由于端午节恰逢周一，与周末（5月31日、6月1日）自然连休，因此无需调休。你可以提前规划假期安排，出行或休息放松哦！如果有其他问题，欢迎随时问我~ 😊" },
  ])
  const openai = new OpenAI({
    baseURL: 'https://api.deepseek.com',
    apiKey: 'sk-191ea1ac74914f468e81b3d0636ca0e4',
    dangerouslyAllowBrowser: true
  })
  const handleQuestion = async (e: any) => {
    console.log(question.value, '++++')
    if (e.keyCode === 13 && e.shiftKey) {
      return
    } else {
      e.preventDefault()
      if (!question.value.trim()) {
        message.warning('请输入问题')
        resetInputArea()
        return
      }
    }
    messages.value.push({
      role: 'user',
      content: question.value.trim(),
    })

    setTimeout(() => {
      // resetInputArea()
      fetchData()
      scrollToBottom()
    }, 500)
  }
  const fetchData = async () => {
    try {
      loading.value = true;
      messages.value.push({ role: 'assistant', content: '' })
      await nextTick()
      scrollToBottom()
      // const completion1 = await openai.chat.completions.create({
      //   messages: messages.value.slice(14, -1),
      //   // messages: messages.value.slice(0, -1),
      //   model: "deepseek-chat",
      //   stream: true,
      // })
      // console.log("🚀 ~ fetchData ~ completion:", completion1, typeof completion1)
      // return
      // const payload = {
      //   user: 'e67d8782-2175-4b8f-bc9d-bcf78f3f6c0f'
      // }
      // const ret: any = await api.getParameters(payload)
      // console.log("🚀 ~ fetchData ~ ret:", ret)
      // return
      // const completion = await api.chatMessage({
      //   inputs: {},
      //   query: question.value.trim(),
      //   response_mode: 'streaming',
      //   user: 'e67d8782-2175-4b8f-bc9d-bcf78f3f6c0f',
      //   conversation_id: '124b8e98-5fb1-4a47-97e3-55e97d08df2d',
      // })
      const payload = {
        inputs: {},
        query: question.value.trim(),
        response_mode: 'streaming',
        user: 'e67d8782-2175-4b8f-bc9d-bcf78f3f6c0f',
        // conversation_id: '124b8e98-5fb1-4a47-97e3-55e97d08df2d',
      }
      const completion = await fetch('http://10.61.104.231/v1/chat-messages', {
        method: 'POST',
        responseType: 'stream',
        headers: {
          Authorization: 'Bearer app-6EBva33JsEhFvDfWrGggkbyQ',
          // Authorization: 'Bearer app-Kzoi3m4kwBkcBtdO5kC3zDj9',
          'Content-Type': 'application/json; charset=utf-8',
        },
        body: JSON.stringify(payload)
      })
      const reader = completion.body?.getReader()
      const decoder = new TextDecoder('utf-8')
      let result = true
      while (result) {
        const { done, value } = await reader?.read() || {}
        if (done) {
          result = false
          break
        }
        // const chunk1 = decoder.decode(value).split('\n')
        const chunk = decoder.decode(value).split('\n').filter(Boolean).forEach(item => {
          let text = item.replace(/^data: /, '')
          if (text === '[DONE]') {
            return
          }
          try {
            // console.log('>>', unescape(text))
            text = JSON.parse(text)
            if (text.event === 'message' && text.answer) {
              messages.value.at(-1).content += text.answer
            }
            // console.log("🚀 ~ fetchData ~ chunk:", text)
          } catch(error) {
            // console.log("🚀 ~ fetchData ~ error:", error)
            // console.error("Error processing chunk:", text)
          }
        })
      }
      loading.value = false
      isAnswering.value = true
      for (const chunk of completion) {
        console.log("🚀 ~ forawait ~ chunk:", chunk)
        if (chunk.event === 'message' && chunk.answer) {
          messages.value.at(-1).content += chunk.answer
        }
        // scrollToBottom()
      }
      // for await (const chunk of completion) {
      //   console.log("🚀 ~ forawait ~ chunk:", chunk)
      //   if (chunk.event === 'message' && chunk.answer) {
      //     messages.value.at(-1).content += chunk.answer
      //   }
      //   // scrollToBottom()
      // }
      isAnswering.value = false
      await nextTick()
      scrollToBottom()
    } catch (error: any) {
      console.log("🚀 ~ fetchData ~ error:", error)
      loading.value = false
      messages.value.at(-1).content = 'error.message'
      isAnswering.value = false
    }
  }

  const resetInputArea = () => {
    question.value = ''
    handleChange()
  }
  const handleChange = async () => {
    await nextTick()
    const inputDom: any = document.querySelector('.input-textarea')
    if (inputDom) {
      const minHeight = inputDom.offsetHeight + 'px'
      console.log("🚀 ~ handleChange ~ minHeight:", minHeight)
      const propupDom: any = document.querySelector('.input-propup')
      if (propupDom) {
        propupDom.style.minHeight = minHeight
      }
    }
  }
  const scrollToBottom = () => {
    const dom = document.getElementById('chat-content')
    // console.log("🚀 ~ scrollToBottom ~ dom:", dom.scrollHeight, dom.scrollTop)
    if (dom) {
      if (!isAnswering.value || (dom.scrollHeight - dom.clientHeight - dom.scrollTop) < 100) {
        dom.scrollTop = dom.scrollHeight - dom.clientHeight
      }
    }
  }

  onMounted(() => {
  })
  onUnmounted(() => {
  })
</script>

<style scoped lang='less'>
.m-ai-chat {
  height: 100%;

  .chat-message {
    position: relative;
    height: 100%;

    .content {
      height: calc(100% - 120px);
      padding-bottom: 20px;
      overflow-y: auto;
      padding-right: 5px;
    }
  }

  .chat-header {
    flex: 1 1 0%;
    min-width: 0px;
    display: flex;
    place-content: center;
    z-index: 12;

    .chat-title {
      cursor: pointer;
      white-space: nowrap;
      text-overflow: ellipsis;
      color: var(--color-text-primary);
      box-sizing: border-box;
      max-width: 100%;
      height: 40px;
      transition: box-shadow .2s cubic-bezier(.4,0,.2,1);
      border-radius: 12px;
      padding: 8px 12px;
      font-size: 16px;
      font-weight: 600;
      line-height: 24px;
      overflow: hidden;

      &:hover {
        box-shadow: inset 0 0 0 1px rgb(229, 229, 229);
      }
    }
  }

  .chat-footer {
    position: absolute;
    flex-direction: column;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    z-index: 7;
    align-items: center;
    margin-top: auto;

    .foot-container {
      padding: 14px;
      position: relative;
      display: flex;
      flex-direction: column;
      cursor: text;
      box-sizing: border-box;
      width: 100%;
      font-size: 16px;
      line-height: 28px;
      // transition: box-shadow var(--ds-transition-duration) var(--ds-ease-in-out);
      box-shadow: none;
      background-color: rgb(243, 244, 246);
      border-radius: 24px;
      border: 1px solid rgba(0, 0, 0, 0.06);
      transition: all 0.2s ease-in-out;

      &.focus {
        border-color: var(--color-primary);
      }
    }

    .input-content {
      position: relative;
      margin: 0 4px;
      max-height: 250px;

      .input-textarea, .input-propup {
        font-size: inherit;
        line-height: inherit;
        word-break: break-word;
        white-space: pre-wrap;
        border: none;
        width: 100%;
        margin: 0;
        padding: 0;
        font-family: inherit;
        display: block;
        top: 0;
        bottom: 0;
        left: 0;
        right: 0;
        overflow: auto;
      }

      .input-textarea {
        position: absolute;
        resize: none;
        border: none !important;
        outline: none !important;
        box-shadow: none !important;
        background-color: transparent;
      }
      .input-propup {
        visibility: hidden;
        pointer-events: none;
        min-height: 56px;
        transition: min-height 0.2s ease-in-out;
      }
    }

    .oprs {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 4px;
    }
  }
}
</style>
