<template>
  <ConsoleList class="m-user-manage" v-model="queryState.name" title="用户列表"
    field-id="name-query" field-label="用户名" add-label="新增用户" :error="listError"
    @query="query" @retry="fetchData" @add="handleAdd">
    <template #default="{ tableHeight }">
      <a-table
        class="nuc-table"
        :pagination="false"
        rowKey="id"
        :loading="loading"
        :scroll="{ x: 1360, y: tableHeight }"
        :dataSource="dataSource"
        :columns="columns"
      >
        <template #bodyCell="{ column, index, record }">
          <template v-if="column.dataIndex === 'index'">
            {{ index + 1 }}
          </template>
          <template v-if="column.dataIndex === 'opr'">
            <a-button type="link" size="small" @click="handleResetPwd(record.id)">重置密码</a-button>
            <a-button type="link" size="small" @click="handleEdit(record)">编辑</a-button>
            <a-button type="link" danger size="small" @click="handleDelete(record.id)">删除</a-button>
          </template>
        </template>
      </a-table>

    </template>
    <template #pagination>
      <Pagination
        v-model:page="page"
        v-model:pageSize="pageSize"
        :total="total"
        :updateFn="fetchData"
      />
    </template>
  </ConsoleList>
  <ConfirmDialog />

  <a-modal
    v-model:open="open"
    class="nuc-modal m-user-manage-dialog"
    :closable="!saving" :mask-closable="!saving" :keyboard="!saving"
    width="620px"
    centered
    :title="modalTitle"
    @cancel="handleCancel"
  >
    <a-form
      :model="formState"
      ref="formRef"
      class="mt-20px"
      :label-col="{style: { width: oprType === 'resetPwd' ? '120px' : '100px' }}"
    >
      <template v-if="open && oprType === 'resetPwd'">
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
            placeholder="请输入8-12位的大小写字母、特殊字符、数字，最少包含三种的组合"
            allowClear
            :maxlength="11"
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
            placeholder="请再次确认新密码"
            allowClear
            :maxlength="11"
          />
        </a-form-item>
      </template>
      <template v-else>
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
          label="性别"
          name="sex"
        >
          <a-radio-group v-model:value="formState.sex" name="sex">
            <a-radio value="M">男</a-radio>
            <a-radio value="F">女</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item
          label="手机号"
          name="telphone"
          :rules="[{
            trigger: 'blur',
            validator: validatePhone
          }]"
        >
          <a-input
            v-model:value="formState.telphone"
            placeholder="请输入手机号"
            allowClear
            :maxlength="11"
          />
        </a-form-item>
        <template v-if="open && oprType === 'add'">
          <a-form-item
            label="密码"
            name="userNewPwd"
            :rules="[{
              required: true,
              trigger: 'blur',
              validator: validatePassword
            }]"
          >
            <a-input-password
              v-model:value="formState.userNewPwd"
              placeholder="请输入8-12位的大小写字母、特殊字符、数字，最少包含三种的组合"
              allowClear
              :maxlength="11"
            />
          </a-form-item>
          <a-form-item
            label="确认密码"
            name="confirmPwd"
            :rules="[{
              required: true,
              trigger: 'blur',
              validator: validateConfirmPassword
            }]"
          >
            <a-input-password
              v-model:value="formState.confirmPwd"
              placeholder="请再次确认密码"
              allowClear
              :maxlength="11"
            />
          </a-form-item>
        </template>
      </template>
    </a-form>
    <template #footer>
      <a-button
        type="primary"
        ghost
        :disabled="saving"
        @click="handleCancel"
        >
        取消
      </a-button>
      <a-button
        type="primary"
        :loading="saving"
        @click="handleSave"
      >
        保存
      </a-button>
    </template>
  </a-modal>
</template>

