<template>
  <div class="m-app-manage">
    <div class="m-search">
      <div class="query">
        <a-input
          v-model:value="queryState.appInfoName"
          class="w-160px mr-2"
          allowClear
          placeholder="请输入应用名称"
        />
        <a-button
          type="primary"
          :icon="h(SearchOutlined)"
          @click="query"
        >
          查 询
        </a-button>
      </div>
      <div class="opr">
        <a-button
          type="primary"
          class="flex-self-end"
          @click="handleAdd"
        >
          <template #icon>
            <PlusOutlined />
          </template>
          新增应用
        </a-button>
      </div>
    </div>
    <!-- 数据列表 -->
    <a-table
      class="nuc-table"
      :pagination="false"
      rowKey="id"
      :scroll="{ y: tableH }"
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
          ></a-avatar>
          <SvgIcon v-else name="defaultAppIcon" size="40" />
        </template>
        <template v-if="column.dataIndex === 'opr'">
          <a-button type="link" size="small" @click="handleCheck(record)">编辑</a-button>
          <a-button type="link" danger size="small" @click="handleDelete(record.applicationId)">删除</a-button>
        </template>
      </template>
    </a-table>

    <Pagination
      v-model:page="page"
      v-model:pageSize="pageSize"
      :total="total"
      :updateFn="fetchData"
    />
  </div>

  <a-modal
    v-model:open="open"
    class="nuc-modal"
    width="800px"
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
  import { h, ref, onMounted } from 'vue'
  import {
    PlusOutlined,
    SearchOutlined,
    ExclamationCircleOutlined,
  } from '@ant-design/icons-vue'
  import { message, Modal } from 'ant-design-vue'
  import { useAppStore } from '@/store'
  import { usePagination, useTableSize} from '@/hooks'
  import api from '@/api'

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
    Modal.confirm({
      title: '提示',
      icon: h(ExclamationCircleOutlined),
      centered: true,
      content: '是否确定删除该应用？',
      cancelText: '取消',
      okText: '确定',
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
    })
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

  const { tableH } = useTableSize()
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
    const ret: any = await api.getAppData(payload)
    console.log("🚀 ~ fetchData ~ ret:", ret)
    if (ret.status !== 200) return message.info(ret.message)
    dataSource.value = ret.data.records
    appStore.setApp(ret.data.records)
    total.value = ret.data.total
  }

  onMounted(() => {
    query()
  })
</script>

<style scoped lang='less'>
</style>
