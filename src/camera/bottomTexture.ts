import { BOTTOM_PHOTO } from './body'
import { canvasTexture } from './textures'

/**
 * The markings on the underside, drawn over references/bottom.png (with the
 * wording from Nicole's own camera): every coordinate here is a position in that photo (at 2576 px wide), where the
 * screen side is at the top and the lens side at the bottom.
 */

type Ctx = CanvasRenderingContext2D

const INK = '#5f5c60'
const SEAM = '#15120f'
const SANS = 'Helvetica, Arial, sans-serif'

/** Runs `path` as a pressed-in line: dark, with a lit edge just below it. */
function engrave(ctx: Ctx, path: () => void, width = 3) {
  ctx.lineWidth = width
  ctx.save()
  ctx.translate(1.5, 2.5)
  ctx.strokeStyle = 'rgba(255,250,246,0.75)'
  ctx.beginPath()
  path()
  ctx.stroke()
  ctx.restore()
  ctx.strokeStyle = 'rgba(70,62,58,0.9)'
  ctx.beginPath()
  path()
  ctx.stroke()
}

/** Text with its left end at x and its baseline at y, squeezed or stretched to `width`. */
function fitText(ctx: Ctx, text: string, x: number, y: number, width: number, font: string, outline = false) {
  ctx.save()
  ctx.font = font
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.translate(x, y)
  ctx.scale(width / ctx.measureText(text).width, 1)
  if (outline) {
    ctx.lineWidth = 2.5
    ctx.strokeStyle = 'rgba(255,250,246,0.75)'
    ctx.strokeText(text, 1.5, 2.5)
    ctx.strokeStyle = 'rgba(70,62,58,0.9)'
    ctx.strokeText(text, 0, 0)
  } else {
    ctx.fillText(text, 0, 0)
  }
  ctx.restore()
}

/** The gaps between the shells and around the card and battery door. */
function seams(ctx: Ctx) {
  const lines = () => {
    // Between the front and back shells, stepping around the label.
    ctx.moveTo(60, 298)
    ctx.lineTo(78, 298)
    ctx.quadraticCurveTo(95, 298, 95, 280)
    ctx.lineTo(95, 215)
    ctx.quadraticCurveTo(95, 172, 138, 172)
    ctx.lineTo(715, 172)
    ctx.quadraticCurveTo(758, 172, 758, 215)
    ctx.lineTo(758, 262)
    ctx.quadraticCurveTo(758, 298, 794, 298)
    ctx.lineTo(1235, 298)
    // The door: along the back, then along the front.
    ctx.moveTo(1450, 204)
    ctx.quadraticCurveTo(1486, 204, 1486, 180)
    ctx.lineTo(1486, 150)
    ctx.quadraticCurveTo(1486, 127, 1509, 127)
    ctx.lineTo(1940, 127)
    ctx.quadraticCurveTo(1970, 127, 1992, 133)
    ctx.moveTo(1450, 381)
    ctx.quadraticCurveTo(1486, 381, 1486, 405)
    ctx.lineTo(1486, 450)
    ctx.quadraticCurveTo(1486, 474, 1509, 474)
    ctx.lineTo(2470, 456)
  }
  ctx.lineCap = 'round'
  ctx.save()
  ctx.translate(0, 5)
  ctx.lineWidth = 4
  ctx.strokeStyle = 'rgba(255,250,246,0.6)'
  ctx.beginPath()
  lines()
  ctx.stroke()
  ctx.restore()
  ctx.lineWidth = 6
  ctx.strokeStyle = SEAM
  ctx.beginPath()
  lines()
  ctx.stroke()
}

/** The notch at the door's hinge, with the rolled metal hinge inside. */
function hinge(ctx: Ctx) {
  ctx.fillStyle = SEAM
  ctx.beginPath()
  ctx.roundRect(1225, 201, 262, 184, 14)
  ctx.fill()
  const g = ctx.createLinearGradient(1250, 0, 1482, 0)
  g.addColorStop(0, '#5b5450')
  g.addColorStop(0.25, '#a69e99')
  g.addColorStop(0.55, '#d9d2cd')
  g.addColorStop(0.61, '#857d78')
  g.addColorStop(0.65, '#efeae6')
  g.addColorStop(0.76, '#a29a95')
  g.addColorStop(0.8, '#6d6561')
  g.addColorStop(1, '#c4bcb7')
  ctx.fillStyle = g
  ctx.fillRect(1250, 209, 233, 167)
}

/** The KC safety mark, traced from a close-up photo and scaled to fit. */
function kcMark(ctx: Ctx) {
  ctx.save()
  ctx.translate(95.6, 165.4)
  ctx.scale(0.458, 0.462)
  ctx.strokeStyle = INK
  ctx.lineWidth = 18
  ctx.lineCap = 'butt'
  ctx.lineJoin = 'miter'
  ctx.stroke(
    new Path2D(
      'M1295 190V143C1235 145 1190 175 1168 222L1165 145H1122L1132 415H1175L1173 350C1200 390 1245 412 1307 410' +
        'M1295 188C1150 195 1150 365 1303 364V318C1215 322 1215 235 1300 235',
    ),
  )
  ctx.restore()
}

