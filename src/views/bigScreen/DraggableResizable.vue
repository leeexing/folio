<template>
  <div
    class="draggable-resizable"
    :style="{
      top: `${position.top}px`,
      left: `${position.left}px`,
      width: `${size.width}px`,
      height: `${size.height}px`,
      minWidth: `${minWidth}px`,
      minHeight: `${minHeight}px`
    }"
    @mousedown.stop="handleMouseDown"
  >
    <!-- 插槽：放置图表内容 -->
    <slot></slot>

    <!-- 右下角调整尺寸的手柄 -->
    <div
      class="resize-handle"
      @mousedown.stop="handleResizeStart"
    ></div>
  </div>
</template>

<script>
export default {
  props: {
    // 初始位置
    initialPosition: {
      type: Object,
      default: () => ({ top: 0, left: 0 })
    },
    // 初始尺寸
    initialSize: {
      type: Object,
      default: () => ({ width: 300, height: 200 })
    },
    // 最小尺寸限制
    minWidth: {
      type: Number,
      default: 100
    },
    minHeight: {
      type: Number,
      default: 100
    },
    // 父容器尺寸（用于边界限制）
    containerSize: {
      type: Object,
      default: () => ({ width: 1000, height: 600 })
    }
  },
  data() {
    return {
      position: { ...this.initialPosition },
      size: { ...this.initialSize },
      isDragging: false,
      isResizing: false,
      startPos: { x: 0, y: 0 }, // 鼠标开始位置
      startStyle: { top: 0, left: 0, width: 0, height: 0 } // 组件开始状态
    };
  },
  methods: {
    // 处理拖动开始
    handleMouseDown(e) {
      // 只有点击组件主体（非手柄）才触发拖动
      if (e.target.classList.contains('resize-handle')) return;

      this.isDragging = true;
      this.startPos = { x: e.clientX, y: e.clientY };
      this.startStyle = { ...this.position };

      // 绑定全局鼠标事件（避免鼠标移出组件后失效）
      document.addEventListener('mousemove', this.handleDragMove);
      document.addEventListener('mouseup', this.handleDragEnd);
    },

    // 处理拖动中
    handleDragMove(e) {
      if (!this.isDragging) return;

      // 计算位移
      const deltaX = e.clientX - this.startPos.x;
      const deltaY = e.clientY - this.startPos.y;

      // 计算新位置（边界限制：不超出父容器）
      const newLeft = Math.max(0, Math.min(
        this.startStyle.left + deltaX,
        this.containerSize.width - this.size.width
      ));
      const newTop = Math.max(0, Math.min(
        this.startStyle.top + deltaY,
        this.containerSize.height - this.size.height
      ));

      this.position = { top: newTop, left: newLeft };
      // 通知父组件位置变化
      this.$emit('position-change', this.position);
    },

    // 处理拖动结束
    handleDragEnd() {
      this.isDragging = false;
      document.removeEventListener('mousemove', this.handleDragMove);
      document.removeEventListener('mouseup', this.handleDragEnd);
    },

    // 处理尺寸调整开始
    handleResizeStart(e) {
      this.isResizing = true;
      this.startPos = { x: e.clientX, y: e.clientY };
      this.startStyle = { ...this.size };

      document.addEventListener('mousemove', this.handleResizing);
      document.addEventListener('mouseup', this.handleResizeEnd);
    },

    // 处理尺寸调整中
    handleResizing(e) {
      if (!this.isResizing) return;

      // 计算尺寸变化
      const deltaWidth = e.clientX - this.startPos.x;
      const deltaHeight = e.clientY - this.startPos.y;

      // 计算新尺寸（限制最小尺寸和不超出父容器）
      const newWidth = Math.max(this.minWidth, Math.min(
        this.startStyle.width + deltaWidth,
        this.containerSize.width - this.position.left
      ));
      const newHeight = Math.max(this.minHeight, Math.min(
        this.startStyle.height + deltaHeight,
        this.containerSize.height - this.position.top
      ));

      this.size = { width: newWidth, height: newHeight };
      // 通知父组件尺寸变化
      this.$emit('size-change', this.size);
    },

    // 处理尺寸调整结束
    handleResizeEnd() {
      this.isResizing = false;
      document.removeEventListener('mousemove', this.handleResizing);
      document.removeEventListener('mouseup', this.handleResizeEnd);
    }
  }
};
</script>

<style scoped>
.draggable-resizable {
  position: absolute;
  box-sizing: border-box;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  background: white;
  cursor: move; /* 鼠标悬停时显示移动光标 */
  overflow: hidden; /* 防止内容溢出 */
}

.resize-handle {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 12px;
  height: 12px;
  background: #409eff;
  cursor: nwse-resize; /* 调整尺寸光标 */
  /* 增加手柄的可点击区域（视觉外扩） */
  margin-right: -2px;
  margin-bottom: -2px;
}
</style>