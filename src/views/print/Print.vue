<template>
  <div class="m-print">
    <h1>打印页面</h1>
    <a-button type="primary" @click="print">web-print-pdf 打印</a-button>
    <a-button type="primary" class="ml-2" @click="printWithLODOP">Lodop 打印</a-button>
  </div>
</template>

<script setup lang="ts">
  // 参考：https://www.npmjs.com/package/web-print-pdf
  import { ref, onMounted } from 'vue'
  import webPrintPdf from 'web-print-pdf'

  // 第一种技术方案：使用 web-print-pdf 进行打印
  const print = async () => {
    const content = '<div>Hello World!</div>'
    const pdfOptions = {
      paperFormat: 'A4',              // Paper format
      landscape: false,               // Whether to print horizontally, default false, vertical
      scaleMode: 'noscale '           // noscale shrink fit
    }
    const extraOptions  = {
      action: 'print'                 // 'print' | 'preview'
    }
    await webPrintPdf.printHtml(content)
  }

  // 第二种技术方案：使用 LODOP 进行打印
  const printWithLODOP = () => {
    const LODOP = (window as any).getLodop()
    LODOP.PRINT_INIT('打印任务名')
    var LODOP=getLodop(document.getElementById('LODOP_OB'),document.getElementById('LODOP_EM'));
    LODOP.ADD_PRINT_TEXT(100, 100, 200, 50, 'Hello LODOP!')
    LODOP.PREVIEW()
  }

  onMounted(() => {
    //
  })
</script>

<style scoped lang='less'>
.m-print {
}
</style>
