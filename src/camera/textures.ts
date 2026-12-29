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
  end: number,
) {
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  // Clockwise text has its tops outwards; anticlockwise has them inwards.
  const way = Math.sign(end - start)
  const widths = [...text].map((ch) => ctx.measureText(ch).width / r)
  const gap = (Math.abs(end - start) - widths.reduce((sum, w) => sum + w, 0)) / (text.length - 1)
  let a = start
  for (const [i, ch] of [...text].entries()) {
    const half = (way * widths[i]) / 2
    a += half
    ctx.save()
    ctx.translate(cx + r * Math.cos(a), cy + r * Math.sin(a))
    ctx.rotate(a + (way * Math.PI) / 2)
    ctx.fillText(ch, 0, 0)
    ctx.restore()
    a += half + way * gap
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
    // Measured from references/back.png, which shows the front. Both run from
    // bottom to top: up the left side, and up the right side.
    ctx.font = '500 68px Helvetica, Arial, sans-serif'
    const degrees = Math.PI / 180
    arcText(ctx, 'CANON ZOOM LENS 12x IS', c, c, 430, 117 * degrees, 249 * degrees)
    arcText(ctx, '4.5-54.0mm 1:3.6-7.0', c, c, 430, 59 * degrees, -55 * degrees)

    // Cut the rectangular window out so the glass behind shows through.
    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.roundRect(c - 319, c - 243, 638, 487, 24)
    ctx.fill()
  })
}

/** A round silver button face with a dark rim and an optional icon. */
/**
 * The icon on a back button. The square canvas spans the button's width; the
 * button itself is a separate silver shape, so only the icon is drawn.
 */
export function buttonTexture(icon: Draw) {
  return canvasTexture(256, 256, (ctx, w, h) => icon(ctx, w, h))
}

const INK = '#2e2b29'
const BLUE = '#3b7cc2'

