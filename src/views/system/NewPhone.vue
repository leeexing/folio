<template>
  <div class="m-app m-new-phone">
    <nav>
      <LeftOutlined @click="$router.go(-1)" />
      <span class="title">
        新手机号验证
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
          label="新手机号"
          name="name"
          required
        >
          <a-input
            v-model:value="formState.name"
            placeholder="请输入新手机号"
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
        <div class="tip mb-30px color-#66676f">
          提示：更换手机后，请使用新手机进行登录
        </div>
      </a-form>
      <div class="form-actions text-center">
        <a-button type="primary" @click="handleSubmit">确定</a-button>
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
    Modal.info({
      icon: null,
      wrapClassName: 'm-confirm-modal',
      content: h('div', [
        h('p', [
          h(WarningOutlined, { style: 'color: #ffa644; margin-right: 8px;' }),
          '手机号更换成功，下次登录请使用新手机号'
        ]),
      ]),
      okText: '确定',
      centered: true,
      onOk: async () => {
        router.push({
          name: 'apps'
        })
      },
      onCancel() {}
    })
  }
  onMounted(() => {
    //
  })
</script>

<style lang='less'>
@media screen and (min-width:700px) {
  .m-new-phone {
    .tip {
      padding-left: 100px;
    }
  }
}
</style>
