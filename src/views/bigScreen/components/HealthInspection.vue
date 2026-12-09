<template>
  <div class="m-healthInspection">
    <Title title="卫检处置">
      <template #icon>
        <RedditOutlined style="color: var(--accent);" />
      </template>
    </Title>
    <div class="detail" v-scrollbar>
      <div>1. 体温复测结果：正常</div>
      <div>2. 有其他症状</div>
      <div>3. 流调结果正常</div>
      <div>4. 医学排查结果一查</div>
      <div>5. 快检结果异常 甲流</div>
      <div>6. 初步诊断意见：排除传染病</div>
      <div>7. 实施消毒处理</div>
      <div>8. 已采样</div>
      <div>9. 采样信息</div>
      <div>
        10. 采样结果说明
        <div class="mt-1">新冠：采样编码:HB6867</div>
        <div class="mt-1">猴痘：采样编码:HB6867</div>
      </div>
      <div>11. 处置结果
        <div class="mt-1">备注：请监控同行密接人员</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import { RedditOutlined } from '@ant-design/icons-vue'
  import Title from './Title.vue'

  onMounted(() => {
    //
  })
</script>

<style scoped lang='less'>
.m-healthInspection {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  padding: 16px 12px;
  background-color: var(--bg-panel);
  border-radius: 2px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.09);
  user-select: none;

  container-type: inline-size; /* 监听容器的内联方向尺寸（即宽度） */
  /* 可选：给容器起个名字，方便后续查询 */
  container-name: health-inspection-container;

  .detail {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-gap: 10px;
    margin-top: 12px;
    color: var(--text-main);
  }

  /* 当容器宽度 ≤ 600px时，隐藏子元素 */
  @container health-inspection-container (max-width: 1000px) {
    .detail {
      grid-template-columns: repeat(3, 1fr);
    }
  }
  /* 当容器宽度 ≤ 600px时，隐藏子元素 */
  @container health-inspection-container (max-width: 700px) {
    .detail {
      grid-template-columns: repeat(auto-fill, 1fr);
    }
  }
  @container health-inspection-container (max-width: 500px) {
    .detail {
      grid-template-columns: repeat(2, 1fr);
    }
  }
}
</style>
