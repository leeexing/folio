<template>
  <span @click="open = true">修改密码</span>

  <a-modal
    v-model:open="open"
    class="nuc-modal"
    :width="700"
    centered
    title="修改密码"
    @ok="open = false"
  >
    <a-form
      class="my-6"
      ref="formRef"
      :model="formState"
      autocomplete="off"
      layout="vertical"
    >
      <a-form-item
        label="原密码"
        name="userPwd"
        :rules="[{ required: true, trigger: 'blur', message: '请输入原密码' }]"
      >
        <a-input-password
          v-model:value="formState.userPwd"
          style="width: 100%;"
          placeholder="请输入原密码"
        />
      </a-form-item>
      <a-form-item
        label="新密码"
        name="userNewPwd"
        :rules="[{
          required: true,
          trigger: 'blur',
          validator: validatePassword
        }]"
      >
        <a-input-password
          v-model:value="formState.userNewPwd"
          style="width: 100%;"
          placeholder="请输入8-12位的大小写字母、特殊字符、数字最少包含三种的组合"
        />
      </a-form-item>
      <a-form-item
        label="确认新密码"
        name="confirmPwd"
        :rules="[{
          required: true,
          trigger: 'blur',
          validator: validateConfirmPassword
        }]"
      >
        <a-input-password
          v-model:value="formState.confirmPwd"
          style="width: 100%;"
          placeholder="请再次输入新密码"
        />
      </a-form-item>
    </a-form>
    <template #footer>
      <a-button
        type="primary" ghost
        class="mr-2"
        @click="handleCancel"
      >
        取 消
      </a-button>
      <a-button
        type="primary"
        @click="handleSave"
      >
        确 定
      </a-button>
    </template>
  </a-modal>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import { message } from 'ant-design-vue'
  import api from '@/api'

  const formState = ref({
    userPwd: undefined,
    userNewPwd: undefined,
    confirmPwd: undefined,
  })
  const open = ref(false)
  const formRef = ref()
  function validatePassword(_: any, password: string) {
    if (!password) {
      return Promise.reject(new Error('请输入新密码'))
    }
    const hasLower = /[a-z]/.test(password)
    const hasUpper = /[A-Z]/.test(password)
    const hasDigit = /\d/.test(password)
    const hasSpecial = /[\W_]/.test(password)
    const typesCount = [hasLower, hasUpper, hasDigit, hasSpecial].filter(Boolean).length
    const ret = password.length >= 8 && password.length <= 12 && typesCount >= 3

    if (!ret) {
      return Promise.reject(new Error('请输入8-12位的大小写字母、特殊字符、数字最少包含三种的组合'))
    } else {
      return Promise.resolve()
    }
  }
  function validateConfirmPassword(_: any, password: string) {
    if (!password) {
      return Promise.reject(new Error('请输入确认新密码'))
    }
    if (password !== formState.value.userNewPwd) {
      return Promise.reject(new Error('两次输入的密码不一致'))
    } else {
      return Promise.resolve()
    }
  }
  const handleSave = () => {
    formRef.value.validate().then(async () => {
      const ret: any = await api.updatePwd(formState.value)
      if (ret.status !== 200) return message.info(ret.message)
      message.success('密码修改成功')
      open.value = false
      formRef.value.resetFields()
    }).catch(err => {
      console.log(err)
    })
  }
  const handleCancel = () => {
    open.value = false
    formRef.value.resetFields()
  }
</script>
