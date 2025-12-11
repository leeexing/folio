import { createApp } from 'vue'
import Antd from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'
import 'uno.css'
// import VueClipboard from 'vue-clipboard2'
// VueClipboard.config.autoSetContainer = true

// 注册 swiper 的自定义元素
// import { register } from 'swiper/element/bundle'
// register() // 💥 必须注册！

import App from './App.vue'
import store from './store'
import router from './router'
import SvgIcon from './icons'
import globalCompts from './components'
import directives from './directive'
import './assets/font/font.css'
import './styles/index.less'

// 引入 swiper 的 element bundle
// import 'swiper/element/bundle'

// import simplebar from 'simplebar-vue' // 不能全局注册
import 'simplebar-vue/dist/simplebar.min.css'

// import VxeUIBase from 'vxe-pc-ui'
// import 'vxe-pc-ui/es/style.css'

import VxeUITable from 'vxe-table'
import 'vxe-table/es/style.css'

import 'viewerjs/dist/viewer.css'; // 引入样式
// import VueViewer from 'v-viewer';


const app = createApp(App)

app
  .use(router)
  .use(store)
  .use(Antd)
  .use(SvgIcon)
  .use(globalCompts)
  .use(directives)
  // .use(VueClipboard)
  // .use(VxeUIBase)
  .use(VxeUITable)
  .mount('#app')
