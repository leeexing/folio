<template>
  <div class="m-app m-app-add">
    <nav>
      <LeftOutlined @click="$router.push({ name: 'apps' })" />
      <span class="title">
        <SvgIcon name="logo" size="28" class="mr-1" />
        {{ APP_TITLE }} · {{ appId ? '编辑' : '新增' }}应用
      </span>
      <span></span>
    </nav>
    <div class="main">
      <!-- 表单内容 -->
      <a-form
        :model="formState"
        ref="formRef"
        :label-col="{style: { width: '100px' }}"
        style="max-width: 800px; margin: 0 auto;"
      >
        <a-form-item
          label="应用名称"
          name="applicationName"
          required
        >
          <a-input
            v-model:value="formState.applicationName"
            placeholder="请输入应用名称"
            allowClear
            :maxlength="50"
          />
        </a-form-item>
        <a-form-item
          label="应用图标"
          name="applicationIconUrl"
          required
        >
          <div class="flex items-center">
            <AvatarUpload
              v-model="formState.applicationIconUrl"
              style="width: 70px;"
              :maxSize="300"
              maxSizeErrorMsg="上传文件大小不能超过300K"
              :rightWidth="24"
              :rightHeight="24"
            />
            <span style="color: var(--color-text-secondary); font-size: 12px;">
              请上传应用图标，尺寸24*24，支持jpg、png、jpeg格式，大小2M以内
            </span>
          </div>
        </a-form-item>
        <a-form-item
          label="应用ID"
          name="bailianAppId"
          required
        >
          <a-input
            v-model:value="formState.bailianAppId"
            placeholder="请输入应用ID"
            allowClear
            :maxlength="50"
          />
        </a-form-item>
        <a-form-item
          label="Key"
          name="bailianApiKey"
          required
        >
          <a-input
            v-model:value="formState.bailianApiKey"
            placeholder="请输入应用Key"
            allowClear
            :maxlength="50"
          />
        </a-form-item>
        <a-form-item
          label="排序"
          name="sort"
          required
        >
          <a-input-number
            v-model:value="formState.sort"
            style="width: 100%;"
            placeholder="请输入排序值"
          />
        </a-form-item>
      </a-form>
      <div class="form-actions text-center">
        <a-button class="mr-4" @click="handleReset">取消</a-button>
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
  } from '@ant-design/icons-vue'
  import { message } from 'ant-design-vue'
  import { useRoute } from 'vue-router'
  import api from '@/api'

  const route = useRoute()
  const formRef = ref()
  const appId = ref()
  const defaultState = {
    // applicationId: undefined,
    applicationName: '',
    applicationIconUrl: '',
    bailianAppId: '',
    bailianApiKey: '',
    sort: null,
  }
  const formState = ref({ ...defaultState })

  const handleSubmit = () => {
    formRef.value.validate().then(async () => {
      const payload = {
        ...formState.value,
        applicationId: appId.value
      }
      console.log(payload, '++++')
      const ret: any = await api.addOrEditApp(payload)
      if (ret.status !== 200) return message.info(ret.message)
      message.success(`应用${ appId.value ? '编辑' : '新增' }成功`)
      if (appId.value) {
        fetchAppDetail()
      } else {
        handleReset()
      }
    })
  }
  const handleReset = () => {
    formState.value = { ...defaultState }
  }
  const fetchAppDetail = async () => {
    const payload = {
      id: appId.value
    }
    const ret: any = await api.getAppDetail(payload)
    console.log("🚀 ~ fetchAppDetail ~ ret:", ret)
    formState.value = ret.data
  }
  onMounted(() => {
    //
    if (route.query.id) {
      appId.value = route.query.id
      fetchAppDetail()
    }
  })
</script>

<style lang='less'>

.m-app-add {
  .main {
    padding: 16px;
  }
}
</style>
