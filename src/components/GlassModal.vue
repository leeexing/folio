<template>
  <div v-if="rendered" class="detail-slot" :style="{ width: typeof width === 'number' ? width + 'px' : width }">
    <section
      ref="panel" class="glass" role="dialog" tabindex="-1"
      :aria-label="title || 'SeaMeWe-5 线路详情'" :style="{ '--glass-color': tone }"
    >
      <div ref="surface" class="surface">
        <button type="button" class="dismiss" aria-label="关闭详情" @click="close">×</button>
        <slot name="title"><h4 v-if="title">{{ title }}</h4></slot>
        <slot :transition="transition" :waving="waving" :close="close">
          <span class="eyebrow">SUBSEA CABLE &nbsp; / &nbsp; 02</span>
          <h4>SeaMeWe-5</h4>
          <span class="state" role="status">{{ offline ? '● 线路中断' : '● 运行正常' }}</span>
          <svg class="trace" viewBox="0 0 216 88" role="img" aria-label="线路走向">
            <polyline :points="routePoints" fill="none" stroke="currentColor" stroke-width="1.4" />
            <circle v-for="[x, y] in stations" :key="x" :cx="x" :cy="y" r="1.9" fill="currentColor" />
          </svg>
          <div class="met">
            <div><b>19,036</b><small>线路长度 · km</small></div>
            <div><b>20</b><small>登陆站</small></div>
          </div>
          <p class="ends">马赛 → 新加坡</p>
        </slot>
        <slot name="footer" :transition="transition" :waving="waving" :close="close">
          <button v-if="!$slots.default" class="action" type="button" @click="transition(toggleLine)">
            {{ offline ? '修复线路' : '切断线路' }}
          </button>
        </slot>
      </div>
      <div ref="optics" class="optics" aria-hidden="true"></div>
    </section>
  </div>
</template>

<script setup lang="ts">
  import { computed, nextTick, onActivated, onBeforeUnmount, onDeactivated, ref, watch } from 'vue'

  const props = defineProps<{ open: boolean; title?: string; width?: number | string; color?: string }>()
  const emit = defineEmits<{ (event: 'update:open', value: boolean): void }>()

  // detailHTML() 将 SeaMeWe-5 的经纬度投影到 216 × 88 的线路图。
  const route = [
    [16, 11], [22.78, 17.66], [35.87, 22.31], [58.29, 28.51], [66.33, 30.06],
    [67.08, 34.71], [76.98, 47.1], [86.33, 59.5], [105.02, 57.95], [121.84, 57.95],
    [138.66, 61.05], [148.01, 65.7], [155.48, 68.79], [172.3, 64.15], [187.25, 68.79], [200, 76]
  ]
  const routePoints = route.map(point => point.join(',')).join(' ')
  const stations = route.filter((_, i) => i % 2 === 0 || i === route.length - 1)
  const offline = ref(false)
  const tone = computed(() => props.color || (offline.value ? '#ec5987' : '#7ec4fb'))
  const panel = ref<HTMLElement>()
  const surface = ref<HTMLElement>()
  const optics = ref<HTMLElement>()
  const rendered = ref(false)
  const waving = ref(false)
  let openness = 0
  let generation = 0
  let cancelFrame: (() => void) | undefined
  let previous: HTMLElement | undefined
  let trigger: HTMLElement | null = null

  function close() {
    if (props.open) emit('update:open', false)
  }

  function toggleLine() { offline.value = !offline.value }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && !event.defaultPrevented && props.open) {
      event.preventDefault()
      close()
    }
  }

  function animate(kind: 'open' | 'close' | 'state', snapshot?: HTMLElement) {
    cancelFrame?.()
    const card = panel.value!
    const face = surface.value!
    const light = optics.value!
    const state = kind === 'state'
    const closing = kind === 'close'
    const initial = openness
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : closing ? 235 : state ? 415 : 450
    const gradient = state ? 'radial-gradient(ellipse 100% 100% at 50% 101%,' : 'radial-gradient(ellipse 100% 83% at -3% 50%,'
    const tint = (alpha: number) => `color-mix(in srgb, var(--glass-color) ${alpha * 100}%, transparent)`

    return new Promise<boolean>(resolve => {
      const start = performance.now()
      let frame = 0
      let timer = 0
      function finish(completed: boolean) {
        cancelAnimationFrame(frame)
        window.clearTimeout(timer)
        card.style.maskImage = completed && closing ? 'linear-gradient(transparent, transparent)' : ''
        face.style.filter = ''
        light.style.background = ''
        light.style.boxShadow = ''
        cancelFrame = undefined
        resolve(completed)
      }
      function draw(now: number) {
        const t = duration ? Math.max(0, Math.min(1, (now - start) / duration)) : 1
        const progress = closing ? initial * (1 - t * t) : 1 - (1 - t) ** 2.25
        openness = state ? 1 : progress
        const radius = progress * (state ? 132 : 148)
        const stop = (offset: number) => `${Math.max(0, radius + offset)}%`
        if (snapshot) {
          snapshot.style.maskImage = `${gradient} transparent ${stop(-10)}, black ${stop(6)})`
        } else {
          card.style.maskImage = `${gradient} black ${stop(-10)}, transparent ${stop(6)})`
        }
        light.style.background = `${gradient} transparent ${stop(-32)}, ${tint(.09)} ${stop(-22)}, ${tint(.56)} ${stop(-7)}, ${tint(.17)} ${stop(0)}, transparent ${stop(6)})`
        light.style.boxShadow = `inset 0 0 ${6 + 11 * (1 - progress)}px ${tint(.48 * (1 - t))}, inset 0 0 0 1px ${tint(.65 * (1 - t))}`
        face.style.filter = `blur(${((state ? 2.6 : 5.5) * (1 - progress)).toFixed(2)}px)`
        if (t < 1) frame = requestAnimationFrame(draw)
        else finish(true)
      }
      cancelFrame = () => finish(false)
      timer = window.setTimeout(() => draw(start + duration), duration + 25)
      draw(start)
    })
  }

  async function transition(update: () => void | Promise<void>) {
    if (!props.open || !surface.value || waving.value) return false
    const current = generation
    cancelFrame?.()
    const snapshot = surface.value.cloneNode(true) as HTMLElement
    snapshot.classList.add('previous')
    snapshot.setAttribute('aria-hidden', 'true')
    snapshot.inert = true
    snapshot.style.setProperty('--glass-color', tone.value)
    snapshot.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'))
    optics.value!.before(snapshot)
    snapshot.scrollTop = surface.value.scrollTop
    previous = snapshot
    waving.value = true
    try {
      await update()
      await nextTick()
      if (current !== generation || !props.open) return false
      return await animate('state', snapshot)
    } finally {
      snapshot.remove()
      if (previous === snapshot) {
        previous = undefined
        waving.value = false
      }
    }
  }

  function interrupt() {
    ++generation
    cancelFrame?.()
    previous?.remove()
    previous = undefined
    waving.value = false
  }

  const active = ref(true)
  watch([() => props.open, active], async ([open, isActive]) => {
    interrupt()
    document.removeEventListener('keydown', onKeydown)
    const current = generation
    if (open && isActive) {
      if (!rendered.value) trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null
      rendered.value = true
      await nextTick()
      if (generation !== current || !panel.value) return
      panel.value.focus({ preventScroll: true })
      document.addEventListener('keydown', onKeydown)
      await animate('open')
    } else if (rendered.value) {
      if (isActive && panel.value) await animate('close')
      if (generation !== current) return
      const restoreFocus = panel.value?.contains(document.activeElement)
      rendered.value = false
      if (restoreFocus && trigger?.isConnected) trigger.focus({ preventScroll: true })
      trigger = null
    }
  }, { immediate: true, flush: 'post' })

  onActivated(() => { active.value = true })
  onDeactivated(() => { active.value = false })
  onBeforeUnmount(() => {
    interrupt()
    document.removeEventListener('keydown', onKeydown)
  })

  defineExpose({ transition, close })