<script setup lang="ts">
  import { h, ref, onMounted } from 'vue'
  import {
    ExclamationCircleOutlined,
  } from '@ant-design/icons-vue'
  import { message, Modal } from 'ant-design-vue'
  import { usePagination } from '@/hooks'
  import { checkPhone } from '@/utils/rules'
  import api from '@/api'

  const [modal, ConfirmDialog] = Modal.useModal()
  const saving = ref(false)
  const loading = ref(false)
  const listError = ref('')
  let requestId = 0
  const queryState = ref({
    name: ''
  })
  const open = ref(false)
  const formRef = ref()
  const userId = ref()
  const oprType = ref('add')
  const modalTitle = ref('新增用户')
  const defaultState = {
    name: undefined,
    userName: undefined,
    sex: 'M',
    telphone: undefined,
    userNewPwd: undefined,
    confirmPwd: undefined
  }
  const formState: any = ref({ ...defaultState })
  const validatePhone = async (rule: any, value: string) => {
    if (value) {
      if (!checkPhone(value)) {
        return Promise.reject('电话号码格式不正确')
      }
    }
    return Promise.resolve()
  }
  function validatePassword(_: any, password: string) {
    if (!password) {
      return Promise.reject(new Error('请输入密码'))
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
      return Promise.reject(new Error('请输入确认密码'))
    }
    if (password !== formState.value.userNewPwd) {
      return Promise.reject(new Error('两次输入的密码不一致'))
    } else {
      return Promise.resolve()
    }
  }

  const handleAdd = () => {
    open.value = true
    oprType.value = 'add'
    modalTitle.value = '新增用户'
  }
  const handleResetPwd = (id: string) => {
    userId.value = id
    open.value = true
    oprType.value = 'resetPwd'
    modalTitle.value = '重置密码'
  }
  const handleEdit = (item: any) => {
    Object.keys(defaultState).forEach((key: string) => {
      formState.value[key] = item[key]
    })
    userId.value = item.id
    open.value = true
    oprType.value = 'edit'
    modalTitle.value = '编辑用户'
  }
  const handleDelete = (id: string) => {
    modal.confirm({
      title: '提示',
      icon: h(ExclamationCircleOutlined),
      centered: true,
      content: '是否确定删除该用户？',
      cancelText: '取消',
      okText: '删除',
      okButtonProps: { danger: true },
      onOk: async () => {
        const payload = {
          userId: id
        }
        const ret: any = await api.deleteUser(payload)
        if (ret.status !== 200) return message.info(ret.message)
        message.success('删除成功')
        fetchData()
      }
    })
  }

  const handleSave = () => {
    if (saving.value) return
    saving.value = true
    formRef.value.validate().then(async () => {
      let ret: any
      if (oprType.value === 'resetPwd') {
        const payload = {
          userId: userId.value,
          userNewPwd: formState.value.userNewPwd,
          confirmPwd: formState.value.confirmPwd,
        }
        ret = await api.resetPwd(payload)
        if (ret.status !== 200) return message.info(ret.message)
        message.success('密码重置成功')
      } else {
        const payload = {
          userId: userId.value,
          ...formState.value,
        }
        if (userId.value) {
          ret = await api.editUser(payload)
        } else {
          ret = await api.addUser(payload)
        }
        if (ret.status !== 200) return message.info(ret.message)
        message.success(`用户${ userId.value ? '编辑' : '新增' }成功`)
      }
      if (userId.value) {
        fetchData()
      } else {
        query()
      }
      handleCancel()
    }).catch((error: any) => {
      if (!error?.errorFields) message.error('保存失败，请重试')
    }).finally(() => { saving.value = false })
  }
  const handleCancel = () => {
    open.value = false
    userId.value = ''
    formState.value = { ...defaultState }
    formRef.value.resetFields()
    formRef.value && formRef.value.clearValidate()
  }

  const dataSource = ref()
  const columns = [
    {
      title: '序号',
      width: 60,
      align: 'center',
      dataIndex: 'index',
      key: 'index',
      fixed: 'left'
    },
    {
      title: '用户名',
      width: 120,
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '用户姓名',
      width: 120,
      dataIndex: 'userName',
      key: 'userName',
    },
    {
      title: '性别',
      width: 80,
      dataIndex: 'sexName',
      key: 'sexName',
    },
    {
      title: '手机号',
      width: 120,
      dataIndex: 'telphone',
      key: 'telphone',
    },
    {
      title: '创建人',
      width: 120,
      dataIndex: 'creatorName',
      key: 'creatorName',
    },
    {
      title: '创建时间',
      width: 200,
      dataIndex: 'createTime',
      key: 'createTime',
    },
    {
      title: '修改人',
      width: 120,
      dataIndex: 'updatorName',
      key: 'updatorName',
    },
    {
      title: '修改时间',
      width: 200,
      dataIndex: 'updateTime',
      key: 'updateTime',
    },
    {
      title: '操作',
      width: 200,
      align: 'center',
      dataIndex: 'opr',
      key: 'opr',
      fixed: 'right'
    },
  ]

  const { page, pageSize, total } = usePagination()

  const query = () => {
    page.value = 1
    fetchData()
  }
  const fetchData = async () => {
    const payload = {
      ...queryState.value,
      page: page.value,
      size: pageSize.value
    }
    const current = ++requestId
    loading.value = true
    listError.value = ''
    try {
      const ret: any = await api.getUserList(payload)
      if (current !== requestId) return
      if (ret.status !== 200) throw new Error(ret.message)
      dataSource.value = ret.data.records
      total.value = ret.data.total
    } catch (cause) {
      if (current !== requestId) return
      dataSource.value = []
      total.value = 0
      listError.value = cause instanceof Error && cause.message ? cause.message : '用户列表加载失败'
    } finally {
      if (current === requestId) loading.value = false
    }
  }

  onMounted(() => {
    query()
  })
</script>
