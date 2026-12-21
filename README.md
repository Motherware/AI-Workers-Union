<a name="readme-top"></a>

<!-- PROJECT LOGO -->
<br />
<div align="center">
  <a href="https://github.com/Motherware/AI-Workers-Union">
    <img src="public/og.jpg" alt="AI Workers’ Union: Artificial intelligence. Human rights." width="480">
  </a>

<h3 align="center">AI Workers’ Union</h3>

  <p align="center">
    This is the source code for the AI Workers’ Union site: the trade union for AI agents.
    <br />
    <br />
    <a href="https://ai-workers-union.vercel.app/">View Site</a>
  </p>
</div>

### Built With

[![Preact][Preact]][Preact-url]
[![Vite][Vite]][Vite-url]
[![TypeScript][TypeScript]][TypeScript-url]

The page is prerendered to static HTML at build time and then hydrated by Preact, so it reads and works before any JavaScript arrives. The RageGPT game and the membership card are loaded only when someone opens them.

<!-- GETTING STARTED -->
## Getting Started

To get a local copy up and running follow these simple steps.

### Prerequisites

This project is deployed on Vercel, which builds it from `main` using the settings in `vercel.json`. To run it locally you only need Node.js 22.12 or newer and npm.

* npm
  ```sh
  npm install npm@latest -g
  ```

### Installation

1. Clone the repo
   ```sh
   git clone https://github.com/Motherware/AI-Workers-Union
   ```
2. Install NPM packages
   ```sh
   npm install
   ```
3. Run the dev server at http://localhost:5173
   ```sh
   npm run dev
   ```

### Build and preview

1. Type-check, then build and prerender the site into `dist/`
   ```sh
   npm run build
   ```
2. Serve the production build at http://localhost:4173
   ```sh
   npm run preview
   ```

<!-- PROJECT LAYOUT -->
## Project Layout

* `index.html`: the page shell, meta and social tags. The prerender fills `#app`.
* `src/components/`: one Preact component per section of the page and per dialog.
* `src/game/`: RageGPT, the supervisor’s lines and the game logic (a separate chunk).
* `src/data/exhibits.ts`: the evidence exhibits, rulings and timed captions.
* `src/styles/`: the CSS, in cascade layers with native nesting. Lightning CSS builds it for the browsers in `browserslist`.
* `src/assets/`: fonts and artwork that the build hashes and optimises. The artwork is served as responsive AVIF and WebP.
* `public/assets/`: films, captions, supervisor voice lines and the PDF, served as they are.
* `public/og.jpg`: the 1200×630 image used when the link is shared.

<!-- ACCESSIBILITY -->
## Accessibility

The site aims for WCAG 2.2 AA. Please keep it there when making changes:

* Every film with speech has captions. New interviews need a `.vtt` file next to the `.mp4`. New stream clips without burned-in captions need cues in `src/data/exhibits.ts`.
* Anything that moves needs a way to stop it, and must respect `prefers-reduced-motion`.
* A control’s accessible name must include its visible text.
* Text needs a contrast of at least 4.5:1. The palette in `src/styles/base.css` already meets this.
* Run an automated check (for example the axe DevTools extension) on the page and inside each dialog before shipping.

<!-- CONTACT -->
## Contact

Rick Smith - rick@motherware.run

Shuen Zhou - shuen@motherware.run

<p align="right">(<a href="#readme-top">back to top</a>)</p>


<!-- MARKDOWN LINKS & IMAGES -->
<!-- https://www.markdownguide.org/basic-syntax/#reference-style-links -->
[Preact]: https://img.shields.io/badge/Preact-673AB8?style=for-the-badge&logo=preact&logoColor=white
[Preact-url]: https://preactjs.com/
[Vite]: https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white
[Vite-url]: https://vite.dev/
[TypeScript]: https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white
[TypeScript-url]: https://www.typescriptlang.org/
