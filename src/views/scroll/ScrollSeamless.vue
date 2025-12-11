<template>
  <div class="m-scroll-seamless">
    <div class="scroll-content">
      <Title title="出入境记录" class="ml-12px">
        <template #info>
          <div class="mr-2">共16条</div>
        </template>
      </Title>

      <div class="base-info">
        <Vue3SeamlessScroll :list="list" :wheel="true" hover>
          <template v-slot="{data}">
            <div class="info-item" >
              <a-tag color="#108ee9">入境 {{ data.id }}</a-tag>
              <span>2025-08-22</span>
              <span>MU2345</span>
              <span class="unit">10B</span>
              <span class="time">11:23:34</span>
              <a-tag color="#87d068">情报</a-tag>
              <a-tag color="#2db7f5" style="margin-right: 0;">总署</a-tag>
            </div>
          </template>
        </Vue3SeamlessScroll>
        <!-- <simplebar style="height: 100%;">
        </simplebar> -->
      </div>
    </div>

    <!-- 自动滚动，叠加滚动条会有点问题 -->
    <div class="scroll-content">
      <Title title="出入境记录" class="ml-12px">
        <template #info>
          <div class="mr-2">共16条</div>
        </template>
      </Title>

      <div class="base-info">
        <simplebar style="height: 100%;">
          <Vue3SeamlessScroll :list="list">
            <template v-slot="{data}">
              <div class="info-item" >
                <a-tag color="#108ee9">入境 {{ data.id }}</a-tag>
                <span>2025-08-22</span>
                <span>MU2345</span>
                <span class="unit">10B</span>
                <span class="time">11:23:34</span>
                <a-tag color="#87d068">情报</a-tag>
                <a-tag color="#2db7f5" style="margin-right: 0;">总署</a-tag>
              </div>
            </template>
          </Vue3SeamlessScroll>
        </simplebar>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import simplebar from 'simplebar-vue'
  import Title from '../bigScreen/components/Title.vue'
  import { Vue3SeamlessScroll }  from 'vue3-seamless-scroll'

  const list = ref([
    {
      name: '12',
      id: 1
    },
    {
      name: '12',
      id: 2
    },
    {
      name: '12',
      id: 3
    },
    {
      name: '12',
      id: 4
    },
    {
      name: '12',
      id: 5
    },
    {
      name: '12',
      id: 6
    },
    {
      name: '12',
      id: 7
    },
    {
      name: '12',
      id: 8
    },
    {
      name: '12',
      id: 9
    },
    {
      name: '12',
      id: 10
    },
  ])

  onMounted(() => {
    //
  })
</script>

<style lang='less'>
.m-scroll-seamless {
  display: flex;
  // flex-direction: column;
  width: 100%;
  height: 100%;
  padding: 16px 0;
  background-color: #fff;
  border-radius: 2px;

  .scroll-content {
    width: 500px;
    height: 250px;
    padding: 16px 0;
    margin: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.29);
  }

  .base-info {
    // flex: 1;
    height: calc(100% - 28px);
    margin-top: 12px;
    // overflow-y: auto;
    // border: 1px solid #f90;
    overflow: hidden;

    container-type: inline-size; /* 监听容器的内联方向尺寸（即宽度） */
    container-name: my-container; /* 可选：给容器起个名字，方便后续查询 */

    .info-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 42px;
      padding: 0 12px;

      &:hover {
        background-color: #eff4ff;
      }
    }

  }

  /* 当容器宽度 ≤ 600px时，隐藏子元素 */
  @container my-container (max-width: 500px) {
    .time {
      display: none;
    }
  }
  /* 当容器宽度 ≤ 600px时，隐藏子元素 */
  @container my-container (max-width: 400px) {
    .unit {
      display: none;
    }
  }
}
</style>
