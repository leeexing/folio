<template>
  <div class="m-login">
    <div class="copyright">
      <span>©2025 同方威视技术股份有限公司 版权所有</span>
    </div>

    <div class="login-form">

      <div class="logo-icon">
        <img src="@/assets/images/logo_mini.png" alt="" />
      </div>

      <!-- 名称 -->
      <h1 class="title"></h1>

      <a-form
        :model="formState"
        name="basic"
        class="form"
        autocomplete="off"
        @finish="onFinish"
        @finishFailed="onFinishFailed"
      >
        <h3>登录</h3>
        <a-form-item
          name="username"
          class="mb-30px"
          :rules="[{ required: true, message: '请输入用户名' }]"
        >
          <a-input
            v-model:value="formState.username"
            size="large"
            style="border: none; background-color: #f7f9fc;"
            placeholder="请输入用户名"
          >
            <template #prefix>
              <UserOutlined style="color: #b9bbbb; font-size: 24px;" />
            </template>
          </a-input>
        </a-form-item>

        <a-form-item
          name="password"
          class="mb-30px"
          :rules="[{ required: true, message: '请输入密码' }]"
        >
          <a-input
            v-model:value="formState.password"
            type="password"
            size="large"
            style="border: none; background-color: #f7f9fc;"
            placeholder="请输入密码"
          >
            <template #prefix>
              <LockOutlined style="color: #b9bbbb; font-size: 24px;" />
            </template>
          </a-input>
        </a-form-item>

        <a-form-item>
          <a-button
            type="primary"
            block
            size="large"
            html-type="submit"
          >
            登录
          </a-button>
        </a-form-item>
      </a-form>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import {
    LockOutlined,
    UserOutlined,
  } from '@ant-design/icons-vue'
  import { message } from 'ant-design-vue'
  import { useRouter } from 'vue-router'
  import { useUserStore, useTabsStore } from '@/store'
  import { checkIsMobile } from '@/utils'
  import api from '@/api'

  const router = useRouter()
  const userStore = useUserStore()
  const tabsStore = useTabsStore()
  const formState = ref({
    password: '',
    username: '',
  })

  const onFinish = async (formData: any) => {
    const payload = {
      ...formState.value
    }
    const ret: any = await api.login(payload)
    console.log("🚀 ~ onFinish ~ ret:", ret)
    if (ret.status !== 200) {
      message.destroy()
      message.info(ret.message)
      return
    }
    message.success('登陆成功')
    // 不是同一个用户登录，将之前可能保存的访问页签清空
    let userinfo = {
      userId: ret.data.userInfo.id,
      name: ret.data.userInfo.name,
      userName: ret.data.userInfo.userName || formState.value.username,
    }
    if (userStore.userId !== userinfo.userId) {
      tabsStore.clearVisitedRoutes()
    }
    tabsStore.clearVisitedRoutes()
    userStore.login(ret.data.token)
    userStore.setUserinfo(userinfo)
    const isMobile = checkIsMobile()
    if (isMobile) {
      router.push({name: 'apps'})
    } else {
      router.push({name: 'home'})
    }
  }

  const onFinishFailed = (errorInfo: any) => {
    console.log('Failed:', errorInfo)
    message.destroy()
  }

</script>

<style lang="less">

.m-login {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-image: url('../../assets/images/bg_login.png');
  // background-size: cover;
  background-position: center center;

  .logo-company {
    position: absolute;
    top: 30px;
    left: 40px;
    width: 190px;
    height: 50px;

    img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }

  }
  .copyright {
    position: absolute;
    bottom: 30px;
    left: 50%;
    transform: translateX(-50%);

  }

  .login-form {
    width: 520px;
    // padding: 60px 60px 30px 60px;
    // background-color: #ffffff;

    .logo-icon {
      width: 78px;
      height: 78px;
      margin: 0 auto 30px;
      border-radius: 5px;

      img {
        width: 100%;
        height: 100%;
        object-fit: contain;
      }
    }

    .title {
      width: 340px;
      height: 46px;
      margin: 0 auto 40px;
      background-image: url('../../assets/images/title_login.svg');
      background-size: 100% 100%;
    }

    .form {
      background-color: #ffffff;
      padding: 30px 100px;
      border-radius: 8px;
    }

    h3 {
      margin-bottom: 30px;
      text-align: center;
      font-size: 32px;
    }

    .ant-input {
      height: 40px !important;
      line-height: 40px !important;
      // font-size: 18px;
      // padding-left: 5px;
      background-color: #f7f9fc;
    }

    // .ant-btn {
    //   height: 50px !important;
    // }
  }
}

@media screen and (max-width:700px) {
  .m-login {
    background-image: url('../../assets/images/bg_login_mobile.png');
    background-size: cover;
    background-position: center 0;
    align-items: flex-start;

    .login-form {
      width: 100%;
      padding: 20px 30px;
      margin-top: 50px;

      .logo-icon {
        margin-bottom: 20px;
      }

      .title {
        width: 200px;
        margin-bottom: 30px;
      }

      h3 {
        margin-bottom: 20px;
      }

      .form {
        padding: 30px 30px 16px;
      }

      .ant-input-prefix {
        display: none;
      }
    }


    .copyright {
      display: none;
      left: 0;
      width: 100%;
      transform: none;
      text-align: center;
      font-size: 12px;
    }
  }
}
</style>
