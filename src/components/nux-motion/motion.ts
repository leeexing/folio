import type { Preset } from './effects'
import { createStage } from './stage'

type Phase = 'open' | 'close' | 'state'

function opticalStage(panel: HTMLElement, surface: HTMLElement, light: HTMLElement, top: boolean, previous?: HTMLElement) {
  const gradient = previous
    ? 'radial-gradient(ellipse 100% 100% at 50% 101%,'
    : top ? 'radial-gradient(ellipse 100% 100% at 50% -2%,' : 'radial-gradient(ellipse 100% 83% at -3% 50%,'
  const tone = (alpha: number) => `color-mix(in srgb, currentColor ${alpha * 100}%, transparent)`
  return {
    draw(p: number, t: number) {
      const r = p * (previous || top ? 132 : 148)
      const stop = (delta: number) => Math.max(0, r + delta) + '%'
      if (previous) previous.style.maskImage = `${gradient} transparent ${stop(-10)}, black ${stop(6)})`
      else panel.style.maskImage = `${gradient} black ${stop(-10)}, transparent ${stop(6)})`
      light.style.background = `${gradient} transparent ${stop(-32)}, ${tone(0.09)} ${stop(-22)}, ${tone(0.56)} ${stop(
        -7
      )}, ${tone(0.17)} ${stop(0)}, transparent ${stop(6)})`
      light.style.boxShadow = `inset 0 0 ${6 + 11 * (1 - p)}px ${tone(0.48 * (1 - t))}, inset 0 0 0 1px ${tone(
        0.65 * (1 - t)
      )}`
      surface.style.filter = `blur(${(previous ? 2.6 : 5.5) * (1 - p)}px)`
    },
    remove() {
      panel.style.maskImage = ''
      light.style.background = ''
      light.style.boxShadow = ''
      surface.style.filter = ''
    }
  }
}

export function createMotion() {
  let cancel: (() => void) | undefined
  let openness = 0

  function stop() {
    cancel?.()
  }

  function play(
    panel: HTMLElement,
    surface: HTMLElement,
    light: HTMLElement,
    effect: Preset | 'top',
    phase: Phase,
    duration: number,
    previous?: HTMLElement
  ) {
    stop()
    const closing = phase === 'close'
    const state = phase === 'state'
    const from = state ? 0 : openness
    const to = closing ? 0 : 1
    const optical = effect === 'side' || effect === 'top' || state
    const ms = duration * (optical ? 1 : Math.abs(to - from))
    if (
      !Number.isFinite(ms) ||
      ms <= 0 ||
      from === to ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      openness = to
      return Promise.resolve(true)
    }
    const stage = optical ? opticalStage(panel, surface, light, effect === 'top', previous) : createStage(panel, effect, light)
    const start = performance.now()
    return new Promise<boolean>((resolve) => {
      let frame = 0
      let timer = 0
      function finish(completed: boolean) {
        cancelAnimationFrame(frame)
        clearTimeout(timer)
        stage.remove()
        if (completed) openness = to
        cancel = undefined
        resolve(completed)
      }
      function draw(now: number) {
        const t = Math.max(0, Math.min(1, (now - start) / ms))
        const eased = optical ? (closing ? t * t : 1 - (1 - t) ** 2.25) : t
        const progress = from + (to - from) * eased
        openness = state ? 1 : progress
        stage.draw(progress, t)
        if (t < 1) frame = requestAnimationFrame(draw)
        else finish(true)
      }
      cancel = () => finish(false)
      timer = window.setTimeout(() => finish(true), ms + 70)
      draw(start)
    })
  }

  function reset() {
    stop()
    openness = 0
  }
  return { play, stop, reset }
}
