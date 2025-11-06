<template>
  <div class="m-app">
    <nav>
      <LeftOutlined @click="$router.go(-1)" />
      <span class="title">
        账号设置
      </span>
      <span></span>
    </nav>
    <div class="main p-16px">
      <p class="text-center pt-16px pr-16px">
        <MobileOutlined style="font-size: 24px;" />
      </p>
      <p class="text-center pb-20px">
        当前绑定手机号为： 138****1234
      </p>
      <div class="form-actions text-center">
        <a-button type="primary" @click="handleSubmit">更换</a-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { h, ref, onMounted } from 'vue'
  import {
    LeftOutlined,
    MobileOutlined,
    WarningOutlined
  } from '@ant-design/icons-vue'
  import { message, Modal } from 'ant-design-vue'
  import { useRouter } from 'vue-router'

  const router = useRouter()
  const formRef = ref()
  const formState = ref({
    avatar: '',
    name: '',
    userName: '',
  })
  const handleSubmit = () => {
    Modal.confirm({
      icon: null,
      wrapClassName: 'm-confirm-modal',
      content: h('div', { class: 'content' }, [
        h('p', [
          h(WarningOutlined, { style: 'color: #ffa644; margin-right: 8px;' }),
          '更换已绑定的手机号？'
        ]),
        h('p', { style: 'color: #66676f;' }, '当前绑定的手机号为：138****1234'),
      ]),
      okText: '更换',
      cancelText: '取消',
      centered: true,
      onOk: async () => {
        router.push({
          name: 'oldPhone'
        })
      },
      onCancel() {}
    })
  }
  onMounted(() => {
    //
  })
</script>
