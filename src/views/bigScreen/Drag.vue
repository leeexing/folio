<template>
  <simplebar class="h-100%">
    <div
      class="m-drag-container"
      :style="{
        width: containerWidth + 'px',
        height: containerHeight + 'px'
      }"
    >
      <div
        class="dashboard-container"
        ref="container"
        :style="{
          width: `${designWidth}px`,
          height: `${designHeight}px`,
          transform: `scale(${scaleX}, ${scaleY})`,
          transformOrigin: '0 0'
        }"
      >
        <template v-for="comp in sections" :key="comp.id">
          <VueDraggableResizable
            :class="{'can-not-drag': !draggable}"
            :parent="true"
            :w="comp.width"
            :h="comp.height"
            :minWidth="comp.minWidth"
            :minHeight="comp.minHeight"
            :maxWidth="comp.maxWidth"
            :maxHeight="comp.maxHeight"
            :x="comp.x"
            :y="comp.y"
            :z="comp.z || 'auto'"
            :resizable="draggable"
            :draggable="draggable"
            @activated="onActivated(comp)"
            @deactivated="onDeactivated"
            @dragging="handleDragging"
            @drag-stop="(...args) => handleDragStop(...args, comp.id)"
            @resizing="handleResizing"
            @resize-stop="(...args) => handleResizeStop(...args, comp.id)"
          >
            <div
              v-if="draggable && comp.id === activeComp.id"
              :class="{'show-in-bottom': activeComp.y < 15, 'w-h-info': true}"
            >
              x:{{ activeComp.x }}  y:{{ activeComp.y }}
              w:{{ activeComp.w }}  h:{{ activeComp.h }}
            </div>
            <component
              :is="comp.componentName"
              :ref="el => setRefMap(el, comp.id)"
              :id="comp.id"
              :key="comp.id"
            />
          </VueDraggableResizable>
        </template>
      </div>
    </div>
  </simplebar>

  <transition name="fade">
    <div v-if="showOperationPanel" class="m-dragable-setting">
      <a-tooltip title="重置" color="rgba(0, 0, 0, 0.6)">
        <a-button type="primary" :icon="h(ReloadOutlined)" @click="handleReset" class="mr-2">
          <!-- 重置 -->
        </a-button>
      </a-tooltip>
      <a-tooltip :title="draggable ? '锁定组件' : '解锁组件'" color="rgba(0, 0, 0, 0.6)">
        <a-button
          type="primary"
          class="mr-2"
          :icon="h(draggable ? LockOutlined : UnlockOutlined)"
          @click="draggable = !draggable"
        >
          <!-- {{ draggable ? '锁定' : '解锁' }}组件 -->
        </a-button>
      </a-tooltip>
      <a-tooltip title="保存" color="rgba(0, 0, 0, 0.6)">
        <a-button type="primary" :icon="h(SaveOutlined)" @click="saveLayout">
          <!-- 保存 -->
        </a-button>
      </a-tooltip>
      <a-tooltip title="关闭" color="rgba(0, 0, 0, 0.6)">
        <a-button type="primary" :icon="h(CloseOutlined)" @click="showOperationPanel = false">
        </a-button>
      </a-tooltip>
    </div>
  </transition>

  <a-drawer
    placement="right"
    :closable="false"
    :open="open"
    @close="onClose"
    class="m-drag-config-drawer"
    style="background-color: var(--bg-panel-2);"
  >
    <template #title>
      <div style="color: var(--color-primary);">组件模块配置</div>
    </template>
    <div class="section-card-container">
      <template v-for="item in defaultSections" :key="item.id">
        <div
          class="section-card"
          :class="{ active: sections.find(it => it.id === item.id) }"
          @click="toggleSection(item.id)"
        >
          {{ item.name }}
          <EditOutlined
            v-if="sections.find(it => it.id === item.id)"
            class="ml-2"
            @click.stop="handleEdit(item)"
          />
        </div>
      </template>
    </div>
    <a-divider v-show="formState.id">{{ formState.componentName }}位置配置</a-divider>
    <a-form v-show="formState.id" :model="formState">
      <a-flex gap="small">
        <a-form-item name="x" label="left">
          <a-input-number
            v-model:value="formState.x"
            style="width: 100%;"
            :min="0"
            :max="formState.maxX"
          />
        </a-form-item>
        <a-form-item name="y" label="top">
          <a-input-number
            v-model:value="formState.y"
            style="width: 100%;"
            :min="0"
            :max="formState.maxY"
          />
        </a-form-item>
      </a-flex>
      <a-flex gap="small">
        <a-form-item name="width" label="width">
          <a-input-number
            v-model:value="formState.width"
            style="width: 100%;"
            :min="formState.minWidth"
            :max="formState.maxWidth"
          />
        </a-form-item>
        <a-form-item name="height" label="height">
          <a-input-number
            v-model:value="formState.height"
            style="width: 100%;"
            :min="formState.minHeight"
            :max="formState.maxHeight"
          />
        </a-form-item>
      </a-flex>
    </a-form>
    <template #footer>
      <a-button
        type="primary"
        class="float-right"
        @click="handleSave"
      >
        保存
      </a-button>
    </template>
  </a-drawer>
