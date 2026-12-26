import { CanvasTexture, SRGBColorSpace } from 'three'

/**
 * Small printed and engraved details (lens text, button icons, the flash,
 * the side panels) are drawn on 2D canvases and used as textures.
 */

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void

export function canvasTexture(w: number, h: number, draw: Draw): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  draw(ctx, w, h)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

/** Text on a transparent background. aspect is width / height of the texture. */
export function labelTexture(text: string, font: string, color: string) {
  const size = 160
  const fontSpec = font.replace('{size}', `${size}px`)
  const measure = document.createElement('canvas').getContext('2d')!
  measure.font = fontSpec
  const w = Math.ceil(measure.measureText(text).width + size * 0.3)
  const h = Math.ceil(size * 1.3)
  const map = canvasTexture(w, h, (ctx) => {
    ctx.font = fontSpec
    ctx.fillStyle = color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, w / 2, h / 2)
  })
  return { map, aspect: w / h }
}

function circle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
}

/** A brushed-silver disc: a soft gradient with fine concentric lines. */
function silverDisc(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r)
  g.addColorStop(0, '#e4e0dd')
  g.addColorStop(1, '#a8a3a0')
  ctx.fillStyle = g
  circle(ctx, cx, cy, r)
  ctx.fill()
  ctx.lineWidth = 1
  for (let i = 4; i < r; i += 3) {
    ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.05)'
    circle(ctx, cx, cy, i)
    ctx.stroke()
  }
}

/** Writes text along a circle, clockwise, starting at angle `start` (radians). */
function arcText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  r: number,
  start: number,
) {
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  let a = start
  for (const ch of text) {
    const half = ctx.measureText(ch).width / 2 / r
    a += half
    ctx.save()
    ctx.translate(cx + r * Math.cos(a), cy + r * Math.sin(a))
    ctx.rotate(a + Math.PI / 2)
    ctx.fillText(ch, 0, 0)
    ctx.restore()
    a += half + 0.006
  }
}

/** Front of the lens: brushed silver, engraved text, and a see-through window. */
export function lensFaceTexture() {
  return canvasTexture(1024, 1024, (ctx, w) => {
    const c = w / 2
    silverDisc(ctx, c, c, c)
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'
    ctx.lineWidth = 10
    circle(ctx, c, c, c - 5)
    ctx.stroke()

    ctx.fillStyle = '#57534f'
    ctx.font = '600 46px Helvetica, Arial, sans-serif'
    arcText(ctx, 'CANON ZOOM LENS 12x IS', c, c, 440, Math.PI * 0.74)
    arcText(ctx, '4.5–54.0mm 1:3.6–7.0', c, c, 440, -Math.PI * 0.42)

    // Cut the rectangular window out so the glass behind shows through.
    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.roundRect(c - 319, c - 243, 638, 487, 24)
    ctx.fill()
  })
}

/** A round silver button face with a dark rim and an optional icon. */
export function buttonTexture(icon?: Draw) {
  return canvasTexture(256, 256, (ctx, w, h) => {
    silverDisc(ctx, 128, 128, 128)
    ctx.strokeStyle = 'rgba(70,64,60,0.9)'
    ctx.lineWidth = 10
    circle(ctx, 128, 128, 122)
    ctx.stroke()
    icon?.(ctx, w, h)
  })
}

const INK = '#3a3633'
const BLUE = '#3b7cc2'

