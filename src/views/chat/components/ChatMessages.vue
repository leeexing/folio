<template>
  <div class="container-message">
    <template v-if="messages.length">
      <div
        v-for="(item, index) in messages"
        :key="`message_${index}`"
        class="message-container"
        :class="[item.role]"
      >
        <div
          v-if="item.role === 'assistant' || item.content"
          :class="[
            'message-item',
            item.role === 'assistant' ? 'message-item-assistant' : 'message-item-user'
          ]"
        >
          <!-- 模型头像 -->
          <a-avatar
            v-if="item.role === 'assistant'"
            :src="aiAvatar"
            size="large"
            class="mr-2 avatar"
          />

          <!-- 消息内容 -->
          <div class="message-item-detail">
            <div class="message-item-content">
              <div class="message-item-text">
                <!-- <Markdown :source="item.content || '思考中...'" /> -->
                <template v-if="item.content.trim()">
                   <Markdown :source="item.content" />
                 </template>
                 <p v-else>
                  思考中 <span class="wptc_dots">...</span>
                 </p>
              </div>
              <!-- <div v-if="item.role === 'user'" class="oprs-user">
                <a-tooltip title="复制">
                  <CopyOutlined
                    @click="onCopy(item.content)"
                  />
                </a-tooltip>
              </div> -->
            </div>

            <!-- 用户上传的图像 -->
            <div
              v-if="item.images && item.images.length > 0"
              style="display: flex; justify-content: flex-end; margin-top: 5px"
            >
              <div
                v-for="it in item.images"
                :key="it.images"
                class="ml-2"
              >
                <a-image
                  :src="it"
                  :width="50"
                />
              </div>
            </div>

            <!-- <div v-show="!isAnswering && item.role === 'assistant'" class="oprs">
              <a-tooltip title="复制">
                <CopyOutlined @click="onCopy(item.content)" />
              </a-tooltip>
              <a-tooltip title="刷新">
                <SyncOutlined class="mx-2" @click="" />
              </a-tooltip>
              <a-tooltip title="喜欢">
                <LikeOutlined @click="handleLike(item, 1)" />
              </a-tooltip>
              <a-tooltip title="不喜欢">
                <DislikeOutlined class="mx-2" @click="handleLike(item, 0)" />
              </a-tooltip>
            </div> -->
          </div>

          <!-- 用户头像 -->
          <a-avatar
            v-if="item.role === 'user'"
            :src="userAvatar"
            size="large"
            class="ml-2 avatar"
          />
        </div>
      </div>
    </template>
    <div v-else class="empty-box">
      <a-empty class="mt-8" description="暂无对话信息"></a-empty>
    </div>
  </div>
</template>

<script setup>
  import { h, nextTick, getCurrentInstance } from 'vue'
  import { message } from 'ant-design-vue'
  import {
    LoadingOutlined,
    CopyOutlined,
    SyncOutlined,
    LikeOutlined,
    DislikeOutlined
  } from '@ant-design/icons-vue'
  import Markdown from "vue3-markdown-it"
  import aiAvatar from "@/assets/images/ai/ai.svg"
  // import userAvatar from "@/icons/svg/logo.svg"
  // import userAvatar from "@/assets/images/ai/user.png"
  import userAvatar from "@/assets/images/ai/user.svg"
  // 风格不一样，代码块底色 monokai为黑色，githu 为白色
  // import 'highlight.js/styles/monokai.css'
  import 'highlight.js/styles/github.css'

  const props = defineProps({
    messages: {
      type: Array,
      default: () => [],
    },
    loading: {
      type: Boolean,
      default: false,
    },
    isAnswering: {
      type: Boolean,
      default: false,
    }
  })

  const { proxy } = getCurrentInstance()

  const onCopy = (copyText) => {
    proxy.$copyText(copyText).then(() => {
      message.success('复制成功')
    })
  }
  const handleLike = (item, like) => {
    message.destroy()
    message.success(like ? '喜欢' : '不喜欢')
  }
  const onError = () => {
    nextTick(() => {
      message.error('复制失败')
    })
  }

