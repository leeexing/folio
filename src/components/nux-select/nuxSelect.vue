<template>
  <div ref="root" class="nux-select" :style="{ width: typeof width === 'number' ? width + 'px' : width }">
    <button
      ref="trigger" :aria-label="label" v-bind="$attrs" type="button" class="nux-select-trigger" role="combobox"
      aria-haspopup="listbox" :aria-controls="rendered ? listId : undefined"
      :aria-expanded="expanded" :aria-activedescendant="expanded && activeIndex >= 0 ? optionId(activeIndex) : undefined"
      :disabled="disabled" @click="expanded ? closeList() : openList()" @keydown="keydown" @blur="closeList"
    >
      <span class="nux-select-value">
        <slot name="selected" :option="selected">
          <small v-if="selected?.code" class="nux-select-code">{{ selected.code }}</small>
          <span>{{ selected?.label ?? placeholder }}</span>
        </slot>
      </span>
      <span aria-hidden="true">⌄</span>
    </button>
    <input v-if="name && modelValue != null" type="hidden" :name="name" :value="modelValue" :disabled="disabled" />
    <div v-if="rendered" ref="popup" popover="manual" class="nux-select-popup" :data-effect="currentEffect">
      <div ref="panel" class="nux-select-panel" :inert="!expanded">
        <div :id="listId" ref="surface" class="nux-select-surface" role="listbox" :aria-label="label || placeholder" data-nux-scroll>
          <div v-if="heading" class="nux-select-heading" role="presentation">{{ heading }}</div>
          <div
            v-for="(option, i) in options" :id="optionId(i)" :key="option.value"
            class="nux-select-option" role="option" :aria-selected="modelValue === option.value"
            :aria-disabled="option.disabled || undefined" :data-active="activeIndex === i || undefined"
            @mousedown.prevent @click="choose(option)"
          >
            <slot name="option" :option="option" :selected="modelValue === option.value">
              <span v-if="option.code" class="nux-select-code">{{ option.code }}</span>
              <span>{{ option.label }}</span>
              <span v-if="option.description" class="nux-select-description">{{ option.description }}</span>
            </slot>
          </div>
          <div v-if="!options.length" class="nux-select-empty">暂无选项</div>
        </div>
        <div ref="light" class="nux-select-optics" aria-hidden="true"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, getCurrentInstance, nextTick, onBeforeUnmount, onDeactivated, ref, watch } from 'vue'
  import { createEffectPicker } from '../nux-motion/effects'
  import { createMotion } from '../nux-motion/motion'
  import { selectPresets, type NuxSelectEffect, type NuxSelectOption, type SelectPreset, type SelectValue } from './options'

  defineOptions({ name: 'NuxSelect', inheritAttrs: false })
  const props = withDefaults(defineProps<{
    modelValue?: SelectValue | null
    options: readonly NuxSelectOption[]
    effect?: NuxSelectEffect
    label?: string
    heading?: string
    name?: string
    placeholder?: string
    disabled?: boolean
    width?: string | number
    openDuration?: number
    closeDuration?: number
  }>(), { effect: 'top', placeholder: '请选择', width: '100%' })
  const emit = defineEmits<{
    (event: 'update:modelValue', value: SelectValue): void
    (event: 'change', value: SelectValue, option: NuxSelectOption): void
  }>()
  const listId = 'nux-select-list-' + getCurrentInstance()!.uid
  const optionId = (i: number) => listId + '-' + i
  const root = ref<HTMLElement>()
  const trigger = ref<HTMLButtonElement>()
  const popup = ref<HTMLElement>()
  const panel = ref<HTMLElement>()
  const surface = ref<HTMLElement>()
  const light = ref<HTMLElement>()
  const expanded = ref(false)
  const rendered = ref(false)
  const selected = computed(() => props.options.find(o => o.value === props.modelValue))
  const activeValue = ref<SelectValue>()
  const activeIndex = computed(() => props.options.findIndex(o => o.value === activeValue.value && !o.disabled))
  const currentEffect = ref<SelectPreset>('top')
  const pick = createEffectPicker(selectPresets, 'top')
  const motion = createMotion()
  let revision = 0
  let resize: ResizeObserver | undefined

  function position() {
    if (!trigger.value || !popup.value || !surface.value) return
    const rect = trigger.value.getBoundingClientRect()
    const viewport = document.documentElement
    const width = Math.min(rect.width, viewport.clientWidth - 16)
    const layer = popup.value
    layer.style.width = width + 'px'
    const below = Math.max(0, viewport.clientHeight - rect.bottom - 14)
    const above = Math.max(0, rect.top - 14)
    const height = Math.min(surface.value.scrollHeight, 320)
    const flip = below < height && above > below
    const room = flip ? above : below
    layer.style.setProperty('--nux-select-room', room + 'px')
    layer.style.left = Math.max(8, Math.min(rect.left, viewport.clientWidth - width - 8)) + 'px'
    layer.style.top = (flip ? rect.top - 6 - Math.min(room, height) : rect.bottom + 6) + 'px'
  }

  function outside(event: PointerEvent) {
    if (!event.composedPath().includes(root.value!)) closeList()
  }

  function listen() {
    document.addEventListener('pointerdown', outside, true)
    window.addEventListener('scroll', position, true)
    window.addEventListener('resize', position)
    resize ??= new ResizeObserver(position)
    resize.observe(trigger.value!)
  }

  function unlisten() {
    document.removeEventListener('pointerdown', outside, true)
    window.removeEventListener('scroll', position, true)
    window.removeEventListener('resize', position)
    resize?.disconnect()
  }

  function revealActive() {
    const list = surface.value
    const item = list?.querySelector<HTMLElement>('#' + optionId(activeIndex.value))
    if (!list || !item) return
    const bounds = list.getBoundingClientRect()
    const row = item.getBoundingClientRect()
    if (row.top < bounds.top) list.scrollTop -= bounds.top - row.top
    else if (row.bottom > bounds.bottom) list.scrollTop += row.bottom - bounds.bottom
  }

  function animate(open: boolean) {
    const effect = currentEffect.value
    const optical = effect === 'top' || effect === 'side'
    const duration = open ? props.openDuration ?? (optical ? 450 : 860) : props.closeDuration ?? (optical ? 235 : 580)
    return motion.play(panel.value!, surface.value!, light.value!, effect, open ? 'open' : 'close', duration)
  }

  async function openList(last = false) {
    if (props.disabled || expanded.value) return
    trigger.value?.focus({ preventScroll: true })
    const id = ++revision
    const fresh = !rendered.value
    activeValue.value = selected.value && !selected.value.disabled ? selected.value.value : edgeValue(last)
    expanded.value = true
    rendered.value = true
    await nextTick()
    if (id !== revision) return
    if (fresh) {
      currentEffect.value = pick(props.effect)
      motion.reset()
    }
    popup.value!.showPopover?.()
    position()
    listen()
    revealActive()
    void animate(true)
  }

  async function closeList() {
    if (!expanded.value) return
    const id = ++revision
    expanded.value = false
    unlisten()
    if (panel.value) await animate(false)
    if (id === revision) rendered.value = false
  }

  function choose(option: NuxSelectOption) {
    if (!expanded.value || props.disabled || option.disabled) return
    if (props.modelValue !== option.value) {
      emit('update:modelValue', option.value)
      emit('change', option.value, option)
    }
    trigger.value?.focus({ preventScroll: true })
    void closeList()
  }

  function edgeValue(last: boolean) {
    const enabled = props.options.filter(o => !o.disabled)
    return enabled[last ? enabled.length - 1 : 0]?.value
  }

  function keydown(event: KeyboardEvent) {
    const key = event.key
    if (key === 'Tab') { void closeList(); return }
    if (key === 'Escape' && expanded.value) {
      event.preventDefault()
      event.stopPropagation()
      void closeList()
      return
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(key)) return
    event.preventDefault()
    if (!expanded.value) { void openList(key === 'ArrowUp' || key === 'End'); return }
    if (key === 'Enter' || key === ' ') {
      const option = props.options[activeIndex.value]
      if (option) choose(option)
      return
    }
    if (key === 'Home' || key === 'End') activeValue.value = edgeValue(key === 'End')
    else {
      const enabled = props.options.filter(o => !o.disabled)
      const index = enabled.findIndex(o => o.value === activeValue.value)
      const next = index + (key === 'ArrowDown' ? 1 : -1)
      activeValue.value = enabled[Math.max(0, Math.min(next, enabled.length - 1))]?.value
    }
    revealActive()
  }

  watch(() => props.disabled, disabled => { if (disabled) void closeList() })
  watch(() => props.effect, effect => {
    if (!expanded.value || !panel.value) return
    motion.reset()
    currentEffect.value = pick(effect)
    void animate(true)
  })
  watch([selected, () => props.options, activeIndex], ([newSelection], [oldSelection]) => {
    if (!expanded.value) return
    if (newSelection !== oldSelection || activeIndex.value < 0) {
      activeValue.value = selected.value && !selected.value.disabled ? selected.value.value : edgeValue(false)
    }
    position()
    revealActive()
  }, { flush: 'post' })

  function dispose() {
    ++revision
    unlisten()
    motion.reset()
    expanded.value = false
    rendered.value = false
  }
  onBeforeUnmount(dispose)
  onDeactivated(dispose)
</script>

<style src="./select.css"></style>

