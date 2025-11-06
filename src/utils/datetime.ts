/**
 * 日期时间工具函数
*/
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import updateLocale from 'dayjs/plugin/updateLocale'

const lang = localStorage.getItem('lang')
const weekdays = '星期日_星期一_星期二_星期三_星期四_星期五_星期六'.split('_')
if (lang === 'zh') {
  dayjs.locale('zh-cn')
  dayjs.extend(updateLocale)
  dayjs.updateLocale('zh-cn', { weekdays })
}

export const getCurrentTime = () => {
  return dayjs().format('YYYY/MM/DD HH:mm:ss')
  // return dayjs().format('YYYY年MM月DD日 HH时mm分ss秒 dddd')
}

export const formatDate = (time: number | dayjs.Dayjs) => {
  return dayjs(time).format('YYYY-MM-DD')
}

export const formatTimestamp = (time: number | dayjs.Dayjs) => {
  return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
}

export const formatTimestampNoSec = (time: number | dayjs.Dayjs) => {
  return dayjs(time).format('YYYY-MM-DD HH:mm')
}
