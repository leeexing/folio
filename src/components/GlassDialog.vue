<!--
  GlassDialog.vue —— 玻璃光效弹框（Vue 3 单文件组件，零依赖，复制即用）

  三处动效逐帧移植自「光纤网络控制台 · Atlas」：
    ① 打开  450ms  卡片从左侧扫入（radial mask 扫入 + 弧光辉光 + 失焦→聚焦）
    ② 按钮  415ms  状态反扫：旧内容自底部中心被扫除，配色冰蓝 ⇄ 粉色
    ③ 关闭  235ms  卡片向左侧收起后移除

  最简用法：
    <GlassDialog
      v-model="visible"          // 显示 / 隐藏
      v-model:off="device.off"   // 状态位：true = 中断（粉），false = 正常（蓝）；点按钮自动取反并播放 ②
      :key="device.id"           // 打开状态下切换设备时，重新播放 ①
      eyebrow="SUBSEA CABLE / 01"
      :title="device.name"
      :metrics="[{ value: '47,105', label: '线路长度 · km' }, { value: 53, label: '登陆站' }]"
      note="马赛 → 孟买"
      @action="off => log(off)"
    >
      <template #media><svg class="trace" viewBox="0 0 216 88">…</svg></template>
    </GlassDialog>

  定位：渲染在原地，需放在 position 为 relative / absolute 的容器内，默认居中。
        微调用 CSS 变量：<GlassDialog style="--gd-x: 54%; --gd-y: 49%; --gd-width: 300px; --gd-z: 10" />
        挂到 body：外层包 <Teleport to="body">，并给组件加 style="position: fixed"。
        （Teleport 的目标若是同一组件模板里的元素，须写 <Teleport defer to="#x">，否则 Vue 挂载时找不到目标。）
        配色：--gd-tone / --gd-tone-off（"R,G,B"）、--gd-mono、--gd-text、--gd-muted。

  插槽：#media    媒体区（根元素带 class="trace" 时自带原版尺寸与辉光底）
        #default  整体替换卡身；不传则显示 media + metrics + note
        #action   按钮内容
  受控：传了 v-model / v-model:off 即受控；不传则用 ref.open() / close() 控制，状态由组件内部切换。
  ref：  open() close() sweep() —— sweep() 用于任意内容切换时手动播放 ②（改完数据后同一 tick 内调用）
  事件：open / opened / close / closed / action(新的 off 值)
-->
<template>
  <div v-if="rendered" class="glass-dialog">
    <section
      ref="cardEl"
      class="glass"
      :class="{ off: isOff }"
      role="dialog"
      :aria-label="label || title || undefined"
      tabindex="-1"
      style="-webkit-mask-image:linear-gradient(transparent,transparent);mask-image:linear-gradient(transparent,transparent)"
    >
      <div class="surface">
        <button type="button" class="dismiss" :aria-label="closeLabel" @click="close(true)">×</button>
        <span v-if="eyebrow" class="eyebrow">{{ eyebrow }}</span>
        <h4 v-if="title">{{ title }}</h4>
        <span v-if="statusText !== null" class="state">{{ statusLabel }}</span>
        <slot>
          <slot name="media"></slot>
          <div v-if="metrics.length" class="met">
            <div v-for="(m, i) in metrics" :key="i"><b>{{ m.value }}</b><small>{{ m.label }}</small></div>
          </div>
          <p v-if="note" class="ends">{{ note }}</p>
        </slot>
        <button v-if="actionText !== null" type="button" class="action" @click="onAction">
          <slot name="action">{{ actionLabel }}</slot>
        </button>
      </div>
      <div ref="fxEl" class="optics" aria-hidden="true"></div>
    </section>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  /** 显示 / 隐藏（v-model） */
  modelValue: { type: Boolean, default: undefined },
  /** 状态位（v-model:off）：true = 中断态（粉色），false = 正常态（冰蓝） */
  off: { type: Boolean, default: undefined },
  /** 标题上方的小字 */
  eyebrow: { type: String, default: '' },
  /** 标题 */
  title: { type: String, default: '' },
  /** 状态文字；'' = 按 off 自动取「● 运行正常 / ● 线路中断」，null = 隐藏 */
  statusText: { type: String, default: '' },
  /** 指标区：[{ value, label }] */
  metrics: { type: Array, default: () => [] },
  /** 指标下方的说明文字 */
  note: { type: String, default: '' },
  /** 按钮文字；'' = 按 off 自动取「切断线路 / 修复线路」，null = 隐藏按钮 */
  actionText: { type: String, default: '' },
  /** 扫入 / 收出的方向：left（原页面卡片）| top（原页面下拉菜单同款） */
  direction: { type: String, default: 'left' },
  /** 无障碍名称，留空则用 title */
  label: { type: String, default: '' },
  closeLabel: { type: String, default: '关闭' },
  /** Esc 关闭 */
  closeOnEsc: { type: Boolean, default: true },
  /** 经关闭按钮 / Esc 关闭后，焦点还给打开前的元素 */
  returnFocus: { type: Boolean, default: true }
})