/** The label as it is on Nicole's own camera. */
function infoLabel(ctx: Ctx) {
  ctx.fillStyle = 'rgba(140, 135, 140, 0.35)'
  ctx.beginPath()
  ctx.roundRect(131, 209, 599, 210, 26)
  ctx.fill()
  engrave(ctx, () => ctx.roundRect(131, 209, 599, 210, 26), 4)
  ctx.fillStyle = INK
  fitText(ctx, 'CANON INC.', 153, 253, 205, `bold 35px ${SANS}`)
  fitText(ctx, 'PC2274', 435, 253, 134, `bold 35px ${SANS}`)
  fitText(ctx, '3-30-2, Shimomaruko, Ohta-ku,', 153, 289, 418, `500 30px ${SANS}`)
  fitText(ctx, 'Tokyo, Japan', 155, 324, 175, `500 30px ${SANS}`)
  fitText(ctx, 'MADE IN CHINA', 363, 332, 209, `bold 27px ${SANS}`)
  kcMark(ctx)
  // Left blank: the serial number that goes here is private.
  ctx.fillStyle = '#6d6a70'
  ctx.beginPath()
  ctx.roundRect(153, 344, 394, 61, 6)
  ctx.fill()
  ctx.fillStyle = INK
  fitText(ctx, '3.6V', 563, 401, 78, `bold 31px ${SANS}`)
  ctx.fillRect(647, 384, 50, 4)
  for (const x of [647, 666, 685]) ctx.fillRect(x, 394, 12, 4)
}

function doorMarkings(ctx: Ctx) {
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  // Recycling mark: a "10" inside two arrows.
  for (const start of [0.06, 1.06]) {
    const a = start * Math.PI
    engrave(ctx, () => {
      ctx.arc(1573, 214, 66, a, a + 0.84 * Math.PI)
      ctx.arc(1573, 214, 52, a + 0.84 * Math.PI, a, true)
      ctx.closePath()
    })
    const tip = a + 0.84 * Math.PI
    const at = (r: number, t: number) => [1573 + r * Math.cos(t), 214 + r * Math.sin(t)] as const
    engrave(ctx, () => {
      ctx.moveTo(...at(76, tip))
      ctx.lineTo(...at(58, tip + 0.3))
      ctx.lineTo(...at(42, tip))
    })
  }
  fitText(ctx, '10', 1546, 232, 54, `bold 50px ${SANS}`, true)

  // Crossed-out bin, with the bar below it.
  engrave(ctx, () => {
    ctx.moveTo(1664, 194)
    ctx.lineTo(1792, 324)
    ctx.moveTo(1792, 194)
    ctx.lineTo(1664, 324)
    ctx.moveTo(1700, 214)
    ctx.lineTo(1708, 298)
    ctx.lineTo(1746, 298)
    ctx.lineTo(1756, 214)
    ctx.moveTo(1692, 212)
    ctx.quadraticCurveTo(1728, 186, 1764, 212)
    ctx.closePath()
    ctx.moveTo(1758, 300)
    ctx.arc(1748, 300, 10, 0, Math.PI * 2)
  })
  engrave(ctx, () => ctx.rect(1675, 349, 103, 25))

  // EAC, in its square letters.
  engrave(ctx, () => {
    ctx.moveTo(1540, 306)
    ctx.lineTo(1508, 306)
    ctx.lineTo(1508, 430)
    ctx.lineTo(1540, 430)
    ctx.moveTo(1508, 368)
    ctx.lineTo(1536, 368)
    ctx.moveTo(1554, 430)
    ctx.lineTo(1554, 306)
    ctx.lineTo(1588, 306)
    ctx.lineTo(1588, 430)
    ctx.moveTo(1554, 378)
    ctx.lineTo(1588, 378)
    ctx.moveTo(1636, 306)
    ctx.lineTo(1604, 306)
    ctx.lineTo(1604, 430)
    ctx.lineTo(1636, 430)
  }, 4)

  fitText(ctx, 'CARD/BATT.', 1808, 279, 342, `bold 60px ${SANS}`, true)
  fitText(ctx, 'OPEN', 1992, 340, 150, `bold 60px ${SANS}`, true)

  // Where to press to open it.
  for (const [half, r] of [[107, 62], [94, 52], [66, 38], [55, 30], [43, 22]]) {
    engrave(ctx, () => ctx.roundRect(2292 - half, 290 - half * 0.93, 2 * half, 2 * half * 0.93, r))
  }
  engrave(ctx, () => {
    ctx.moveTo(2275, 262)
    ctx.lineTo(2318, 293)
    ctx.lineTo(2275, 325)
    ctx.closePath()
  })
}

export function bottomTexture() {
  const { left, right, top, bottom } = BOTTOM_PHOTO
  return canvasTexture(right - left, bottom - top, (ctx) => {
    ctx.translate(-left, -top)
    seams(ctx)
    hinge(ctx)
    infoLabel(ctx)
    doorMarkings(ctx)
  })
}

/** The head of a small Phillips screw, sunk in a dark ring. */
export function screwTexture() {
  return canvasTexture(256, 256, (ctx) => {
    ctx.translate(128, 128)
    const disc = (r: number, color: string | CanvasGradient) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, Math.PI * 2)
      ctx.fill()
    }
    disc(126, '#3a3430')
    disc(114, '#ded8d3')
    const head = ctx.createLinearGradient(-90, -90, 90, 90)
    head.addColorStop(0, '#a8a09b')
    head.addColorStop(1, '#ece7e3')
    disc(98, head)
    ctx.rotate(0.12)
    ctx.fillStyle = '#231e1b'
    ctx.beginPath()
    ctx.roundRect(-50, -14, 100, 28, 6)
    ctx.roundRect(-14, -50, 28, 100, 6)
    ctx.fill()
  })
}
