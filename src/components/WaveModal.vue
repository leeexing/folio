<template>
  <Teleport to="body">
    <dialog
      ref="dialogRef"
      v-bind="$attrs"
      class="wave-modal"
      :class="{ 'wave-modal--transparent-mask': maskTransparent }"
      :style="modalStyle"
      :aria-label="title || '弹窗'"
      aria-modal="true"
      @cancel.prevent="handleEscape"
      @close="handleNativeClose"
      @pointerdown="handleBackdropStart"
      @click="handleBackdrop"
    >
      <section ref="panelRef" class="wave-modal__panel" tabindex="-1">
        <div ref="surfaceRef" class="wave-modal__surface">
          <template v-if="rendered">
            <header v-if="title || $slots.title || closable" class="wave-modal__header">
              <div class="wave-modal__title"><slot name="title">{{ title }}</slot></div>
              <button v-if="closable" class="wave-modal__close" type="button" aria-label="关闭弹窗" @click="close">×</button>
            </header>
            <div class="wave-modal__body">
              <slot :wave="wave" :transition="transition" :close="close" :waving="waving" />
            </div>
            <footer v-if="showFooter || $slots.footer" class="wave-modal__footer">
              <slot name="footer" :wave="wave" :transition="transition" :close="close" :waving="waving">
                <button class="wave-modal__button" type="button" @click="close">{{ cancelText }}</button>
                <button class="wave-modal__button wave-modal__button--primary" type="button" :disabled="waving" @click="handleConfirm">{{ confirmText }}</button>
              </slot>
            </footer>
          </template>
        </div>
        <div ref="opticsRef" class="wave-modal__optics" aria-hidden="true"></div>
      </section>
    </dialog>
  </Teleport>
</template>

