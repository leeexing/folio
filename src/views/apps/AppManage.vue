<template>
  <ConsoleList class="m-app-manage" v-model="queryState.appInfoName" title="应用列表"
    field-id="appInfoName-query" field-label="应用名称" add-label="新增应用" :error="listError"
    @query="query" @retry="fetchData" @add="handleAdd">
    <template #default="{ tableHeight }">
      <a-table
        class="nuc-table"
        :pagination="false"
        rowKey="applicationId"
        :loading="loading"
        :scroll="{ x: 1600, y: tableHeight }"
        :dataSource="dataSource"
        :columns="columns"
      >
        <template #bodyCell="{ column, index, record }">
          <template v-if="column.dataIndex === 'index'">
            {{ index + 1 }}
          </template>
          <template v-if="column.dataIndex === 'applicationIconUrl'">
            <a-avatar
              v-if="record.applicationIconUrl"
              :src="record.applicationIconUrl"
              shape="square"
              :size="24"
            ></a-avatar>
            <SvgIcon v-else name="defaultAppIcon" size="24" />
          </template>
          <template v-if="column.dataIndex === 'opr'">
            <a-button type="link" size="small" @click="handleCheck(record)">编辑</a-button>
            <a-button type="link" danger size="small" @click="handleDelete(record.applicationId)">删除</a-button>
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
    class="nuc-modal m-app-manage-dialog"
    :closable="!saving" :mask-closable="!saving" :keyboard="!saving"
    width="620px"
    centered
    :title="(appId ? '编辑' : '新增') + '应用'"
    @cancel="handleCancel"
  >
    <a-form
      :model="formState"
      ref="formRef"
      class="mt-20px"
      :label-col="{style: { width: '100px' }}"
    >
      <a-form-item
        label="应用ID"
        name="bailianAppId"
        required
      >
        <a-input
          v-model:value="formState.bailianAppId"
          placeholder="请输入应用ID"
          allowClear
          :maxlength="36"
        />
      </a-form-item>
      <a-form-item
        label="应用名称"
        name="applicationName"
        required
      >
        <a-input
          v-model:value="formState.applicationName"
          placeholder="请输入应用名称"
          allowClear
          :maxlength="14"
        />
      </a-form-item>
      <a-form-item
        label="应用图标"
        name="applicationIconUrl"
      >
        <div class="flex items-center">
          <AvatarUpload
            v-model="formState.applicationIconUrl"
            style="width: 70px;"
            :maxSize="300"
            maxSizeErrorMsg="上传文件大小不能超过300K"
            :rightWidth="200"
            :rightHeight="200"
          />
          <span style="color: var(--color-text-secondary); font-size: 12px;">
            请上传应用图标，支持jpg、png、jpeg格式，大小2M以内
          </span>
        </div>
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
          :maxlength="36"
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
          :min="0"
          :max="100"
          placeholder="请输入排序值"
        />
      </a-form-item>
      <a-form-item
        label="平台"
        name="appSource"
        required
      >
        <a-radio-group v-model:value="formState.appSource" name="radioGroup">
          <a-radio :value="1">阿里云百炼</a-radio>
          <a-radio :value="2" disabled>其他</a-radio>
        </a-radio-group>
      </a-form-item>
      <a-form-item
        label="类型"
        name="appType"
        required
      >
        <a-radio-group v-model:value="formState.appType" name="radioGroup">
          <a-radio :value="1">智能体</a-radio>
          <a-radio :value="2">工作流</a-radio>
        </a-radio-group>
      </a-form-item>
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
  import { useAppStore } from '@/store'
  import { usePagination } from '@/hooks'
  import api from '@/api'

  const [modal, ConfirmDialog] = Modal.useModal()
  const saving = ref(false)
  const loading = ref(false)
  const listError = ref('')
  let requestId = 0
  const queryState = ref({
    appInfoName: ''
  })
  const open = ref(false)
  const formRef = ref()
  const appId = ref()
  const defaultState = {
    // applicationId: undefined,
    applicationName: '',
    applicationIconUrl: '',
    bailianAppId: '',
    bailianApiKey: '',
    sort: null,
    appSource: 1,
    appType: 1
  }
  const formState: any = ref({ ...defaultState })

  const handleAdd = () => {
    open.value = true
  }
  const handleCheck = (item: any) => {
    appId.value = item.applicationId
    Object.keys(defaultState).forEach((key) => {
      formState.value[key] = item[key]
    })
    open.value = true
  }
  const handleDelete = (id: number) => {
    console.log(`删除应用 ${id}`);
    // 这里可以添加删除应用的逻辑
    modal.confirm({
      title: '提示',
      icon: h(ExclamationCircleOutlined),
      centered: true,
      content: '是否确定删除该应用？',
      cancelText: '取消',
      okText: '删除',
      okButtonProps: { danger: true },
      onOk: async () => {
        const payload = {
          ids: [id]
        }
        const ret: any = await api.deleteApp(payload)
        if (ret.status !== 200) return message.info(ret.message)
        message.success('删除成功')
        fetchData()
      }
    })
  }

  const handleCancel = () => {
    open.value = false
    appId.value = undefined
    formState.value = { ...defaultState }
    formRef.value && formRef.value.clearValidate()
  }
  const handleSave = () => {
    if (saving.value) return
    saving.value = true
    formRef.value.validate().then(async () => {
      const payload = {
        ...formState.value,
        applicationId: appId.value
      }
      const ret: any = await api.addOrEditApp(payload)
      if (ret.status !== 200) return message.info(ret.message)
      message.success(`应用${ appId.value ? '编辑' : '新增' }成功`)
      if (appId.value) {
        fetchData()
      } else {
        query()
      }
      handleCancel()
    }).catch((error: any) => {
      if (!error?.errorFields) message.error('保存失败，请重试')
    }).finally(() => { saving.value = false })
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
      title: '应用图标',
      width: 100,
      dataIndex: 'applicationIconUrl',
      key: 'applicationIconUrl',
    },
    {
      title: '应用名称',
      width: 120,
      dataIndex: 'applicationName',
      key: 'applicationName',
    },
    {
      title: '应用ID',
      width: 250,
      dataIndex: 'bailianAppId',
      key: 'bailianAppId',
    },
    {
      title: '排序',
      width: 80,
      dataIndex: 'sort',
      key: 'sort',
    },
    {
      title: '平台',
      width: 100,
      dataIndex: 'appSourceName',
      key: 'appSourceName',
    },
    {
      title: '类型',
      width: 80,
      dataIndex: 'appTypeName',
      key: 'appTypeName',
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
      width: 120,
      align: 'center',
      dataIndex: 'opr',
      key: 'opr',
      fixed: 'right'
    },
  ]

  const { page, pageSize, total } = usePagination()

  const appStore = useAppStore()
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
      const ret: any = await api.getAppData(payload)
      if (current !== requestId) return
      if (ret.status !== 200) throw new Error(ret.message)
      dataSource.value = ret.data.records
      appStore.setApp(ret.data.records)
      total.value = ret.data.total
    } catch (cause) {
      if (current !== requestId) return
      dataSource.value = []
      total.value = 0
      listError.value = cause instanceof Error && cause.message ? cause.message : '应用列表加载失败'
    } finally {
      if (current === requestId) loading.value = false
    }
  }

  onMounted(() => {
    query()
  })
</script>

<style scoped lang='less'>
</style>
