<template>
  <div class="m-home-card">
    <div :id="id" ref="container" class="render-container"></div>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
  import * as echarts from 'echarts'
  import { useResizeObserver } from '@vueuse/core'
  import { consoleTheme } from '@/theme'

  const props = defineProps({
    id: {
      type: String,
      default: 'disk'
    },
    renderData: {
      type: Object,
      default() {
        return {}
      }
    }
  })

  const container = ref<HTMLElement>()
  let myChart: echarts.ECharts | undefined
  useResizeObserver(container, () => myChart?.resize())
  watch([consoleTheme, () => props.renderData], () => render(), { flush: 'post' })
  onMounted(() => render())
  onBeforeUnmount(() => myChart?.dispose())

  const render = () => {
    const chartDom = container.value
    if (!chartDom) return
    const styles = getComputedStyle(chartDom)
    const token = (name: string) => styles.getPropertyValue(name).trim()
    if (!myChart) {
      myChart = echarts.init(chartDom)
    }
    const option: echarts.EChartsOption = {
      color: [token('--accent'), token('--risk-3')],
      title: {
        text: '硬盘使用',
        textStyle: {
          fontSize: 16,
          fontWeight: 400,
          color: token('--text-main')
        }
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: token('--bg-panel-2'),
        borderColor: token('--bg-panel-2'),
        textStyle: {
          color: token('--text-main'),
        },
        axisPointer: {
          type: 'shadow' // 'shadow' as default; can also be 'line' or 'shadow'
        }
      },
      legend: {
        textStyle: { color: token('--text-sub') },
        top: 0,
        itemWidth: 20,
      },
      grid: {
        left: '2%',
        right: '2%',
        bottom: '0%',
        top: '12%',
        containLabel: true
      },
      yAxis: {
        type: 'value',
        axisLine: {
          show: true,
          lineStyle: {
            color: token('--border-line')
          }
        },
        axisLabel: {
          color: token('--text-sub')
        }
      },
      xAxis: {
        axisLine: {
          show: true,
          lineStyle: {
            color: token('--border-line')
          }
        },
        axisLabel: {
          fontSize: 16,
          color: token('--text-sub')
        },
        axisTick: {
          show: false
        },
        type: 'category',
        data: ['C:', 'D:']
        // data: props.renderData.map(it => it.name)
      },
      series: [
        {
          name: '已使用(G)',
          type: 'bar',
          stack: 'total',
          barWidth: 50,
          itemStyle: {
            color: token('--accent')
          },
          emphasis: {
            focus: 'series'
          },
          // data: props.renderData.map(it => it.used)
          data: [320, 302]
        },
        {
          name: '剩余(G)',
          type: 'bar',
          stack: 'total',
          barWidth: 50,
          itemStyle: {
            color: token('--risk-3')
          },
          emphasis: {
            focus: 'series'
          },
          // data: props.renderData.map(it => it.free)
          data: [220, 182]
        },
      ]
    }

    myChart.setOption(option)
  }

  defineExpose({
    resizeChart: () => {
      myChart && myChart.resize()
    }
  })
</script>

<style scoped lang="less">
.m-home-card {
  background: var(--bg-panel);
  height: 100%;
  width: 100%;
  padding: 10px;

  .render-container {
    width: 100%;
    height: 100%;
  }
}
</style>
