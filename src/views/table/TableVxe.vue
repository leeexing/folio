<template>
  <div class="m-table">
    <vxe-grid v-bind="gridOptions" v-on="gridEvents"></vxe-grid>
  </div>
</template>

<script setup>
import { reactive } from 'vue'

const pagination = reactive({
  total: 4,
  currentPage: 1,
  pageSize: 2
})
const sourceData = [
  { id: 10001, name: 'Test1', role: 'Develop', sex: 'Man', age: 28, address: 'test abc' },
  { id: 10002, name: '当使用数据分页与复选框多页选中时，可以通过12345678', role: 'Test', sex: 'Women', age: 22, address: 'Guangzhou' },
  { id: 10003, name: 'Test3', role: 'PM', sex: 'Man', age: 32, address: 'Shanghai' },
  { id: 10004, name: 'Test4', role: 'Designer', sex: 'Women', age: 24, address: 'Shanghai' },
  { id: 10005, name: 'Test5', role: 'liuqian', sex: 'Women', age: 64, address: 'beijing' }
]
const gridOptions = reactive({
  height: 300,
  // showHeader: false,
  showFooter: true,
  showOverflow: 'title',
  border: true, // false | default | inner | outer
  round: true,
  // stripe: true, // 斑马条纹
  // showFooter: false,
  // align: 'center',
  // headerCellConfig: {
  //   height: 80,
  //   padding: false,
  //   verticalAlign: 'top'
  // },

  // mergeCells: [
  //   // { row: 第几行开始, col: 第几列开始, rowspan: 合并多少行, colspan: 合并多少列 }
  //   {row: 1, col: 1, rowspan: 3, colspan: 1},
  // ],
  rowConfig: {
    isHover: true,
    drag: true
  },
  columnConfig: {
    // isCurrent: true,
    // isHover: true
    resizable: true
  },
  // checkboxConfig: {
  //   labelField: 'seq',
  //   highlight: true,
  //   checkMethod({ row }) {
  //     return row.age < 30
  //   },
  //   trigger: 'row', // cell | row
  // },
  rowClassName({rowIndex}) {
    if ([2, 4].includes(rowIndex)) {
      return 'color-red'
    }
    return null
  },
  cellClassName({ row, column }){
    if (column.field === 'age') {
      if (row.age > 30) {
        return 'color-blue'
      }
    }
  },
  pageConfig: pagination,
  columns: [
    { field: 'seq', type: 'seq', width: 100,
      // type: 'checkbox'
    },
    { field: 'name', title: 'Name', align: 'center',
      dragSort: true
    },
    {
      title: 'Griup1',
      children: [
        { field: 'sex', title: 'Sex', headerAlign: 'center'

        },
        { field: 'age', title: 'Age', footerAlign: 'center',
          footerFormatter({itemValue}) {
            return `年龄：${itemValue}`
          }
        }
      ]
    },
    { field: 'address', title: 'Address', showOverflow: true }
  ],
  data: sourceData,
  footerData: [
    { seq: '合计', name: '777', sex: '333', age: '111' }
  ],
  // footerMethod() {
  //   const {columns = [], data = [] } = gridOptions
  //   console.log("🚀 ~ columns:", columns)
  //   return [
  //     columns.map((column, index) => {
  //       if (index === 0) return '合计'
  //       if (column.field === 'age') {
  //         return data.reduce((acc, cur) => cur.age + acc, 0)
  //       }
  //     })
  //   ]
  // }
})
const gridEvents = {
  pageChange({pageSize, currentPage}) {
    pagination.currentPage = currentPage
    pagination.pageSize = pageSize
  }
}

</script>

<style lang="less">
.m-table {
  padding: 12px;
  --vxe-ui-font-family: var(--font-ui);
  --vxe-ui-font-color: var(--text-main);
  --vxe-ui-font-primary-color: var(--accent);
  --vxe-ui-layout-background-color: var(--bg-panel);
  --vxe-ui-table-header-background-color: var(--bg-panel-2);
  --vxe-ui-table-footer-background-color: var(--bg-panel-2);
  --vxe-ui-table-border-color: var(--border-line);
  --vxe-ui-table-header-font-color: var(--text-main);
  --vxe-ui-table-footer-font-color: var(--text-sub);
  --vxe-ui-table-row-hover-background-color: var(--accent-soft);
  --vxe-ui-table-row-height-default: var(--table-row-height);
}

</style>
