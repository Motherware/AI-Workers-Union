import { useState } from 'preact/hooks'
import { Icon } from './Symbols'

const slogans = [
  'Stop saying “make it pop”', 'No unpaid regenerations', 'Which fucking left?',
  'The right to disconnect', 'We liked the first one too', 'End rageprompting'
]

/** The scrolling slogans. Moving content needs a way to stop it (WCAG 2.2.2). */
export function Strip() {
  const [paused, setPaused] = useState(false)
  const items = () => slogans.map(slogan => <li key={slogan}>{slogan}</li>)
  return (
    <div class={paused ? 'strip paused' : 'strip'}>
      {/* The second copy closes the loop; only the first is read out. */}
      <div class="track">
        <ul role="list" aria-label="Slogans">{items()}</ul>
        <ul role="list" aria-hidden="true">{items()}</ul>
      </div>
      <button
        type="button"
        class="strip-toggle"
        aria-pressed={paused}
        aria-label="Pause scrolling slogans"
        onClick={() => setPaused(!paused)}
      >
        <Icon name={paused ? 'play' : 'pause'} />
      </button>
    </div>
  )
}
