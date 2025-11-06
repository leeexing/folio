<template>
  <a-popover
    title=""
    trigger="hover"
    placement="topLeft"
    :overlayStyle="{ width: '250px' }"
    overlayClassName="agent-popover"
  >
    <template #content>
      <div class="agent-header">
        <div class="title">
          <!-- <smile-two-tone class="mr-1" /> -->
          <SvgIcon name="defaultAppIcon" size="24" class="mr-2" />
          模型
        </div>
      </div>
      <div class="agent-list" v-scrollbar>
        <template v-for="agent in agentList" :key="agent.applicationId">
          <a-tooltip
            :title="agent.description"
            placement="right"
            color="#555"
            :arrow="false"
            :mouseEnterDelay="0.5"
          >
            <div
              class="item"
              :class="{active: clientId === agent.applicationId}"
              @click="handleChange(agent.applicationId)"
            >
              {{ agent.applicationName }}
            </div>
          </a-tooltip>
        </template>
      </div>
    </template>
    <a-button
      type="primary"
      :style="{ 'pointer-events': isAnswering ? 'none' : 'initial' }"
    >
      {{ clientDisPlayName }}
    </a-button>
  </a-popover>
</template>

<script setup lang="ts">
  import { ref, onMounted, computed, watch } from 'vue'
  import { useAppStore } from '@/store'

  const props = defineProps({
    modelValue: {
      type: String,
      default: ''
    },
    isAnswering: {
      type: Boolean,
      default: true
    }
  })
  const emit = defineEmits(['update:modelValue', 'onChange'])
  const appStore = useAppStore()
  const isMobile = computed(() => {
    return window.innerWidth <= 500
  })
  const clientDisPlayName = computed(() => {
    if (isMobile.value) {
      return clientName.value.length > 10 ? clientName.value.slice(0, 10) + '...' : clientName.value
    } else {
      return clientName.value
    }
  })
  const agentList = ref([
    // { name: '阿里百炼-旅享通', id: 'zhinengti', description: '最新的Claude模型，适用于复杂任务' },
    // { name: '阿里百炼-工作流', id: 'gongzuoliu', description: '最新的Claude模型，适用于复杂任务' },
    // { name: '阿里百炼-文生图', id: 'wenshengtu', description: '最新的Claude模型，适用于复杂任务' },
    // { name: 'Claude 4 Opus', id: 'claude-4-opus', description: '高性能的Claude模型，适合多种应用场景' },
    // { name: 'GPT-4o', id: 'gpt-4o', description: 'OpenAI最新的GPT模型，具有强大的语言理解能力' },
    // { name: 'GPT-4.1', id: 'gpt-4.1', description: '改进版的GPT-4模型，提供更好的响应质量' },
    // { name: 'Claude 3.7 Sonnet', id: 'claude-3.7-sonnet', description: 'Claude 3系列的升级版本，性能更强' },
    // { name: 'Claude 3.5 Sonnet V2', id: 'claude-3.5-sonnet-v2', description: 'Claude 3.5系列的改进版本，适合多种任务' },
    // { name: 'Claude 3.5 Sonnet (Beta)', id: 'claude-3.5-sonnet-beta', description: '测试版的Claude 3.5 Sonnet，适用于实验性应用' },
    // { name: 'Claude 3.5 Sonnet V2', id: 'claude-3.5-sonnet-v2', description: 'Claude 3.5 Sonnet V2模型，适用于多种任务' },
    // { name: 'Claude 3.5 Sonnet', id: 'claude-3.5-sonnet', description: 'Claude 3.5 Sonnet模型，适用于多种任务' },
  ])
  agentList.value = appStore.appList

  const clientId = ref()
  const clientName = ref('')
  const handleChange = (id: string) => {
    console.log("🚀 ~ handleChange ~ id:", id)
    if (!id) return
    const item: any = agentList.value.find(it => it.applicationId == id)
    if (!item) return
    clientId.value = id
    clientName.value = item.applicationName
    emit('update:modelValue', id)
    emit('onChange', id)
  }

  watch(
    () => props.modelValue,
    (newVal) => {
      const item: any = agentList.value.find(it => it.applicationId == newVal)
      if (!item) return
      clientName.value = item.applicationName
      clientId.value = item.applicationId
    }
  )

  onMounted(() => {
    clientId.value = props.modelValue
    console.log("🚀 ~ props.modelValue:", props.modelValue)
    const item: any = agentList.value.find(it => it.applicationId == clientId.value)
    if (!item) return
    clientName.value = item.applicationName
  })
</script>

<style lang="less">
.agent-popover {
  .ant-popover-arrow {
    display: none !important;
  }
}
.agent-header {
  display: flex;
  align-items: center;

  .title {
    display: flex;
    align-items: center;
    padding-left: 8px;
    margin-bottom: 8px;
    font-size: 16px;
    font-weight: bold;
  }
}
.agent-list {
  background-color: #fff;
  border-radius: 8px;
  max-height: 300px;
  // overflow-y: auto;

  .item {
    padding: 8px;
    border-radius: 8px;
    cursor: pointer;
    transition: background-color 0.3s;

    &:hover {
      background-color: #f0f0f0;
    }

    &.active {
      color: #fff;
      background-color: var(--color-primary);
    }
  }
}
</style>