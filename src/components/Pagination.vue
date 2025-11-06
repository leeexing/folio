<template>
  <div class="m-pagination">
    <a-pagination
      :current="props.page"
      :total="props.total"
      :pageSize="props.pageSize"
      :pageSizeOptions="['20', '30', '50', '100']"
      show-size-changer
      show-quick-jumper
      @change="handleChange"
    />
    <div class="total">
      共 <span>{{ props.total }}</span> 项
    </div>
  </div>
</template>

<script setup lang="ts">
  const props = defineProps({
    page: {
      type: Number,
      default: 1
    },
    pageSize: {
      type: Number,
      default: 20
    },
    total: {
      type: Number,
      default: 0
    },
    updateFn: {
      type: Function,
      default() {
        return '更新函数必须是一个函数'
      }
    }
  })
  const { updateFn } = props
  const emit = defineEmits([
    'update:page',
    'update:pageSize',
    'onChange'
  ])
  const handleChange = (page: number, pageSize: number) => {
    if (pageSize !== props.pageSize) {
      emit('update:page', 1)
      emit('update:pageSize', pageSize)
    } else {
      emit('update:page', page)
    }
    updateFn()
  }
</script>

<style lang="less">
@import '@/styles/variable.less';

.m-pagination {
  position: absolute;
  bottom: 16px;
  right: 16px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding-top: 20px;
  color: var(--color-text-primary);
  font-size: 14px;

  .total {
    height: 24px;
    line-height: 24px;
    margin-left: 12px;
    font-size: 16px;
    color: #21344A;

    span {
      padding: 0 2px;
    }
  }

  .ant-pagination {

    li:not(.ant-pagination-item-active) {
      border-color: #6F889C;

      a {
        color: #6F889C;
      }
    }

    .ant-pagination-item-link {
      color: #6F889C;
    }

    .ant-pagination-item-ellipsis {
      font-family: initial !important;
    }
  }
}
</style>
