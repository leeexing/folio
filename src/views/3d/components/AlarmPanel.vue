<template>
  <aside class="alarm-panel" aria-label="告警处置面板">
    <button class="panel-heading" type="button" :aria-expanded="expanded" @click="expanded = !expanded">
      <span>告警处置 <span class="open-count">{{ unresolvedCount }}</span></span>
      <span class="collapse-label">{{ expanded ? '收起' : '展开' }}</span>
    </button>
    <template v-if="expanded">
      <div class="panel-summary" aria-live="polite">
        <span><strong>{{ processingCount }}</strong>处理中</span>
        <span><strong>{{ pendingCount }}</strong>待处理</span>
        <span><strong>{{ confirmedCount }}</strong>已确认</span>
      </div>
      <div class="panel-tabs" role="group" aria-label="告警记录筛选">
        <button
          v-for="tab in tabs"
          :key="tab.value"
          type="button"
          :aria-pressed="filter === tab.value"
          @click="filter = tab.value"
        >{{ tab.label }}</button>
      </div>
      <div class="alarm-list">
        <p v-if="!filteredRecords.length" class="empty-state">{{ filter === 'confirmed' ? '暂无已确认记录' : '暂无待处理告警' }}</p>
        <article v-for="record in filteredRecords" :key="record.id" class="alarm-item" :class="record.status">
          <div class="item-heading">
            <span class="alarm-level" :class="record.level">{{ alarmLevelLabels[record.level] }}</span>
            <span class="alarm-status">{{ statusLabels[record.status] }}</span>
          </div>
          <h3>{{ record.device.name }}</h3>
          <p class="device-info">{{ record.device.id }} · {{ record.device.floor === 'hall' ? '站厅层 B1' : '站台层 B2' }}</p>
          <p class="alarm-location">{{ record.location }}</p>
          <time :datetime="record.occurredAt">{{ formatAlarmTime(record.occurredAt) }}</time>
          <p v-if="record.repeatCount > 1" class="repeat-info">累计接收 {{ record.repeatCount }} 次，已合并最新信息</p>
          <template v-if="record.confirmedAt">
            <p class="confirmation-info">确认于 {{ formatAlarmTime(record.confirmedAt) }}</p>
            <p v-if="record.note" class="confirmation-note">备注：{{ record.note }}</p>
          </template>
          <div class="item-actions">
            <button type="button" @click="$emit('view', record.id)">{{ record.status === 'confirmed' ? '查看记录' : '定位查看' }}</button>
            <button v-if="record.status !== 'confirmed'" class="confirm-button" type="button" @click="$emit('confirm', record.id)">确认处理</button>
          </div>
        </article>
      </div>
      <p class="session-hint">本次会话记录 · 已确认保留最近 100 条</p>
    </template>
  </aside>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { alarmLevelLabels, formatAlarmTime, type AlarmRecord, type AlarmStatus } from '../useAlarmQueue'

const props = defineProps<{ records: AlarmRecord[] }>()
defineEmits<{ (event: 'view', id: string): void; (event: 'confirm', id: string): void }>()

const expanded = ref(true)
const filter = ref<'open' | 'confirmed' | 'all'>('open')
const tabs = [
  { value: 'open', label: '未处理' },
  { value: 'confirmed', label: '已确认' },
  { value: 'all', label: '全部' }
] as const
const statusLabels: Record<AlarmStatus, string> = { processing: '处理中', pending: '待处理', confirmed: '已确认' }
const processingCount = computed(() => props.records.filter((record) => record.status === 'processing').length)
const pendingCount = computed(() => props.records.filter((record) => record.status === 'pending').length)
const confirmedCount = computed(() => props.records.filter((record) => record.status === 'confirmed').length)
const unresolvedCount = computed(() => processingCount.value + pendingCount.value)
const filteredRecords = computed(() => props.records
  .filter((record) => filter.value === 'all' || (filter.value === 'confirmed' ? record.status === 'confirmed' : record.status !== 'confirmed'))
  .slice()
  .sort((left, right) => {
    const order = { processing: 0, pending: 1, confirmed: 2 }
    return order[left.status] - order[right.status] || (left.status === 'confirmed'
      ? (right.confirmedAt ?? '').localeCompare(left.confirmedAt ?? '')
      : left.receivedAt.localeCompare(right.receivedAt))
  }))
