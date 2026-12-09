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
  import { computed } from 'vue'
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
  const agentList = computed(() => appStore.appList)
  const clientId = computed(() => props.modelValue)
  const clientName = computed(() =>
    agentList.value.find((item: any) => item.applicationId == clientId.value)?.applicationName || '选择应用'
  )
  const handleChange = (id: string) => {
    emit('update:modelValue', id)
    emit('onChange', id)
  }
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
  background-color: var(--bg-panel);
  border-radius: 8px;
  max-height: 300px;
  // overflow-y: auto;

  .item {
    padding: 8px;
    border-radius: 8px;
    cursor: pointer;
    transition: background-color 0.3s;

    &:hover {
      background-color: var(--bg-hover);
    }

    &.active {
      color: var(--accent-contrast);
      background-color: var(--color-primary);
    }
  }
}
</style>