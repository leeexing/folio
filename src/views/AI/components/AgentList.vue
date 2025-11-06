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
          <smile-two-tone class="mr-1" />
          模型
        </div>
      </div>
      <div class="agent-list" v-scrollbar>
        <template v-for="agent in agentList" :key="agent.id">
          <a-tooltip
            :title="agent.description"
            placement="right"
            color="#555"
            :arrow="false"
            :mouseEnterDelay="0.5"
          >
            <div
              class="item"
              :class="{active: clientId === agent.id}"
              @click="handleChange(agent.id)"
            >
              {{ agent.name }}
            </div>
          </a-tooltip>
        </template>
      </div>
    </template>
    <a-button type="text">🤖 {{ clientName }}</a-button>
  </a-popover>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import { SmileTwoTone } from '@ant-design/icons-vue'

  const props = defineProps({
    modelValue: {
      type: String,
      default: 'gpt-4o'
    }
  })
  const emit = defineEmits(['update:modelValue'])
  const agentList = ref([
    { name: '阿里百炼-智能体', id: 'zhinengti', description: '最新的Claude模型，适用于复杂任务' },
    { name: '阿里百炼-工作流', id: 'gongzuoliu', description: '最新的Claude模型，适用于复杂任务' },
    { name: '阿里百炼-文生图', id: 'wenshengtu', description: '最新的Claude模型，适用于复杂任务' },
    { name: 'Claude 4 Opus', id: 'claude-4-opus', description: '高性能的Claude模型，适合多种应用场景' },
    { name: 'GPT-4o', id: 'gpt-4o', description: 'OpenAI最新的GPT模型，具有强大的语言理解能力' },
    { name: 'GPT-4.1', id: 'gpt-4.1', description: '改进版的GPT-4模型，提供更好的响应质量' },
    { name: 'Claude 3.7 Sonnet', id: 'claude-3.7-sonnet', description: 'Claude 3系列的升级版本，性能更强' },
    { name: 'Claude 3.5 Sonnet V2', id: 'claude-3.5-sonnet-v2', description: 'Claude 3.5系列的改进版本，适合多种任务' },
    { name: 'Claude 3.5 Sonnet (Beta)', id: 'claude-3.5-sonnet-beta', description: '测试版的Claude 3.5 Sonnet，适用于实验性应用' },
    { name: 'Claude 3.5 Sonnet V2', id: 'claude-3.5-sonnet-v2', description: 'Claude 3.5 Sonnet V2模型，适用于多种任务' },
    { name: 'Claude 3.5 Sonnet', id: 'claude-3.5-sonnet', description: 'Claude 3.5 Sonnet模型，适用于多种任务' },
  ])

  const clientId = ref()
  const clientName = ref()
  const handleChange = (id) => {
    console.log("🚀 ~ handleChange ~ id:", id)
    if (!id) return
    const item = agentList.value.find(it => it.id == id)
    clientId.value = id
    clientName.value = item.name
    emit('update:modelValue', id)
  }

  onMounted(() => {
    clientId.value = props.modelValue
    console.log("🚀 ~ onMounted ~ props.modulevalue:", props.modelValue)
    handleChange(clientId.value)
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