</template>

<script>
  import Memory from './components/Memory.vue'
  import Disk from './components/Disk.vue'
  import BaseInfo from './components/BaseInfo.vue'
  import InboundInfo from './components/InboundInfo.vue'
  import Companions from './components/Companions.vue'
  import TagInfo from './components/TagInfo.vue'
  import Luggage from './components/Luggage.vue'
  import DutyFreeGoods from './components/DutyFreeGoods.vue'
  import HealthInspection from './components/HealthInspection.vue'
  export default {
    name: 'BigScreenDrag',
    components: {
      Disk,
      Memory,
      BaseInfo,
      InboundInfo,
      Companions,
      TagInfo,
      Luggage,
      DutyFreeGoods,
      HealthInspection
    }
  }
</script>

<script setup>
  import { h, ref, onMounted, onUnmounted, reactive } from 'vue'
  import {
    SaveOutlined,
    UnlockOutlined,
    LockOutlined,
    ReloadOutlined,
    EditOutlined,
    CloseOutlined
  } from '@ant-design/icons-vue'
  import VueDraggableResizable from 'vue-draggable-resizable'
  import simplebar from 'simplebar-vue'
  import { cloneDeep } from 'lodash'

  const draggable = ref(false)
  const open = ref(false)
  const componentRefs = ref({})
  const setRefMap = (el, id) => {
    if (el) {
      componentRefs.value[id] = el
    }
  }
  const scaleX = ref(1)
  const scaleY = ref(1) // 这个比例要和 scaleX 的保持一致,才不会出现纵向拉伸压缩的问题
  const designWidth = ref(1840) // 也可以是 1920
  const designHeight = ref(970) // 也可以是 1080
  const containerWidth = ref(1840)
  const containerHeight = ref(970)

  const defaultSections = [
    {
      id: 'baseInfo',
      componentName: 'BaseInfo',
      name: '基础信息',
      x: 0,
      y: 0,
      width: 500,
      height: 230,
      minWidth: 400,
      minHeight: 200,
      maxWidth: 600,
      maxHeight: 400,
    },
    {
      id: 'inboundInfo',
      componentName: 'InboundInfo',
      name: '出入境记录',
      x: 0,
      y: 240,
      width: 500,
      height: 230,
      minWidth: 400,
      minHeight: 200,
      maxWidth: 600,
      maxHeight: 400,
    },
    {
      id: 'companions',
      componentName: 'Companions',
      name: '同行人员',
      x: 0,
      y: 480,
      width: 500,
      height: 230,
      minWidth: 420,
      minHeight: 400,
      maxWidth: 600,
      maxHeight: 400,
    },
    {
      id: 'dutyFreeGoods',
      componentName: 'DutyFreeGoods',
      name: '免税商品',
      x: 0,
      y: 550,
      width: 500,
      height: 200,
      minWidth: 400,
      minHeight: 200,
      maxWidth: 600,
      maxHeight: 300,
    },
    {
      id: 'luggage',
      componentName: 'Luggage',
      name: '行李信息',
      x: 350,
      y: 10,
      width: 1200,
      height: 530,
      minWidth: 400,
      minHeight: 200,
      maxWidth: 1300,
      maxHeight: 600,
    },
    {
      id: 'healthInspection',
      componentName: 'HealthInspection',
      name: '卫检处置',
      x: 500,
      y: 500,
      width: 500,
      height: 200,
      minWidth: 400,
      minHeight: 100,
      maxWidth: 1000,
      maxHeight: 400,
    },
    {
      id: 'disk',
      componentName: 'Disk',
      name: '磁盘信息',
      x: 550,
      y: 250,
      // z: 999,
      width: 400,
      height: 300,
      minWidth: 300,
      minHeight: 250,
      maxWidth: 800,
      maxHeight: 600,
    },
    {
      id: 'memory',
      componentName: 'Memory',
      name: '内存信息',
      x: 1000,
      y: 50,
      width: 400,
      height: 300,
      minWidth: 300,
      minHeight: 250,
      maxWidth: 800,
      maxHeight: 600,
    },
    {
      id: 'tagInfo',
      componentName: 'TagInfo',
      name: '特征标签',
      x: 1000,
      y: 370,
      width: 400,
      height: 250,
      minWidth: 300,
      minHeight: 250,
      maxWidth: 800,
      maxHeight: 600,
    }
  ]
  const sections = ref([])

  const activeComp = reactive({
    id: undefined,
    x: 0,
    y: 0,
    w: 0,
    h: 0
  })
  const defaultState = {
    id: undefined,
    componentName: undefined,
    x: 0,
    y: 0,
    maxX: 1000,
    maxY: 800,
    width: 500,
    height: 230,
    minWidth: 400,
    minHeight: 200,
    maxWidth: 600,
    maxHeight: 400,
  }
  const formState = ref({ ...defaultState })
  const handleEdit = (compInfo) => {
    let section = sections.value.find(it => it.id === compInfo.id)
    console.log("🚀 ~ handleEdit ~ compInfo:", section)
    Object.keys(formState.value).forEach(key => {
      if (section[key]) {
        formState.value[key] = section[key]
      }
    })
    formState.value.maxX = 1920 - compInfo.minWidth
    formState.value.maxY = 1080 - compInfo.minHeight
  }
  const handleSave = () => {
    let section = sections.value.find(it => it.id === formState.value.id)
    if (!section) {
      open.value = false
      return
    }
    let keys = ['x', 'y', 'width', 'height']
    keys.forEach(key => {
      if (formState.value[key]) {
        section[key] = formState.value[key]
      }
    })
    const compName = section.id
    console.log("🚀 ~ handleSave ~ compName:", compName)
    formState.value = {...defaultState}
    open.value = false
    setTimeout(() => {
      componentRefs.value[compName] && componentRefs.value[compName].resizeChart()
    }, 300)
    saveLayout()
  }
  const onActivated = (comp) => {
    console.log("🚀 ~ onActivated ~ compId:", comp)
    activeComp.id = comp.id
    activeComp.x = comp.x
    activeComp.y = comp.y
    activeComp.w = comp.width
    activeComp.h = comp.height
  }
  const onDeactivated = () => {
    activeComp.id = undefined
  }
  const handleDragStop = (left, top, compName) => {
    console.log("Drag stopped:", { left, top })
    let section = sections.value.find(it => it.id === compName)
    section.x = left
    section.y = top
  }
  const handleDragging = (left, top, width, height) => {
    activeComp.x = left
    activeComp.y = top
  }
  const handleResizing = (left, top, width, height) => {
    activeComp.x = left
    activeComp.y = top
    activeComp.w = width
    activeComp.h = height
  }
  const handleResizeStop = (left, top, width, height, compName) => {
    console.log("Resize stopped:", { left, top, width, height }, compName)
    let section = sections.value.find(it => it.id === compName)
    section.x = left
    section.y = top
    section.width = width
    section.height = height
    // proxy.$refs['memory'] && proxy.$refs['memory'].resizeChart()
    componentRefs.value[compName] && componentRefs.value[compName].resizeChart()
  }
  const handleReset = () => {
    sections.value = [...defaultSections]
    saveLayout()
  }
  const saveLayout = () => {
    console.log("Saved layout:", sections.value)
    localStorage.setItem('dragSections', JSON.stringify(sections.value))
  }

  const onClose = () => {
    open.value = false
  }
  const toggleSection = (id) => {
    const index = sections.value.findIndex(it => it.id === id)
    if (index !== -1) {
      sections.value.splice(index, 1)
    } else {
      const comp = defaultSections.find(it => it.id === id)
      if (comp) {
        sections.value.push(comp)
      }
    }
  }

  const showOperationPanel = ref(false)
  const handleKeydown = (e) => {
    if (e.altKey && e.key === 'h') {
      showOperationPanel.value = !showOperationPanel.value
      if (!showOperationPanel.value) {
        draggable.value = false
      }
    }
    if (e.altKey && e.key === 'b') {
      open.value = !open.value
    }
  }

  const adjustDragContainer = () => {
    // const containerDom = document.querySelector('.dashboard-container')
    const containerDom = document.querySelector('.main-content main')
    console.log("🚀 ~ adjustDragContainer ~ containerDom:", containerDom)
    if (containerDom) {
      const { width } = containerDom.getBoundingClientRect()
      scaleX.value = width / designWidth.value
      scaleY.value = scaleX.value
      containerWidth.value = width
      containerHeight.value = designHeight.value * scaleX.value
    }
  }

  let resizeObserver

  onMounted(() => {
    const localSections = localStorage.getItem('dragSections')
    if (localSections) {
      sections.value = JSON.parse(localSections)
    } else {
      sections.value = cloneDeep(defaultSections)
    }
    window.addEventListener('keydown', handleKeydown, false)

    adjustDragContainer()
    const content = document.querySelector('.main-content main')
    if (content) {
      resizeObserver = new ResizeObserver(adjustDragContainer)
      resizeObserver.observe(content)
    }
  })
  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown, false)
    resizeObserver?.disconnect()
  })
