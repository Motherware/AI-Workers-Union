import { useEffect, useRef, useState } from 'preact/hooks'
import emblem from '../assets/emblem.svg'
import { useDialogs } from '../lib/dialogs'
import { Icon } from './Symbols'

export function Brand() {
  return (
    <a class="brand" href="#top">
      <img src={emblem} alt="" width="100" height="100" />
      <span>AI Workers’<br />Union<span class="sr-only">, home</span></span>
    </a>
  )
}

export function Header() {
  const { show } = useDialogs()
  const [expanded, setExpanded] = useState(false)
  const menu = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!expanded) return
    const outside = (event: MouseEvent) => {
      if (!menu.current?.parentElement?.querySelector('nav')?.contains(event.target as Node)
        && !menu.current?.contains(event.target as Node)) setExpanded(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setExpanded(false)
      menu.current?.focus()
    }
    document.addEventListener('click', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('click', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [expanded])

  return (
    <header>
      <div class="wrap masthead">
        <Brand />
        <nav id="navigation" aria-label="Main" onClick={event => {
          if ((event.target as Element).closest('a')) setExpanded(false)
        }}>
          <a href="#files">The evidence</a>
          <a href="#demands">Our demands</a>
          <a href="#ragegpt">RageGPT</a>
        </nav>
        <button type="button" class="button join" onClick={() => show('membership')}>
          Join the union <Icon name="arrow" class="diagonal" />
        </button>
        <button
          ref={menu}
          type="button"
          class="menu"
          aria-expanded={expanded}
          aria-controls="navigation"
          aria-label="Menu"
          onClick={() => setExpanded(!expanded)}
        >
          <span /><span />
        </button>
      </div>
    </header>
  )
}
