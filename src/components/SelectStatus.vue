<template>
  <a-select
    ref="select"
    v-model:value="status"
    class="w-160px mr-2"
    :placeholder="placeholder"
    :options="options"
    allow-clear
    :virtual="false"
    :mode="mode"
    :maxTagCount="maxTagCount"
    @change="handleChange"
  >
  </a-select>
</template>

<script setup lang="ts">
  import { ref, reactive, watch, onMounted } from 'vue'

  const props = defineProps({
    modelValue: {
      type: [Number, String, Array],
    },
    statusType: {
      type: String,
      default: 'preControl'
    },
    mode: {
      type: String,
      default: 'combobox'
    },
    maxTagCount: {
      type: Number,
      default: 2
    }
  })
  const emit = defineEmits(['update:modelValue', 'update:label'])
  const status = ref()
  const placeholder = ref('请选择状态')
  const optionsMap = reactive({
    preControl: [
      {
        label: '预布控',
        value: 1
      },
      {
        label: '已布控',
        value: 2
      },
      {
        label: '已取消',
        value: 3
      },
      {
        label: '已失效',
        value: 4
      },
    ],
    // 布控状态
    control: [
      {
        label: '已布控',
        value: 1
      },
      {
        label: '已完成',
        value: 2
      },
      // 这个值（功能）暂时不用
      // {
      //   label: '已取消',
      //   value: 3
      // },
      {
        label: '已失效',
        value: 4
      },
    ],
    deal: [
      {
        label: '未处置',
        value: 0
      },
      {
        label: '已处置',
        value: 1
      },
    ],
    submit: [
      {
        label: '未提交',
        value: 0
      },
      {
        label: '已提交',
        value: 1
      },
    ],
    // 布控类型
    controlType: [
      {
        label: '人核',
        value: 1
      },
      {
        label: '体温',
        value: 2
      },
      {
        label: '后巡',
        value: 3
      },
      {
        label: '行核',
        value: 4
      },
      {
        label: '手提',
        value: 5
      },
      {
        label: '高危',
        value: 6
      },
      {
        label: '漏检',
        value: 7
      },
      {
        label: '即决',
        value: 8
      },
      {
        label: '风险',
        value: 9
      },
      {
        label: '情报',
        value: 10
      },
      {
        label: '总署',
        value: 11
      },
      {
        label: '前巡',
        value: 12
      },
      {
        label: '监测',
        value: 13
      },
      {
        label: '密接',
        value: 14
      },
      {
        label: '托运',
        value: 15
      },
    ],
    // 布控来源 （风险旅客布控页面）
    controlSource: [
      {
        label: '总署',
        value: 1
      },
      {
        label: '情报',
        value: 2
      },
      {
        label: '风险',
        value: 3
      },
    ],
    // 风险旅客布控状态
    passengerControlStatus: [
      {
        label: '待执行',
        value: 1
      },
      {
        label: '已布控',
        value: 2
      },
    ],
    // 入境旅客风险类型
    riskType: [
      {
        label: '处罚',
        value: 'punishTimes'
      },
      {
        label: '退运',
        value: 'returnTimes'
      },
      {
        label: '征税',
        value: 'taxationTotal'
      },
      {
        label: '反复进出境',
        value: 'entryExitTimes'
      },
    ],
    // 进出境标识
    borderType: [
      {
        label: '入境',
        value: 1
      },
      {
        label: '出境',
        value: 2
      },
    ],
    // 运营状态
    operatingStatus: [
      {
        label: '计划',
        value: 1
      },
      {
        label: '起飞',
        value: 2
      },
      {
        label: '进近',
        value: 3
      },
      {
        label: '落地',
        value: 4
      },
      {
        label: '轮挡',
        value: 5
      },
      {
        label: '备降',
        value: 6
      },
      {
        label: '取消',
        value: 7
      },
      {
        label: '完成',
        value: 8
      },
    ],
    // 登记状态
    registerStatus: [
      {
        label: '未登记',
        value: 0
      },
      {
        label: '已登记',
        value: 1
      },
    ],
    // 处置结果
    handleResult: [
      {
        label: '放行',
        value: 1
      },
      {
        label: '转诊',
        value: 2
      },
      {
        label: '转交',
        value: 3
      },
      {
        label: '自弃',
        value: 4
      },
      {
        label: '退运',
        value: 5
      },
      {
        label: '暂存',
        value: 6
      },
      {
        label: '截留',
        value: 7
      },
      {
        label: '鉴定',
        value: 8
      },
      {
        label: '征税',
        value: 9
      },
    ],
    // 电子仓库
    warehouseGoodsStatus: [
      {
        label: '待入库',
        value: 0
      },
      {
        label: '在库',
        value: 1
      },
    ],
    outboundGoodsStatus: [
      {
        label: '在库',
        value: 1
      },
      {
        label: '已出库',
        value: 2
      },
    ],
    stockGoodsStatus: [
      {
        label: '待入库',
        value: 0
      },
      {
        label: '在库',
        value: 1
      },
      {
        label: '已出库',
        value: 2
      },
    ],
    warehouse: [
    {
        label: '一科暂存库',
        value: 1
      },
      {
        label: '二科暂存库',
        value: 2
      },
      {
        label: '三科暂存库',
        value: 3
      },
      {
        label: '四科暂存库',
        value: 4
      },
      {
        label: '四科待退运库',
        value: 5
      },
      {
        label: '四科待处理库',
        value: 6
      },
    ],
    overdueTypeStatus: [
      {
        label: '未超期',
        value: 1
      },
      {
        label: '超期',
        value: 2
      },
    ],
    outboundTypeStatus: [
      {
        label: '暂存出库',
        value: 1
      },
      {
        label: '待退运',
        value: 2
      },
      {
        label: '待处理',
        value: 3
      },
      {
        label: '退运出库',
        value: 4
      },
      {
        label: '回暂存库',
        value: 5
      },
      {
        label: '处理出库',
        value: 6
      },
      {
        label: '送鉴定',
        value: 7
      },
      {
        label: '移交',
        value: 8
      },
      {
        label: '销毁',
        value: 9
      },
      {
        label: '其他',
        value: 10
      },
    ],
    passengerType: [
      { label: '国际转国内', value: 2 },
      // { label: '国际转国际', value: 4 },
      { label: '入境', value: 1 },
      { label: '国内转国际', value: 3 },
    ],
    authStatus: [
      // { label: '全部', value: 2 },
      { label: '待授权', value: 1 },
      { label: '已通过', value: 2 },
      { label: '已超时', value: 3 },
      { label: '已拒绝', value: 4 },
    ],
    billStatus: [
      { label: '已销售未提货', value: 2 },
      { label: '已转运', value: 4 },
      { label: '一楼暂存', value: 1 },
      { label: '已退货', value: 3 },
      { label: '已提货核销', value: 3 },
    ],
    orderStatus: [
      { label: '备货区未备货', value: 0 },
      { label: '备货区已备货', value: 1 },
      { label: '转运中', value: 2 },
      { label: '转运完成', value: 3 },
      { label: '提货点待提货', value: 5 },
      { label: '顾客已提货', value: 9 },
      { label: '已退单', value: 11 },
    ],
    onlineStatus: [
      { label: '离线', value: 0 },
      { label: '在线', value: 1 },
    ],
    lockStatus: [
      { label: '已上锁', value: 0 },
      { label: '已开锁', value: 1 },
    ],
    enableStatus: [
      { label: '禁用', value: 0 },
      { label: '启用', value: 1 },
    ],
    openLockType: [
      { label: 'APP开锁', value: 1 },
      { label: '远程开锁', value: 2 },
      { label: '物理开锁', value: 3 },
    ],
  })
  const options = ref(optionsMap[props.statusType])
  const handleChange = (value: number, options: any) => {
    console.log("🚀 ~ handleChange ~ options:", options)
    emit('update:modelValue', status.value)
    if (props.mode === 'combobox') {
      emit('update:label', options ? options.label : '')
    }
  }
  watch(
    () => props.modelValue,
    newVal => {
      console.log("🚀 ~ newVal:", newVal)
      status.value = newVal
    }
  )
  onMounted(() => {
    options.value = optionsMap[props.statusType]
    if (props.modelValue !== null || props.modelValue !== undefined) {
      status.value = props.modelValue
    }
    if (props.statusType === 'preControl') {
      placeholder.value = '请选择状态'
    } else if (props.statusType === 'control') {
      placeholder.value = '请选择布控状态'
    }
  })
</script>
