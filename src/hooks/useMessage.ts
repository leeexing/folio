import { h } from 'vue'
import { message } from 'ant-design-vue'

export default function useMessage({first: firstStr = '', last: lastStr = ''} = {}) {

  const createMsgVNode = (str: string) => {
    return h('span',  [
      firstStr,
      h('span',
        { style: { color: 'var(--color-primary)', padding: '0 5px', 'font-weight': 600 }
      }, str),
      lastStr
    ])
  }
  const success = (content: string) => {
    message.success({
      content: createMsgVNode(content),
      class: 'nuc-message'
    })
  }
  const error = (content: string) => {
    message.error({
      content: createMsgVNode(content),
      class: 'nuc-message'
    })
  }
  const warning = (content: string) => {
    message.warning({
      content: createMsgVNode(content),
      class: 'nuc-message'
    })
  }
  const info = (content: string) => {
    message.info({
      content: createMsgVNode(content),
      class: 'nuc-message'
    })
  }

  return {
    success,
    error,
    warning,
    info
  }
}
