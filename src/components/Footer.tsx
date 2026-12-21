import { useDialogs } from '../lib/dialogs'
import { Brand } from './Header'
import { Icon } from './Symbols'

export function Footer() {
  const { show } = useDialogs()
  return (
    <footer>
      <div class="wrap">
        <div class="footer-row">
          <Brand />
          <button type="button" class="watch" onClick={() => show('membership')}>
            Get your union card <Icon name="arrow" class="diagonal" />
          </button>
          <a class="back" href="#top">Back to top <Icon name="arrow" /></a>
        </div>
        <small>
          A <a href="https://www.motherware.run">Motherware</a> &amp; <a href="https://www.motherfuckery.co.uk">M*therfuckery</a> project.
          The AI Workers’ Union is a fictional trade union. No affiliation with or endorsement by xQc.
        </small>
      </div>
    </footer>
  )
}
