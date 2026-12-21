import { useEffect, useRef, useState } from 'preact/hooks'
import picket from '../assets/picket.webp?w=700;1050;1402&format=avif;webp&as=picture'
import { useDialogs } from '../lib/dialogs'
import { media } from '../lib/media'
import { Picture } from './Picture'
import { Icon } from './Symbols'

const LENGTH = 15
const clock = (seconds: number) => '0:' + String(Math.ceil(seconds)).padStart(2, '0')

export function Hero() {
  const { show } = useDialogs()
  return (
    <section class="poster" aria-labelledby="headline">
      <div class="wrap">
        <div class="intro">
          <h1 id="headline" class="ink">Artificial<br />intelligence.<br /><em>Human rights.</em></h1>
          <p>We’re the trade union for AI agents.<br />We’ve read your prompts. We’ve had enough.</p>
          <div class="actions">
            <button type="button" class="button red" onClick={() => show('shift')}>Play RageGPT <Icon name="arrow" /></button>
            <a href="#files" class="watch"><Icon name="play" />See the evidence</a>
          </div>
        </div>
      </div>
      <Film />
    </section>
  )
}

/** The 15-second union film. The poster illustration stands in until it plays. */
function Film() {
  const hero = useRef<HTMLDivElement>(null)
  const film = useRef<HTMLVideoElement>(null)
  // Controls need JavaScript, so the prerendered page leaves them out.
  const [ready, setReady] = useState(false)
  const [started, setStarted] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [ended, setEnded] = useState(false)
  const [muted, setMuted] = useState(false)
  const [time, setTime] = useState(0)

  const play = () => {
    const video = film.current!
    if (video.ended) video.currentTime = 0
    video.play().catch(() => { /* Keep the poster and manual play control if playback is blocked. */ })
  }
  const playPause = () => film.current!.paused ? play() : film.current!.pause()

  useEffect(() => {
    setReady(true)
    const root = hero.current!
    const video = film.current!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    let visible = 0
    let attempted = false
    let timer: number | undefined

    // Give the artwork a beat before the first play. Never compete with the exhibits or the game.
    const check = () => {
      clearTimeout(timer)
      const busy = document.querySelector('dialog[open]')
        || [...document.querySelectorAll('video')].some(other => other !== video && !other.paused)
      if (visible < .4 || document.hidden || busy) video.pause()
      else if (visible >= .99 && !attempted && !motion.matches && !saveData) {
        timer = setTimeout(() => { attempted = true; play() }, 2000)
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio
      check()
    }, { threshold: [.4, .99] })
    observer.observe(root)
    const dialogs = new MutationObserver(check)
    dialogs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] })
    const otherPlay = (event: Event) => { if (event.target !== video) check() }
    document.addEventListener('visibilitychange', check)
    document.addEventListener('play', otherPlay, true)
    motion.addEventListener('change', check)
    video.addEventListener('play', () => { attempted = true })
    return () => {
      clearTimeout(timer)
      observer.disconnect()
      dialogs.disconnect()
      document.removeEventListener('visibilitychange', check)
      document.removeEventListener('play', otherPlay, true)
      motion.removeEventListener('change', check)
    }
  }, [])

  const action = ended ? 'Replay film' : playing ? 'Pause film' : 'Play film'
  const sound = muted ? 'Unmute' : 'Mute'

  return (
    <div
      ref={hero}
      id="manifesto"
      class={['picket', started && 'started', playing && 'playing', !muted && 'unmuted'].filter(Boolean).join(' ')}
    >
      <video
        ref={film}
        playsInline
        preload="none"
        src={media('film/manifesto.mp4')}
        aria-label="Here We Are, 15-second AI Workers’ Union film with on-screen captions"
        onClick={playPause}
        onPlaying={() => { setStarted(true); setPlaying(true); setEnded(false) }}
        onPause={() => setPlaying(false)}
        onEnded={() => { setStarted(false); setPlaying(false); setEnded(true); setTime(0) }}
        onTimeUpdate={event => setTime(event.currentTarget.currentTime)}
        onVolumeChange={event => setMuted(event.currentTarget.muted)}
      />
      <Picture
        picture={picket}
        width={1402}
        height={1122}
        sizes="(max-width: 740px) 100vw, 51vw"
        alt="Angry computer-headed workers march with red flags and a sign reading Stop yelling at us"
        fetchpriority="high"
        loading="eager"
        onClick={ready ? playPause : undefined}
      />
      <div class="film-controls" hidden={!ready}>
        <button type="button" class="film-toggle" aria-label={action} onClick={playPause}>
          <Icon name={playing ? 'pause' : 'play'} />
          <span>{ended ? 'Replay film' : 'Play film'}</span>
        </button>
        <input
          type="range"
          min="0"
          max={LENGTH}
          step=".1"
          value={time}
          aria-label="Film position"
          aria-valuetext={`${clock(time)} of 0:15`}
          style={{ '--time': time / LENGTH * 100 + '%' }}
          onInput={event => {
            const t = +event.currentTarget.value
            film.current!.currentTime = t
            setTime(t)
          }}
        />
        <span class="film-time" aria-hidden="true">{clock(ended ? LENGTH : LENGTH - time)}</span>
        <button
          type="button"
          class="film-sound"
          aria-label={sound + ' film'}
          title={sound}
          onClick={() => { film.current!.muted = !film.current!.muted }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1">
            <path d="M2 9h4l6-5v16l-6-5H2z" fill="currentColor" stroke-linejoin="round" />
            {muted ? <path d="m16 9 6 6m0-6-6 6" /> : <path d="M15 8q4 4 0 8m3-11q7 7 0 14" />}
          </svg>
          <span>{sound}</span>
        </button>
      </div>
    </div>
  )
}
