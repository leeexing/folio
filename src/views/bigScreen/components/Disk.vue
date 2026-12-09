<template>
  <div class="m-card">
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
      default: 'cpu'
    },
    title: {
      type: String,
    },
    renderData: {
      type: Array,
      default() {
        return []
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
        text: props.title,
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
        valueFormatter: value => `使用：${value}%`
      },
      legend: { textStyle: { color: token('--text-sub') } },
      grid: {
        left: '2%',
        right: '2%',
        bottom: '2%',
        top: '12%',
        containLabel: true
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          color: token('--text-sub'),
          formatter: '{value} %'
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: token('--border-line')
          }
        },
        min: 0,
        max: 100,
      },
      xAxis: {
        splitLine: {
          show: true,
          // interval: 2,
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: token('--border-line')
          }
        },
        axisLabel: {
          color: token('--text-sub')
        },
        axisTick: {
          show: false
        },
        boundaryGap: false,
        type: 'category',
        // data: props.renderData.map(it => it.datetime)
        data: [
          '13:31:01', '13:32:01', '13:33:01', '13:34:01', '13:35:01',
          '13:36:01', '13:37:01', '13:38:01', '13:39:01', '13:40:01',
          '13:41:01', '13:42:01', '13:43:01', '13:44:01', '13:45:01',
        ]
      },
      series: [
        {
          data: [1, 2, 4, 5, 6, 3, 4, 5, 6, 7, 8, 6, 4, 5, 6, 7, 8, 9, 6, 4],
          // data: props.renderData.map(it => it.rate),
          type: 'line',
          smooth: true,
          // symbolSize: 3,
          areaStyle: {
            color: token('--accent-soft')
          },
          // lineStyle: {
          //   color: '#f00'
          //   opacity: 0
          // }
        }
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
.m-card {
  background: var(--bg-panel);
  width: 100%;
  height: 100%;

  .render-container {
    width: 100%;
    height: 100%;
  }
}
</style>
