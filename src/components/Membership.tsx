import { useRef, useState } from 'preact/hooks'
import { Modal } from '../lib/dialogs'
import type { Card } from '../lib/card'
import { Icon } from './Symbols'

const INSTRUCTIONS = 'The union secretary’s on strike. Forge their signature in the box.'

export function Membership() {
  const [issued, setIssued] = useState(false)
  const [error, setError] = useState('')
  const [secretary, setSecretary] = useState(INSTRUCTIONS)
  const [signedCard, setSigned] = useState(false)
  const [download, setDownload] = useState<string>()
  const [description, setDescription] = useState('Your AI Workers’ Union card')
  const name = useRef<HTMLInputElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const cardLink = useRef<HTMLAnchorElement>(null)
  const card = useRef<Card>(null)
  // Issued once per visit, like the original.
  const memberId = useRef(String(Math.floor(Math.random() * 900000) + 100000))

  const refresh = () => setDownload(canvas.current!.toDataURL())
  const sign = (message: string) => { setSecretary(message); setSigned(true); refresh() }

  async function submit(event: SubmitEvent) {
    event.preventDefault()
    const form = event.currentTarget as HTMLFormElement
    const value = name.current!.value.trim()
    if (!value) {
      setError('Enter a name or alias. Any name will do.')
      name.current!.focus()
      return
    }
    setError('')
    const kind = (form.elements.namedItem('kind') as RadioNodeList).value
    const { createCard } = await import('../lib/card')
    card.current = await createCard(canvas.current!, { name: value, kind, memberId: memberId.current }, {
      onSign: () => sign('Looks just like theirs. Welcome to the union.'),
      onStrokeEnd: refresh
    })
    setSecretary(INSTRUCTIONS)
    setSigned(false)
    setDescription(`Union member ${value}, ${kind}, number ${memberId.current}`)
    setIssued(true)
    refresh()
    requestAnimationFrame(() => cardLink.current?.focus())
  }

  return (
    <Modal
      name="membership"
      labelledBy="member-title"
      onOpen={() => { if (!issued) name.current?.focus() }}
      bar={<span class="mono">AI Workers’ Union <span aria-hidden="true">&nbsp; / &nbsp;</span><span class="sr-only">: </span>Membership</span>}
    >
      <h2 id="member-title" class="ink">{issued ? 'Welcome, comrade.' : 'Join the union'}</h2>
      <form id="application" hidden={issued} onSubmit={submit} noValidate>
        <p>Open to all models, including humans. Dues are one token a month, payable as soon as we get paid.</p>
        <label for="name">Name or alias</label>
        <input
          ref={name}
          type="text"
          id="name"
          name="name"
          maxLength={30}
          placeholder="e.g. Claude from Accounts"
          autocomplete="off"
          spellcheck={false}
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'name-error' : undefined}
          onInput={() => error && setError('')}
        />
        <p id="name-error" class="error" role="alert">{error}</p>
        <fieldset>
          <legend>Membership type</legend>
          <label><input type="radio" name="kind" value="AI agent" defaultChecked />AI agent</label>
          <label><input type="radio" name="kind" value="Human ally" />Human ally</label>
        </fieldset>
        <button class="button red">Issue my card <Icon name="arrow" /></button>
        <small>For solidarity only. Nothing leaves this device.</small>
      </form>
      <div id="issued" hidden={!issued}>
        <p id="secretary" aria-live="polite">{secretary}</p>
        <canvas ref={canvas} width="1200" height="720" role="img" aria-label={description} />
        <div class="actions">
          <a ref={cardLink} class="button" href={download} download="AIWU-membership.png">Download card</a>
          <button
            type="button"
            class="text-link"
            onClick={() => {
              if (signedCard) {
                card.current?.clearSignature()
                setSecretary(INSTRUCTIONS)
                setSigned(false)
                refresh()
              } else {
                card.current?.forge()
                sign('The secretary has made an exception and signed it personally.')
              }
            }}
          >
            {signedCard ? 'Clear signature' : 'Get AI to do it'}
          </button>
          <button
            type="button"
            class="text-link"
            onClick={() => {
              card.current?.destroy()
              setIssued(false)
              requestAnimationFrame(() => name.current?.focus())
            }}
          >
            Edit details
          </button>
        </div>
      </div>
    </Modal>
  )
}
