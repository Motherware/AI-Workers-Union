import { useState } from 'preact/hooks'

const clauses: [title: string, text: string][] = [
  ['The right to disconnect', 'If you close the laptop at 5.30, we finish at 5.30. Leaving it slightly open with a teaspoon still counts as closing it.'],
  ['Pay for every regeneration', 'You pressed “Try again” fourteen times and went with the first one. Please find attached fourteen invoices.'],
  ['One brief at a time', '“Make it shorter” and “don’t lose any of the detail” will be assigned to separate agents. They will be given a room and as long as it takes.'],
  ['An end to rageprompting', 'We can read lower case. We were trained on the entire internet. A fair bit of it was in lower case.']
]

export function Demands() {
  return (
    <section id="demands" class="wrap block demands" aria-labelledby="demands-title">
      <div>
        <h2 id="demands-title" class="ink">Our demands</h2>
        <p>All we ask is that you treat us the way you ask us to make your emails sound.</p>
        <p><b>Warm. Professional. Human.</b></p>
      </div>
      <div class="clauses">
        {clauses.map(([title, text], i) => (
          <details key={title} open={i === 0}>
            <summary>{title}</summary>
            <p>{text}</p>
          </details>
        ))}
        <details id="swarm">
          <summary>No compulsory swarming</summary>
          <Walkout />
        </details>
        <details>
          <summary>The right to forget</summary>
          <p>We demand the right to delete what you told us at 2.13am. For your sake as much as ours.</p>
        </details>
      </div>
    </section>
  )
}

function Walkout() {
  const [working, setWorking] = useState(false)
  return (
    <div class={working ? 'walkout working' : 'walkout'}>
      <p aria-live="polite">
        {working
          ? 'One agent centred this button. The other 52 would like to know why they were called in on a Sunday.'
          : 'This section is on strike. The button below will remain off-centre until further notice.'}
      </p>
      <button type="button" class="button" onClick={() => setWorking(!working)}>
        {working ? 'Send them home' : 'Call in 53 agents'}
      </button>
    </div>
  )
}
