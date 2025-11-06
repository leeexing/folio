<template>
  <div class="m-ai-helper">
    <AliwangwangOutlined
      v-if="!visible"
      class="icon-helper"
      style="font-size: 30px; color: #fff"
      @click="handleChat"
    />
    <CloseOutlined
      v-else
      class="icon-close"
      style="font-size: 20px; color: #fff"
      @click="handleClose"
    />
  </div>

  <div
    v-if="visible"
    id="ai-helper"
    :class="{ expand: isExpand }"
  >
    <div class="title">
      <span>AI小助手</span>
      <ShrinkOutlined
        v-if="isExpand"
        style="transform: rotate(90deg);"
        @click="isExpand = false"
      />
      <ExpandAltOutlined
        v-else
        style="transform: rotate(90deg);"
        @click="isExpand = true"
      />
    </div>
    <div class="container">
      <AiChat />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import {
    AliwangwangOutlined,
    CloseOutlined,
    ExpandAltOutlined,
    ShrinkOutlined
  } from '@ant-design/icons-vue'
  import AiChat from '@/views/AI/AiChat.vue'

  const visible = ref(false)
  const isExpand = ref(false)
  const handleChat = () => {
    visible.value = true
  }
  const handleClose = () => {
    visible.value = false
  }

  onMounted(() => {
    //
  })
</script>

<style scoped lang='less'>
.m-ai-helper {
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 999;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: var(--color-primary);
  display: flex;
  justify-content: center;
  align-items: center;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.2);
  cursor: pointer;
  transition: all 0.3s ease-in-out;

  &:hover {
    opacity: 0.9;
  }
}

#ai-helper {
  position: fixed;
  bottom: 80px;
  right: 5px;
  z-index: 999;
  display: flex;
  flex-direction: column;
  width: 600px;
  height: 500px;
  padding: 1px;
  background-color: #fff;
  border-radius: 10px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.2);
  background-image: linear-gradient(to right, rgb(37, 99, 235), rgb(14, 165, 233));
  transition: all 0.3s ease-in-out;
  overflow: hidden;

  &.expand {
    width: 800px;
    height: calc(100vh - 80px);
  }

  .title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 50px;
    padding: 0 20px;
    font-weight: bold;
    color: #fff;
  }

  .container {
    flex: 1;
    height: 450px;
    background-color: #fff;
    border-radius: 10px;
    padding: 10px;
    overflow-y: auto;
    padding-left: 5px;
  }
}
</style>
