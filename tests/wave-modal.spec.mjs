import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import test from 'node:test'
import ts from 'typescript'

const source = ts.transpileModule(
  readFileSync(new URL('../src/components/waveModal.ts', import.meta.url), 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }
).outputText

function setup(reduced = false) {
  let clock = 0
  let id = 0
  const frames = new Map()
  const timers = new Map()
  const exports = {}
  const body = { style: { overflow: 'auto' } }
  const context = {
    exports,
    document: { body },
    performance: { now: () => clock },
    requestAnimationFrame: cb => { frames.set(++id, cb); return id },
    cancelAnimationFrame: key => frames.delete(key),
    window: {
      matchMedia: () => ({ matches: reduced }),
      setTimeout: cb => { timers.set(++id, cb); return id },
      clearTimeout: key => timers.delete(key)
    }
  }
  vm.runInNewContext(source, context)
  const element = () => ({
    style: { setProperty(name, value) { this[name] = value }, removeProperty(name) { delete this[name] } },
    removed: false,
    remove() { this.removed = true }
  })
  const panel = element(), surface = element(), optics = element(), previous = element()
  return {
    ...exports, panel, surface, optics, previous, frames, timers, body,
    animator: exports.createWaveAnimator(panel, surface, optics),
    frame(at) {
      clock = at
      const callbacks = [...frames.values()]
      frames.clear()
      callbacks.forEach(cb => cb(clock))
    },
    timeout() { [...timers.values()].forEach(cb => cb()) }
  }
}

test('打开与关闭使用左侧遮罩，并清理逐帧资源', async () => {
  const s = setup()
  const opening = s.animator.play('open', 450, 'left', '#7ec4fb')
  s.frame(200)
  assert.match(s.panel.style.maskImage, /at -3% 50%/)
  assert.match(s.optics.style.background, /radial-gradient/)
  assert.match(s.surface.style.filter, /blur/)
  s.frame(450)
  assert.equal(await opening, true)
  assert.equal(s.panel.style.maskImage, '')
  const closing = s.animator.play('close', 235, 'left', '#ec5987')
  s.frame(685)
  assert.equal(await closing, true)
  assert.equal(s.panel.style.maskImage, 'linear-gradient(transparent,transparent)')
  assert.equal(s.optics.style.background, '')
  assert.equal(s.surface.style.filter, '')
  assert.equal(s.frames.size + s.timers.size, 0)
})

test('状态切换反向擦除旧内容，独立颜色仅作用于光效层', async () => {
  const s = setup()
  const result = s.animator.play('state', 415, 'left', '#a78bfa', s.previous)
  s.frame(180)
  assert.match(s.previous.style.maskImage, /at 50% 101%, transparent/)
  assert.equal(s.optics.style['--wave-effect-color'], '#a78bfa')
  assert.equal(s.panel.style['--wave-effect-color'], undefined)
  s.frame(415)
  assert.equal(await result, true)
  assert.equal(s.previous.removed, true)
  assert.equal(s.optics.style['--wave-effect-color'], undefined)
})

test('新动画打断旧动画，旧 Promise 正常结束且副本被清理', async () => {
  const s = setup()
  const state = s.animator.play('state', 415, 'left', '#7ec4fb', s.previous)
  s.frame(100)
  const close = s.animator.play('close', 235, 'left', '#ec5987')
  assert.equal(await state, false)
  assert.equal(s.previous.removed, true)
  s.frame(335)
  assert.equal(await close, true)
  assert.equal(s.frames.size + s.timers.size, 0)
})

test('后台超时兜底完成关闭；主动取消清理光效及副本', async () => {
  const s = setup()
  const close = s.animator.play('close', 235, 'top', '#7ec4fb')
  assert.match(s.panel.style.maskImage, /at 50% -2%/)
  s.timeout()
  assert.equal(await close, true)
  const state = s.animator.play('state', 415, 'left', '#7ec4fb', s.previous)
  s.animator.cancel()
  assert.equal(await state, false)
  assert.equal(s.previous.removed, true)
  assert.equal(s.frames.size + s.timers.size, 0)
})

test('减少动态效果时立即完成，无残留帧或计时器', async () => {
  const s = setup(true)
  assert.equal(await s.animator.play('open', 450, 'left', '#7ec4fb'), true)
  assert.equal(await s.animator.play('state', 415, 'left', '#ec5987', s.previous), true)
  assert.equal(s.previous.removed, true)
  assert.equal(s.frames.size + s.timers.size, 0)
})

test('多弹窗滚动锁支持乱序释放和重复清理', () => {
  const s = setup()
  const releaseFirst = s.lockModalScroll()
  const releaseSecond = s.lockModalScroll()
  assert.equal(s.body.style.overflow, 'hidden')
  releaseFirst()
  releaseFirst()
  assert.equal(s.body.style.overflow, 'hidden')
  releaseSecond()
  assert.equal(s.body.style.overflow, 'auto')
})