const emit = defineEmits([
  'update:modelValue',
  'update:off',
  'open',
  'opened',
  'close',
  'closed',
  'action'
])

/* ---------------- 状态：传了 prop 即受控，否则组件内部管理 ---------------- */
const innerShow = ref(false)
const innerOff = ref(false)
const visible = computed(() => props.modelValue ?? innerShow.value)
const isOff = computed(() => props.off ?? innerOff.value)
const statusLabel = computed(() => props.statusText || (isOff.value ? '● 线路中断' : '● 运行正常'))
const actionLabel = computed(() => props.actionText || (isOff.value ? '修复线路' : '切断线路'))
const enterKind = computed(() => (props.direction === 'top' ? 'top' : 'side'))

const rendered = ref(false) // 卡片是否在 DOM 中（含开 / 关动画期间）
const cardEl = ref(null)
const fxEl = ref(null)

/* ---------------- 动效引擎：移植自原页面 optics()，逐帧数值一致 ---------------- */
let job = null // 卡片上正在执行的动画任务

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
// 原页面只写了 mask-image，这里同时带 -webkit- 前缀以兼容旧版 Chrome / Safari
const setMask = (el, value) => {
  el.style.webkitMaskImage = value
  el.style.maskImage = value
}

/**
 * @param {'side' | 'top' | 'state'} type side / top = 扫入扫出，state = 状态反扫
 * @param {boolean} reverse true = 关闭（反向）
 * @returns {Promise<boolean>} 播放完成 true；被新的动画打断 false
 */
function optics(el, type, reverse = false) {
  const old = job && job.el === el ? job : null
  if (old) {
    cancelAnimationFrame(old.raf)
    clearTimeout(old.timer)
    old.finish(false)
    // 原页面关闭时直接丢弃整个节点；这里节点会复用，需清掉反扫留下的旧内容层
    if (old.type === 'state') el.querySelector('.previous')?.remove()
  }
  const surface = el.querySelector('.surface')
  const fx = el.querySelector('.optics')
  const duration = reducedMotion() ? 0 : reverse ? 235 : type === 'state' ? 415 : 450
  const initial = reverse ? old?.open ?? 1 : 0
  return new Promise(finish => {
    const cur = { el, type, finish, raf: 0, timer: 0, open: initial }
    job = cur
    const start = performance.now()
    function draw(now) {
      const t = duration ? Math.min(1, (now - start) / duration) : 1
      const p = reverse ? initial * (1 - t * t) : 1 - Math.pow(1 - t, 2.25)
      cur.open = type === 'state' ? 1 : p
      const vertical = type !== 'side'
      const origin = type === 'state' ? '50% 101%' : vertical ? '50% -2%' : '-3% 50%'
      const shape = vertical ? 'ellipse 100% 100%' : 'ellipse 100% 83%'
      const rad = p * (vertical ? 132 : 148)
      const lo = Math.max(0, rad - 10)
      const hi = rad + 6
      if (type !== 'state') {
        setMask(el, 'radial-gradient(' + shape + ' at ' + origin + ', #000 ' + lo + '%, transparent ' + hi + '%)')
      } else {
        // 反扫只作用于旧内容层；若此时打开动画还没跑完，先让卡片整体显形，避免停在半遮罩状态
        setMask(el, '')
        const prev = el.querySelector('.previous')
        if (prev) {
          setMask(prev, 'radial-gradient(' + shape + ' at ' + origin + ', transparent ' + lo + '%, #000 ' + hi + '%)')
        }
      }
      fx.style.background =
        'radial-gradient(' + shape + ' at ' + origin + ',transparent ' + Math.max(0, rad - 32) +
        '%,rgba(var(--tone),.09) ' + Math.max(0, rad - 22) + '%,rgba(var(--tone),.56) ' + Math.max(0, rad - 7) +
        '%,rgba(var(--tone),.17) ' + rad + '%,transparent ' + hi + '%)'
      fx.style.boxShadow =
        'inset 0 0 ' + (6 + 11 * (1 - p)) + 'px rgba(var(--tone),' + 0.48 * (1 - t) +
        '),inset 0 0 0 1px rgba(var(--tone),' + 0.65 * (1 - t) + ')'
      surface.style.filter = 'blur(' + ((type === 'state' ? 2.6 : 5.5) * (1 - p)).toFixed(2) + 'px)'
      if (t < 1) {
        cur.raf = requestAnimationFrame(draw)
        return
      }
      setMask(el, reverse ? 'linear-gradient(transparent,transparent)' : '')
      fx.style.background = ''
      fx.style.boxShadow = ''
      surface.style.filter = ''
      el.querySelector('.previous')?.remove()
      cancelAnimationFrame(cur.raf)
      clearTimeout(cur.timer)
      if (job === cur) job = null
      finish(true)
    }
    // 兜底：标签页切走等导致 rAF 停摆时，也能把动画收尾
    cur.timer = setTimeout(() => {
      if (job === cur) draw(start + duration + 1)
    }, duration + 25)
    draw(start)
  })
}

