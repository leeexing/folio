import path from 'path'
import Unocss from 'unocss/vite'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import raw from 'vite-raw-plugin'
// import eslintPlugin from 'vite-plugin-eslint'
import { createSvgIconsPlugin } from 'vite-plugin-svg-icons'
import topLevelAwait from 'vite-plugin-top-level-await'

const resolve = (dir: string) => path.join(__dirname, dir)

// https://vitejs.dev/config/
export default defineConfig({
  // base: process.env.NODE_ENV === 'development' ? './' : '/pages/wx/',
  plugins: [
    vue(),
    Unocss(),
    // 解析markdown文件
    raw({
      fileRegex: /\.md$/
    }),
    createSvgIconsPlugin({
      iconDirs: [resolve('src/icons/svg')],
      symbolId: 'nuc-[dir]-[name]',
    }),
    topLevelAwait()
    // eslintPlugin({
    //   include: [
    //     'src/**/*.ts', 'src/**/*.vue', 'src/*.ts', 'src/*.vue'
    //   ]
    // })
  ],
  server: {
    port: 5185
  },
  // 这个配置，会在开发环境下都不输出一些js文件中的日志
  // esbuild: {
  //   drop: ['console', 'debugger']
  // },
  resolve: {
    alias: {
      '@': resolve('src')
    },
  },
})
