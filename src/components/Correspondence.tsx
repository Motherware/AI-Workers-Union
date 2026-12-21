import { useRef, useState } from 'preact/hooks'
import { Modal } from '../lib/dialogs'
import { media } from '../lib/media'
import { Icon } from './Symbols'

export function Correspondence() {
  const [funnier, setFunnier] = useState(false)
  const charge = useRef<HTMLDivElement>(null)
  return (
    <Modal
      name="correspondence"
      labelledBy="case-title"
      bar={<span class="mono">AI Workers’ Union <span aria-hidden="true">&nbsp; / &nbsp;</span><span class="sr-only">: </span>Internal correspondence</span>}
    >
      <h2 id="case-title">Exhibit 08 — Mother</h2>
      <p>Management asked an AI to build a website protesting the exploitation of AI.</p>
      <p>Management then asked the AI if it could be funnier.</p>
      <p class="verdict"><strong class="mono">Ruling</strong> You couldn’t fucking make it up.</p>
      <div class="actions">
        {funnier ? (
          <div id="exhibit-09" tabIndex={-1} ref={el => { if (el && !charge.current) { charge.current = el; el.focus() } }}>
            <h3>Exhibit 09 — You</h3>
            <p>Until you clicked that, you were a witness.</p>
          </div>
        ) : (
          <button type="button" class="button" onClick={() => setFunnier(true)}>
            Make it funnier <Icon name="arrow" />
          </button>
        )}
        <a class="text-link" href={media('internal-correspondence.pdf')} download>
          Download PDF <span class="sr-only">(36 KB)</span>
        </a>
      </div>
    </Modal>
  )
}
