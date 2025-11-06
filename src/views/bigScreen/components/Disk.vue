<template>
  <div class="m-card">
    <div :id="id" class="render-container"></div>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, watch } from 'vue'
  import * as echarts from 'echarts'
  import { storeToRefs } from 'pinia'
  import { useAppStore } from '@/store'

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

  const appStore = useAppStore()
  const { isMenuCollapsed } = storeToRefs(appStore)
  let myChart: any

  watch(isMenuCollapsed, () => {
    setTimeout(() => {
      myChart && myChart.resize()
    }, 1000)
  })

  watch(
    () => props.renderData,
    () => {
      render()
    }
  )

  onMounted(() => {
    setTimeout(() => {
      render()
    }, 100)
  })
  const render = () => {
    const chartDom = document.getElementById(props.id)
    if (!myChart) {
      myChart = echarts.init(chartDom)
    }
    const option = {
      title: {
        text: props.title,
        textStyle: {
          fontSize: 16,
          fontWeight: 400,
          color: '#252631'
        }
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#7c7d83',
        borderColor: '#7c7d83',
        textStyle: {
          color: '#fff',
        },
        valueFormatter: (value: number) => `使用：${value}%`
      },
      legend: {},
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
          color: '#66676F',
          interval: 20,
          formatter: '{value} %'
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: '#D8DEE5'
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
            color: '#D8DEE5'
          }
        },
        axisLabel: {
          color: '#66676F'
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
            color: '#97aaee'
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
  background: #fff;
  width: 100%;
  height: 100%;

  .render-container {
    width: 100%;
    height: 100%;
  }
}
</style>