</script>

<style scoped lang="less">
@accent: #38c9ff;

.alarm-panel {
  position: absolute;
  top: 16px;
  left: 16px;
  z-index: 3;
  display: flex;
  flex-direction: column;
  width: min(292px, calc(100% - 32px));
  max-height: calc(100% - 32px);
  overflow: hidden;
  border: 1px solid rgb(56 201 255 / 35%);
  border-radius: 8px;
  background: rgb(2 18 35 / 94%);
  color: #e6f7ff;

  button {
    border: 1px solid rgb(56 201 255 / 35%);
    border-radius: 4px;
    background: rgb(56 201 255 / 8%);
    color: inherit;
    cursor: pointer;

    &:hover { border-color: @accent; }
    &:focus-visible { outline: 2px solid @accent; outline-offset: -2px; }
  }

  .panel-heading {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: space-between;
    padding: 12px 14px;
    border: 0;
    border-radius: 0;
    text-align: left;
    font-size: 14px;
  }

  .open-count {
    display: inline-block;
    min-width: 22px;
    margin-left: 6px;
    border-radius: 10px;
    background: rgb(255 77 79 / 20%);
    color: #ffb3b3;
    text-align: center;
  }

  .collapse-label, .device-info, time, .session-hint { color: #8baac4; font-size: 12px; }

  .panel-summary {
    display: flex;
    flex-shrink: 0;
    justify-content: space-around;
    padding: 12px 4px;
    font-size: 12px;
    text-align: center;

    strong { display: block; margin-bottom: 4px; color: @accent; font-size: 20px; }
  }

  .panel-tabs {
    display: flex;
    flex-shrink: 0;
    gap: 6px;
    padding: 0 12px 12px;

    button { flex: 1; padding: 5px 0; font-size: 12px; }
    [aria-pressed='true'] { border-color: @accent; background: rgb(56 201 255 / 20%); }
  }

  .alarm-list { min-height: 0; padding: 0 12px; overflow-y: auto; overscroll-behavior: contain; }
  .empty-state { padding: 24px 0; color: #8baac4; text-align: center; font-size: 13px; }

  .alarm-item {
    margin-bottom: 10px;
    padding: 12px;
    border: 1px solid rgb(143 189 229 / 18%);
    border-radius: 6px;
    background: rgb(143 189 229 / 4%);

    &.processing { border-color: #ff7875; }
    &.confirmed { border-color: rgb(82 196 154 / 35%); }
    h3 { margin: 10px 0 4px; color: #f0f9ff; font-size: 14px; }
    p { margin: 6px 0; overflow-wrap: anywhere; }
  }

  .item-heading { display: flex; align-items: center; justify-content: space-between; font-size: 12px; }
  .alarm-status { color: #ffb3b3; }
  .confirmed .alarm-status { color: #7fdfb3; }
  .alarm-level {
    padding: 2px 6px;
    border-radius: 3px;
    background: rgb(143 189 229 / 12%);
    color: #a9c9e8;

    &.critical { background: rgb(255 77 79 / 20%); color: #ff9b9b; }
    &.warning { background: rgb(250 173 20 / 18%); color: #ffd278; }
    &.info { background: rgb(56 201 255 / 14%); color: @accent; }
  }

  .alarm-location, .confirmation-note { color: #c5daec; font-size: 13px; }
  .repeat-info, .confirmation-info { color: #8baac4; font-size: 12px; }
  .item-actions {
    display: flex;
    gap: 8px;
    margin-top: 12px;

    button { flex: 1; padding: 5px; font-size: 12px; }
    .confirm-button { border-color: rgb(255 120 117 / 55%); color: #ffb3b3; }
  }

  .session-hint { flex-shrink: 0; margin: 0; padding: 10px 12px; border-top: 1px solid rgb(143 189 229 / 12%); }
}
</style>
