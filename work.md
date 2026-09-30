# WebSocket 设备告警联动

## Summary

让 `Xiangwang.vue` 通过环境变量配置的 WebSocket 接收告警。收到告警后匹配 3D 摄像机、停止巡视、切换第一视角、标红设备并展示告警弹窗；用户关闭弹窗时恢复该设备原色，并自动处理下一条待处理告警。

## Device Mapping

在 `src/views/3d/data.js` 的每个摄像机配置增加 `alarmDeviceCode`：

| 摄像机 | deviceCode |
|---|---|
| CAM-01 | `C13BE1A94C29CBFA` |
| CAM-02 | `AA90DD71F8B063A4` |
| CAM-03 | `0DC26B837DCEFA85` |
| CAM-04 | `BDC4E99AEA59A502` |
| CAM-05 | `5A72C2ABB66625C8` |
| CAM-06 | `2C104D61EBFFA674` |
| CAM-07 | `24C4635AF163151C` |
| CAM-08 | `1958B2DFDA006904` |

## WebSocket and Alert Flow

- 使用现有 `useWebsocket`，在组件挂载时以 `import.meta.env.VITE_3D_ALARM_WS_URL` 建立连接；卸载时调用 `disConnect()`。
- 在 `.env.example` 提供 `VITE_3D_ALARM_WS_URL=ws://localhost:8080` 示例，并在 `src/env.d.ts` 补充环境变量类型。
- 后台统一推送：

  ```json
  {
    "type": "alarm",
    "deviceCode": "C13BE1A94C29CBFA",
    "location": "西侧设备区入口",
    "occurredAt": "2026-09-28T10:30:00+08:00",
    "images": ["https://.../alarm-1.jpg"]
  }
  ```

- 前端忽略心跳、非 `alarm` 消息、字段不完整消息和无法匹配 `deviceCode` 的消息。
- 告警管理器维护“当前告警 + 待处理队列”：
  - 新设备告警：立即标红；若无当前弹窗则成为当前告警，否则进入队列。
  - 同设备重复告警：合并为已有告警，更新位置、时间和图片，保留原队列顺序。
  - 当前告警激活时：停止巡视、切换到该摄像机第一视角、展示弹窗。
  - 关闭当前弹窗：恢复该摄像机原色；若队列非空，依次激活下一条。
  - 队列为空时关闭弹窗，不改变用户当前视角。
- 现有红色设备点击逻辑改为通过同一告警管理器处理，避免手工点击与 WebSocket 队列产生重复弹窗或错误复色。

## Alert UI

- 扩展弹窗状态为：设备编号、名称、楼层、`location`、`occurredAt`、`images`。
- 有图片 URL 时显示首张大图，并展示其余图片缩略图；无图片时回退显示现有 `AlertImage` SVG。
- 时间按本地中文格式显示；保留“我已知悉”、关闭按钮和遮罩关闭交互。

## Test Plan

- 模拟单条有效 WebSocket 告警：确认设备标红、巡视停止、相机聚焦、弹窗显示位置/时间/图片。
- 模拟多个不同设备告警：确认红色状态均保留，关闭当前弹窗后按到达顺序切换下一个。
- 模拟同设备重复告警：确认只保留一条队列项，并更新为最新内容。
- 模拟无匹配编码、格式错误、心跳消息：确认不改变场景或弹窗。
- 验证关闭最后一条告警后设备恢复原色，且全局概览、巡检、标签筛选、火车动画不受影响。
- 执行 `git diff --check`；保留并说明既有 ESLint 风格问题。

## Assumptions

- 后端采用约定的 `alarm` 消息结构，`occurredAt` 为 ISO 8601 时间，`images` 为可直接访问的 URL 数组。
- 未匹配设备编码的告警仅记录开发日志，不展示前端错误弹窗。
- 不修改本地 `server/ws.js` 示例服务；生产后端负责提供实际 WebSocket 服务。
