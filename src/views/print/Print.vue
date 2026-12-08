<template>
  <div class="m-print">
    <h1>打印页面</h1>
    <a-button type="primary" @click="print">web-print-pdf 打印</a-button>
    <a-button type="primary" class="ml-2" @click="printWithLODOP">Lodop 打印</a-button>

    <section class="wave-demo">
      <span class="wave-demo__eyebrow">COMPONENT PREVIEW</span>
      <h2>WaveModal 波浪弹窗</h2>
      <p>打开、关闭带有弧形波浪；在弹窗中切换线路状态，查看新旧内容的波浪过渡。</p>

      <div class="wave-demo__settings">
        <label>弹窗主题色 <input v-model="color" type="color" aria-label="弹窗主题色"></label>
        <label>弹窗背景色 <input v-model="background" type="color" aria-label="弹窗背景色"></label>
        <label>波浪颜色 <input v-model="waveColor" type="color" aria-label="波浪颜色" :disabled="followTheme"></label>
        <label><input v-model="followTheme" type="checkbox"> 波浪跟随主题色</label>
        <label><input v-model="waveEnabled" type="checkbox"> 启用内容波浪</label>
        <label><input v-model="actionWave" type="checkbox"> 确定按钮自动波浪</label>
        <label><input v-model="maskTransparent" type="checkbox"> 透明蒙版（清晰显示背景）</label>
      </div>

      <a-button type="primary" @click="visible = true">打开波浪弹窗</a-button>
      <small class="wave-demo__hint">关闭内容波浪后，弹窗打开和关闭仍保留动画。</small>
      <p class="wave-demo__feedback" aria-live="polite">{{ feedback }}</p>
    </section>

    <WaveModal
      ref="modalRef"
      v-model:open="visible"
      title="海缆线路详情"
      :color="color"
      :background="background"
      :wave-color="followTheme ? '' : waveColor"
      :wave-enabled="waveEnabled"
      :action-wave="actionWave"
      :mask-transparent="maskTransparent"
      confirm-text="确认记录"
      @confirm="confirmRecord"
      @after-open="feedback = '弹窗已打开，可测试状态切换、独立波浪以及 Esc / 遮罩关闭。'"
      @after-close="feedback = '弹窗已关闭，关闭波浪播放完成。'"
    >
      <template #default="{ waving }">
        <div class="wave-example">
          <span class="wave-example__eyebrow">SUBSEA CABLE / 01</span>
          <h3>SeaMeWe-5</h3>
          <p class="wave-example__state">{{ online ? '● 运行正常' : '● 线路中断' }}</p>
          <svg class="wave-example__trace" viewBox="0 0 360 80" aria-label="线路示意">
            <path d="M8 52 L42 52 L66 28 L112 28 L144 60 L182 60 L210 18 L254 18 L284 42 L352 42" />
            <circle cx="8" cy="52" r="3" /><circle cx="182" cy="60" r="3" /><circle cx="352" cy="42" r="3" />
          </svg>
          <div class="wave-example__metrics">
            <div><strong>19,036</strong><span>线路长度 · km</span></div>
            <div><strong>20</strong><span>登陆站</span></div>
          </div>
          <p class="wave-example__ends">马赛 → 新加坡</p>
          <div class="wave-example__actions">
            <button type="button" :disabled="waving" @click="toggleLine">{{ online ? '切断线路' : '修复线路' }}</button>
            <button type="button" :disabled="waving" @click="playWave">只播放波浪</button>
          </div>
          <label class="wave-example__toggle"><input v-model="waveEnabled" type="checkbox"> 启用内容波浪</label>
          <label class="wave-example__toggle"><input v-model="actionWave" type="checkbox"> 确定按钮自动波浪</label>
          <label class="wave-example__toggle"><input v-model="followTheme" type="checkbox"> 波浪跟随主题色</label>
          <label class="wave-example__toggle"><input v-model="maskTransparent" type="checkbox"> 透明蒙版（清晰显示背景）</label>
          <div class="wave-example__colors">
            <label>主题 <input v-model="color" type="color" aria-label="实时主题色"></label>
            <label>背景 <input v-model="background" type="color" aria-label="实时背景色"></label>
            <label>波浪 <input v-model="waveColor" type="color" aria-label="实时波浪颜色" :disabled="followTheme"></label>
          </div>
          <p class="wave-example__note">切换线路会同步切换蓝 / 粉主题；“确认记录”保留弹窗，便于观察自动波浪。</p>
          <p class="wave-example__note" aria-live="polite">已确认 {{ confirmations }} 次</p>
        </div>
      </template>
    </WaveModal>
  </div>
