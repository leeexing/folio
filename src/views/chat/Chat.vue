<template>
  <div class="m-app-ai-chat">
    <nav v-if="isMobile">
      <LeftOutlined @click="router.go(-1)" />
      <span class="title">对话</span>
      <SvgIcon name="user" size="24" />
    </nav>
    <div
      class="chat-message"
      :style="{
        height: isMobile ? '100vh' : '100%',
        'padding-top': isMobile ? '60px' : '0'
      }"
    >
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
      <div class="chat-footer">
        <transition name="fade">
          <a-button
            v-show="showBackBottomBtn"
            type="primary"
            shape="circle"
            class="scroll-to-bottom"
            @click="scrollToBottom"
            :icon="h(DownOutlined)"
          />
        </transition>
        <div class="foot-container" :class="{ focus: isFocused }">
          <div v-if="fileList.length" class="files-container mb-10px">
            <div v-for="(item, index) in fileList" :key="index" class="file-item">
              <div
                class="close"
                :style="{ opacity: isMobile ? 1 : 'none' }"
                @click="removeFile(index)"
              ></div>
              <img :src="item" alt="" srcset="">
            </div>
          </div>
          <div class="input-content">
            <a-textarea
              ref="inputRef"
              v-model:value="question"
              class="input-textarea"
              placeholder="请输入您的问题..."
              :autoSize="{
                minRows: 3,
                maxRows: 5
              }"
              @change="handleChange"
              @keydown.enter.native="handleQuestion"
              @focus="isFocused = true"
              @blur="isFocused = false"
            />
            <div class="input-propup"></div>
          </div>
          <div class="oprs">
            <div class="left">
              <AgentList
                v-model="agentId"
                :isAnswering="isAnswering"
                @onChange="handleAgentChange"
              />
              <FileUpload
                class="ml-1"
                @onChange="handleFileChange"
              />
            </div>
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
  import { h, ref, onMounted, onUnmounted, nextTick } from 'vue'
  import {
    ArrowUpOutlined,
    LeftOutlined,
    DownOutlined,
  } from '@ant-design/icons-vue'
  import ChatMessages from './components/ChatMessages.vue'
  import AgentList from './components/AgentList.vue'
  import { message } from 'ant-design-vue'
  import { useRouter, useRoute } from 'vue-router'
  import api from '@/api'
  import axios from 'axios'
  import Auth from '@/utils/auth'
  import { checkIsMobile } from '@/utils'
  import { useAppStore, useUserStore } from '@/store'

  const appStore = useAppStore()
  const userStore = useUserStore()
  const isMobile = ref(false)
  const router = useRouter()
  const loading = ref(false)
  const chatTitle = ref('询问今天的天气')
  const question = ref('')
  const contentRef = ref()
  const inputRef = ref()
  const isAnswering = ref(false)
  const isFocused = ref(false)
  const messages: any = ref([
    { role: "user", content: "vue属性传递的方法", images: [
      'https://images.unsplash.com/photo-1506729623306-b5a934d88b53?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTR8fGljb258ZW58MHx8MHx8fDA%3D',
      'https://images.unsplash.com/photo-1506729623306-b5a934d88b53?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTR8fGljb258ZW58MHx8MHx8fDA%3D',
    ] },
    { role: "assistant", content: "999" },
    { role: "user", content: "vue属性传递的方法" },
    // { role: "assistant", content: "t looks like your message might be incomplete or unclear. Could you provide more details or clarify what you're asking? I'm happy to help with any questions or topics you have! 😊" },
    // { role: "user", content: "vue属性传递的方法" },
    // { role: "assistant", content: "2025年的端午节是6月2日（星期一），根据中国的法定节假日安排：端午节放假时间：5月31日（星期六）至6月2日（星期一），共3天。调休安排：由于端午节恰逢周一，与周末（5月31日、6月1日）自然连休，因此无需调休。你可以提前规划假期安排，出行或休息放松哦！如果有其他问题，欢迎随时问我~ 😊" },
    // { role: "user", content: "vue属性传递的方法" },
    // { role: "assistant", content: "t looks like your message might be incomplete or unclear. Could you provide more details or clarify what you're asking? I'm happy to help with any questions or topics you have! 😊" },
    // { role: "user", content: "vue属性传递的方法" },
    // { role: "assistant", content: "2025年的端午节是6月2日（星期一），根据中国的法定节假日安排：端午节放假时间：5月31日（星期六）至6月2日（星期一），共3天。调休安排：由于端午节恰逢周一，与周末（5月31日、6月1日）自然连休，因此无需调休。你可以提前规划假期安排，出行或休息放松哦！如果有其他问题，欢迎随时问我~ 😊" },
    // { role: "user", content: "vue属性传递的方法" },
    // { role: "assistant", content: "t looks like your message might be incomplete or unclear. Could you provide more details or clarify what you're asking? I'm happy to help with any questions or topics you have! 😊" },
    // { role: "user", content: "vue属性传递的方法" },
    // { role: "assistant", content: "2025年的端午节是6月2日（星期一），根据中国的法定节假日安排：端午节放假时间：5月31日（星期六）至6月2日（星期一），共3天。调休安排：由于端午节恰逢周一，与周末（5月31日、6月1日）自然连休，因此无需调休。你可以提前规划假期安排，出行或休息放松哦！如果有其他问题，欢迎随时问我~ 😊" },
  ])
  const fileList: any = ref([])
  const handleFileChange = (imgUrl: string) => {
    fileList.value.push(imgUrl)
  }
  const removeFile = (index: number) => {
    fileList.value.splice(index, 1)
  }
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
      // role: userStore.name,
      content: question.value.trim(),
      images: fileList.value.slice(),
    })

    setTimeout(() => {
      resetInputArea()
      fetchBailianData()
      // fetchData()
      scrollToBottom()
    }, 500)
  }


  const agentId: any = ref('')
  const apiKey = ref()
  const appId = ref()
  const handleAgentChange = (id: string) => {
    const item: any = appStore.appList.find((it: any) => it.applicationId == id)
    console.log("🚀 ~ handleAgentChange ~ item:", item)
    apiKey.value = item?.bailianApiKey
    appId.value = item?.bailianAppId
    messages.value.length = 0
    sessionId.value = undefined
    showBackBottomBtn.value = false
  }

  const fetchBailianData = async () => {
    loading.value = true;
    messages.value.push({ role: 'assistant', content: '' })
    await nextTick()
    scrollToBottom()

    const payload = {
      message: messages.value.at(-2).content,
      urlList: fileList.value,
      appId: appId.value,
      apiKey: apiKey.value,
      sessionId: sessionId.value
    }
    try {
      const response: any = await api.chat(payload, {
        adapter: 'fetch',
        responseType: 'stream', // 用于处理流式响应
        timeout: 5 * 60 * 1000
      })
      loading.value = false
      isAnswering.value = true
      fileList.value.length = 0
      console.log(response, response.body)
      const decoder = new TextDecoder('utf-8')
      for await (const part of response) {
        const chunk = decoder.decode(part)
        // const chunk = decoder.decode(part, { stream: true })
        console.log("🚀 ~ fetchBailianData ~ chunk:", chunk)
        chunk.split('\n').forEach(item => {
          if (!item.startsWith('data:') && !item.startsWith('{')) {
            return
          }
          let text = item.replace(/^data:/g, '')
          if (!text) return
          if (!text.startsWith('{')) return
          try {
            let obj = JSON.parse(text)
            // console.log("🚀 ~ fetchData ~ obj:", obj)
            if (obj.content) {
              messages.value.at(-1).content += obj.content
              sessionId.value = obj.sessionId
            }
          } catch(error) {
            console.error("Error processing chunk:", text)
          }
        })
        scrollToBottom()
      }
      isAnswering.value = false
      await nextTick()
      scrollToBottom()
    } catch (error) {
      console.log("🚀 ~ fetchData ~ error:", error)
      loading.value = false
      // messages.value.at(-1).content = 'error.message'
      isAnswering.value = false
    }
  }

  const sessionId = ref()
  const fetchData = async () => {
    console.log(appId.value, apiKey.value, '>>>>')
    if (!appId.value || !apiKey.value) return
    try {
      loading.value = true
      messages.value.push({ role: 'assistant', content: '' })
      await nextTick()
      scrollToBottom()

      const url = `https://dashscope.aliyuncs.com/api/v1/apps/${appId.value}/completion`
      const data = {
        input: {
          prompt: messages.value.at(-2).content,
          image_list: fileList.value,
          session_id: sessionId.value
        },
        parameters: {
          incremental_output : true // 增量输出
        },
        debug: {}
      };
      const completion = await fetch(url, {
        method: 'POST',
        responseType: 'stream',
        headers: {
          Authorization: `Bearer ${apiKey.value}`,
          'Content-Type': 'application/json; charset=utf-8',
          'X-DashScope-SSE': 'enable' // 流式输出
        },
        body: JSON.stringify(data)
      })
      console.log("🚀 ~ fetchData ~ completion:", completion)
      loading.value = false
      isAnswering.value = true
      const reader = completion.body?.getReader()
      const decoder = new TextDecoder('utf-8')
      let result = true
      while (result) {
        const { done, value } = await reader?.read() || {}
        if (done) {
          result = false
          break
        }
        decoder.decode(value).split('\n').filter(Boolean).forEach(item => {
          if (!item.startsWith('data:')) {
            return
          }
          let text = item.replace(/^data:/g, '')
          console.log(text)
          // try {
          //   let obj = JSON.parse(text)
          //   // console.log("🚀 ~ fetchData ~ obj:", obj)
          //   if (obj.output.text) {
          //     messages.value.at(-1).content += obj.output.text
          //     sessionId.value = obj.output.session_id
          //   }
          // } catch(error) {
          //   console.error('🚀 ~ Error processing chunk:', text)
          // }
        })
        scrollToBottom()
      }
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
      if (!isAnswering.value || (dom.scrollHeight - dom.clientHeight - dom.scrollTop) < 150) {
        dom.scrollTop = dom.scrollHeight - dom.clientHeight
      }
    }
  }

  const showBackBottomBtn = ref(false)
  const scrollListener = () => {
    const dom = document.getElementById('chat-content')
    if (dom) {
      if ((dom.scrollHeight - dom.clientHeight - dom.scrollTop) > 300) {
        showBackBottomBtn.value = true
      } else {
        showBackBottomBtn.value = false
      }
    }
  }

  const route = useRoute()
  onMounted(async () => {
    const dom = document.getElementById('chat-content')
    dom && dom.addEventListener('scroll', scrollListener)
    isMobile.value = route.name === 'appChat' && checkIsMobile()
    if (!appStore.appList.length) {
      try {
        const ret: any = await api.getAppData({ page: 1, size: 100 })
        if (ret.status === 200) appStore.setApp(ret.data.records)
      } catch {
        message.warning('应用列表加载失败，请刷新后重试')
      }
    }
    agentId.value = route.query.appId
    console.log("🚀 ~ agentId.value:", agentId.value)
    handleAgentChange(agentId.value)
  })
  onUnmounted(() => {
    const dom = document.getElementById('chat-content')
    dom && dom.removeEventListener('scroll', scrollListener)
  })
