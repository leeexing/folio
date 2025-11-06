<template>
  <a-upload
    v-model:file-list="fileList"
    name="file"
    :maxCount="3"
    class="m-file-upload"
    :show-upload-list="false"
    :action="action"
    :headers="headers"
    :before-upload="beforeUpload"
    @change="handleChange"
  >
    <a-button
      :icon="h(PaperClipOutlined)"
      type="text"
      style="border-color: #e5e5e5;"
    ></a-button>
  </a-upload>
</template>

<script setup lang="ts">
  import { h, ref, watch, onMounted } from 'vue'
  import { message, UploadChangeParam, UploadProps } from 'ant-design-vue'
  import { PaperClipOutlined } from '@ant-design/icons-vue'
  import Auth from '@/utils/auth'
  import { API_URL } from '@/config/app'

  const props = defineProps({
    modelValue: {
      type: String,
    },
  })
  const emit = defineEmits(['update:modelValue', 'onChange'])
  const fileList: any = ref([])
  const loading = ref<boolean>(false)
  const imageUrl = ref<string | undefined>('')
  const action = API_URL + '/agentAI/uploadOSSGetUrl'
  const headers = {
    'X-Authorization': Auth.getToken()
  }

  const handleChange = (info: UploadChangeParam) => {
    if (info.file.status === 'uploading') {
      loading.value = true
      return
    }
    if (info.file.status === 'done') {
      console.log(info, '???')
      // Get this url from response in real world.
      imageUrl.value = info.file.response.data
      loading.value = false
      emit('onChange', imageUrl.value)
    }
    if (info.file.status === 'error') {
      loading.value = false
      message.error('上传错误')
    }
  }

  const beforeUpload = (file: UploadProps['fileList'][Number]) => {
    const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png'
    if (!isJpgOrPng) {
      message.error('上传文件格式错误，请上传jpg、png格式图片!')
    }
    const isLt2M = file.size / 1024 / 1024 < 2
    if (!isLt2M) {
      message.error('图像大小须小于2MB!')
    }
    return isJpgOrPng && isLt2M
  }

  watch(
    () => props.modelValue,
    newVal => {
      imageUrl.value = newVal
      loading.value = false
    }
  )

  onMounted(() => {
    console.log('头像上传初始值', props.modelValue)
    imageUrl.value = props.modelValue
    // imageUrl.value = props.modelValue || 'https://images.unsplash.com/photo-1506729623306-b5a934d88b53?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTR8fGljb258ZW58MHx8MHx8fDA%3D'
  })
</script>

<style lang="less">
.m-file-upload {
  .ant-upload.ant-upload-select {
    width: 30px !important;
    height: 30px !important;
    margin-bottom: 0 !important;
  }

  .ant-upload-text {
    margin-top: 10px;
    font-size: 14px;
    color: #657180;
  }
  span.ant-upload {
    img {
      max-width: 100%;
      max-height: 100%;
    }
  }

  .avatar {
    position: relative;
    width: 100%;
    height: 100%;

    &:hover {
      .change {
        opacity: 1;
      }
    }

    img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }

    .change {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      top: 0;
      width: 100%;
      height: 100%;
      line-height: 60px;
      text-align: center;
      font-size: 12px;
      color: #fff;
      background: rgba(0, 0, 0, 0.15);
      opacity: 0;
      transition: opacity 0.3s;
    }
  }
}
</style>