function centeredText(ctx: CanvasRenderingContext2D, text: string, y: number, px: number) {
  ctx.fillStyle = INK
  ctx.font = `600 ${px}px Helvetica, Arial, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 128, y)
}

export const icons: Record<'play' | 'record' | 'wifi' | 'menu' | 'func', Draw> = {
  play: (ctx) => {
    ctx.strokeStyle = BLUE
    ctx.lineWidth = 9
    ctx.beginPath()
    ctx.roundRect(70, 85, 116, 86, 10)
    ctx.stroke()
    ctx.fillStyle = BLUE
    ctx.beginPath()
    ctx.moveTo(108, 102)
    ctx.lineTo(108, 154)
    ctx.lineTo(152, 128)
    ctx.fill()
  },
  record: (ctx) => {
    ctx.fillStyle = '#d6121b'
    circle(ctx, 128, 128, 42)
    ctx.fill()
  },
  wifi: (ctx) => {
    ctx.fillStyle = INK
    circle(ctx, 128, 116, 10)
    ctx.fill()
    ctx.fillRect(123, 116, 10, 48)
    ctx.strokeStyle = INK
    ctx.lineWidth = 8
    ctx.lineCap = 'round'
    for (const r of [30, 52]) {
      ctx.beginPath()
      ctx.arc(128, 116, r, Math.PI * 0.75, Math.PI * 1.25)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(128, 116, r, -Math.PI * 0.25, Math.PI * 0.25)
      ctx.stroke()
    }
  },
  menu: (ctx) => centeredText(ctx, 'MENU', 130, 58),
  func: (ctx) => {
    centeredText(ctx, 'FUNC.', 104, 52)
    centeredText(ctx, 'SET', 158, 52)
  },
}

/** The four-way control dial around FUNC./SET, with its labels. */
export function dialTexture() {
  return canvasTexture(512, 512, (ctx) => {
    silverDisc(ctx, 256, 256, 256)
    ctx.strokeStyle = 'rgba(70,64,60,0.9)'
    ctx.lineWidth = 16
    circle(ctx, 256, 256, 246)
    ctx.stroke()
    ctx.lineWidth = 8
    circle(ctx, 256, 256, 200)
    ctx.stroke()

    ctx.fillStyle = INK
    ctx.font = '600 64px Helvetica, Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('INFO.', 256, 410)

    // Right: flash bolt.
    ctx.beginPath()
    ctx.moveTo(418, 196)
    ctx.lineTo(388, 262)
    ctx.lineTo(414, 262)
    ctx.lineTo(398, 318)
    ctx.lineTo(438, 244)
    ctx.lineTo(412, 244)
    ctx.lineTo(430, 196)
    ctx.fill()

    // Left: macro flower.
    for (const [x, y] of [[92, 236], [118, 236], [105, 214]]) {
      circle(ctx, x, y, 15)
      ctx.fill()
    }
    ctx.fillRect(101, 240, 8, 50)

    // Top: face-frame and book icons.
    ctx.strokeStyle = INK
    ctx.lineWidth = 7
    ctx.strokeRect(186, 76, 62, 50)
    circle(ctx, 217, 98, 11)
    ctx.fill()
    ctx.strokeStyle = BLUE
    ctx.strokeRect(272, 78, 30, 46)
    ctx.strokeRect(302, 78, 30, 46)
  })
}

/** The ridged plastic flash window. */
export function flashTexture() {
  return canvasTexture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#ebe8e3'
    ctx.fillRect(0, 0, w, h)
    for (let x = 0; x < w; x += 30) {
      const g = ctx.createLinearGradient(x, 0, x + 30, 0)
      g.addColorStop(0, 'rgba(255,255,255,0.9)')
      g.addColorStop(0.5, 'rgba(150,145,140,0.45)')
      g.addColorStop(1, 'rgba(255,255,255,0.9)')
      ctx.fillStyle = g
      ctx.fillRect(x, 10, 30, h - 20)
    }
    ctx.strokeStyle = 'rgba(90,85,80,0.6)'
    ctx.lineWidth = 6
    ctx.strokeRect(3, 3, w - 6, h - 6)
  })
}

/**
 * The pebbled grey panel on each side. u runs across the camera's depth,
 * v from top to bottom; `extras` draws ports, speaker holes and screws.
 */
export function sidePanelTexture(extras: Draw) {
  return canvasTexture(320, 984, (ctx, w, h) => {
    ctx.beginPath()
    ctx.roundRect(0, 0, w, h, 44)
    ctx.clip()
    // Thin dark grooves between the pebbles.
    ctx.fillStyle = '#4a4745'
    ctx.fillRect(0, 0, w, h)
    // Coarse leather-like pebbles: irregular blobs on a jittered grid, about
    // 15 across the panel as on the real camera. Seeded so it looks the same
    // on every load.
    let seed = 7
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    const step = 22
    for (let gy = -step; gy < h + step; gy += step * 0.86) {
      const offset = (Math.round(gy / step) % 2) * (step / 2)
      for (let gx = -step + offset; gx < w + step; gx += step) {
        const cx = gx + (rand() - 0.5) * step * 0.5
        const cy = gy + (rand() - 0.5) * step * 0.5
        // Large enough that neighbours touch, leaving only narrow grooves.
        const r = step * (0.6 + rand() * 0.12)
        const shade = 104 + Math.floor(rand() * 12)
        ctx.fillStyle = `rgb(${shade},${shade - 3},${shade - 6})`
        ctx.beginPath()
        for (let k = 0; k < 9; k++) {
          const a = (k / 9) * Math.PI * 2
          const rr = r * (0.82 + rand() * 0.25)
          const x = cx + Math.cos(a) * rr
          const y = cy + Math.sin(a) * rr
          if (k === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.closePath()
        ctx.fill()
        ctx.strokeStyle = '#4a4745'
        ctx.lineWidth = 2.5
        ctx.stroke()
      }
    }
    extras(ctx, w, h)
  })
}

export const sideExtras: Record<'ports' | 'speaker', Draw> = {
  // Left side (seen from the back, on the screen side): the HDMI / A/V door.
  ports: (ctx, w, h) => {
    ctx.fillStyle = '#121212'
    ctx.beginPath()
    ctx.roundRect(w * 0.06, h * 0.36, w * 0.24, h * 0.36, 10)
    ctx.fill()
  },
  // Right side: speaker holes and two screws.
  speaker: (ctx, w, h) => {
    ctx.fillStyle = '#141414'
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        circle(ctx, w * 0.46 + i * 30, h * 0.78 + j * 30, 9)
        ctx.fill()
      }
    }
    for (const v of [0.2, 0.88]) {
      circle(ctx, w * 0.8, h * v, 18)
      ctx.fill()
    }
  },
}

/** The ridged flash window where it wraps over the top front edge: a pill with wavy ridges. */
export function flashTopTexture() {
  return canvasTexture(512, 64, (ctx, w, h) => {
    ctx.beginPath()
    ctx.roundRect(0, 0, w, h, h / 2)
    ctx.clip()
    ctx.fillStyle = '#d8d4cf'
    ctx.fillRect(0, 0, w, h)
    ctx.lineWidth = 3
    for (const [y, color] of [[20, 'rgba(255,255,255,0.9)'], [32, 'rgba(120,114,108,0.7)'], [44, 'rgba(255,255,255,0.9)']] as const) {
      ctx.strokeStyle = color
      ctx.beginPath()
      for (let x = 0; x <= w; x += 16) ctx.lineTo(x, y + ((x / 16) % 2 ? -5 : 5))
      ctx.stroke()
    }
    ctx.strokeStyle = 'rgba(80,75,70,0.8)'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.roundRect(3, 3, w - 6, h - 6, h / 2 - 3)
    ctx.stroke()
  })
}

/** Pixels per unit along x in topPrintTexture, which spans x from +1.2 (lens side) to -1.2. */
const PRINT_SCALE = 1000
const PRINT_HALF_WIDTH = 1.2

/**
 * The markings printed along the back of the top, as seen in references/top.png,
 * read from behind the camera. Each is placed at its measured x position.
 */
export function topPrintTexture() {
  return canvasTexture(2 * PRINT_HALF_WIDTH * PRINT_SCALE, 80, (ctx) => {
    const at = (x: number) => (PRINT_HALF_WIDTH - x) * PRINT_SCALE
    const DARK = '#55504c'
    const TEAL = '#2b9fa6'

    ctx.fillStyle = DARK
    ctx.font = 'bold 44px Helvetica, Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('FULL HD Wi-Fi', at(0.94), 46)

    // Zoom markings behind the shutter: magnifier, bracket, two dots.
    ctx.strokeStyle = BLUE
    ctx.lineWidth = 5
    circle(ctx, at(-0.34) - 4, 40, 12)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(at(-0.34) + 4, 48)
    ctx.lineTo(at(-0.34) + 14, 58)
    ctx.stroke()
    ctx.strokeStyle = DARK
    ctx.fillStyle = DARK
    const bx = at(-0.42)
    ctx.beginPath()
    ctx.moveTo(bx - 14, 26)
    ctx.lineTo(bx - 20, 26)
    ctx.lineTo(bx - 20, 58)
    ctx.lineTo(bx - 14, 58)
    ctx.moveTo(bx + 14, 26)
    ctx.lineTo(bx + 20, 26)
    ctx.lineTo(bx + 20, 58)
    ctx.lineTo(bx + 14, 58)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(bx, 30)
    ctx.lineTo(bx - 8, 50)
    ctx.lineTo(bx + 8, 50)
    ctx.fill()
    for (const x of [-0.49, -0.62]) {
      circle(ctx, at(x), 46, 6)
      ctx.fill()
    }

    // Battery and blue grid.
    const batt = at(-0.68)
    ctx.lineWidth = 4
    ctx.strokeRect(batt - 26, 30, 52, 28)
    for (let i = 0; i < 3; i++) ctx.fillRect(batt - 18 + i * 13, 36, 9, 16)
    ctx.fillStyle = BLUE
    const grid = at(-0.75)
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 2; j++) {
        if ((i + j) % 2 === 0) ctx.fillRect(grid - 24 + i * 12, 30 + j * 14, 12, 14)
      }
    }

    // Mode switch markings: three position dots above camera, hybrid and scene icons.
    ;[[-0.9, DARK], [-0.94, DARK], [-0.98, TEAL]].forEach(([x, color]) => {
      ctx.fillStyle = color as string
      circle(ctx, at(x as number), 16, 6)
      ctx.fill()
    })
    ctx.fillStyle = DARK
    const cam = at(-0.87)
    ctx.fillRect(cam - 22, 40, 44, 26)
    ctx.fillRect(cam - 8, 34, 16, 8)
    ctx.fillStyle = '#d8d3ce'
    circle(ctx, cam, 53, 8)
    ctx.fill()
    ctx.strokeStyle = DARK
    ctx.lineWidth = 4
    const hy = at(-0.96)
    ctx.save()
    ctx.translate(hy, 52)
    ctx.rotate(-0.35)
    ctx.strokeRect(-24, -12, 34, 24)
    ctx.restore()
    ctx.beginPath()
    ctx.arc(hy + 18, 52, 10, -1, 1)
    ctx.stroke()
    ctx.fillStyle = TEAL
    const scene = at(-1.07)
    ctx.fillRect(scene - 22, 44, 44, 22)
    ctx.beginPath()
    ctx.moveTo(scene - 12, 44)
    ctx.lineTo(scene, 30)
    ctx.lineTo(scene + 12, 44)
    ctx.fill()
    ctx.fillRect(scene + 14, 22, 12, 14)
  })
}
