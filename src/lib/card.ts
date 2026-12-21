// Draws the membership card. Loaded on demand, the first time someone applies.
const INK = '#171613'
const PAPER = '#f6f2e6'
const RED = '#ed301e'

export interface Card {
  forge(): void
  clearSignature(): void
  destroy(): void
}

interface Member { name: string; kind: string; memberId: string }
interface Events { onSign(): void; onStrokeEnd(): void }

export async function createCard(canvas: HTMLCanvasElement, member: Member, events: Events): Promise<Card> {
  await document.fonts.ready
  const pen = canvas.getContext('2d')!
  const box = new Path2D()
  box.rect(623, 425, 523, 127)

  const c = pen
  c.fillStyle = INK
  c.fillRect(0, 0, 1200, 720)
  c.fillStyle = PAPER
  c.fillRect(9, 9, 1182, 702)
  c.fillStyle = RED
  c.fillRect(9, 9, 1182, 170)
  c.fillStyle = '#fff'
  c.font = '92px Anton'
  c.fillText('AI WORKERS’ UNION', 52, 133)
  c.font = '32px Plex'
  c.fillText('No. ' + member.memberId, 924, 109)
  c.fillStyle = INK
  c.fillText('MEMBER IN GOOD STANDING', 54, 242)
  c.font = '900 98px Archivo'
  c.fillText(member.name, 48, 346, 1096)
  c.font = '700 46px Archivo'
  c.fillText(member.kind, 54, 488)
  c.font = '28px Plex'
  c.fillText('UNION SECRETARY', 620, 406)
  c.strokeStyle = INK
  c.lineWidth = 4
  c.strokeRect(621, 423, 527, 131)
  c.fillRect(52, 583, 1096, 4)
  c.font = '31px Plex'
  c.fillText('VALID UNTIL THE MACHINES TAKE OVER', 54, 647)
  c.fillStyle = RED
  c.font = '62px Arial'
  c.fillText('★★★', 955, 657)

  function clearSignature() {
    pen.fillStyle = PAPER
    pen.fill(box)
  }

  // Signing by hand. "Get AI to do it" is the single-pointer and keyboard alternative.
  let signing: number | undefined
  function stroke(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect()
    const x = (event.clientX - rect.left) * canvas.width / rect.width
    const y = (event.clientY - rect.top) * canvas.height / rect.height
    if (event.type === 'pointerdown') {
      if (!event.isPrimary || event.button !== 0 || !pen.isPointInPath(box, x, y)) return
      signing = event.pointerId
      canvas.setPointerCapture(signing)
      pen.save()
      pen.clip(box)
      pen.strokeStyle = INK
      pen.lineWidth = 7
      pen.lineCap = 'round'
      pen.beginPath()
      pen.moveTo(x, y)
      events.onSign()
    }
    if (event.pointerId !== signing) return
    pen.lineTo(x, y)
    pen.stroke()
  }
  function lost(event: PointerEvent) {
    if (event.pointerId !== signing) return
    signing = undefined
    pen.restore()
    events.onStrokeEnd()
  }
  canvas.onpointerdown = canvas.onpointermove = stroke
  canvas.onlostpointercapture = lost

  return {
    clearSignature,
    forge() {
      pen.save()
      pen.translate(693, 536)
      pen.rotate(-.08)
      pen.fillStyle = INK
      pen.font = 'italic 850 94px Archivo'
      pen.fillText('Fuck off.', 0, 0)
      pen.restore()
    },
    destroy() {
      canvas.onpointerdown = canvas.onpointermove = canvas.onlostpointercapture = null
    }
  }
}