/* ---------------- 打开：动效 ① ---------------- */
let seq = 0 // 每次打开 / 关闭 +1，用来丢弃已被新一轮操作作废的后续逻辑
let closing = false
let restoreFocus = false
let trigger = null // 打开前持有焦点的元素，关闭后还给它

async function enter() {
  const gen = ++seq
  closing = false
  restoreFocus = false
  rendered.value = true
  await nextTick()
  const el = cardEl.value
  if (gen !== seq || !el) return
  const active = document.activeElement
  if (active && active !== el && !el.contains(active)) trigger = active
  emit('open')
  el.focus({ preventScroll: true })
  const ok = await optics(el, enterKind.value)
  // 被反扫打断时卡片仍然可见，照样算打开完成；被关闭 / 重新打开打断则由对方接管
  if (gen !== seq || (!ok && !visible.value)) return
  emit('opened')
}

/* ---------------- 关闭：动效 ③ ---------------- */
async function leave() {
  if (!rendered.value) return
  const gen = ++seq
  const back = restoreFocus
  restoreFocus = false
  const el = cardEl.value
  if (!el) {
    rendered.value = false
    return
  }
  closing = true
  emit('close')
  const ok = await optics(el, enterKind.value, true)
  if (!ok || gen !== seq) {
    closing = false
    return
  }
  closing = false
  rendered.value = false
  emit('closed')
  if (back && props.returnFocus && trigger?.isConnected) trigger.focus({ preventScroll: true })
}

function open() {
  if (visible.value) return
  if (props.modelValue === undefined) innerShow.value = true
  emit('update:modelValue', true)
}

/** @param {boolean} fromSelf 由关闭按钮 / Esc 触发，关闭后焦点还给触发元素 */
function close(fromSelf = false) {
  if (!visible.value) return
  if (fromSelf) restoreFocus = true
  if (props.modelValue === undefined) innerShow.value = false
  emit('update:modelValue', false)
}

/* ---------------- 点按钮：动效 ②（状态反扫） ---------------- */
let sweeping = false

async function sweep() {
  const el = cardEl.value
  if (!el || sweeping || closing) return
  sweeping = true
  // 先留住旧内容快照与旧的 tone，等 Vue 渲染出新内容后再盖回去做反扫
  const prev = el.querySelector('.surface').cloneNode(true)
  const tone = getComputedStyle(el).getPropertyValue('--tone').trim() || '126,196,251'
  await nextTick()
  if (cardEl.value !== el) {
    sweeping = false
    return
  }
  prev.className = 'surface previous'
  prev.setAttribute('aria-hidden', 'true')
  prev.inert = true
  prev.style.cssText =
    'position:absolute;inset:0;z-index:2;background:#181d26;pointer-events:none;--tone:' + tone
  fxEl.value.before(prev)
  await optics(el, 'state')
  sweeping = false
}

function onAction() {
  // 反扫进行中忽略点击，与原页面一致
  if (cardEl.value?.querySelector('.previous')) return
  const next = !isOff.value
  if (props.off === undefined) innerOff.value = next
  emit('update:off', next)
  emit('action', next)
}

