<template>
  <div class="dashboard-container" ref="container">
    <!-- 图表1 -->
    <DraggableResizable
      :initial-position="{ top: 50, left: 50 }"
      :initial-size="{ width: 400, height: 300 }"
      :container-size="containerSize"
    >
      <div class="chart-content">
        <!-- 这里放你的图表组件 -->
        <!-- <echart-component :width="size1.width" :height="size1.height" /> -->
        <Test :width="size1.width" :height="size1.height" />
      </div>
    </DraggableResizable>

    <!-- 图表2 -->
    <DraggableResizable
      :initial-position="{ top: 50, left: 500 }"
      :initial-size="{ width: 300, height: 200 }"
      :container-size="containerSize"
    >
      <div class="chart-content">
        <Test />
      </div>
    </DraggableResizable>
  </div>
</template>

<script>
import DraggableResizable from './DraggableResizable.vue';
import Test from './components/Test.vue';
// import AnotherChart from './AnotherChart.vue';

export default {
  components: {
    DraggableResizable,
    Test
  },
  data() {
    return {
      containerSize: { width: 0, height: 0 },
      size1: { width: 400, height: 300 }
    };
  },
  mounted() {
    // 获取父容器尺寸（用于边界限制）
    const container = this.$refs.container;
    this.containerSize = {
      width: container.clientWidth,
      height: container.clientHeight
    };

    // 监听窗口大小变化，更新容器尺寸
    window.addEventListener('resize', () => {
      this.containerSize = {
        width: container.clientWidth,
        height: container.clientHeight
      };
    });
  }
};
</script>

<style>
.dashboard-container {
  position: relative; /* 作为子组件的定位参考 */
  width: 100%;
  height: 100%;
  background: #f5f7fa;
  overflow: hidden;
}

.chart-content {
  width: 100%;
  height: 100%;
  padding: 10px;
}
</style>