function centeredText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, px: number) {
  ctx.fillStyle = INK
  ctx.font = `500 ${px}px Helvetica, Arial, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x, y)
}

export const icons: Record<'play' | 'record' | 'wifi' | 'menu' | 'func', Draw> = {
  play: (ctx) => {
    ctx.strokeStyle = BLUE
    ctx.lineWidth = 9
    ctx.beginPath()
    ctx.roundRect(62, 80, 132, 96, 6)
    ctx.stroke()
    ctx.fillStyle = BLUE
    ctx.beginPath()
    ctx.moveTo(108, 100)
    ctx.lineTo(108, 156)
    ctx.lineTo(158, 128)
    ctx.fill()
  },
  record: (ctx) => {
    ctx.fillStyle = '#d6121b'
    circle(ctx, 128, 128, 50)
    ctx.fill()
  },
  wifi: (ctx) => {
    ctx.fillStyle = INK
    circle(ctx, 128, 114, 11)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(121, 118)
    ctx.lineTo(135, 118)
    ctx.lineTo(139, 166)
    ctx.lineTo(117, 166)
    ctx.fill()
    ctx.strokeStyle = INK
    ctx.lineWidth = 9
    ctx.lineCap = 'round'
    for (const r of [34, 58]) {
      ctx.beginPath()
      ctx.arc(128, 114, r, Math.PI * 0.72, Math.PI * 1.28)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(128, 114, r, -Math.PI * 0.28, Math.PI * 0.28)
      ctx.stroke()
    }
  },
  menu: (ctx) => centeredText(ctx, 'MENU', 128, 130, 64),
  func: (ctx) => {
    centeredText(ctx, 'FUNC.', 132, 100, 58)
    centeredText(ctx, 'SET', 128, 158, 58)
  },
}

/**
 * The labels on the four-way dial around FUNC./SET. The square canvas spans
 * the dial's width (0.422 units, so about 1213 px per unit); positions are
 * measured from the photo of the back.
 */
export function dialTexture() {
  return canvasTexture(512, 512, (ctx) => {
    centeredText(ctx, 'INFO.', 256, 422, 62)

    // Right: flash bolt.
    ctx.fillStyle = INK
    ctx.beginPath()
    ctx.moveTo(432, 214)
    ctx.lineTo(408, 262)
    ctx.lineTo(430, 262)
    ctx.lineTo(414, 302)
    ctx.lineTo(452, 248)
    ctx.lineTo(430, 248)
    ctx.lineTo(448, 214)
    ctx.fill()

    // Left: macro tulip, two petals and a cup on a stem with leaves.
    ctx.beginPath()
    ctx.ellipse(66, 236, 12, 18, -0.35, 0, Math.PI * 2)
    ctx.ellipse(94, 236, 12, 18, 0.35, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(62, 240)
    ctx.quadraticCurveTo(80, 282, 98, 240)
    ctx.fill()
    ctx.fillRect(76, 256, 8, 38)
    ctx.beginPath()
    ctx.ellipse(66, 280, 14, 6, 0.6, 0, Math.PI * 2)
    ctx.ellipse(94, 280, 14, 6, -0.6, 0, Math.PI * 2)
    ctx.fill()

    // Top: a person in a focus bracket, and the blue help-book icon.
    ctx.strokeStyle = INK
    ctx.lineWidth = 7
    ctx.beginPath()
    ctx.moveTo(172, 58)
    ctx.lineTo(160, 58)
    ctx.lineTo(160, 104)
    ctx.lineTo(172, 104)
    ctx.moveTo(234, 58)
    ctx.lineTo(246, 58)
    ctx.lineTo(246, 104)
    ctx.lineTo(234, 104)
    ctx.stroke()
    circle(ctx, 203, 72, 11)
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(203, 100, 22, 14, 0, Math.PI, 0)
    ctx.fill()
    ctx.strokeStyle = BLUE
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(311, 66)
    ctx.quadraticCurveTo(290, 56, 266, 62)
    ctx.lineTo(266, 100)
    ctx.quadraticCurveTo(290, 94, 311, 104)
    ctx.quadraticCurveTo(332, 94, 356, 100)
    ctx.lineTo(356, 62)
    ctx.quadraticCurveTo(332, 56, 311, 66)
    ctx.lineTo(311, 104)
    ctx.stroke()
  })
}

/** The small movie-camera icon printed above the record button. */
export function movieIconTexture() {
  return canvasTexture(128, 128, (ctx) => {
    ctx.fillStyle = '#8f8a86'
    ctx.beginPath()
    ctx.roundRect(22, 60, 62, 40, 4)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(84, 80)
    ctx.lineTo(108, 64)
    ctx.lineTo(108, 96)
    ctx.fill()
    ctx.strokeStyle = '#8f8a86'
    ctx.lineWidth = 6
    circle(ctx, 38, 44, 12)
    ctx.stroke()
    circle(ctx, 68, 44, 12)
    ctx.stroke()
  })
}

/** The ridged plastic flash window. */
export function flashTexture() {
  return canvasTexture(512, 128, (ctx, w, h) => {
    // Its outline, cut away at the bottom left to make room for the lens.
    const [left, top, right, bottom] = [3, 3, w - 3, h - 3]
    ctx.beginPath()
    ctx.moveTo(w * 0.3, top)
    ctx.arcTo(right, top, right, h / 2, 26)
    ctx.arcTo(right, bottom, w / 2, bottom, 26)
    ctx.arcTo(w * 0.2, bottom, left, h * 0.42, 14)
    ctx.arcTo(left, h * 0.42, left, top, 16)
    ctx.arcTo(left, top, w * 0.3, top, 26)
    ctx.closePath()
    ctx.save()
    ctx.clip()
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
    ctx.restore()
    ctx.strokeStyle = 'rgba(90,85,80,0.6)'
    ctx.lineWidth = 6
    ctx.stroke()
  })
}

/**
 * The pebbled grey panel on each side. u runs across the camera's depth,
 * v from top to bottom; `extras` draws ports, speaker holes and screws.
 */
const GROOVE = '#565453'

export function sidePanelTexture(extras: Draw, aspect: number) {
  // Drawn to the panel's own proportions; its outline comes from the geometry.
  const h = 984
  return canvasTexture(Math.round(h * aspect), h, (ctx, w, h) => {
    // Thin dark grooves between the pebbles.
    ctx.fillStyle = GROOVE
    ctx.fillRect(0, 0, w, h)
    // Coarse leather-like pebbles: irregular blobs on a jittered grid, about
    // a dozen across the panel as on the real camera. Seeded so it looks the same
    // on every load.
    let seed = 7
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    const step = 29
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
        ctx.strokeStyle = GROOVE
        ctx.lineWidth = 2
        ctx.stroke()
      }
    }
    extras(ctx, w, h)
  })
}


/** Lettering pressed into the panel, turned to read downwards (turn 1) or upwards (turn -1). */
function embossed(ctx: CanvasRenderingContext2D, lines: string[], x: number, y: number, px: number, turn = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate((turn * Math.PI) / 2)
  ctx.font = `bold ${px}px Helvetica, Arial, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  lines.forEach((line, i) => {
    const ly = (i - (lines.length - 1) / 2) * px * 1.05
    ctx.fillStyle = 'rgba(150,146,142,0.8)'
    ctx.fillText(line, 1.5, ly + 1.5)
    ctx.fillStyle = '#4f4c4a'
    ctx.fillText(line, 0, ly)
  })
  ctx.restore()
}

/**
 * What's on each grey panel, positioned as fractions of the panel measured
 * from the side photos. Across the canvas, the grip side runs from its back
 * edge forward and the lens side from its front edge back (see
 * sidePanelGeometry in body.ts).
 */
