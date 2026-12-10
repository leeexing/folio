export const effectGroups = [
  ['参考原版', [['side', '侧向光波', '从左侧展开，关闭时沿原方向收回。']]],
  [
    '光学显影',
    [
      ['pulse', '中心辐射', '从中心点亮，两道同心光环向四周扩散。'],
      ['radar', '雷达扇扫', '扫描臂顺时针旋转，一周后显出完整卡面。'],
      ['iris', '六边虹膜', '旋转的六边光圈打开，边缘刻度随之退场。'],
      ['slit', '光缝启幕', '一条水平光丝先伸长，再向上下撑开。'],
      ['corners', '四角会聚', '四束圆弧从窗角推进，在中央合拢。'],
      ['scan', '全息打印', '扫描头逐行写入卡面，留下短暂的水平余辉。']
    ]
  ],
  [
    '数字信号',
    [
      ['matrix', '像素解码', '像素块按固定乱序点亮，再拼回连续画面。'],
      ['dust', '星尘凝聚', '散落光粒汇入网格，从中心拼出线路详情。'],
      ['signal', '信号切片', '错位的水平信号带左右交替滑入并锁定。']
    ]
  ],
  [
    '空间装配',
    [
      ['blinds', '机械百叶', '七片水平叶片依次翻面，合成完整窗体。'],
      ['gate', '双翼折门', '两侧半窗绕中轴旋开，关闭时向内折叠。'],
      ['panes', '四象组装', '四块面板从不同深度和方向飞入对接。'],
      ['fan', '扇骨展屏', '竖向屏片围绕下缘支点依次扇开。'],
      ['tilt', '悬浮翻牌', '整张卡片从倾斜的透视平面翻正落定。'],
      ['warp', '纵深跃迁', '透视线从灭点射出，窗体沿纵深向前推进。']
    ]
  ]
] as const

export type Preset = (typeof effectGroups)[number][1][number][0]
export type NuxModalEffect = Preset | 'shuffle'

export const modalPresets: Preset[] = effectGroups.flatMap(([, items]) => items.map(([id]) => id))

// 每个弹窗有自己的洗牌袋；同一轮不重复，跨轮也不连续使用同一效果。
export function createEffectPicker<T extends string>(presets: readonly T[], fallback: T) {
  let remaining: T[] = []
  let last: T | undefined
  return (effect: T | 'shuffle'): T => {
    if (effect !== 'shuffle') return (last = presets.includes(effect) ? effect : fallback)
    if (!remaining.length) {
      remaining = [...presets]
      for (let i = remaining.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[remaining[i], remaining[j]] = [remaining[j], remaining[i]]
      }
      const end = remaining.length - 1
      if (remaining[end] === last) [remaining[0], remaining[end]] = [remaining[end], remaining[0]]
    }
    return (last = remaining.pop()!)
  }
}
