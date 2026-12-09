<template>
  <div class="dynamic-component">
    <h3>{{ title }}</h3>
    <p>计数：{{ count }}</p>
    <a-button type="primary" @click="increment">+1</a-button>
    Demo

    <div class="m-card">
      <div :id="id" class="render-container"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'
import { consoleTheme } from 'console-theme'
import api from 'api'

console.log(api, '>>')
api.login().then(res => {
  console.log(res)
})

const title = ref('动态加载的组件')
const count = ref(0)
const increment = () => { count.value++ }

let myChart
const id = ref('demo')
const render = () => {
  const chartDom = document.getElementById(id.value)
  if (!chartDom) return
  const styles = getComputedStyle(chartDom)
  const token = name => styles.getPropertyValue(name).trim()
  if (!myChart) {
    myChart = echarts.init(chartDom)
  }
  const option = {
    color: [token('--accent')],
    title: {
      text: 'props . title',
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
      valueFormatter: (value) => `使用：${value}%`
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
        color: token('--text-sub'),
        interval: 20,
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

watch(consoleTheme, render, { flush: 'post' })
onBeforeUnmount(() => myChart?.dispose())
onMounted(() => {
  render()
})
</script>

<style scoped>
.dynamic-component {
  padding: 20px;
  border: 1px solid var(--border-line);
  border-radius: 4px;
}

.m-card {
  background: var(--bg-panel);
  width: min(100%, 500px);
  height: 400px;

  .render-container {
    width: 100%;
    height: 100%;
  }
}
</style>