export const sideExtras: Record<'ports' | 'speaker', Draw> = {
  // Grip side: the door over the HDMI and A/V ports at the back edge, and its labels.
  ports: (ctx, w, h) => {
    ctx.fillStyle = '#121212'
    ctx.beginPath()
    ctx.roundRect(-8, h * 0.277, w * 0.34 + 8, h * 0.448, 8)
    ctx.fill()
    // Its inner edge catches a little light.
    ctx.fillStyle = '#2b2b2b'
    ctx.fillRect(w * 0.07, h * 0.285, 4, h * 0.432)
    // Latch tab sticking out of the door.
    ctx.fillStyle = '#222224'
    ctx.beginPath()
    ctx.roundRect(w * 0.02, h * 0.46, w * 0.45, h * 0.077, [6, 30, 30, 6])
    ctx.fill()
    embossed(ctx, ['A/V OUT', 'DIGITAL'], w * 0.63, h * 0.25, 48)
    embossed(ctx, ['HDMI'], w * 0.63, h * 0.752, 70)
  },
  // Lens side: two screws, the CE and NFC marks, and the speaker holes.
  speaker: (ctx, w, h) => {
    ctx.fillStyle = '#141414'
    for (const v of [0.154, 0.897]) {
      ctx.fillStyle = '#141414'
      circle(ctx, w * 0.79, h * v, 29)
      ctx.fill()
      // The screw's cross.
      ctx.strokeStyle = '#4a4848'
      ctx.lineWidth = 5
      ctx.beginPath()
      ctx.moveTo(w * 0.79 - 9, h * v)
      ctx.lineTo(w * 0.79 + 9, h * v)
      ctx.moveTo(w * 0.79, h * v - 9)
      ctx.lineTo(w * 0.79, h * v + 9)
      ctx.stroke()
    }
    ctx.fillStyle = '#141414'
    for (let i = -1; i <= 1; i++) {
      for (let j = -1.5; j <= 1.5; j++) {
        ctx.beginPath()
        ctx.roundRect(w * 0.55 + i * 38 - 11, h * 0.724 + j * 37 - 11, 22, 22, 6)
        ctx.fill()
      }
    }
    // The CE mark, made of two half rings. On this side the marks read upwards.
    for (const [dx, dy, color] of [[1.5, 1.5, 'rgba(150,146,142,0.8)'], [0, 0, '#4f4c4a']] as const) {
      ctx.save()
      ctx.translate(w * 0.56 + dx, h * 0.29 + dy)
      ctx.rotate(-Math.PI / 2)
      ctx.strokeStyle = color
      ctx.lineWidth = 13
      for (const x of [-24, 62]) {
        ctx.beginPath()
        ctx.arc(x, 0, 38, Math.PI / 2, (3 * Math.PI) / 2)
        ctx.stroke()
      }
      ctx.beginPath()
      ctx.moveTo(24, 0)
      ctx.lineTo(54, 0)
      ctx.stroke()
      ctx.restore()
    }
    // NFC mark: an N in a rounded square.
    ctx.save()
    ctx.translate(w * 0.51, h * 0.5)
    ctx.rotate(-Math.PI / 2)
    ctx.strokeStyle = '#4f4c4a'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.roundRect(-30, -30, 60, 60, 12)
    ctx.stroke()
    ctx.restore()
    embossed(ctx, ['N'], w * 0.51, h * 0.5, 46, -1)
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
    ctx.font = '500 48px Helvetica, Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    // As wide as the "IXY 650" across the silver bar from it.
    ctx.fillText('FULL HD Wi-Fi', at(0.985), 46, 346)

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
    ctx.fillStyle = '#d8d3ce'
    ctx.font = 'bold 20px Helvetica, Arial, sans-serif'
    ctx.fillText('A', scene, 56)
  })
}

/** The "IXY 650" printed on top, with the IXY logo's joined-up X and Y traced from a photo. */
export function ixyTexture() {
  return canvasTexture(935, 204, (ctx) => {
    ctx.translate(-262, -792)
    ctx.fillStyle = '#ffffff'
    const pieces = [
      [272, 822, 318, 820, 332, 985, 285, 988],
      [348, 815, 408, 813, 600, 973, 535, 978],
      [358, 985, 425, 983, 518, 900, 480, 872],
      [478, 862, 542, 812, 612, 806, 692, 872, 742, 803, 800, 800, 720, 905, 720, 972, 672, 975, 670, 908, 585, 838, 566, 838, 512, 885],
    ]
    for (const p of pieces) {
      ctx.beginPath()
      for (let i = 0; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1])
      ctx.fill()
    }
    ctx.font = '500 178px Helvetica, Arial, sans-serif'
    ctx.textBaseline = 'alphabetic'
    ctx.translate(828, 968)
    ctx.scale(359 / ctx.measureText('650').width, 1)
    ctx.fillText('650', 0, 0)
  })
}
