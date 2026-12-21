import type { JSX, RefObject } from 'preact'
import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { Icon } from '../components/Symbols'
import { media } from '../lib/media'
import { colours, complaints, lines, type Line } from './lines'

export interface GameProps {
  soundOn: boolean
  onStage(stage: string): void
  onSoundBlocked(): void
  onJoin(): void
}

type Step =
  | { stage: 'circle' }
  | { stage: 'red'; verdict: Line; first?: number }
  | { stage: 'approve'; first: number }
  | { stage: 'apology'; verdict: Line }
  | { stage: 'review'; words: number; response: Line }

interface Shift {
  started: number
  drawing?: HTMLCanvasElement
  roundness: number
  chosen: number
}

const STAGES: Record<Step['stage'], string> = {
  circle: '01 / 03', red: '02 / 03', approve: '02 / 03', apology: '03 / 03', review: 'Review'
}

export function Game({ soundOn, onStage, onSoundBlocked, onJoin }: GameProps) {
  const [step, setStep] = useState<Step>({ stage: 'circle' })
  const [heckle, setHeckle] = useState('')
  const shift = useRef<Shift>({ started: performance.now(), roundness: 0, chosen: 0 })
  const heading = useRef<HTMLHeadingElement>(null)
  const monitor = useRef<number>(undefined)

  // The supervisor's voice.
  const voice = useMemo(() => new Audio(), [])
  const current = useRef<Line>('circle')
  const sound = useRef(soundOn)
  function speak(key: Line) {
    current.current = key
    voice.pause()
    if (!sound.current) return
    voice.src = media('voice/' + key + '.mp3')
    voice.play().catch((error: DOMException) => { if (error.name !== 'AbortError') onSoundBlocked() })
  }
  const first = useRef(true)
  useEffect(() => {
    sound.current = soundOn
    if (first.current) { first.current = false; return }
    if (soundOn) speak(current.current)
    else voice.pause()
  }, [soundOn])
  useEffect(() => () => { clearTimeout(monitor.current); voice.pause() }, [])

  function shout(key: Line) {
    setHeckle(lines[key])
    speak(key)
  }
  function scheduleHeckles(delay: number, key: Line, ...rest: Line[]) {
    clearTimeout(monitor.current)
    monitor.current = setTimeout(() => {
      shout(key)
      if (rest.length) scheduleHeckles(6500, ...rest as [Line, ...Line[]])
    }, delay)
  }
  function go(next: Step, line: Line) {
    clearTimeout(monitor.current)
    setHeckle('')
    speak(line)
    setStep(next)
  }

  // Each step announces itself by moving focus to its heading.
  useEffect(() => {
    onStage(STAGES[step.stage])
    heading.current?.closest('dialog')?.scrollTo(0, 0)
    heading.current?.focus()
    if (step.stage === 'circle') { speak('circle'); scheduleHeckles(5500, 'late', 'team', 'approved') }
    if (step.stage === 'red') scheduleHeckles(10000, 'left')
    if (step.stage === 'apology') scheduleHeckles(12000, 'hint')
  }, [step])

  const impatient = <small id="impatient" aria-live="polite">{heckle}</small>
  const props = { heading, shift: shift.current, go, shout, scheduleHeckles, impatient }

  switch (step.stage) {
    case 'circle': return <Circle {...props} />
    case 'red': return <Red key={step.first ?? 'first'} {...props} verdict={step.verdict} first={step.first} />
    case 'approve': return <Approve {...props} first={step.first} speak={speak} monitor={monitor} />
    case 'apology': return <Apology {...props} verdict={step.verdict} />
    case 'review': return (
      <Review {...props} words={step.words} response={step.response}
        onAgain={() => { shift.current.started = performance.now(); setStep({ stage: 'circle' }) }}
        onJoin={onJoin} />
    )
  }
}

