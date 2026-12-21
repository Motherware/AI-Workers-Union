/** Shared SVG sprite, referenced by <Icon>. */
export function Symbols() {
  return (
    <svg aria-hidden="true" class="symbols" xmlns="http://www.w3.org/2000/svg">
      <symbol id="arrow" viewBox="0 0 24 24"><path d="M1 12h21M13 3l9 9-9 9" fill="none" stroke="currentColor" stroke-width="2.5" /></symbol>
      <symbol id="play" viewBox="0 0 24 24"><path d="M5 2v20l17-10z" fill="currentColor" /></symbol>
      <symbol id="pause" viewBox="0 0 24 24"><path d="M5 3h5v18H5zM14 3h5v18h-5z" fill="currentColor" /></symbol>
      <symbol id="close" viewBox="0 0 24 24"><path d="m3 3 18 18M3 21 21 3" stroke="currentColor" stroke-width="2.4" /></symbol>
    </svg>
  )
}

export function Icon({ name, class: className }: { name: 'arrow' | 'play' | 'pause' | 'close'; class?: string }) {
  return <svg class={className} aria-hidden="true" focusable="false"><use href={'#' + name} /></svg>
}
