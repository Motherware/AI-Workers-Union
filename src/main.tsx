import { hydrate, render } from 'preact'
import { App } from './App'
import { playOneVideoAtATime } from './lib/media'
import './styles/index.css'

if (typeof window !== 'undefined') {
  const root = document.getElementById('app')!
  playOneVideoAtATime()
  // The build prerenders the page, so attach to the existing markup. Dev starts empty.
  if (root.firstElementChild) hydrate(<App />, root)
  else render(<App />, root)
}

/** Called once at build time by @preact/preset-vite to write static HTML. */
export async function prerender() {
  const { renderToStringAsync } = await import('preact-render-to-string')
  return { html: await renderToStringAsync(<App />) }
}
