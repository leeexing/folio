export interface WaveOptions {
  color?: string
  duration?: number
  enabled?: boolean
}

export interface WaveModalInstance {
  wave: (options?: WaveOptions) => Promise<boolean>
  transition: (update: () => void | Promise<void>, options?: WaveOptions) => Promise<boolean>
  close: () => void
}

type WaveKind = 'open' | 'close' | 'state' | 'wave'

// detailSlot 的 optics()：柔边遮罩与亮带共用半径，状态切换从底部擦除旧内容。
function drawGlassFrame(
  panel: HTMLElement, surface: HTMLElement, optics: HTMLElement, previous: HTMLElement | undefined,
  state: boolean, vertical: boolean, progress: number, time: number
) {
  const origin = state ? '50% 101%' : vertical ? '50% -2%' : '-3% 50%'
  const ellipse = state || vertical ? 'ellipse 100% 100%' : 'ellipse 100% 83%'
  const gradient = `radial-gradient(${ellipse} at ${origin},`
  const radius = progress * (state || vertical ? 132 : 148)
  const stop = (offset: number) => `${Math.max(0, radius + offset)}%`
  const tint = (alpha: number) => `color-mix(in srgb, var(--wave-effect-color) ${alpha * 100}%, transparent)`
  const masked = state ? previous : panel
  if (masked) {
    masked.style.maskImage = state
      ? `${gradient} transparent ${stop(-10)}, black ${stop(6)})`
      : `${gradient} black ${stop(-10)}, transparent ${stop(6)})`
    masked.style.webkitMaskImage = masked.style.maskImage
  }
  optics.style.background = `${gradient} transparent ${stop(-32)}, ${tint(.09)} ${stop(-22)}, ${tint(.56)} ${stop(-7)}, ${tint(.17)} ${stop(0)}, transparent ${stop(6)})`
  optics.style.boxShadow = `inset 0 0 ${6 + 11 * (1 - progress)}px ${tint(.48 * (1 - time))}, inset 0 0 0 1px ${tint(.65 * (1 - time))}`
  surface.style.filter = `blur(${((state ? 2.6 : 5.5) * (1 - progress)).toFixed(2)}px)`
}

// 多个弹窗共用计数，避免关闭其中一个时提前恢复页面滚动。
let scrollLocks = 0
let bodyOverflow = ''

export function lockModalScroll() {
  if (scrollLocks++ === 0) {
    bodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
  }
  let released = false
  return () => {
    if (released) return
    released = true
    if (--scrollLocks === 0) document.body.style.overflow = bodyOverflow
  }
}

export function createWaveAnimator(panel: HTMLElement, surface: HTMLElement, optics: HTMLElement) {
  let job: { cancel: () => void } | undefined
  let openness = 1

  function play(
    kind: WaveKind,
    duration: number,
    direction: 'left' | 'top',
    color: string,
    previous?: HTMLElement
  ): Promise<boolean> {
    job?.cancel()
    const initial = kind === 'close' ? openness : 0
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const time = reduced ? 0 : Math.max(0, Number.isFinite(duration) ? duration : 0)
    const state = kind === 'state' || kind === 'wave'
    const vertical = direction === 'top'
    optics.style.setProperty('--wave-effect-color', color)

    return new Promise(resolve => {
      let raf = 0
      let timer = 0
      let start: number | undefined
      let done = false

      function finish(completed: boolean) {
        if (done) return
        done = true
        if (completed) openness = kind === 'close' ? 0 : 1
        cancelAnimationFrame(raf)
        window.clearTimeout(timer)
        panel.style.maskImage = completed && kind === 'close' ? 'linear-gradient(transparent,transparent)' : ''
        panel.style.webkitMaskImage = panel.style.maskImage
        surface.style.filter = ''
        surface.style.willChange = ''
        optics.style.background = ''
        optics.style.boxShadow = ''
        optics.style.removeProperty('--wave-effect-color')
        previous?.remove()
        job = undefined
        resolve(completed)
      }

      job = { cancel: () => finish(false) }
      surface.style.willChange = 'filter'

      function paint(t: number) {
        if (done) return
        const progress = kind === 'close' ? initial * (1 - t * t) : 1 - (1 - t) ** 2.25
        openness = state ? 1 : progress
        drawGlassFrame(panel, surface, optics, previous, state, vertical, progress, t)
        if (t === 1) finish(true)
      }

      function draw(now: number) {
        if (done) return
        if (start === undefined) {
          // 先准备遮罩与内容层，从首个渲染帧计时，避免挂载开销挤占动画。
          start = now
          window.clearTimeout(timer)
          timer = window.setTimeout(() => paint(1), time + 40)
        }
        paint(Math.max(0, Math.min(1, (now - start) / time)))
        if (!done) raf = requestAnimationFrame(draw)
      }

      if (time === 0) {
        paint(1)
        return
      }
      paint(0)
      // 后台页面可能暂停 rAF，首帧前也保留兜底清理。
      timer = window.setTimeout(() => paint(1), time + 100)
      raf = requestAnimationFrame(draw)
    })
  }

  return {
    play,
    cancel(options: { reveal?: boolean } = {}) {
      job?.cancel()
      if (options.reveal) openness = 1
    }
  }
}
