// server.js
// const WebSocket = require('ws');
import { WebSocketServer } from 'ws'
// const wss = new WebSocketServer ({ port: 8080 });

// console.log('WebSocket 服务已启动：ws://localhost:8080');
// let wsClient = null;

// 监听客户端连接
// wss.on('connection', (ws) => {
//   console.log('新客户端连接 ✨');

//   // 接收客户端消息
//   ws.on('message', (data) => {
//     const msg = JSON.parse(data.toString());
//     console.log('收到客户端消息：', msg);

//     // 心跳响应
//     if (msg.type === 'ping') {
//       ws.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
//     } else {
//       // 广播消息给所有客户端（模拟聊天）
//       wss.clients.forEach((client) => {
//         if (client.readyState === WebSocket.OPEN) {
//           client.send(JSON.stringify({
//             type: 'chat',
//             content: `服务端转发：${msg.content}`,
//             timestamp: Date.now()
//           }));
//         }
//       });
//     }
//   });

//   // 客户端断开连接
//   ws.on('close', () => {
//     console.log('客户端断开连接 ❌');
//   });

//   // 发送欢迎消息
//   ws.send(JSON.stringify({
//     type: 'welcome',
//     content: '欢迎连接 WebSocket 服务！'
//   }));
// });

// http

// 1. 导入依赖
// const express = require('express');
// const cors = require('cors');
import express from 'express'
import cors from 'cors'

// 2. 创建 Express 实例
const app = express();
// 端口号（可自定义，如 3000/8080）
const PORT = 3000;

// 3. 配置中间件
app.use(cors()); // 允许跨域请求
app.use(express.json()); // 解析 JSON 格式的请求体（POST/PUT 接口必备）
app.use(express.urlencoded({ extended: true })); // 解析表单格式的请求体

// 4. 编写接口（路由）
// 示例 1：GET 接口 - 简单返回字符串
app.get('/api/hello', (req, res) => {
  // req：请求对象（包含请求参数、头信息等）
  // res：响应对象（用于返回数据给客户端）
  // res.send('Hello Node.js 接口！');
  const { id, name } = req.query
  const list = [
    '安检机',
    '安检门1',
    '安检门2',
    '液探',
    '炸探',
  ]
  const deviceName = list[Number(id)]
  wss.clients.forEach((ws) => {
    let data = {
      type: 'alarm',
      deviceName
    }
    ws.send(JSON.stringify(data));
  });
  res.json({ message: 'Hello Node.js 接口！' });
});

// 示例 2：GET 接口 - 带查询参数，返回 JSON 数据
app.get('/api/user', (req, res) => {
  // 获取前端传入的查询参数（如 /api/user?id=123&name=张三）
  const { id, name } = req.query;

  // 返回 JSON 格式响应（接口推荐返回 JSON）
  res.json({
    code: 200, // 自定义状态码（业务层面）
    message: '获取用户信息成功',
    data: { id, name, age: 20 } // 业务数据
  });
});

// 示例 2：GET 接口 - 带查询参数，返回 JSON 数据
app.get('/api/user/:id', (req, res) => {
  // 获取前端传入的查询参数（如 /api/user?id=123&name=张三）
  const { id } = req.params;
  console.log("🚀 ~ id:", id)

  // 返回 JSON 格式响应（接口推荐返回 JSON）
  res.json({
    id, name: '张三', email: '20@example.com'
  });
});

// 示例 3：POST 接口 - 接收 JSON 数据，处理后返回
app.post('/api/submit', (req, res) => {
  // 获取前端通过请求体传入的 JSON 数据（需依赖 express.json() 中间件）
  const { content, timestamp } = req.body;
  console.log("🚀 ~ content:", req.body)

  // 模拟业务处理（如存数据、校验等）
  // if (!content) {
  //   return res.json({ code: 400, message: '内容不能为空' });
  // }

  wss.clients.forEach((ws) => {
    ws.send(JSON.stringify(req.body));
  });

  // 返回成功响应
  res.json({
    code: 200,
    message: '提交成功',
    data: {
      ...req.body,
      id: Date.now()
    } // 模拟生成唯一 ID
  });
});

// 5. 启动服务
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ 后台服务已启动，访问地址：http://localhost:${PORT}`);
  console.log(`📌 测试接口示例：`);
  console.log(`   GET: http://localhost:${PORT}/api/hello`);
  console.log(`   GET: http://localhost:${PORT}/api/user?id=123&name=张三`);
  console.log(`   POST: http://localhost:${PORT}/api/submit`);
});