const WIDTH = 1280
const HEIGHT = 960

/**
 * Takes the current video frame and gives it a light 2000s digital camera
 * look: a little more contrast and colour, warm highlights, soft glow, fine
 * grain, slightly darker corners and an orange date.
 */
export function takePhoto(video: HTMLVideoElement): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!

  // Fill the frame, mirrored like the preview, so the photo is what they saw.
  const scale = Math.max(WIDTH / video.videoWidth, HEIGHT / video.videoHeight)
  const w = video.videoWidth * scale
  const h = video.videoHeight * scale
  ctx.save()
  ctx.translate(WIDTH, 0)
  ctx.scale(-1, 1)
  ctx.drawImage(video, (WIDTH - w) / 2, (HEIGHT - h) / 2, w, h)
  ctx.restore()

  // Glow: a tiny copy stretched back up is a blur that works in every browser.
  const small = document.createElement('canvas')
  small.width = WIDTH / 32
  small.height = HEIGHT / 32
  small.getContext('2d')!.drawImage(canvas, 0, 0, small.width, small.height)
  ctx.globalCompositeOperation = 'screen'
  ctx.globalAlpha = 0.1
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(small, 0, 0, WIDTH, HEIGHT)
  ctx.globalCompositeOperation = 'source-over'
  ctx.globalAlpha = 1

  const image = ctx.getImageData(0, 0, WIDTH, HEIGHT)
  const d = image.data
  for (let i = 0; i < d.length; i += 4) {
    const pixel = i / 4
    const x = (pixel % WIDTH) / WIDTH - 0.5
    const y = Math.floor(pixel / WIDTH) / HEIGHT - 0.5
    const corner = 1 - Math.max(0, x * x + y * y - 0.18) * 0.45
    const light = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]
    const grain = (Math.random() - 0.5) * 11
    const warm = (light / 255) * 5
    for (let c = 0; c < 3; c++) {
      const colour = light + (d[i + c] - light) * 1.12
      const contrast = (colour - 128) * 1.07 + 131
      d[i + c] = contrast * corner + grain + (c === 0 ? warm : c === 2 ? 2 - warm : 0)
    }
  }
  ctx.putImageData(image, 0, 0)

  const now = new Date()
  const two = (n: number) => String(n).padStart(2, '0')
  ctx.font = "600 40px 'Courier New', monospace"
  ctx.textAlign = 'right'
  ctx.fillStyle = '#ffb057'
  ctx.shadowColor = 'rgba(255, 90, 20, 0.9)'
  ctx.shadowBlur = 10
  ctx.fillText(
    `'${two(now.getFullYear() % 100)} ${two(now.getMonth() + 1)} ${two(now.getDate())}`,
    WIDTH - 56,
    HEIGHT - 52,
  )
  return canvas
}
