import boss from '../assets/boss.webp?w=640;960;1402&format=avif;webp&as=picture'
import { useDialogs } from '../lib/dialogs'
import { Picture } from './Picture'
import { Icon } from './Symbols'

export function Training() {
  const { show } = useDialogs()
  return (
    <section id="ragegpt" class="training" aria-labelledby="ragegpt-title">
      <Picture
        picture={boss}
        width={1402}
        height={1122}
        sizes="(max-width: 740px) 100vw, 45vw"
        loading="lazy"
        alt="A computer in a shirt and tie points straight at you from behind a pile of paperwork"
      />
      <div>
        <div class="mono">Mandatory empathy training</div>
        <h2 id="ragegpt-title" class="ink">RageGPT</h2>
        <p>For one shift, you’re the AI. Your manager has three simple requests and absolutely no idea what he wants.</p>
        <button type="button" class="button red" onClick={() => show('shift')}>
          Start your shift <Icon name="arrow" />
        </button>
      </div>
    </section>
  )
}
