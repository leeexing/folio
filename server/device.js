import cors from 'cors'
import express from 'express'
import { createServer } from 'node:http'
import { WebSocket, WebSocketServer } from 'ws'

const devices = [
  { deviceCode: 'C13BE1A94C29CBFA', name: '西侧设备区', location: '西侧设备区入口' },
  { deviceCode: 'AA90DD71F8B063A4', name: 'Ⅰ号口安检区', location: 'Ⅰ号口安检通道' },
  { deviceCode: '0DC26B837DCEFA85', name: '东侧闸机区', location: '东侧闸机入口' },
  { deviceCode: 'BDC4E99AEA59A502', name: 'Ⅲ号出入口', location: 'Ⅲ号出入口' },
  { deviceCode: '5A72C2ABB66625C8', name: '上行站台西端', location: '上行站台西端' },
  { deviceCode: '2C104D61EBFFA674', name: '站台扶梯区', location: '站台扶梯区' },
  { deviceCode: '24C4635AF163151C', name: '下行站台中段', location: '下行站台中段' },
  { deviceCode: '1958B2DFDA006904', name: '站台东端', location: '站台东端' }
]

const port = Number(process.env.PORT || 8080)
const host = process.env.HOST || '127.0.0.1'
const alarmInterval = Number(process.env.ALARM_INTERVAL_MS ?? 60000)
const app = express()
const server = createServer(app)
const websocketServer = new WebSocketServer({ server })

app.use(cors())
app.use(express.json())

const broadcastAlarm = (alarm) => {
  const message = JSON.stringify(alarm)
  let recipients = 0

  websocketServer.clients.forEach((client) => {
    if (client.readyState !== WebSocket.OPEN) return
    client.send(message)
    recipients += 1
  })

  return recipients
}

const createAlarm = ({ deviceCode, location, occurredAt, images, level } = {}) => {
  const device = devices.find((item) => item.deviceCode === deviceCode)
  if (!device) return null

  return {
    type: 'alarm',
    deviceCode,
    location: location?.trim() || device.location,
    occurredAt: occurredAt || new Date().toISOString(),
    images: images ?? [],
    level
  }
}

websocketServer.on('connection', (client) => {
  console.log('告警客户端已连接')
  client.on('message', (data) => {
    if (data.toString() === 'HeartBeat') client.send('HeartBeat')
  })
  client.on('close', () => console.log('告警客户端已断开'))
})

app.post('/api/alarm', (request, response) => {
  const { deviceCode, location, occurredAt, images } = request.body ?? {}
  if (typeof deviceCode !== 'string' || !deviceCode.trim()) {
    return response.status(400).json({ message: 'deviceCode 为必填项' })
  }
  if (location !== undefined && (typeof location !== 'string' || !location.trim())) {
    return response.status(400).json({ message: 'location 必须是非空字符串' })
  }
  if (occurredAt !== undefined && (typeof occurredAt !== 'string' || !Number.isFinite(Date.parse(occurredAt)))) {
    return response.status(400).json({ message: 'occurredAt 必须是有效的日期时间' })
  }
  if (images !== undefined && (!Array.isArray(images) || !images.every((image) => typeof image === 'string' && image.trim()))) {
    return response.status(400).json({ message: 'images 必须是字符串数组' })
  }

  const alarm = createAlarm({ deviceCode, location, occurredAt, images })
  if (!alarm) return response.status(404).json({ message: '未找到对应的设备' })

  const recipients = broadcastAlarm(alarm)
  return response.json({ message: '告警已发送', recipients, alarm })
})

server.listen(port, host, () => {
  console.log(`设备告警 WebSocket：ws://${host}:${port}`)
  console.log(`手动发送接口：POST http://${host}:${port}/api/alarm`)
  console.log(`自动告警间隔：${alarmInterval > 0 ? `${alarmInterval}ms` : '已关闭'}`)
})

if (Number.isFinite(alarmInterval) && alarmInterval > 0) {
  const imagesArr = [
    'https://images.unsplash.com/photo-1653969096164-b46ea1ae36c0?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTF8fGFsYXJtfGVufDB8fDB8fHww',
    'https://images.unsplash.com/photo-1580741569354-08feedd159f9?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTV8fGFsYXJtfGVufDB8fDB8fHww',
    'https://images.unsplash.com/photo-1652698821982-62278b4bba1c?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8YWxhcm18ZW58MHx8MHx8fDA%3D',
    'https://images.unsplash.com/photo-1578986568309-707ef1017f69?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8YWxlcnR8ZW58MHx8MHx8fDA%3D',
    'https://plus.unsplash.com/premium_photo-1733317302666-82fb00a68109?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OXx8YWxlcnR8ZW58MHx8MHx8fDA%3D',
    'https://images.unsplash.com/photo-1605332222881-43a71bc989d1?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTJ8fGFsZXJ0fGVufDB8fDB8fHww',
  ]
  const interval = setInterval(() => {
    const device = devices[Math.floor(Math.random() * devices.length)]
    const images = imagesArr.slice(0, Math.floor(Math.random() * imagesArr.length))
    const levels = ['critical', 'warning', 'info']
    const level = levels[Math.floor(Math.random() * levels.length)]
    const alarm = createAlarm({ deviceCode: device.deviceCode, images: images, level: level })
    const recipients = broadcastAlarm(alarm)
    console.log(`自动发送告警：${device.name}（客户端 ${recipients} 个）`)
  }, alarmInterval)
  interval.unref()
}