<script setup lang="ts">
  import { computed, nextTick, onActivated, onBeforeUnmount, onDeactivated, onMounted, ref, watch } from 'vue'
  import { createWaveAnimator, lockModalScroll, type WaveModalInstance, type WaveOptions } from './waveModal'

  defineOptions({ inheritAttrs: false })

  const props = withDefaults(defineProps<{
    open: boolean
    appearance?: 'wave' | 'glass'
    title?: string
    width?: number | string
    color?: string
    background?: string
    textColor?: string
    waveColor?: string
    waveEnabled?: boolean
    actionWave?: boolean
    direction?: 'left' | 'top'
    openDuration?: number
    closeDuration?: number
    waveDuration?: number
    closable?: boolean
    maskClosable?: boolean
    maskTransparent?: boolean
    keyboard?: boolean
    showFooter?: boolean
    destroyOnClose?: boolean
    confirmText?: string
    cancelText?: string
  }>(), {
    title: '',
    width: 460,
    color: '#7ec4fb',
    background: 'linear-gradient(150deg, #1c222c, #141820 62%)',
    textColor: '#e6eaf1',
    waveColor: '',
    waveEnabled: true,
    actionWave: true,
    direction: 'left',
    closable: true,
    maskClosable: true,
    maskTransparent: false,
    keyboard: true,
    showFooter: true,
    destroyOnClose: true,
    confirmText: '确定',
    cancelText: '取消'
  })

  const emit = defineEmits<{
    (event: 'update:open', value: boolean): void
    (event: 'confirm'): void
    (event: 'cancel'): void
    (event: 'afterOpen'): void
    (event: 'afterClose'): void
  }>()

  const dialogRef = ref<HTMLDialogElement>()
  const panelRef = ref<HTMLElement>()
  const surfaceRef = ref<HTMLElement>()
  const opticsRef = ref<HTMLElement>()
  const rendered = ref(false)
  const waving = ref(false)
  let animator: ReturnType<typeof createWaveAnimator> | undefined
  let unlockScroll: (() => void) | undefined
  let visibilitySeq = 0
  let effectSeq = 0
  let disposed = false
  let active = true
  let backdropPressed = false

  const modalStyle = computed(() => ({
    '--wave-modal-width': typeof props.width === 'number' ? `${props.width}px` : props.width,
    '--wave-modal-color': props.color,
    '--wave-modal-background': props.background,
    '--wave-modal-text': props.textColor
  }))

  function close() {
    if (!props.open) return
    emit('update:open', false)
    emit('cancel')
  }

  function handleEscape() {
    if (props.keyboard) close()
  }

  function handleBackdrop(event: MouseEvent) {
    if (props.maskClosable && backdropPressed && event.target === dialogRef.value) close()
    backdropPressed = false
  }

  function handleBackdropStart(event: PointerEvent) {
    backdropPressed = event.target === dialogRef.value
  }

  function stopEffects() {
    ++effectSeq
    animator?.cancel()
    waving.value = false
    panelRef.value?.querySelector('.wave-modal__previous')?.remove()
  }

  function releaseScroll() {
    unlockScroll?.()
    unlockScroll = undefined
  }

  async function syncOpen(open: boolean) {
    const seq = ++visibilitySeq
    stopEffects()
    if (open) {
      if (!active) return
      rendered.value = true
      await nextTick()
      if (seq !== visibilitySeq || disposed || !props.open) return
      const dialog = dialogRef.value!
      if (!dialog.open) {
        dialog.showModal()
        unlockScroll = lockModalScroll()
        panelRef.value!.focus({ preventScroll: true })
      }
      animator ??= createWaveAnimator(panelRef.value!, surfaceRef.value!, opticsRef.value!)
      const duration = props.openDuration ?? (props.appearance === 'glass' ? 230 : 450)
      const finished = await animator.play('open', duration, props.direction, props.waveColor || props.color)
      if (finished && seq === visibilitySeq) emit('afterOpen')
    } else if (dialogRef.value?.open) {
      const duration = props.closeDuration ?? (props.appearance === 'glass' ? 235 : 320)
      const finished = await animator?.play('close', duration, props.direction, props.waveColor || props.color)
      if (seq !== visibilitySeq || disposed) return
      dialogRef.value.close()
      releaseScroll()
      if (props.destroyOnClose) rendered.value = false
      if (finished) emit('afterClose')
    } else if (props.destroyOnClose) {
      rendered.value = false
    }
  }

  // 原生 form[method=dialog] 等方式关闭时，也同步 v-model 和清理状态。
  function handleNativeClose() {
    if (dialogRef.value?.open || disposed) return
    releaseScroll()
    if (!props.open) return
    ++visibilitySeq
    stopEffects()
    if (props.destroyOnClose) rendered.value = false
    emit('update:open', false)
    emit('afterClose')
  }

  function snapshot() {
    const surface = surfaceRef.value!
    const previous = surface.cloneNode(true) as HTMLElement
    previous.classList.add('wave-modal__previous')
    previous.setAttribute('aria-hidden', 'true')
    previous.inert = true
    // 固定旧配色，避免新主题的 CSS 变量透传到旧内容。
    const styles = getComputedStyle(panelRef.value!)
    for (const name of ['--wave-modal-color', '--wave-modal-background', '--wave-modal-text']) {
      previous.style.setProperty(name, styles.getPropertyValue(name))
    }
    previous.style.background = styles.background
    previous.style.filter = ''
    for (const el of [previous, ...Array.from(previous.querySelectorAll('[id]'))]) el.removeAttribute('id')
    const originals = surface.querySelectorAll('input, textarea, select')
    previous.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('input, textarea, select').forEach((el, i) => {
      // 浏览器禁止向文件输入框写入非空 value。
      if (el instanceof HTMLInputElement && el.type === 'file') return
      el.value = (originals[i] as HTMLInputElement).value
      if (el instanceof HTMLInputElement) el.checked = (originals[i] as HTMLInputElement).checked
      if (el instanceof HTMLSelectElement) {
        Array.from(el.options).forEach((option, index) => {
          option.selected = (originals[i] as HTMLSelectElement).options[index].selected
        })
      }
    })
    opticsRef.value!.before(previous)
    previous.querySelector('.wave-modal__body')!.scrollTop = surface.querySelector('.wave-modal__body')!.scrollTop
    return previous
  }

  async function runEffect(update: (() => void | Promise<void>) | undefined, options: WaveOptions = {}) {
    if (!props.open || !dialogRef.value?.open || waving.value || !animator) return false
    const seq = ++effectSeq
    const visibility = visibilitySeq
    const enabled = options.enabled ?? props.waveEnabled
    waving.value = true
    animator.cancel({ reveal: true })
    let previous: HTMLElement | undefined
    try {
      previous = update && enabled ? snapshot() : undefined
      await update?.()
      await nextTick()
      if (seq !== effectSeq || visibility !== visibilitySeq || !props.open || disposed) return false
      if (!enabled) return true
      // 回调可能更新主题色，必须在 Vue 更新后读取默认波浪颜色。
      return await animator.play(
        update ? 'state' : 'wave',
        options.duration ?? props.waveDuration ?? (props.appearance === 'glass' ? 215 : 415),
        props.direction,
        options.color || props.waveColor || props.color,
        previous
      )
    } finally {
      previous?.remove()
      if (seq === effectSeq) waving.value = false
    }
  }

  function wave(options?: WaveOptions) {
    return runEffect(undefined, options)
  }

  function transition(update: () => void | Promise<void>, options?: WaveOptions) {
    return runEffect(update, options)
  }

  function handleConfirm() {
    if (props.actionWave) void transition(() => emit('confirm'))
    else emit('confirm')
  }

  function hideImmediately() {
    ++visibilitySeq
    stopEffects()
    dialogRef.value?.close()
    releaseScroll()
  }

  watch(() => props.open, open => { void syncOpen(open) }, { flush: 'post' })
  onMounted(() => { if (props.open) void syncOpen(true) })
  onActivated(() => {
    if (active) return
    active = true
    if (props.open) void syncOpen(true)
  })
  onDeactivated(() => {
    active = false
    hideImmediately()
    if (props.open) emit('update:open', false)
  })
  onBeforeUnmount(() => {
    disposed = true
    hideImmediately()
  })

  defineExpose<WaveModalInstance>({ wave, transition, close })
