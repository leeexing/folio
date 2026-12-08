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
    const initial = kind === 'close' ? openness : 0
    job?.cancel()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const time = reduced ? 0 : Math.max(0, Number.isFinite(duration) ? duration : 0)
    const state = kind === 'state' || kind === 'wave'
    const vertical = state || direction === 'top'
    const origin = state ? '50% 101%' : vertical ? '50% -2%' : '-3% 50%'
    const shape = vertical ? 'ellipse 100% 100%' : 'ellipse 100% 83%'
    optics.style.setProperty('--wave-effect-color', color)

    return new Promise(resolve => {
      let raf = 0
      let timer = 0
      let done = false
      const start = performance.now()
      const finish = (completed: boolean) => {
        if (done) return
        done = true
        cancelAnimationFrame(raf)
        window.clearTimeout(timer)
        panel.style.maskImage = completed && kind === 'close' ? 'linear-gradient(transparent,transparent)' : ''
        panel.style.webkitMaskImage = panel.style.maskImage
        surface.style.filter = ''
        optics.style.background = ''
        optics.style.boxShadow = ''
        optics.style.removeProperty('--wave-effect-color')
        previous?.remove()
        job = undefined
        resolve(completed)
      }
      job = { cancel: () => finish(false) }

      function draw(now: number) {
        if (done) return
        const t = time ? Math.min(1, (now - start) / time) : 1
        const p = kind === 'close' ? initial * (1 - t * t) : 1 - Math.pow(1 - t, 2.25)
        openness = state ? 1 : p
        const radius = p * (vertical ? 132 : 148)
        const lo = Math.max(0, radius - 10)
        const hi = radius + 6
        if (!state) {
          panel.style.maskImage = `radial-gradient(${shape} at ${origin}, #000 ${lo}%, transparent ${hi}%)`
          panel.style.webkitMaskImage = panel.style.maskImage
        } else if (previous) {
          previous.style.maskImage = `radial-gradient(${shape} at ${origin}, transparent ${lo}%, #000 ${hi}%)`
          previous.style.webkitMaskImage = previous.style.maskImage
        }
        const tint = (alpha: number) => `color-mix(in srgb, var(--wave-effect-color) ${alpha * 100}%, transparent)`
        const closing = kind === 'close'
        // 收回时把高亮放在遮罩实心区域，避免亮带和遮罩同时衰减而显得像直接消失。
        const trail = closing ? 38 : 32
        const shoulder = closing ? 25 : 22
        const crest = closing ? 12 : 7
        const glowFade = closing ? 1 - t * t : 1 - t
        optics.style.background = `radial-gradient(${shape} at ${origin}, transparent ${Math.max(0, radius - trail)}%, ${tint(closing ? .16 : .09)} ${Math.max(0, radius - shoulder)}%, ${tint(closing ? .8 : .56)} ${Math.max(0, radius - crest)}%, ${tint(closing ? .24 : .17)} ${radius}%, transparent ${hi}%)`
        optics.style.boxShadow = `inset 0 0 ${6 + 11 * (1 - p)}px ${tint(.48 * glowFade)}, inset 0 0 0 1px ${tint(.65 * glowFade)}`
        surface.style.filter = `blur(${((state ? 2.6 : 5.5) * (1 - p)).toFixed(2)}px)`
        if (t < 1) raf = requestAnimationFrame(draw)
        else finish(true)
      }

      // 切后台后 rAF 可能暂停，保留超时兜底以确保关闭和清理完成。
      timer = window.setTimeout(() => draw(start + time + 1), time + 40)
      draw(start)
    })
  }

  return {
    play,
    cancel() { job?.cancel() }
  }
}
