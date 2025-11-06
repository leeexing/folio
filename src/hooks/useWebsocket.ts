import { ref } from 'vue'

function useWebsocket(wsUrl: string, msgHandle: Function) {
  const ws: any = ref<WebSocket | null>(null)

  let lockReconnect = false
  let timeId: any = null
  let handleToStop = false // 是否手动停止重连
  function connect() {
    try {
      ws.value = new WebSocket(wsUrl)
      init()
    } catch (error) {
      console.log("🚀 ~ connect ~ error:", error)
      reconnect()
    }
  }

  function init() {
    ws.value.onopen = () => {
      console.log('WebSocket connected')
      // 心跳检测
      heartCheck.start()
    }
    ws.value.onmessage = (event: any) => {
      console.log('WebSocket message received:', event.data)
      heartCheck.reset().start()
      if (event.data === 'HeartBeat') return
      msgHandle(event.data)
    }
    ws.value.onclose = () => {
      console.log('WebSocket closed')
      if (handleToStop) return
      reconnect()
    }
    ws.value.onerror = (error: any) => {
      console.error('WebSocket error:', error)
      reconnect()
    }
  }

  function reconnect() {
    if (lockReconnect) return
    lockReconnect = true
    timeId && clearTimeout(timeId)
    timeId = setTimeout(() => {
      connect()
      lockReconnect = false
    }, 10 * 1000)
  }

  function disConnect() {
    handleToStop = true
    ws.value?.close()
  }

  const heartCheck = {
    timeout: 30 * 1000, // 半分钟
    timeoutObj: 0,
    serverTimeoutObj: 0,
    start() {
      this.timeoutObj && clearTimeout(this.timeoutObj)
      this.serverTimeoutObj && clearTimeout(this.serverTimeoutObj)
      this.timeoutObj = setTimeout(() => {
        ws.value?.send('HeartBeat') // 心跳检测
        heartCheck.serverTimeoutObj = setTimeout(() => {
          ws.value?.close() // 如果超过一定时间还没重置，说明后端主动断开了
          console.log('后端主动断开了')
          // 这里可以再次重连
        }, heartCheck.timeout)
      }, heartCheck.timeout)
    },
    reset() {
      clearTimeout(this.timeoutObj)
      clearTimeout(this.serverTimeoutObj)
      return this
    }
  }

  return {
    ws,
    connect,
    reconnect,
    disConnect
  }
}

export default useWebsocket
