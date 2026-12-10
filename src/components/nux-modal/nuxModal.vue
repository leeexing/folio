<template>
  <Teleport to="body">
    <dialog
      ref="dialog" class="nux-modal" :style="style" :data-effect="currentEffect"
      :class="{ 'nux-modal--transparent': maskTransparent }"
      :aria-label="title || '弹窗'" v-bind="$attrs"
      :closedby="keyboard ? 'closerequest' : 'none'"
      @keydown.esc="escapeKey" @cancel.prevent="keyboard && close()" @close="nativeClose"
      @pointerdown="backdropStart"
      @click="backdropClick"
    >
      <section ref="panel" class="nux-panel" tabindex="-1">
        <div ref="surface" class="nux-surface">
          <template v-if="rendered">
            <header v-if="title || $slots.title || closable" class="nux-heading">
              <div class="nux-title"><slot name="title">{{ title }}</slot></div>
              <button v-if="closable" class="nux-dismiss" type="button" aria-label="关闭弹窗" @click="close">×</button>
            </header>
            <div class="nux-body" data-nux-scroll><slot :close="close" :transition="transition" :waving="waving" /></div>
            <footer v-if="$slots.footer || showFooter" class="nux-footer">
              <slot name="footer" :close="close" :transition="transition" :waving="waving">
                <button type="button" @click="close">{{ cancelText }}</button>
                <button type="button" class="nux-primary" @click="emit('confirm')">{{ confirmText }}</button>
              </slot>
            </footer>
          </template>
        </div>
        <div ref="light" class="nux-optics" aria-hidden="true"></div>
      </section>
    </dialog>
  </Teleport>
</template>

<script setup lang="ts">
  import { computed, nextTick, onActivated, onBeforeUnmount, onDeactivated, onMounted, ref, watch } from 'vue'
  import { createEffectPicker, modalPresets, type NuxModalEffect, type Preset } from '../nux-motion/effects'
  import { createMotion } from '../nux-motion/motion'
  import { visualCopy } from '../nux-motion/snapshot'

  defineOptions({ name: 'NuxModal', inheritAttrs: false })
  const props = withDefaults(defineProps<{
    open: boolean
    effect?: NuxModalEffect
    title?: string
    width?: number | string
    color?: string
    background?: string
    textColor?: string
    openDuration?: number
    closeDuration?: number
    closable?: boolean
    maskClosable?: boolean
    maskTransparent?: boolean
    keyboard?: boolean
    showFooter?: boolean
    destroyOnClose?: boolean
    confirmText?: string
    cancelText?: string
  }>(), {
    effect: 'side', width: 460, title: '', color: '#7ec4fb', textColor: '#e6eaf1',
    background: 'linear-gradient(150deg, #1c222cf9, #141820fc 62%)',
    closable: true, keyboard: true, maskClosable: true, maskTransparent: false,
    showFooter: true, destroyOnClose: true, confirmText: '确定', cancelText: '取消'
  })
  const emit = defineEmits<{
    (event: 'update:open', value: boolean): void
    (event: 'confirm' | 'cancel' | 'afterOpen' | 'afterClose'): void
  }>()
  const dialog = ref<HTMLDialogElement>()
  const panel = ref<HTMLElement>()
  const surface = ref<HTMLElement>()
  const light = ref<HTMLElement>()
  const rendered = ref(false)
  const waving = ref(false)
  const active = ref(false)
  const currentEffect = ref<Preset>('side')
  const pick = createEffectPicker(modalPresets, 'side')
  const motion = createMotion()
  const style = computed(() => ({
    '--nux-width': typeof props.width === 'number' ? props.width + 'px' : props.width,
    '--nux-tone': props.color, '--nux-bg': props.background, '--nux-text': props.textColor
  }))
  let revision = 0
  let previous: HTMLElement | undefined
  let backdropPressed = false

  function backdropStart(event: PointerEvent) {
    backdropPressed = event.target === dialog.value
  }

  function close() {
    if (!props.open) return
    emit('update:open', false)
    emit('cancel')
  }

  function escapeKey(event: KeyboardEvent) {
    if (event.defaultPrevented) return
    event.preventDefault()
    if (props.keyboard) close()
  }

  function backdropClick(event: MouseEvent) {
    if (backdropPressed && props.maskClosable && event.target === dialog.value) close()
    backdropPressed = false
  }

  function interrupt() {
    ++revision
    motion.stop()
    previous?.remove()
    previous = undefined
    waving.value = false
  }

  async function transition(update: () => void | Promise<void>) {
    if (!props.open || !dialog.value?.open || waving.value) return false
    const id = revision
    motion.stop()
    const face = surface.value!
    const copy = visualCopy(face)
    previous = copy
    copy.classList.add('nux-previous')
    copy.style.setProperty('--nux-tone', props.color)
    copy.style.color = props.textColor
    copy.style.background = props.background
    light.value!.before(copy)
    copy.querySelector('.nux-body')!.scrollTop = face.querySelector('.nux-body')!.scrollTop
    waving.value = true
    try {
      await update()
      await nextTick()
      if (revision !== id || !props.open) return false
      return await motion.play(panel.value!, face, light.value!, currentEffect.value, 'state', 415, copy)
    } finally {
      copy.remove()
      if (previous === copy) {
        previous = undefined
        waving.value = false
      }
    }
  }

  function release() {
    interrupt()
    motion.reset()
    dialog.value?.close()
    if (props.destroyOnClose) rendered.value = false
  }

  function nativeClose() {
    if (!active.value || dialog.value?.open || !props.open) return
    release()
    emit('update:open', false)
    emit('afterClose')
  }

  watch([() => props.open, active, () => props.effect], async ([open, enabled, effect], [wasOpen, wasActive, oldEffect]) => {
    if (!enabled || (!open && !wasOpen && enabled === wasActive)) return
    interrupt()
    const id = revision
    const el = dialog.value!
    if (open) {
      rendered.value = true
      await nextTick()
      if (id !== revision || !active.value || !props.open) return
      if (!el.open || effect !== oldEffect) {
        motion.reset()
        currentEffect.value = pick(effect)
      }
      if (!el.open) {
        el.showModal()
        panel.value!.focus({ preventScroll: true })
      }
      const ms = props.openDuration ?? (currentEffect.value === 'side' ? 450 : 860)
      if (await motion.play(panel.value!, surface.value!, light.value!, currentEffect.value, 'open', ms) && revision === id) emit('afterOpen')
    } else if (el.open) {
      const ms = props.closeDuration ?? (currentEffect.value === 'side' ? 235 : 580)
      if (await motion.play(panel.value!, surface.value!, light.value!, currentEffect.value, 'close', ms) && revision === id) {
        el.close()
        if (props.destroyOnClose) rendered.value = false
        emit('afterClose')
      }
    } else if (props.destroyOnClose) rendered.value = false
  }, { flush: 'post' })

  onMounted(() => { active.value = true })
  onActivated(() => { active.value = true })
  onDeactivated(() => {
    active.value = false
    release()
    if (props.open) emit('update:open', false)
  })
  onBeforeUnmount(() => { active.value = false; release() })
  defineExpose({ close, transition })
</script>

<style src="./modal.css"></style>
