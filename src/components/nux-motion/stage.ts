import type { Preset } from './effects'
import { visualCopy } from './snapshot'

// Port of detailSlot's PopupMotion renderer in docs/tuopu.html.
const clamp = (v: number) => Math.max(0, Math.min(1, v))
const smooth = (v: number) => {
  v = clamp(v)
  return v * v * (3 - 2 * v)
}
const TAU = 2 * Math.PI,
  pad = 42
let serial = 0
const hash = (n: number) => {
  const x = Math.sin(n * 78.233 + 4.17) * 43758.5453
  return x - Math.floor(x)
}
const px = (n: number) => n.toFixed(2) + 'px'

export function createStage(el: HTMLElement, id: Exclude<Preset, 'side'>, optics: HTMLElement) {
  const w = el.offsetWidth,
    h = el.offsetHeight,
    cx = w / 2,
    cy = h / 2,
    r = Math.hypot(cx, cy)
  const tone = getComputedStyle(optics).color
  const color = (a: number) => `color-mix(in srgb, ${tone} ${clamp(a) * 100}%, transparent)`
  const stage = document.createElement('div')
  stage.className = 'nux-motion-stage'
  stage.inert = true
  stage.setAttribute('aria-hidden', 'true')
  const canvas = document.createElement('canvas')
  canvas.className = 'nux-motion-screen'
  const d = Math.min(2, devicePixelRatio || 1)
  canvas.width = Math.ceil((w + pad * 2) * d)
  canvas.height = Math.ceil((h + pad * 2) * d)
  stage.append(canvas)
  el.after(stage)
  const context = canvas.getContext('2d')
  if (!context) return { draw() {}, remove: () => stage.remove() }
  const ctx = context
  ctx.setTransform(d, 0, 0, d, pad * d, pad * d)
  const stroke = (points: number[][], a: number, width = 1, loop = false) => {
    ctx.strokeStyle = color(a)
    ctx.lineWidth = width
    ctx.beginPath()
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    if (loop) ctx.closePath()
    ctx.stroke()
  }
  const arc = (x: number, y: number, rr: number, a: number, start = 0, end = TAU, width = 1) => {
    ctx.beginPath()
    ctx.arc(x, y, Math.max(0, rr), start, end)
    ctx.strokeStyle = color(a)
    ctx.lineWidth = width
    ctx.stroke()
  }
  const point = (x: number, y: number, a: number, size = 2) => {
    ctx.fillStyle = color(a)
    ctx.fillRect(x - size / 2, y - size / 2, size, size)
  }
  const ringMask = (at: string, rr: number) =>
    'radial-gradient(circle at ' + at + ', #000 ' + px(Math.max(0, rr - 4)) + ', transparent ' + px(rr + 1) + ')'
  const parts: { tile: HTMLElement; i: number; j: number }[] = []
  const cells: {
    rect: SVGRectElement
    x: number
    y: number
    ww: number
    hh: number
    delay: number
    k: number
    dx: number
    dy: number
  }[] = []
  const pieceMode = ['signal', 'blinds', 'gate', 'panes', 'fan'].includes(id)
  if (pieceMode) {
    const layer = document.createElement('div')
    layer.className = 'nux-motion-parts'
    stage.prepend(layer)
    const scrollTop = el.querySelector('[data-nux-scroll]')?.scrollTop ?? 0
    const cols = id === 'fan' ? 6 : id === 'gate' || id === 'panes' ? 2 : 1,
      rows = id === 'signal' ? 9 : id === 'blinds' ? 7 : id === 'panes' ? 2 : 1
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const x = Math.round((w * i) / cols),
          y = Math.round((h * j) / rows),
          tile = document.createElement('div')
        tile.className = 'nux-motion-piece'
        Object.assign(tile.style, {
          left: px(x),
          top: px(y),
          width: px(Math.round((w * (i + 1)) / cols) - x),
          height: px(Math.round((h * (j + 1)) / rows) - y)
        })
        const face = visualCopy(el)
        face.removeAttribute('style')
        face.removeAttribute('tabindex')
        Object.assign(face.style, {
          left: px(-x),
          top: px(-y),
          width: px(w),
          height: px(h),
          boxShadow: 'inset 0 0 0 1px var(--nux-piece-border, #65809b4a)'
        })
        tile.append(face)
        layer.append(tile)
        const body = face.querySelector('[data-nux-scroll]')
        if (body) body.scrollTop = scrollTop
        parts.push({ tile, i, j })
      }
    el.style.opacity = '0'
  }
  if (id === 'matrix' || id === 'dust') {
    const ns = 'http://www.w3.org/2000/svg',
      svg = document.createElementNS(ns, 'svg'),
      clip = document.createElementNS(ns, 'clipPath')
    svg.setAttribute('width', '0')
    svg.setAttribute('height', '0')
    svg.style.position = 'absolute'
    clip.id = 'nux-motion-' + ++serial
    svg.append(clip)
    stage.prepend(svg)
    el.style.clipPath = 'url(#' + clip.id + ')'
    const nx = 10,
      ny = Math.max(1, Math.min(100, Math.round(h / (w / nx))))
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i,
          x = (i * w) / nx,
          y = (j * h) / ny,
          rect = document.createElementNS(ns, 'rect')
        const dx = x + w / nx / 2 - cx,
          dy = y + h / ny / 2 - cy,
          delay = id === 'matrix' ? hash(k) * 0.72 : (Math.hypot(dx, dy) / r) * 0.65 + hash(k) * 0.09
        clip.append(rect)
        cells.push({ rect, x, y, ww: w / nx, hh: h / ny, delay, k, dx, dy })
      }
  }
  function draw(p: number) {
    ctx.clearRect(-pad, -pad, w + 2 * pad, h + 2 * pad)
    const ease = smooth(p),
      life = Math.sin(Math.PI * p),
      radius = ease * (r + 8)
    ctx.shadowColor = color(0.84)
    ctx.shadowBlur = 6
    if (id === 'pulse') {
      el.style.maskImage = ringMask('center', radius)
      arc(cx, cy, radius, life * 0.95, 0, TAU, 2)
      arc(cx, cy, radius * 0.81, life * 0.55)
      for (let i = 0; i < 24; i++) {
        const a = (i * TAU) / 24
        stroke(
          [1, 1.035].map((k) => [cx + k * radius * Math.cos(a), cy + k * radius * Math.sin(a)]),
          life * 0.75
        )
      }
    } else if (id === 'radar') {
      const angle = 360 * ease
      el.style.maskImage = 'conic-gradient(#000 0deg ' + angle + 'deg,transparent ' + angle + 'deg 360deg)'
      const a = (angle * Math.PI) / 180 - Math.PI / 2
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 0, w, h)
      ctx.clip()
      for (let i = 0; i < 10; i++) {
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.arc(cx, cy, r, a - (i + 1) * 0.022, a - i * 0.022)
        ctx.fillStyle = color(life * (1 - i / 10) * 0.34)
        ctx.fill()
      }
      stroke(
        [
          [cx, cy],
          [cx + r * Math.cos(a), cy + r * Math.sin(a)]
        ],
        life,
        2
      )
      ;[0.28, 0.56, 0.84].forEach((k) => arc(cx, cy, r * k, life * 0.3, -Math.PI / 2, a))
      ctx.restore()
    } else if (id === 'iris') {
      const rr = (ease * (r + 6)) / Math.cos(Math.PI / 6),
        a = (1 - ease) * 1.25
      const hex = (k: number) =>
        Array.from({ length: 6 }, (_, i) => [
          cx + rr * k * Math.cos(a + (i * TAU) / 6),
          cy + rr * k * Math.sin(a + (i * TAU) / 6)
        ])
      el.style.clipPath =
        'polygon(' +
        hex(1)
          .map((v) => v.map(px).join(' '))
          .join(',') +
        ')'
      stroke(hex(1), life, 2, true)
      stroke(hex(1.09), life * 0.55, 1, true)
      hex(1.09).forEach(([x, y]) => point(x, y, life, 3))
    } else if (id === 'slit') {
      const halfW = cx * smooth(p / 0.38),
        halfH = cy * smooth((p - 0.22) / 0.78)
      el.style.clipPath = 'inset(' + px(cy - halfH) + ' ' + px(cx - halfW) + ' round 8px)'
      for (const sign of [-1, 1]) {
        const y = cy + sign * halfH
        stroke(
          [
            [cx - halfW, y],
            [cx + halfW, y]
          ],
          life,
          1.6
        )
        point(cx + sign * halfW, y, life, 4)
      }
    } else if (id === 'corners') {
      const corners = [
        [0, 0],
        [w, 0],
        [0, h],
        [w, h]
      ]
      el.style.maskImage = corners.map(([x, y]) => ringMask(px(x) + ' ' + px(y), radius)).join(',')
      corners.forEach(([x, y], i) => {
        const a = [0, Math.PI / 2, -Math.PI / 2, Math.PI][i]
        arc(x, y, radius, life, a, a + Math.PI / 2, 1.8)
        arc(x, y, radius * 0.91, life * 0.4, a, a + Math.PI / 2)
      })
    } else if (id === 'scan') {
      const y = ease * h
      el.style.clipPath = 'inset(0 0 ' + px(h - y) + ' 0)'
      const grad = ctx.createLinearGradient(0, y - 42, 0, y)
      grad.addColorStop(0, color(0))
      grad.addColorStop(1, color(life * 0.33))
      ctx.fillStyle = grad
      ctx.fillRect(0, Math.max(0, y - 42), w, Math.min(42, y))
      stroke(
        [
          [-5, y],
          [w + 5, y]
        ],
        life,
        2
      )
      for (let yy = 4; yy < y; yy += 6)
        stroke(
          [
            [0, yy],
            [w, yy]
          ],
          life * 0.13
        )
    } else if (cells.length) {
      for (const { rect, x, y, ww, hh, k, dx, dy, delay } of cells) {
        const u = smooth((p - delay) / 0.26),
          cw = (ww + 0.8) * u,
          ch = (hh + 0.8) * u
        rect.setAttribute('x', String(x + (ww - cw) / 2))
        rect.setAttribute('y', String(y + (hh - ch) / 2))
        rect.setAttribute('width', String(cw))
        rect.setAttribute('height', String(ch))
        if (u > 0 && u < 1) {
          ctx.fillStyle = color(0.38 * Math.sin(u * Math.PI))
          ctx.fillRect(x + (ww - cw) / 2, y + (hh - ch) / 2, cw, ch)
        }
        if (id === 'dust' && u < 1 && p > delay - 0.24) {
          const t = 1 - clamp((p - delay + 0.24) / 0.48),
            a = life * (1 - u),
            ex = x + ww / 2,
            ey = y + hh / 2
          const pos = (s: number): [number, number] => [
            ex + dx * s * 0.9 + Math.sin(k + s * 2) * 28 * s,
            ey + dy * s * 0.7 - 42 * s * s
          ]
          stroke([pos(t), pos(t + 0.1)], a * 0.55)
          point(...pos(t), a, 2.5)
        }
      }
    } else if (pieceMode) {
      for (const { tile, i, j } of parts) {
        const delay = { blinds: j * 0.048, signal: hash(j) * 0.28, panes: (i + j) * 0.09, fan: i * 0.05, gate: 0 }[
          id as 'blinds' | 'signal' | 'panes' | 'fan' | 'gate'
        ]
        const u = smooth((p - delay) / (1 - delay)),
          v = 1 - u
        let transform = '',
          origin = 'center'
        if (id === 'blinds') {
          origin = '50% 15%'
          transform = 'translateY(' + px(-9 * v) + ') rotateX(' + -89 * v + 'deg)'
        }
        if (id === 'gate') {
          origin = i ? '0 50%' : '100% 50%'
          transform = 'rotateY(' + (i ? 1 : -1) * 88 * v + 'deg)'
        }
        if (id === 'panes') {
          transform =
            'translate3d(' +
            px((i ? 1 : -1) * 58 * v) +
            ',' +
            px((j ? 1 : -1) * 48 * v) +
            ',' +
            px(-100 * v) +
            ') rotate(' +
            (i === j ? 1 : -1) * 14 * v +
            'deg)'
        }
        if (id === 'fan') {
          origin = px(w * 0.5 - (i * w) / 6) + ' 100%'
          transform = 'rotate(' + (2.5 - i) * 11 * v + 'deg) translateY(' + px(45 * v) + ')'
        }
        if (id === 'signal')
          transform =
            'translateX(' + px((j % 2 ? 1 : -1) * w * 0.61 * v) + ') skewX(' + (j % 2 ? 1 : -1) * 12 * v + 'deg)'
        Object.assign(tile.style, {
          transformOrigin: origin,
          transform,
          opacity: String(Math.min(1, u * 3)),
          filter: 'brightness(' + (1 + v * 0.9) + ')'
        })
      }
    } else if (id === 'tilt') {
      el.style.transformOrigin = '25% 80%'
      el.style.transform =
        'perspective(720px) translateY(' +
        px(24 * (1 - ease)) +
        ') rotateY(' +
        -62 * (1 - ease) +
        'deg) rotateX(' +
        23 * (1 - ease) +
        'deg)'
      el.style.opacity = String(clamp(p * 4))
      optics.style.background =
        'linear-gradient(112deg,transparent ' +
        (p * 150 - 45) +
        '%, ' +
        color(life * 0.35) +
        ' ' +
        (p * 150 - 25) +
        '%, transparent ' +
        p * 150 +
        '%)'
    } else if (id === 'warp') {
      const s = 0.07 + 0.93 * ease
      el.style.transform = 'scale(' + s + ')'
      el.style.opacity = String(clamp(p * 3))
      for (let i = 0; i < 22; i++) {
        const a = (i * TAU) / 22,
          dx = (cx + 36) * Math.cos(a),
          dy = (cy + 34) * Math.sin(a)
        stroke(
          [s * 0.66, s + 0.12 * life].map((k) => [cx + dx * k, cy + dy * k]),
          life * (0.35 + 0.55 * hash(i)),
          1 + (i % 2)
        )
      }
    }
  }
  return {
    draw,
    remove() {
      stage.remove()
      for (const prop of ['opacity', 'transform', 'transform-origin', 'mask-image', 'clip-path'])
        el.style.removeProperty(prop)
      optics.style.background = ''
    }
  }
}