</script>

<style scoped>
  .detail-slot {
    position: absolute;
    z-index: 4;
    left: 54%;
    top: 49%;
    width: 272px;
    max-width: 86%;
    transform: translate(-50%, -50%);
  }
  .glass {
    --mono: Consolas, 'SFMono-Regular', monospace;
    position: relative;
    isolation: isolate;
    overflow: hidden;
    border-radius: 14px;
    background: linear-gradient(150deg, #1c222cf9, #141820fc 62%);
    box-shadow: 0 22px 65px #0007, inset 0 0 0 1px #65809b4a;
    color: #e6eaf1;
    font: 14px/1.5 system-ui, 'Microsoft YaHei', sans-serif;
  }
  .glass:focus { outline: 0; }
  .surface {
    box-sizing: border-box;
    position: relative;
    padding: 20px;
    max-height: calc(100dvh - 32px);
    overflow: auto;
  }
  .previous, .optics { position: absolute; inset: 0; pointer-events: none; }
  .previous { z-index: 2; background: #181d26; }
  .optics { z-index: 4; border-radius: inherit; }
  button { color: inherit; font: inherit; cursor: pointer; }
  button:focus-visible { outline: 2px solid #88caff; outline-offset: 3px; }
  .dismiss {
    position: absolute;
    right: 11px;
    top: 10px;
    width: 25px;
    height: 25px;
    z-index: 3;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: #ffffff0b;
    color: #c0ccdb;
  }
  .eyebrow { color: #8197b0; font: 10px var(--mono); letter-spacing: .12em; }
  h4 { margin: 6px 0 1px; color: inherit; font: 600 23px var(--mono); }
  .state { font: 12px var(--mono); color: var(--glass-color); }
  .trace {
    width: 100%;
    height: 85px;
    margin: 13px 0 4px;
    vertical-align: baseline;
    color: var(--glass-color);
    background: radial-gradient(ellipse at 45% 55%, color-mix(in srgb, var(--glass-color) 7.5%, transparent), transparent 70%);
  }
  .met { display: flex; justify-content: space-between; margin: 12px 0; }
  .met b { display: block; font: 20px var(--mono); }
  small { color: #93a0b2; font-size: smaller; }
  .ends { margin: 8px 0 15px; color: #93a3b7; font-size: 12px; }
  .action {
    display: block;
    width: 100%;
    padding: 11px 13px;
    border: 1px solid color-mix(in srgb, var(--glass-color) 24%, transparent);
    border-radius: 7px;
    background: color-mix(in srgb, var(--glass-color) 9%, transparent);
    color: var(--glass-color);
    font-weight: 600;
  }
  .action:hover { background: color-mix(in srgb, var(--glass-color) 17%, transparent); }
  /* 项目的全局字体规则使用 !important，这里只还原详情卡自身的参考字体。 */
  .glass, .glass :where(.surface, .dismiss, .met, .met div, small, .ends, .action) {
    font-family: system-ui, 'Microsoft YaHei', sans-serif !important;
  }
  .glass :where(.eyebrow, h4, .state, .met b) { font-family: var(--mono) !important; }
  @media (max-width: 760px) {
    .detail-slot { top: 50%; width: 250px; }
    .surface { padding: 14px 18px; }
    .trace { height: 65px; margin: 9px 0 0; }
  }
</style>