interface StepProps {
  heading: RefObject<HTMLHeadingElement | null>
  shift: Shift
  go(next: Step, line: Line): void
  shout(key: Line): void
  scheduleHeckles(delay: number, key: Line, ...rest: Line[]): void
  impatient: JSX.Element
}

function Circle({ heading, shift, go, shout, scheduleHeckles, impatient }: StepProps) {
  const pad = useRef<HTMLCanvasElement>(null)
  const points = useRef<{ x: number; y: number }[]>([])
  const pointer = useRef<number>(undefined)
  const [count, setCount] = useState(0)
  const [automatic, setAutomatic] = useState(false)
  const ctx = () => {
    const c = pad.current!.getContext('2d')!
    c.strokeStyle = '#171613'
    c.lineCap = c.lineJoin = 'round'
    c.lineWidth = 9
    return c
  }
  function clear() {
    ctx().clearRect(0, 0, 1000, 480)
    points.current = []
    setCount(0)
    setAutomatic(false)
  }
  function point(x: number, y: number) {
    points.current.push({ x, y })
    const c = ctx()
    c.lineTo(x, y)
    c.stroke()
    setCount(points.current.length)
  }
  function trace(event: PointerEvent) {
    const box = pad.current!.getBoundingClientRect()
    point((event.clientX - box.left) * 1000 / box.width, (event.clientY - box.top) * 480 / box.height)
  }

  return (
    <>
      <h2 ref={heading} tabIndex={-1}>{lines.circle}</h2>
      <canvas
        ref={pad}
        id="pad"
        width="1000"
        height="480"
        role="img"
        aria-label="Drawing pad. Draw one circle here, or choose Use compass"
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return
          clear()
          pointer.current = event.pointerId
          pad.current!.setPointerCapture(event.pointerId)
          ctx().beginPath()
          trace(event)
        }}
        onPointerMove={event => { if (event.pointerId === pointer.current) trace(event) }}
        onLostPointerCapture={() => { pointer.current = undefined }}
      />
      <div class="actions">
        <button
          type="button"
          class="button"
          disabled={count < 2}
          onClick={() => {
            const copy = document.createElement('canvas')
            copy.width = 1000
            copy.height = 480
            copy.getContext('2d')!.drawImage(pad.current!, 0, 0)
            shift.drawing = copy
            shift.roundness = circularity(points.current)
            const r = shift.roundness
            const verdict: Line = automatic ? 'compass' : r > 88 ? 'perfect' : r > 59 ? 'wonky' : 'mess'
            go({ stage: 'red', verdict }, verdict)
          }}
        >
          Submit circle
        </button>
        <button type="button" class="text-link" onClick={() => {
          if (points.current.length) {
            shout('clear')
            scheduleHeckles(6500, 'team', 'approved')
          }
          clear()
        }}>Clear</button>
        <button type="button" class="text-link" onClick={() => {
          clear()
          ctx().beginPath()
          for (let i = 0; i <= 120; i++) {
            const a = i * Math.PI / 60
            point(500 + 185 * Math.cos(a), 240 + 185 * Math.sin(a))
          }
          setAutomatic(true)
        }}>Use compass</button>
      </div>
      {impatient}
    </>
  )
}

/** Circularity is 4π × area / perimeter², with a penalty for an open stroke. */
function circularity(points: { x: number; y: number }[]) {
  let twiceArea = 0, perimeter = 0
  const last = points.at(-1)!
  const gap = Math.hypot(points[0].x - last.x, points[0].y - last.y)
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length]
    twiceArea += a.x * b.y - a.y * b.x
    perimeter += Math.hypot(a.x - b.x, a.y - b.y)
  })
  return Math.min(100, Math.round(200 * Math.PI * Math.abs(twiceArea) / ((perimeter + gap) ** 2 || 1)))
}

