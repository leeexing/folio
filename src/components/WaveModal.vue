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

<script lang="ts">
  export interface WaveOptions {
    color?: string
    duration?: number
    enabled?: boolean
  }

  export interface WaveModalInstance {
    wave: (options?: WaveOptions) => Promise<boolean>
    transition: (update: () => void | Promise<void>, options?: WaveOptions) => Promise<boolean>
    close: () => void
  }

  type WaveKind = 'open' | 'close' | 'state' | 'wave'

  // detailSlot 的 optics()：柔边遮罩与亮带共用半径，状态切换从底部擦除旧内容。
  function drawGlassFrame(
    panel: HTMLElement, surface: HTMLElement, optics: HTMLElement, previous: HTMLElement | undefined,
    state: boolean, vertical: boolean, progress: number, time: number
  ) {
    const origin = state ? '50% 101%' : vertical ? '50% -2%' : '-3% 50%'
    const ellipse = state || vertical ? 'ellipse 100% 100%' : 'ellipse 100% 83%'
    const gradient = `radial-gradient(${ellipse} at ${origin},`
    const radius = progress * (state || vertical ? 132 : 148)
    const stop = (offset: number) => `${Math.max(0, radius + offset)}%`
    const tint = (alpha: number) => `color-mix(in srgb, var(--wave-effect-color) ${alpha * 100}%, transparent)`
    const masked = state ? previous : panel
    if (masked) {
      masked.style.maskImage = state
        ? `${gradient} transparent ${stop(-10)}, black ${stop(6)})`
        : `${gradient} black ${stop(-10)}, transparent ${stop(6)})`
      masked.style.webkitMaskImage = masked.style.maskImage
    }
    optics.style.background = `${gradient} transparent ${stop(-32)}, ${tint(.09)} ${stop(-22)}, ${tint(.56)} ${stop(-7)}, ${tint(.17)} ${stop(0)}, transparent ${stop(6)})`
    optics.style.boxShadow = `inset 0 0 ${6 + 11 * (1 - progress)}px ${tint(.48 * (1 - time))}, inset 0 0 0 1px ${tint(.65 * (1 - time))}`
    surface.style.filter = `blur(${((state ? 2.6 : 5.5) * (1 - progress)).toFixed(2)}px)`
  }

  // 多个弹窗共用计数，避免关闭其中一个时提前恢复页面滚动。
  let scrollLocks = 0
  let bodyOverflow = ''

  function lockModalScroll() {
    if (scrollLocks++ === 0) {
      bodyOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
    }
    let released = false
    return () => {
      if (released) return
      released = true
      if (--scrollLocks === 0) document.body.style.overflow = bodyOverflow
    }
  }

  function createWaveAnimator(panel: HTMLElement, surface: HTMLElement, optics: HTMLElement) {
    let job: { cancel: () => void } | undefined
    let openness = 1

    function play(
      kind: WaveKind,
      duration: number,
      direction: 'left' | 'top',
      color: string,
      previous?: HTMLElement
    ): Promise<boolean> {
      job?.cancel()
      const initial = kind === 'close' ? openness : 0
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const time = reduced ? 0 : Math.max(0, Number.isFinite(duration) ? duration : 0)
      const state = kind === 'state' || kind === 'wave'
      const vertical = direction === 'top'
      optics.style.setProperty('--wave-effect-color', color)

      return new Promise(resolve => {
        let raf = 0
        let timer = 0
        let start: number | undefined
        let done = false

        function finish(completed: boolean) {
          if (done) return
          done = true
          if (completed) openness = kind === 'close' ? 0 : 1
          cancelAnimationFrame(raf)
          window.clearTimeout(timer)
          panel.style.maskImage = completed && kind === 'close' ? 'linear-gradient(transparent,transparent)' : ''
          panel.style.webkitMaskImage = panel.style.maskImage
          surface.style.filter = ''
          surface.style.willChange = ''
          optics.style.background = ''
          optics.style.boxShadow = ''
          optics.style.removeProperty('--wave-effect-color')
          previous?.remove()
          job = undefined
          resolve(completed)
        }

        job = { cancel: () => finish(false) }
        surface.style.willChange = 'filter'

        function paint(t: number) {
          if (done) return
          const progress = kind === 'close' ? initial * (1 - t * t) : 1 - (1 - t) ** 2.25
          openness = state ? 1 : progress
          drawGlassFrame(panel, surface, optics, previous, state, vertical, progress, t)
          if (t === 1) finish(true)
        }

        function draw(now: number) {
          if (done) return
          if (start === undefined) {
            // 先准备遮罩与内容层，从首个渲染帧计时，避免挂载开销挤占动画。
            start = now
            window.clearTimeout(timer)
            timer = window.setTimeout(() => paint(1), time + 40)
          }
          paint(Math.max(0, Math.min(1, (now - start) / time)))
          if (!done) raf = requestAnimationFrame(draw)
        }

        if (time === 0) {
          paint(1)
          return
        }
        paint(0)
        // 后台页面可能暂停 rAF，首帧前也保留兜底清理。
        timer = window.setTimeout(() => paint(1), time + 100)
        raf = requestAnimationFrame(draw)
      })
    }

    return {
      play,
      cancel(options: { reveal?: boolean } = {}) {
        job?.cancel()
        if (options.reveal) openness = 1
      }
    }
  }
</script>

<script setup lang="ts">
  import { computed, nextTick, onActivated, onBeforeUnmount, onDeactivated, onMounted, ref, watch } from 'vue'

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
