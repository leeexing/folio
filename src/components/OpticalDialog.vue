<template>
  <section v-if="visible" ref="panel" class="optical-dialog" role="dialog" :aria-label="title" tabindex="-1" :style="{'--tone': tone, width}" @keydown.esc.stop="close">
    <div ref="surface" class="surface">
      <button type="button" class="dismiss" aria-label="关闭弹框" @click="close">×</button>
      <slot :transition-state="transitionState" :busy="busy" :close="close" />
      <button v-if="actionText" type="button" class="action" :disabled="busy" @click="transitionState(() => emit('action'))">{{ actionText }}</button>
    </div>
    <div ref="fx" class="optics" aria-hidden="true"></div>
  </section>
</template>
<script setup>
import { ref, watch, nextTick, onBeforeUnmount } from 'vue'
const props = defineProps({ modelValue: Boolean, tone: {type: String, default: '126,196,251'}, width: {type: String, default: '272px'}, title: {type: String, default: '详情'}, actionText: {type: String, default: ''} })
const emit = defineEmits(['update:modelValue', 'action', 'closed'])
const visible = ref(false), busy = ref(false)
const panel = ref(null), surface = ref(null), fx = ref(null)
let job = null, previous = null, progress = 0, seq = 0, disposed = false
function cancel() {
  if (!job) return
  cancelAnimationFrame(job.raf); clearTimeout(job.timer)
  const old = job; job = null; old.resolve(false)
}
function clearEffects() {
  previous?.remove(); previous = null
  if (panel.value) { panel.value.style.maskImage = ''; panel.value.style.webkitMaskImage = '' }
  if (surface.value) surface.value.style.filter = ''
  if (fx.value) { fx.value.style.background = ''; fx.value.style.boxShadow = '' }
}
function animate(kind, reverse = false) {
  cancel()
  const el = panel.value, body = surface.value, light = fx.value
  if (!el || !body || !light) return Promise.resolve(false)
  const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : reverse ? 235 : kind === 'state' ? 415 : 450
  const initial = reverse ? progress : 0
  return new Promise(resolve => {
    const current = { resolve, raf: 0, timer: 0 }; job = current
    const start = performance.now()
    function draw(now) {
      if (job !== current) return
      const t = duration ? Math.min(1, Math.max(0,(now-start)/duration)) : 1
      const p = reverse ? initial*(1-t*t) : 1-Math.pow(1-t,2.25)
      progress = kind === 'state' ? 1 : p
      const vertical = kind !== 'side', origin = kind === 'state' ? '50% 101%' : vertical ? '50% -2%' : '-3% 50%'
      const shape = vertical ? 'ellipse 100% 100%' : 'ellipse 100% 83%'
      const rad = p*(vertical ? 132 : 148), lo = Math.max(0,rad-10), hi = rad+6
      const mask = `radial-gradient(${shape} at ${origin}, #000 ${lo}%, transparent ${hi}%)`
      if (kind !== 'state') el.style.maskImage = el.style.webkitMaskImage = mask
      else if (previous) previous.style.maskImage = previous.style.webkitMaskImage = `radial-gradient(${shape} at ${origin}, transparent ${lo}%, #000 ${hi}%)`
      light.style.background = `radial-gradient(${shape} at ${origin},transparent ${Math.max(0,rad-32)}%,rgba(var(--tone),.09) ${Math.max(0,rad-22)}%,rgba(var(--tone),.56) ${Math.max(0,rad-7)}%,rgba(var(--tone),.17) ${rad}%,transparent ${hi}%)`
      light.style.boxShadow = `inset 0 0 ${6+11*(1-p)}px rgba(var(--tone),${.48*(1-t)}),inset 0 0 0 1px rgba(var(--tone),${.65*(1-t)})`
      body.style.filter = `blur(${((kind==='state'?2.6:5.5)*(1-p)).toFixed(2)}px)`
      if (t < 1) { current.raf = requestAnimationFrame(draw); return }
      clearEffects()
      if (reverse) el.style.maskImage = el.style.webkitMaskImage = 'linear-gradient(transparent,transparent)'
      cancelAnimationFrame(current.raf); clearTimeout(current.timer); job = null; resolve(true)
    }
    current.timer = setTimeout(() => draw(start+duration+1),duration+25)
    draw(start)
  })
}
async function transitionState(update) {
  if (busy.value || !visible.value || !props.modelValue || !surface.value) return false
  busy.value = true
  const token = ++seq
  previous = surface.value.cloneNode(true)
  previous.classList.add('previous'); previous.setAttribute('aria-hidden','true'); previous.inert = true
  previous.style.setProperty('--tone',props.tone)
  previous.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'))
  panel.value.insertBefore(previous,fx.value)
  try {
    await update(); await nextTick()
    if (disposed || token !== seq) return false
    return await animate('state')
  } finally {
    if (token === seq) { clearEffects(); busy.value = false }
  }
}
function close() { emit('update:modelValue',false) }
watch(() => props.modelValue, async open => {
  const token = ++seq
  cancel(); previous?.remove(); previous = null; busy.value = true
  if (open) {
    visible.value = true; await nextTick()
    if (disposed || token !== seq) return
    clearEffects(); progress = 0
    panel.value?.focus({preventScroll:true})
    await animate('side')
  } else if (visible.value) {
    await animate('side',true)
    if (disposed || token !== seq) return
    visible.value = false; emit('closed')
  }
  if (token === seq) busy.value = false
}, {immediate:true})
onBeforeUnmount(() => { disposed = true; ++seq; cancel(); previous?.remove() })
defineExpose({transitionState, close})
</script>
<style scoped>
.optical-dialog {position:relative;isolation:isolate;overflow:hidden;max-width:100%;box-sizing:border-box;border-radius:14px;background:linear-gradient(150deg,#1c222cf9,#141820fc 62%);box-shadow:0 22px 65px #0007,inset 0 0 0 1px #65809b4a;color:#e6eaf1;font:14px/1.5 system-ui,"Microsoft YaHei",sans-serif;outline:0}
.surface {padding:20px;position:relative;box-sizing:border-box}
.previous {position:absolute;inset:0;z-index:2;background:#181d26;pointer-events:none}
.optics {position:absolute;inset:0;pointer-events:none;z-index:4;border-radius:inherit}
.dismiss {position:absolute;right:11px;top:10px;background:#ffffff0b;color:#c0ccdb;border:0;border-radius:50%;width:25px;height:25px;z-index:3;font:inherit;cursor:pointer;padding:0}
.action {display:block;width:100%;box-sizing:border-box;border:1px solid rgba(var(--tone),.24);border-radius:7px;padding:11px 13px;background:rgba(var(--tone),.09);color:rgb(var(--tone));font:inherit;font-weight:600;cursor:pointer}
.action:hover {background:rgba(var(--tone),.17)}
.action:disabled {cursor:default}
button:focus-visible {outline:2px solid #88caff;outline-offset:3px}
@media(max-width:760px){.surface{padding:14px 18px}}
</style>
