<template>
  <div class="m-home-card">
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
      default: 'disk'
    },
    renderData: {
      type: Object,
      default() {
        return {}
      }
    }
  })

  const appStore = useAppStore()
  const { isMenuCollapsed } = storeToRefs(appStore)
  let myChart: any

  watch(isMenuCollapsed, () => {
    setTimeout(() => {
      myChart && myChart.resize()
    }, 500)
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
    console.log("🚀 ~ render ~ chartDom:", chartDom)
    if (!myChart) {
      myChart = echarts.init(chartDom)
    }
    const option = {
      title: {
        text: '硬盘使用',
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
        axisPointer: {
          type: 'shadow' // 'shadow' as default; can also be 'line' or 'shadow'
        }
      },
      legend: {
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
            color: '#D8DEE5'
          }
        },
        axisLabel: {
          color: '#66676F'
        }
      },
      xAxis: {
        axisLine: {
          show: true,
          lineStyle: {
            color: '#D8DEE5'
          }
        },
        axisLabel: {
          fontSize: 16,
          color: '#66676F'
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
            color: '#3054DD'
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
            color: '#FFA532'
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
  background: #fff;
  height: 100%;
  width: 100%;
  padding: 10px;

  .render-container {
    width: 100%;
    height: 100%;
  }
}
</style>
