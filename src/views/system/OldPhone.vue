<template>
  <div class="m-app">
    <nav>
      <LeftOutlined @click="$router.go(-1)" />
      <span class="title">
        原手机号验证
      </span>
      <span></span>
    </nav>
    <div class="main p-16px">
      <!-- 表单内容 -->
      <a-form
        :model="formState"
        ref="formRef"
        :label-col="{style: { width: '100px' }}"
        style="max-width: 800px; margin: 0 auto;"
      >
        <a-form-item
          label="原手机号"
          name="name"
          required
        >
          <a-input
            v-model:value="formState.name"
            placeholder="请输入原手机号"
            allowClear
            :maxlength="50"
          />
        </a-form-item>
        <a-form-item
          label="验证码"
          name="userName"
          required
        >
          <a-input
            v-model:value="formState.userName"
            placeholder="请输入验证码"
            allowClear
            :maxlength="6"
          >
            <template #suffix>
              <a-button type="link" @click="getCode">发送验证码</a-button>
            </template>
          </a-input>
        </a-form-item>
      </a-form>
      <div class="form-actions text-center">
        <a-button type="primary" @click="handleSubmit">下一步</a-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { h, ref, onMounted } from 'vue'
  import {
    LeftOutlined,
    ExclamationCircleOutlined,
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
  const getCode = () => {

  }
  const handleSubmit = () => {
    router.push({
      name: 'newPhone'
    })
  }
  onMounted(() => {
    //
  })
</script>