</script>

<style lang="less">
@import "vue-draggable-resizable/style.css";

.dashboard-container {
  position: relative; /* 作为子组件的定位参考 */
  width: 100%;
  height: 100%;
  background: var(--bg-root);
  overflow: hidden;

  .vdr {
    border-color: var(--color-primary);

    .w-h-info {
      position: absolute;
      top: -15px;
      left: 5px;
      font-size: 12px;
      color: var(--color-text-secondary);

      &.show-in-bottom {
        top: auto;
        bottom: -15px;
      }
    }
  }

  .handle {
    background-color: var(--color-primary);
    border-color: transparent;
  }

  .can-not-drag {
    border-color: transparent !important;
  }
}


.m-dragable-setting {
  position: fixed;
  z-index: 1000;
  width: 500px;
  height: 50px;
  display: flex;
  align-items: center;
  // justify-content: center;
  justify-content: space-between;
  padding: 0 50px;
  background-color: rgba(0, 0, 0, 0.6);
  bottom: -30px;
  right: 50%;
  transform: translateX(50%);
  border-top-left-radius: 50px;
  border-top-right-radius: 50px;


  .ant-btn {
    background-color: rgba(0, 0, 0, 0.15);
  }
}

.chart-content {
  width: 100%;
  height: 100%;
  padding: 10px;
}

.m-drag-config-drawer {
  .section {

    &-card-container {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }

    &-card {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 60px;
      background-color: var(--bg-panel);
      border: 1px solid var(--border-line);
      border-radius: 4px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.09);
      cursor: pointer;
      transition: all 0.3s;

      &:hover,
      &.active {
        border-color: var(--color-primary);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        color: var(--color-primary);
        background: var(--accent-soft);
      }
    }
  }
}
</style>
