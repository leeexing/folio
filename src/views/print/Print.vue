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
      <a-button class="ml-2" @click="formVisible = true">打开表单测试弹窗</a-button>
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

    <a-config-provider :theme="formTheme" :get-popup-container="getFormPopupContainer">
      <WaveModal
        ref="formModalRef"
        v-model:open="formVisible"
        title="维护工单 · 表单测试"
        :width="720"
        :color="formColor"
        background="#141d2a"
        :wave-color="followTheme ? '' : waveColor"
        :wave-enabled="waveEnabled"
        :mask-transparent="maskTransparent"
        @after-open="feedback = '表单弹窗已打开，可测试输入、下拉选择、日期、校验和波浪预览。'"
        @after-close="feedback = '表单弹窗已关闭，填写内容已保留在当前页面。'"
      >
        <div class="wave-form-demo">
          <p class="wave-form-demo__eyebrow">FORM / WORK ORDER</p>
          <template v-if="!formSubmitted">
            <h3>创建维护计划</h3>
            <p class="wave-form-demo__hint">填写表单后生成预览，观察表单切换为结果时的波浪效果。此示例不会提交工单。</p>
            <a-form ref="formRef" :model="formModel" layout="vertical">
              <div class="wave-form-demo__grid">
                <a-form-item class="wave-form-demo__wide" label="工单名称" name="name" :rules="[{ required: true, whitespace: true, message: '请输入工单名称' }]">
                  <a-input v-model:value="formModel.name" placeholder="例如：核心交换机例行维护" :maxlength="40" show-count allow-clear />
                </a-form-item>
                <a-form-item label="负责人" name="owner" :rules="[{ required: true, message: '请选择负责人' }]">
                  <a-select v-model:value="formModel.owner" placeholder="选择负责人" :options="formOwners" allow-clear />
                </a-form-item>
                <a-form-item label="计划开始时间" name="startAt">
                  <a-date-picker v-model:value="formModel.startAt" value-format="YYYY-MM-DD HH:mm" format="YYYY-MM-DD HH:mm" :show-time="{ format: 'HH:mm' }" placeholder="选择维护时间" />
                </a-form-item>
                <a-form-item label="预计耗时（小时）" name="hours" :rules="[{ required: true, message: '请输入预计耗时' }]">
                  <a-input-number v-model:value="formModel.hours" :min="1" :max="24" />
                </a-form-item>
                <a-form-item label="工单优先级" name="priority">
                  <a-radio-group v-model:value="formModel.priority" :options="formPriorities" />
                </a-form-item>
                <a-form-item label="维护完成后发送通知" name="notify">
                  <a-switch v-model:checked="formModel.notify" checked-children="开启" un-checked-children="关闭" />
                </a-form-item>
                <a-form-item label="通知方式" name="channels">
                  <a-checkbox-group v-model:value="formModel.channels" :options="formChannels" :disabled="!formModel.notify" />
                </a-form-item>
                <a-form-item class="wave-form-demo__wide" label="维护说明" name="description">
                  <a-textarea v-model:value="formModel.description" placeholder="填写维护范围、注意事项或回退方案" :rows="3" :maxlength="300" show-count />
                </a-form-item>
              </div>
            </a-form>
          </template>
          <div v-else class="wave-form-demo__preview" aria-live="polite">
            <span class="wave-form-demo__status">● 预览已生成</span>
            <h3>{{ formModel.name }}</h3>
            <p class="wave-form-demo__hint">可以继续编辑，或重置表单再次观察波浪切换。</p>
            <a-descriptions bordered :column="1" size="small">
              <a-descriptions-item label="负责人">{{ formOwners.find(item => item.value === formModel.owner)?.label }}</a-descriptions-item>
              <a-descriptions-item label="开始时间">{{ formModel.startAt || '暂未安排' }}</a-descriptions-item>
              <a-descriptions-item label="预计耗时">{{ formModel.hours }} 小时</a-descriptions-item>
              <a-descriptions-item label="优先级">{{ formPriorities.find(item => item.value === formModel.priority)?.label }}</a-descriptions-item>
              <a-descriptions-item label="通知方式">{{ formModel.notify ? formModel.channels.join('、') || '未选择' : '不发送通知' }}</a-descriptions-item>
              <a-descriptions-item label="维护说明">{{ formModel.description || '未填写' }}</a-descriptions-item>
            </a-descriptions>
          </div>
          <p class="wave-form-demo__hint">关闭后再次打开会保留输入；“重置表单”恢复示例值。蒙版和内容波浪沿用页面上方的配置。</p>
        </div>
        <template #footer="{ waving, close, wave }">
          <a-button @click="close">关闭</a-button>
          <a-button :disabled="waving || formValidating" @click="wave()">播放波浪</a-button>
          <a-button :disabled="waving || formValidating" @click="resetFormDemo">重置表单</a-button>
          <a-button v-if="formSubmitted" type="primary" :disabled="waving" @click="editFormDemo">继续编辑</a-button>
          <a-button v-else type="primary" :disabled="waving" :loading="formValidating" @click="previewFormDemo">生成预览</a-button>
        </template>
      </WaveModal>
    </a-config-provider>
  </div>