</script>

<style scoped lang="less">
  .wave-modal {
    width: min(var(--wave-modal-width), calc(100vw - 32px));
    max-width: none;
    max-height: calc(100dvh - 32px);
    margin: auto;
    padding: 0;
    border: 0;
    overflow: visible;
    background: transparent;
    color: var(--wave-modal-text);
    font: 14px/1.5 system-ui, 'Microsoft YaHei', sans-serif;
    color-scheme: dark;

    &::backdrop {
      background: #04080fa3;
      backdrop-filter: blur(3px);
    }

    &--transparent-mask::backdrop {
      background: transparent;
      backdrop-filter: none;
    }

    *, *::before, *::after { box-sizing: border-box; }

    button {
      font: inherit;
      cursor: pointer;
    }

    :focus-visible {
      outline: 2px solid var(--wave-modal-color);
      outline-offset: 3px;
    }
  }

  .wave-modal__panel {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    border-radius: 14px;
    background: var(--wave-modal-background);
    box-shadow: 0 22px 65px #0007, inset 0 0 0 1px #65809b4a;
    outline: none;
  }

  .wave-modal__surface {
    position: relative;
    display: flex;
    flex-direction: column;
    max-height: calc(100dvh - 32px);
    min-height: 0;
    color: var(--wave-modal-text);
  }

  .wave-modal__previous {
    position: absolute;
    inset: 0;
    z-index: 2;
    pointer-events: none;
    overflow: hidden;
  }

  .wave-modal__optics {
    position: absolute;
    inset: 0;
    z-index: 3;
    border-radius: inherit;
    pointer-events: none;
  }

  .wave-modal__header {
    display: flex;
    flex: none;
    align-items: center;
    gap: 16px;
    padding: 20px 24px 0;
  }

  .wave-modal__title {
    flex: 1;
    min-width: 0;
    font-size: 18px;
    font-weight: 600;
    overflow-wrap: anywhere;
  }

  .wave-modal__close {
    flex: none;
    width: 28px;
    height: 28px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: #ffffff0b;
    color: inherit;
    font-size: 20px !important;
    line-height: 1;
  }

  .wave-modal__body {
    min-height: 0;
    padding: 24px;
    overflow: auto;
    overscroll-behavior: contain;
  }

  .wave-modal__footer {
    display: flex;
    flex: none;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 10px;
    padding: 0 24px 20px;
  }

  .wave-modal__button {
    padding: 8px 16px;
    border: 1px solid #ffffff26;
    border-radius: 7px;
    background: #ffffff08;
    color: inherit;

    &:hover { background: #ffffff12; }
    &:disabled { cursor: wait; opacity: .6; }

    &--primary {
      border-color: color-mix(in srgb, var(--wave-modal-color) 30%, transparent);
      background: color-mix(in srgb, var(--wave-modal-color) 9%, transparent);
      color: var(--wave-modal-color);

      &:hover { background: color-mix(in srgb, var(--wave-modal-color) 17%, transparent); }
    }
  }
</style>
