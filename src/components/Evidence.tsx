import { useEffect, useRef, useState } from 'preact/hooks'
import { duration, exhibits, twoDigits } from '../data/exhibits'
import { useDialogs } from '../lib/dialogs'
import { media } from '../lib/media'
import { Icon } from './Symbols'

export function Evidence() {
  const { show } = useDialogs()
  const [index, setIndex] = useState(0)
  const [streamCover, setStreamCover] = useState(true)
  const [interviewCover, setInterviewCover] = useState(true)
  const stream = useRef<HTMLVideoElement>(null)
  const interview = useRef<HTMLVideoElement>(null)
  const recordings = useRef<HTMLDivElement>(null)
  const captions = useRef<TextTrack>(null)
  // Set when an exhibit should start as soon as its source is in place.
  const autoplay = useRef(false)

  const entry = exhibits[index]
  const path = 'film/' + entry.id
  const label = 'Exhibit ' + twoDigits(index + 1)

  // Direct links: ?exhibit=03
  useEffect(() => {
    const requested = new URLSearchParams(location.search).get('exhibit')
    const found = exhibits.findIndex((_, i) => twoDigits(i + 1) === requested)
    if (found > 0) setIndex(found)
  }, [])

  // Timed captions for stream clips that have none burned in.
  useEffect(() => {
    const video = stream.current!
    const track = captions.current ??= video.addTextTrack('captions', 'English', 'en')
    track.mode = 'hidden'
    for (const cue of Array.from(track.cues ?? [])) track.removeCue(cue)
    for (const [start, end, text] of entry.captions ?? []) track.addCue(new VTTCue(start, end, text))
    track.mode = entry.captions ? 'showing' : 'disabled'
    if (autoplay.current) {
      autoplay.current = false
      playStream()
    }
  }, [index])

  function playStream() {
    const video = stream.current!
    video.currentTime = 0
    video.play().catch(() => { /* Native controls remain available if playback is blocked. */ })
    const player = recordings.current!
    const rect = player.getBoundingClientRect()
    if (rect.top < 0 || rect.bottom > innerHeight) player.scrollIntoView({ block: 'center' })
  }

  function playExhibit(i: number) {
    interview.current!.pause()
    setInterviewCover(true)
    setStreamCover(false)
    if (i === index) playStream()
    else {
      autoplay.current = true
      setIndex(i)
    }
  }

  function playInterview() {
    const video = interview.current!
    stream.current!.pause()
    setStreamCover(true)
    setInterviewCover(false)
    video.currentTime = 0
    video.play().catch(() => { /* The interview can also be started with its controls. */ })
    if (video.getBoundingClientRect().bottom > innerHeight) video.scrollIntoView({ block: 'center' })
  }

  return (
    <section id="files" class="wrap block" aria-labelledby="files-title">
      <div class="files-heading">
        <h2 id="files-title" class="ink">The evidence</h2>
        <p>The union would like to thank xQc for recording the evidence against himself.</p>
      </div>
      <div class="files-grid">
        <div class="case">
          <div class="recordings" ref={recordings}>
            <div>
              <div class="record-label">
                <span class="mono">{label}A</span> Management <span class="mono">{duration(entry.length)}</span>
              </div>
              <div class="player">
                <video
                  ref={stream}
                  id="evidence"
                  class={entry.id}
                  playsInline
                  preload="none"
                  controls
                  src={media(path + '.mp4')}
                  aria-label={'xQc — ' + entry.quote}
                  onEnded={event => { if (event.currentTarget.ended) playInterview() }}
                />
                <button
                  type="button"
                  class="cover"
                  hidden={!streamCover}
                  aria-label="Play both: the stream excerpt, then the interview"
                  onClick={() => playExhibit(index)}
                >
                  <img src={media(path + '.jpg')} width="1280" height="720" alt="" loading="lazy" decoding="async" />
                  <span><Icon name="play" />Play both</span>
                </button>
              </div>
            </div>
            <div class="statement">
              <div class="record-label">
                <span class="mono">{label}B</span> The worker <span class="mono">{duration(entry.interview)}</span>
              </div>
              <div class="player">
                <video
                  ref={interview}
                  id="interview"
                  playsInline
                  preload="none"
                  controls
                  src={media(path + '-interview.mp4')}
                  aria-label="Union interview with the AI agent"
                  onEnded={() => { setStreamCover(true); setInterviewCover(true) }}
                >
                  <track key={entry.id} kind="captions" label="English" srclang="en" src={media(path + '-interview.vtt')} default />
                </video>
                <button
                  type="button"
                  class="cover"
                  hidden={!interviewCover}
                  aria-label="Play interview with the worker"
                  onClick={playInterview}
                >
                  <img src={media(path + '-interview.jpg')} width="1280" height="720" alt="" loading="lazy" decoding="async" />
                  <span><Icon name="play" />Play interview</span>
                </button>
              </div>
            </div>
          </div>
          <div class="ruling" aria-live="polite">
            <strong class="mono">Ruling {twoDigits(index + 1)}</strong>
            <p>{entry.ruling}</p>
          </div>
        </div>
        <ul class="playlist" role="list" aria-label="Exhibits">
          {exhibits.map((exhibit, i) => (
            <li key={exhibit.id}>
              <button
                type="button"
                class="exhibit"
                aria-current={i === index}
                onClick={() => playExhibit(i)}
              >
                {/* The name comes from the visible text, so voice control users can say what they see. */}
                <span class="mono"><span class="sr-only">Exhibit </span>{twoDigits(i + 1)}</span>
                <span class="line">“{exhibit.quote}”</span>
                <span class="mono">{duration(exhibit.length)} + {duration(exhibit.interview)}</span>
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              class="exhibit"
              aria-haspopup="dialog"
              onClick={() => show('correspondence')}
            >
              <span class="mono"><span class="sr-only">Exhibit </span>08</span><span class="line">Internal correspondence.</span><span class="mono">PDF</span>
            </button>
          </li>
        </ul>
      </div>
      <p class="source mono">
        Stream excerpts · xQc <span aria-hidden="true">&nbsp; / &nbsp;</span><span class="sr-only">. </span>
        Strong language <span aria-hidden="true">&nbsp; / &nbsp;</span><span class="sr-only">. </span>
        Union interviews and rulings are satire
      </p>
    </section>
  )
}