</template>

<script setup lang="ts">
  // 参考：https://www.npmjs.com/package/web-print-pdf
  import { computed, reactive, ref } from 'vue'
  import { theme, type FormInstance } from 'ant-design-vue'
  import { consoleTheme } from '@/theme'
  import webPrintPdf from 'web-print-pdf'
  import WaveModal, { type WaveModalInstance } from '@/components/WaveModal.vue'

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

  const formVisible = ref(false)
  const formModalRef = ref<WaveModalInstance>()
  const formRef = ref<FormInstance>()
  const formSubmitted = ref(false)
  const formValidating = ref(false)
  const formColor = computed(() => formSubmitted.value ? '#73d6a2' : '#a78bfa')
  const formTheme = computed(() => ({
    inherit: false,
    algorithm: theme.darkAlgorithm,
    token: { controlHeight: consoleTheme.value?.token?.controlHeight, colorPrimary: formColor.value, colorText: '#e6eaf1', colorBgContainer: '#1b2738', colorBgElevated: '#1b2738' }
  }))
  const formOwners = [
    { label: '林工 · 网络运维', value: 'lin' },
    { label: '陈工 · 设备维护', value: 'chen' },
    { label: '王工 · 值班负责人', value: 'wang' }
  ]
  const formPriorities = [{ label: '常规', value: 'normal' }, { label: '紧急', value: 'urgent' }]
  const formChannels = ['站内消息', '邮件', '短信']
  const createFormModel = () => ({
    name: '核心交换机例行维护',
    owner: undefined as string | undefined,
    startAt: undefined as string | undefined,
    hours: 2 as number | null,
    priority: 'normal',
    notify: true,
    channels: ['站内消息'],
    description: ''
  })
  const formModel = reactive(createFormModel())

  // 原生 dialog 在浏览器顶层，选择器浮层也应挂在同一个 dialog 内。
  function getFormPopupContainer(trigger?: HTMLElement): HTMLElement {
    return trigger?.closest('dialog') || trigger?.parentElement || document.body
  }

  async function previewFormDemo() {
    if (!formRef.value || formValidating.value) return
    formValidating.value = true
    try {
      await formRef.value.validate()
    } catch {
      // 校验信息由 a-form 展示在对应字段下方。
      return
    } finally {
      formValidating.value = false
    }
    await formModalRef.value?.transition(() => { formSubmitted.value = true })
  }

  async function resetFormDemo() {
    await formModalRef.value?.transition(() => {
      Object.assign(formModel, createFormModel())
      formSubmitted.value = false
    })
    formRef.value?.clearValidate()
  }

  async function editFormDemo() {
    await formModalRef.value?.transition(() => { formSubmitted.value = false })
  }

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
    border: 1px solid var(--border-line);
    border-radius: 12px;
    background: var(--bg-panel-2);

    h2 { margin: 6px 0 10px; font-size: 24px; }
    p { color: var(--text-sub); }
  }

  .wave-demo__eyebrow {
    color: var(--text-sub);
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

  .wave-demo__hint { display: inline-block; margin: 10px 12px; color: var(--text-sub); }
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

  .wave-form-demo {
    h3 { margin: 6px 0 10px; color: inherit; font-size: 23px; }
    :deep(.ant-picker), :deep(.ant-input-number) { width: 100%; }
    :deep(.ant-form-item) { margin-bottom: 20px; }
  }

  .wave-form-demo__eyebrow { margin: 0; color: var(--wave-modal-color); font: 11px Consolas, monospace; letter-spacing: .12em; }
  .wave-form-demo__hint { margin: 10px 0 18px; color: #93a0b2; font-size: 12px; }
  .wave-form-demo__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 20px; }
  .wave-form-demo__wide { grid-column: 1 / -1; }
  .wave-form-demo__status { color: var(--wave-modal-color); }
  .wave-form-demo__preview { overflow-wrap: anywhere; white-space: pre-wrap; }

  @media (max-width: 560px) {
    .wave-form-demo__grid { grid-template-columns: minmax(0, 1fr); }
  }
</style>
