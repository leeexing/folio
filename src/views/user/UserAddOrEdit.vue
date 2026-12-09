<template>
  <div class="m-app">
    <nav>
      <LeftOutlined @click="$router.push({ name: 'users' })" />
      <span class="title">
        <SvgIcon name="logo" size="28" class="mr-1" />
        {{ APP_TITLE }} · 新增用户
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
          label="用户名"
          name="name"
          required
        >
          <a-input
            v-model:value="formState.name"
            placeholder="请输入用户名"
            allowClear
            :maxlength="50"
          />
        </a-form-item>
        <a-form-item
          label="用户姓名"
          name="userName"
          required
        >
          <a-input
            v-model:value="formState.userName"
            placeholder="请输入用户姓名"
            allowClear
            :maxlength="50"
          />
        </a-form-item>
        <a-form-item
          label="手机号"
          name="phone"
          required
        >
          <a-input
            v-model:value="formState.phone"
            placeholder="请输入手机号"
            allowClear
            :maxlength="11"
          />
        </a-form-item>
      </a-form>
      <div class="form-actions text-center">
        <a-button class="mr-4" @click="$emit('cancel')">取消</a-button>
        <a-button type="primary" @click="handleSubmit">确定</a-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { APP_TITLE } from '@/config/app'
  import { ref, onMounted } from 'vue'
  import {
    LeftOutlined,
    UserOutlined,
    AppstoreOutlined
  } from '@ant-design/icons-vue'
  import { message } from 'ant-design-vue'
  import { UploadOutlined } from '@ant-design/icons-vue'
  import { useRouter } from 'vue-router'

  const router = useRouter()
  const formRef = ref()
  const formState = ref({
    name: '',
    userName: '',
    phone: '',
  })
  const beforeUpload = (file) => {
    const isImage = file.type.startsWith('image/')
    if (!isImage) {
      message.error('只能上传图片文件')
      return false
    }
    appIcon.value = file
    return true
  }
  const handleSubmit = () => {
    formRef.value.validate().then(() => {
      if (!appName.value || !appDescription.value) {
        message.error('请填写完整信息')
        return
      }
      // 提交逻辑
      console.log('提交应用信息:', {
        name: appName.value,
        description: appDescription.value,
        icon: appIcon.value
      })
      // 清空表单
      appName.value = ''
      appDescription.value = ''
      appIcon.value = null
    })
  }
  onMounted(() => {
    //
  })
</script>