// 状态位一变就播放 ②（父组件从外部改 off 也算）。
// sync：状态变化的那一刻 DOM 还是旧内容，必须此时拍快照
watch(
  isOff,
  () => {
    if (rendered.value) sweep()
  },
  { flush: 'sync' }
)

watch(visible, v => (v ? enter() : leave()))

function onKeydown(e) {
  if (e.key === 'Escape' && props.closeOnEsc && visible.value) close(true)
}

onMounted(() => {
  document.addEventListener('keydown', onKeydown)
  if (visible.value) enter()
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  if (job) {
    cancelAnimationFrame(job.raf)
    clearTimeout(job.timer)
    job.finish(false)
    job = null
  }
})

defineExpose({ open, close, sweep })
</script>

<style scoped>
.glass-dialog {
  /* 位置与宽度：均可在使用处用 style / class 覆盖 */
  position: absolute;
  z-index: var(--gd-z, 4);
  left: var(--gd-x, 50%);
  top: var(--gd-y, 50%);
  width: var(--gd-width, min(272px, 86%));
  transform: translate(-50%, -50%);
  color: var(--gd-text, #e6eaf1);
  font: 14px/1.5 system-ui, 'Microsoft YaHei', sans-serif;
}

.glass {
  --tone: var(--gd-tone, 126, 196, 251);
  position: relative;
  isolation: isolate;
  overflow: hidden;
  border-radius: 14px;
  background: linear-gradient(150deg, #1c222cf9, #141820fc 62%);
  box-shadow:
    0 22px 65px #0007,
    inset 0 0 0 1px #65809b4a;
}
.glass.off {
  --tone: var(--gd-tone-off, 236, 89, 135);
}
.glass:focus {
  outline: 0;
}

.surface {
  padding: 20px;
  position: relative;
}
/* 辉光层：动画期间由 JS 逐帧写入 background / box-shadow */
.optics {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 4;
  border-radius: inherit;
}

.glass-dialog .dismiss {
  position: absolute;
  right: 11px;
  top: 10px;
  z-index: 3;
  width: 25px;
  height: 25px;
  border: 0;
  border-radius: 50%;
  background: #ffffff0b;
  color: #c0ccdb;
  font: inherit;
  cursor: pointer;
}

.eyebrow {
  font: 10px var(--gd-mono, Consolas, 'SFMono-Regular', monospace);
  letter-spacing: 0.12em;
  color: #8197b0;
}
.glass h4 {
  font: 600 23px var(--gd-mono, Consolas, 'SFMono-Regular', monospace);
  margin: 6px 0 1px;
}
.state {
  font: 12px var(--gd-mono, Consolas, 'SFMono-Regular', monospace);
  color: rgb(var(--tone));
}

.met {
  display: flex;
  justify-content: space-between;
  margin: 12px 0;
}
.met b {
  font: 20px var(--gd-mono, Consolas, 'SFMono-Regular', monospace);
  display: block;
}
.met small {
  color: var(--gd-muted, #93a0b2);
  font-size: smaller;
}
.ends {
  color: #93a3b7;
  font-size: 12px;
  margin: 8px 0 15px;
}

.glass-dialog .action {
  display: block;
  box-sizing: border-box;
  width: 100%;
  padding: 11px 13px;
  border: 1px solid rgba(var(--tone), 0.24);
  border-radius: 7px;
  background: rgba(var(--tone), 0.09);
  color: rgb(var(--tone));
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.action:hover {
  background: rgba(var(--tone), 0.17);
}

.dismiss:focus-visible,
.action:focus-visible {
  outline: 2px solid #88caff;
  outline-offset: 3px;
}

/* 媒体区：插槽根元素带 class="trace" 即获得与原页面一致的尺寸与辉光底 */
.glass-dialog :slotted(.trace) {
  width: 100%;
  height: 85px;
  margin: 13px 0 4px;
  background: radial-gradient(ellipse at 45% 55%, rgba(var(--tone), 0.075), transparent 70%);
}

@media (max-width: 760px) {
  .glass-dialog {
    width: var(--gd-width, 250px);
  }
  .surface {
    padding: 14px 18px;
  }
  .glass-dialog :slotted(.trace) {
    height: 65px;
    margin: 9px 0 0;
  }
}
</style>