</script>

<style lang="less">
.container-message {
  width: 100%;
  min-height: 100%;

  .message-container:last-child {
    .oprs {
      opacity: 1;
    }
  }
}

.empty-box {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.message-container {
  margin-bottom: 12px;

  &:hover {
    .oprs-user {
      opacity: 1;
    }
  }
}

.message-item {
  display: flex;

  .avatar {
    flex-shrink: 0;
  }

  &-user {
    justify-content: end;
    padding-bottom: 20px;
    padding-left: 45px;

    .message-item-detail {
      p {
        margin-top: 4px;
        margin-bottom: 4px;
      }
    }
  }

  &-assistant {
    justify-content: start;

    .message-item-content {
      background-color: transparent;
    }

    .message-item-text {
      min-height: 45px;
      padding-left: 0;
    }

    .message-item-detail {
      flex: 1;
      max-width: calc(100% - 60px);
    }
  }

  &-detail {
    // padding-bottom: 5px;

    .oprs {
      display: flex;
      align-items: center;
      margin-top: 5px;;
      color: var(--text-sub);
      opacity: 0;
      transition: all .3s;

      .anticon {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 28px;
        height: 28px;
        border-radius: 8px;
        cursor: pointer;

        &:hover {
          background-color: var(--bg-hover);
        }
      }
    }

    &:hover {
      .oprs {
        opacity: 1;
      }
    }
  }

  &-content {
    position: relative;
    background-color: var(--accent-soft);
    position: relative;
    border-radius: 8px;
    padding: 5px 0;

    .oprs-user {
      position: absolute;
      left: -40px;
      top: 50%;
      transform: translateY(-15px);
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: all .3s;

      .anticon {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 28px;
        height: 28px;
        color: var(--text-sub);
        border-radius: 8px;
        cursor: pointer;

        &:hover {
          background-color: var(--bg-hover);
        }
      }
    }

    table {
      width: 100%;
      border-collapse: collapse;
    }

    table, th, td {
      border: 1px solid var(--border-line);
    }

    th, td {
      padding: 8px;
      text-align: left;
    }

    th {
      background-color: var(--bg-panel-2);
    }
  }

  &-text {
    padding: 0rem 12px;
    position: relative;
    font-size: 0.875rem;
    line-height: 1.4;

    p {
      margin-bottom: 0.5rem;
      line-height: 1.5;
      word-break: break-all;
    }

    img {
      max-width: 100%;
    }

    pre {
      margin: 0.5rem 0;
      font-size: 0.8125rem;
      // max-width: 100%;
      overflow-x: auto;
      white-space: pre-wrap;
      word-wrap: break-word;
      min-width: 100px;
    }

    code {
      font-size: 0.8125rem;
      // max-width: 100%;
      overflow-x: auto;
      white-space: pre-wrap;
      word-wrap: break-word;
      background-color: var(--bg-panel-2);
    }
    // :deep(p) {
    //   margin: 0.5rem 0;
    // }

    // :deep(pre) {
    //   margin: 0.5rem 0;
    //   font-size: 0.8125rem;
    //   max-width: 100%;
    //   overflow-x: auto;
    //   white-space: pre-wrap;
    //   word-wrap: break-word;
    // }

    // :deep(code) {
    //   font-size: 0.8125rem;
    //   max-width: 100%;
    //   overflow-x: auto;
    //   white-space: pre-wrap;
    //   word-wrap: break-word;
    // }
  }
}

.wptc_dots {
    display: inline-block;
    animation: dots 2s steps(4) infinite;
    clip-path: inset(0 1ch 0 0);
    // font-family: monospace;
    font-size: 20px;
    line-height: 16px;
    width: 16px;
}
@keyframes dots {
  100% {
    clip-path: inset(0 -1ch 0 0);
  }
}
</style>