</script>

<style lang='less'>
.m-app-ai-chat {
  position: relative;
  // height: 100vh;
  height: 100%;
  // background-image: linear-gradient(180deg,rgba(249,250,251,0.9),rgba(242,244,247,0.9) 90.48%);

  nav {
    position: absolute;
    left: 0;
    top: 0;
    // width: 100vw;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px;
    background: var(--bg-panel-2);
    z-index: 9;

    .title {
      font-size: 20px;
    }
  }

  .chat-message {
    position: relative;
    height: 100%;
    display: flex;
    flex-direction: column;
    padding-top: 55px;

    .content {
      flex: 1 1 0%;
      // height: calc(100% - 120px);
      padding: 5px 5px 20px;
      overflow-y: auto;
      overflow-x: hidden;
    }
  }

  .chat-header {
    // flex: 1 1 0%;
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
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    margin: auto 5px 5px;
    z-index: 9;

    .scroll-to-bottom {
      position: absolute;
      top: -40px;
      z-index: 10;
      border-radius: 50%;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    }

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
      background-color: var(--bg-panel-2);
      border-radius: 10px;
      border: 1px solid var(--border-line);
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
        min-height: 84px;
        transition: min-height 0.2s ease-in-out;
      }
    }

    .files-container {
      display: flex;
      padding-bottom: 10px;
      border-bottom: 1px solid #4f596614;

      .file-item {
        position: relative;
        width: 60px;
        height: 60px;
        margin-right: 10px;
        background-color: var(--bg-panel);
        border-radius: 5px;
        box-shadow: 0px 2px 4px -2px rgba(16, 24, 40, 0.06), 0px 4px 8px -2px rgba(16, 24, 40, 0.10);;
        cursor: pointer;

        &:hover {
          .close {
            opacity: 1;
          }
        }

        img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        .close {
          position: absolute;
          top: -6px;
          right: -6px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 20px;
          height: 20px;
          padding: 2px;
          background: var(--bg-panel);
          border: none;
          border-radius: 50%;
          cursor: pointer;
          transition: all 0.2s ease;
          border: 1px solid #10182824;
          opacity: 0;

          &::before,
          &::after {
            content: "";
            position: absolute;
            width: 12px;
            height: 1px;
            background-color: currentColor;
            border-radius: 1px;
          }

          &::before {
            transform: rotate(45deg);
          }
          &::after {
            transform: rotate(-45deg);
          }

          &:hover {
            background-color: var(--bg-hover);
          }
        }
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
