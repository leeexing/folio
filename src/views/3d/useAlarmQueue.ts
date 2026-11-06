import { computed, ref } from 'vue'

export interface Device {
  id: string
  name: string
  floor: string
  alarmDeviceCode?: string
}

export type AlarmLevel = 'critical' | 'warning' | 'info' | 'unknown'
export type AlarmStatus = 'processing' | 'pending' | 'confirmed'

export const alarmLevelLabels: Record<AlarmLevel, string> = {
  critical: '紧急',
  warning: '警告',
  info: '提示',
  unknown: '未分级'
}

export interface DeviceAlarm {
  device: Device
  location: string
  occurredAt: string
  images: string[]
  level?: AlarmLevel
}

export interface AlarmRecord extends DeviceAlarm {
  id: string
  status: AlarmStatus
  level: AlarmLevel
  receivedAt: string
  repeatCount: number
  confirmedAt?: string
  note?: string
}

export const formatAlarmTime = (time: string) => new Intl.DateTimeFormat('zh-CN', {
  dateStyle: 'short',
  timeStyle: 'medium'
}).format(new Date(time))

export function useAlarmQueue() {
  const records = ref<AlarmRecord[]>([])
  const currentAlarm = computed(() => records.value.find((record) => record.status === 'processing'))
  const pendingAlarms = computed(() => records.value.filter((record) => record.status === 'pending'))
  let sequence = 0

  const enqueue = (alarm: DeviceAlarm) => {
    const existing = records.value.find((record) => record.device.id === alarm.device.id && record.status !== 'confirmed')
    if (existing) {
      Object.assign(existing, alarm, {
        level: alarm.level ?? existing.level,
        repeatCount: existing.repeatCount + 1
      })
      return existing
    }

    records.value.push({
      ...alarm,
      id: `alarm-${++sequence}`,
      level: alarm.level ?? 'unknown',
      status: currentAlarm.value ? 'pending' : 'processing',
      receivedAt: new Date().toISOString(),
      repeatCount: 1
    })
    return records.value[records.value.length - 1]
  }

  const select = (id: string) => {
    const record = records.value.find((item) => item.id === id)
    if (!record || record.status === 'confirmed') return
    const previous = currentAlarm.value
    if (previous && previous.id !== id) previous.status = 'pending'
    record.status = 'processing'
    return record
  }

  const confirm = (id: string, note = '') => {
    const record = records.value.find((item) => item.id === id)
    if (!record || record.status === 'confirmed') return
    const wasProcessing = record.status === 'processing'
    record.status = 'confirmed'
    record.confirmedAt = new Date().toISOString()
    record.note = note.trim()
    if (wasProcessing) {
      const next = pendingAlarms.value[0]
      if (next) next.status = 'processing'
    }
    // 历史保留按实际确认顺序计算，而不是告警最初到达顺序。
    records.value = [...records.value.filter((item) => item.id !== id), record]
    // 仅限制已确认记录数量，未处理告警始终保留。
    const confirmed = records.value.filter((item) => item.status === 'confirmed')
    const expired = new Set(confirmed.slice(0, Math.max(0, confirmed.length - 100)).map((item) => item.id))
    if (expired.size) records.value = records.value.filter((item) => !expired.has(item.id))
  }

  return { records, currentAlarm, pendingAlarms, enqueue, select, confirm }
}
