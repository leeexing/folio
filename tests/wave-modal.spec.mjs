import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import test from 'node:test'
import ts from 'typescript'
import { parse } from 'vue/compiler-sfc'

const componentPath = new URL('../src/components/WaveModal.vue', import.meta.url)
const { descriptor, errors } = parse(readFileSync(componentPath, 'utf8'), { filename: 'WaveModal.vue' })
assert.deepEqual(errors, [])
assert.ok(descriptor.script, 'WaveModal 的模块脚本未找到')

const source = ts.transpileModule(
  descriptor.script.content + '\nexport { createWaveAnimator, lockModalScroll }\n',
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

test('detailSlot 柔边展开、内容复焦和单层亮带，关闭半程与原版一致', async () => {
  const s = setup()
  const open = s.animator.play('open', 450, 'left', '#7ec4fb')
  assert.equal(s.surface.style.filter, 'blur(5.50px)')
  s.frame(0)
  s.frame(225)
  assert.match(s.panel.style.maskImage, /ellipse 100% 83% at -3% 50%/)
  assert.match(s.optics.style.background, /radial-gradient/)
  assert.match(s.optics.style.boxShadow, /inset/)
  s.frame(450)
  assert.equal(await open, true)
  assert.equal(s.panel.style.maskImage, '')
  const close = s.animator.play('close', 320, 'left', '#7ec4fb')
  s.frame(450)
  s.frame(610)
  assert.equal(s.panel.style.maskImage, 'radial-gradient(ellipse 100% 83% at -3% 50%, black 101%, transparent 117%)')
  assert.equal(s.surface.style.filter, 'blur(1.38px)')
  s.frame(770)
  assert.equal(await close, true)
  assert.equal(s.panel.style.maskImage, 'linear-gradient(transparent,transparent)')
  assert.equal(s.surface.style.filter, '')
  assert.equal(s.optics.style.background, '')
  assert.equal(s.frames.size + s.timers.size, 0)
})

test('挂载等待不挤占动画时长，从首个渲染帧开始计时', async () => {
  const s = setup()
  const open = s.animator.play('open', 450, 'left', '#7ec4fb')
  s.frame(150)
  assert.equal(s.surface.style.filter, 'blur(5.50px)')
  s.frame(375)
  const blur = Number(s.surface.style.filter.match(/[\d.]+/)[0])
  assert.ok(blur > 0 && blur < 5.5)
  s.frame(600)
  assert.equal(await open, true)
  assert.equal(s.surface.style.willChange, '')
})

test('打开过程中关闭，从当前柔边半径接续，清理旧任务', async () => {
  const s = setup()
  const open = s.animator.play('open', 450, 'left', '#7ec4fb')
  s.frame(0)
  s.frame(225)
  const mask = s.panel.style.maskImage
  const close = s.animator.play('close', 320, 'left', '#7ec4fb')
  assert.equal(await open, false)
  assert.equal(s.panel.style.maskImage, mask)
  s.frame(225)
  s.frame(545)
  assert.equal(await close, true)
  assert.equal(s.frames.size + s.timers.size, 0)
})

test('状态更新从底部反扫旧内容，独立颜色仅作用于光效层', async () => {
  const s = setup()
  const state = s.animator.play('state', 415, 'left', '#a78bfa', s.previous)
  s.frame(0)
  s.frame(180)
  assert.match(s.previous.style.maskImage, /ellipse 100% 100% at 50% 101%, transparent/)
  assert.equal(s.optics.style['--wave-effect-color'], '#a78bfa')
  assert.equal(s.panel.style['--wave-effect-color'], undefined)
  s.frame(415)
  assert.equal(await state, true)
  assert.equal(s.previous.removed, true)
})

test('显露完整内容后关闭使用完整半径', async () => {
  const s = setup()
  const open = s.animator.play('open', 450, 'left', '#7ec4fb')
  s.frame(0)
  s.frame(225)
  s.animator.cancel({ reveal: true })
  assert.equal(await open, false)
  const close = s.animator.play('close', 320, 'left', '#7ec4fb')
  assert.equal(s.panel.style.maskImage, 'radial-gradient(ellipse 100% 83% at -3% 50%, black 138%, transparent 154%)')
  s.timeout()
  assert.equal(await close, true)
})

test('后台首帧前后均能兜底完成，取消时清除副本和视觉资源', async () => {
  const s = setup()
  const close = s.animator.play('close', 320, 'top', '#7ec4fb')
  assert.match(s.panel.style.maskImage, /at 50% -2%/)
  s.timeout()
  assert.equal(await close, true)
  const state = s.animator.play('state', 415, 'left', '#7ec4fb', s.previous)
  s.frame(0)
  s.animator.cancel()
  assert.equal(await state, false)
  assert.equal(s.previous.removed, true)
  assert.equal(s.surface.style.willChange, '')
  assert.equal(s.frames.size + s.timers.size, 0)
})

test('减少动态效果时立即完成', async () => {
  const s = setup(true)
  assert.equal(await s.animator.play('open', 450, 'left', '#7ec4fb'), true)
  assert.equal(await s.animator.play('state', 415, 'left', '#7ec4fb', s.previous), true)
  assert.equal(s.previous.removed, true)
  assert.equal(s.frames.size + s.timers.size, 0)
})

test('多个弹窗滚动锁支持乱序释放和重复清理', () => {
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
