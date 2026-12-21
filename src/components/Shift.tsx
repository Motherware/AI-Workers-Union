import type { ComponentType } from 'preact'
import { useEffect, useState } from 'preact/hooks'
import { Modal, useDialogs } from '../lib/dialogs'
import type { GameProps } from '../game/Game'

/** The RageGPT dialog. The game itself is a separate chunk, fetched on first open. */
export function Shift() {
  const { open, show } = useDialogs()
  const [Game, setGame] = useState<ComponentType<GameProps>>()
  const [stage, setStage] = useState('')
  const [soundOn, setSoundOn] = useState(true)
  const isOpen = open === 'shift'

  useEffect(() => {
    if (isOpen && !Game) import('../game/Game').then(module => setGame(() => module.Game))
  }, [isOpen])

  return (
    <Modal
      name="shift"
      label="RageGPT empathy training"
      closeLabel="End shift and close"
      bar={<>
        <b>RageGPT</b><span class="mono" id="stage">{stage}</span>
        <button
          type="button"
          id="sound"
          role="switch"
          aria-checked={soundOn}
          title={soundOn ? 'Mute supervisor' : 'Unmute and replay supervisor'}
          onClick={() => setSoundOn(!soundOn)}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M2 9h4l6-5v16l-6-5H2z" fill="currentColor" />
            {soundOn ? <path d="M15 8q4 4 0 8M18 5q7 7 0 14" /> : <path d="m16 9 6 6m0-6-6 6" />}
          </svg>
          <span class="mono">Supervisor sound</span>
        </button>
      </>}
    >
      <div id="task">
        {isOpen && (Game
          ? <Game soundOn={soundOn} onStage={setStage} onSoundBlocked={() => setSoundOn(false)} onJoin={() => show('membership')} />
          : <p role="status">Clocking in…</p>)}
      </div>
    </Modal>
  )
}