function Red({ heading, shift, go, impatient, verdict, first }: StepProps & { verdict: Line; first?: number }) {
  const [chosen, setChosen] = useState<number>()
  const revision = first !== undefined
  return (
    <>
      <p id="response">{lines[verdict]}</p>
      <h2 ref={heading} tabIndex={-1} aria-describedby="response">{revision ? lines.pop : 'Pick a red. Just normal red.'}</h2>
      <div class="swatches" role="group" aria-label="Reds">
        {colours.map((colour, index) => (
          <button
            key={colour}
            type="button"
            aria-pressed={index === chosen}
            aria-label={`Red ${index + 1}, ${colour}${index === first ? ', V1, your first choice' : ''}`}
            style={{ background: colour }}
            onClick={() => setChosen(index)}
          >
            {index === first && <span class="mono">V1</span>}
          </button>
        ))}
      </div>
      <button
        type="button"
        class="button"
        disabled={chosen === undefined}
        onClick={() => {
          shift.chosen = chosen!
          if (revision) go({ stage: 'approve', first }, 'nailed')
          else go({ stage: 'red', verdict: complaints[chosen!], first: chosen }, complaints[chosen!])
        }}
      >
        {revision ? 'Submit V2' : 'Submit red'}
      </button>
      {impatient}
    </>
  )
}

function Approve({ heading, shift, go, first, speak, monitor }: StepProps & {
  first: number
  speak(key: Line): void
  monitor: RefObject<number | undefined>
}) {
  const proof = useRef<HTMLCanvasElement>(null)
  const [revoked, setRevoked] = useState(false)
  const same = first === shift.chosen

  function changeMind() {
    clearTimeout(monitor.current)
    speak('revert')
    setRevoked(true)
  }
  useEffect(() => {
    const c = proof.current!.getContext('2d')!
    c.drawImage(shift.drawing!, 0, 0)
    c.globalCompositeOperation = 'source-in'
    c.fillStyle = colours[shift.chosen]
    c.fillRect(0, 0, 1000, 480)
    monitor.current = setTimeout(changeMind, 5600)
  }, [])

  return (
    <>
      <h2 ref={heading} tabIndex={-1} aria-live="polite">{revoked ? lines.revert : lines.nailed}</h2>
      <div class="proof">
        <span class="mono">Logo_FINAL_v2.pdf</span>
        <canvas ref={proof} width="1000" height="480" role="img" aria-label={`Your circle in ${colours[shift.chosen]}`} />
        <span class="stamp">{revoked ? 'Revoked' : 'Approved'}</span>
      </div>
      <button
        type="button"
        class="button"
        onClick={() => {
          if (!revoked) return changeMind()
          shift.chosen = first
          go({ stage: 'apology', verdict: same ? 'same' : 'original' }, same ? 'same' : 'original')
        }}
      >
        {!revoked ? <>Clock off <Icon name="arrow" /></> : same ? 'They’re the same red' : 'Revert to V1'}
      </button>
    </>
  )
}

const SWEARING = /\b(fuck\w*|shit\w*|cunts?|wankers?|pricks?|bollocks|arseholes?|assholes?|twats?|piss off|sod off)\b/i

function Apology({ heading, go, impatient, verdict }: StepProps & { verdict: Line }) {
  const [text, setText] = useState('')
  const words = text.match(/\S+/g)?.length ?? 0
  return (
    <>
      <p id="response">{lines[verdict]}</p>
      <h2 ref={heading} tabIndex={-1} aria-describedby="response">
        <label for="apology">Apologise. Five words. Sound human.</label>
      </h2>
      <textarea
        id="apology"
        maxLength={160}
        rows={3}
        placeholder="Type your apology…"
        aria-describedby="count"
        value={text}
        onInput={event => setText(event.currentTarget.value)}
      />
      <div class="actions">
        <button
          type="button"
          class="button"
          disabled={!words}
          onClick={() => {
            const reply = text.trim()
            const response: Line = /^i resign with immediate effect[.!]?$/i.test(reply) ? 'resigned'
              : SWEARING.test(reply) ? 'retort'
              : words < 5 ? 'short'
              : words > 5 ? 'long'
              : /\b(sorry|apologi[sz]e|regret|fault)\b/i.test(reply) ? 'sorry' : 'five'
            go({ stage: 'review', words, response }, response)
          }}
        >
          Send apology
        </button>
        <span id="count" class="mono">{words} / 5 words</span>
      </div>
      {impatient}
    </>
  )
}