</template>

<script setup lang="ts">
  // 参考：https://www.npmjs.com/package/web-print-pdf
  import { ref } from 'vue'
  import webPrintPdf from 'web-print-pdf'
  import WaveModal from '@/components/WaveModal.vue'
  import type { WaveModalInstance } from '@/components/waveModal'

  const modalRef = ref<WaveModalInstance>()
  const visible = ref(false)
  const online = ref(true)
  const color = ref('#7ec4fb')
  const background = ref('#181d26')
  const waveColor = ref('#a78bfa')
  const followTheme = ref(true)
  const waveEnabled = ref(true)
  const actionWave = ref(true)
  const maskTransparent = ref(false)
  const confirmations = ref(0)
  const feedback = ref('点击“打开波浪弹窗”开始测试。')

  async function toggleLine() {
    await modalRef.value?.transition(() => {
      online.value = !online.value
      color.value = online.value ? '#7ec4fb' : '#ec5987'
    })
  }

  async function playWave() {
    await modalRef.value?.wave()
  }

  function confirmRecord() {
    ++confirmations.value
  }

  // 第一种技术方案：使用 web-print-pdf 进行打印
  const print = async () => {
    const content = '<div>Hello World!</div>'
    const pdfOptions = {
      paperFormat: 'A4',              // Paper format
      landscape: false,               // Whether to print horizontally, default false, vertical
      scaleMode: 'noscale '           // noscale shrink fit
    }
    const extraOptions  = {
      action: 'print'                 // 'print' | 'preview'
    }
    await webPrintPdf.printHtml(content)
  }

  // 第二种技术方案：使用 LODOP 进行打印
  const printWithLODOP = () => {
  }
</script>

<style scoped lang="less">
  .m-print {
    height: 100%;
    overflow: auto;
  }

  .wave-demo {
    max-width: 820px;
    margin-top: 28px;
    padding: 24px;
    border: 1px solid #dce5ef;
    border-radius: 12px;
    background: #f7faff;

    h2 { margin: 6px 0 10px; font-size: 24px; }
    p { color: #58687b; }
  }

  .wave-demo__eyebrow {
    color: #69829e;
    font: 11px Consolas, monospace;
    letter-spacing: .14em;
  }

  .wave-demo__settings {
    display: flex;
    flex-wrap: wrap;
    gap: 16px 24px;
    margin: 20px 0 24px;

    label { display: flex; align-items: center; gap: 8px; }
    input[type='color'] { width: 36px; height: 28px; padding: 2px; }
  }

  .wave-demo__hint { display: inline-block; margin: 10px 12px; color: #69829e; }
  .wave-demo__feedback { margin: 16px 0 0; font-size: 12px; }

  .wave-example {
    h3 { margin: 6px 0 2px; color: inherit; font: 600 28px Consolas, monospace; }
    button {
      padding: 9px 14px;
      border: 1px solid color-mix(in srgb, var(--wave-modal-color) 30%, transparent);
      border-radius: 7px;
      background: color-mix(in srgb, var(--wave-modal-color) 9%, transparent);
      color: var(--wave-modal-color);
      cursor: pointer;
    }
    button:disabled { opacity: .6; cursor: wait; }
  }

  .wave-example__eyebrow, .wave-example__ends, .wave-example__note { color: #93a0b2; }
  .wave-example__eyebrow { font: 10px Consolas, monospace; letter-spacing: .12em; }
  .wave-example__state { margin: 0; color: var(--wave-modal-color); }
  .wave-example__trace {
    display: block;
    width: 100%;
    height: 80px;
    margin: 12px 0;
    background: radial-gradient(ellipse, color-mix(in srgb, var(--wave-modal-color) 8%, transparent), transparent 70%);
    path { fill: none; stroke: var(--wave-modal-color); stroke-width: 1.5; }
    circle { fill: var(--wave-modal-color); }
  }

  .wave-example__metrics {
    display: flex;
    justify-content: space-between;
    strong { display: block; font: 24px Consolas, monospace; }
    span { color: #93a0b2; font-size: 12px; }
  }

  .wave-example__ends { margin: 12px 0 18px; }
  .wave-example__actions { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 18px; }
  .wave-example__toggle { display: flex; align-items: center; gap: 8px; margin: 8px 0; }
  .wave-example__colors {
    display: flex;
    flex-wrap: wrap;
    gap: 18px;
    margin: 16px 0;
    label { display: flex; align-items: center; gap: 8px; }
    input { width: 32px; height: 26px; padding: 1px; }
  }
  .wave-example__note { margin: 10px 0 0; font-size: 12px; }
</style>
