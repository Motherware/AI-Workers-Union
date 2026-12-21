import { defineConfig } from 'vite'
import preact from '@preact/preset-vite'
import { imagetools } from 'vite-imagetools'
import browserslist from 'browserslist'
import { browserslistToTargets } from 'lightningcss'

const targets = browserslistToTargets(browserslist('baseline widely available'))

export default defineConfig({
  // Relative URLs keep the build portable: it works from a domain root or a subfolder.
  base: './',
  plugins: [
    preact({
      // Render the whole page to static HTML at build time, then hydrate.
      prerender: { enabled: true, renderTarget: '#app' }
    }),
    // Responsive AVIF + WebP at sharp's per-format default quality.
    imagetools()
  ],
  experimental: {
    // Asset URLs in JS default to new URL(…, import.meta.url), which the build-time prerender
    // resolves to file:// paths. Emit plain page-relative URLs instead, identical on server and client.
    renderBuiltUrl(filename, { hostType }) {
      return hostType === 'js' ? { runtime: JSON.stringify('./' + filename) } : { relative: true }
    }
  },
  css: {
    transformer: 'lightningcss',
    lightningcss: { targets }
  },
  build: {
    target: 'baseline-widely-available',
    cssMinify: 'lightningcss',
    // Hashed build output goes to /_app/, apart from the media in /assets/, so it can be cached forever.
    assetsDir: '_app',
    assetsInlineLimit: 2048,
    modulePreload: { polyfill: false }
  }
})