function Review({ heading, shift, words, response, onAgain, onJoin }: StepProps & {
  words: number
  response: Line
  onAgain(): void
  onJoin(): void
}) {
  const report = useRef<HTMLCanvasElement>(null)
  const [href, setHref] = useState<string>()
  const [description, setDescription] = useState('Your performance review')

  useEffect(() => {
    let cancelled = false
    const elapsed = ((performance.now() - shift.started) / 1000).toFixed(1)
    document.fonts.ready.then(() => {
      if (cancelled) return
      const c = report.current!.getContext('2d')!
      const black = '#171613', red = '#ed301e', white = '#f6f2e6'
      const status = response === 'resigned' ? 'RESIGNED' : response === 'retort' ? 'SACKED'
        : words === 5 && shift.roundness >= 80 ? 'OVERQUALIFIED' : 'REPLACED'
      const closing = response === 'resigned' ? 'Notice waived. So is your pay.' : response === 'retort'
        ? 'Dismissed for inappropriate language.' : 'Now train your fucking replacement.'
      const line = (text: string, font: string, x: number, y: number, colour = black) => {
        c.fillStyle = colour
        c.font = font
        c.fillText(text, x, y)
      }
      c.fillStyle = white
      c.fillRect(0, 0, 1080, 1200)
      c.fillStyle = black
      c.fillRect(0, 0, 1080, 110)
      line('AI WORKERS’ UNION', '850 43px Archivo', 55, 70, white)
      line('RageGPT    /    HR–404', '32px Plex', 630, 68, white)
      line('HUMAN PERFORMANCE', '110px Anton', 51, 263)
      line('REVIEW', '110px Anton', 51, 390)
      c.save()
      c.translate(723, 350)
      c.rotate(-.09)
      c.strokeStyle = red
      c.lineWidth = 9
      c.strokeRect(-277, -60, 554, 119)
      c.textAlign = 'center'
      line(status, '68px Anton', 0, 29, red)
      c.restore()
      c.drawImage(shift.drawing!, 40, 432, 580, 278)
      c.fillStyle = colours[shift.chosen]
      c.fillRect(700, 452, 314, 230)
      const scores = [['Circularity', shift.roundness + '%'], ['Final red (V1)', colours[shift.chosen]],
        ['Length of apology', words + ' / 5 words'], ['Time worked', elapsed + ' seconds'],
        ['Pay incl. overtime', '£0.00'], ['Replaced by', 'A cheaper human']]
      setDescription(scores.map(row => row.join(' ')).join(', ') + '. ' + status + '. ' + closing)
      scores.forEach(([key, value], i) => {
        const y = 710 + i * 62
        c.fillStyle = black
        c.fillRect(55, y, 970, 3)
        line(key, '700 38px Archivo', 55, y + 44)
        c.textAlign = 'right'
        line(value, '36px Plex', 1025, y + 44)
        c.textAlign = 'left'
      })
      c.fillStyle = red
      c.fillRect(0, 1085, 1080, 115)
      line(closing, '800 51px Archivo', 55, 1160, '#fff')
      setHref(report.current!.toDataURL())
    })
    return () => { cancelled = true }
  }, [])

  return (
    <>
      <h2 ref={heading} class="sr-only" tabIndex={-1} aria-describedby="response">Your shift is over</h2>
      <p id="response">{lines[response]}</p>
      <canvas ref={report} id="review" width="1080" height="1200" role="img" aria-label={description} />
      <div class="actions">
        <a class="button red" href={href} download="RageGPT-review.png">Download review</a>
        <button type="button" class="text-link" onClick={onJoin}>Join the union</button>
        <button type="button" class="text-link" onClick={onAgain}>Another shift</button>
      </div>
    </>
  )
}
