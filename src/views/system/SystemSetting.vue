<template>
  <div class="m-app">
    <nav>
      <LeftOutlined @click="$router.go(-1)" />
      <span class="title">
        资料设置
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
          label=""
          name="avatar"
        >
          <UserAvatarUpload
            v-model:avatar="formState.avatar"
          />
        </a-form-item>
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
      </a-form>
      <div class="form-actions text-center">
        <a-button type="primary" @click="handleSubmit">保存</a-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import {
    LeftOutlined,
  } from '@ant-design/icons-vue'
  import { message } from 'ant-design-vue'

  const formRef = ref()
  const formState = ref({
    avatar: '',
    name: '',
    userName: '',
  })
  const handleSubmit = () => {
    formRef.value.validate().then(() => {
      message.success('保存成功')
      // 提交逻辑
      console.log('提交应用信息:', {
        avatar: formState.value.avatar,
        name: formState.value.name,
        userName: formState.value.userName,
      })
      // 清空表单
      formState.value = {
        avatar: '',
        name: '',
        userName: '',
      }
    })
  }
  onMounted(() => {
    //
  })
</script>
