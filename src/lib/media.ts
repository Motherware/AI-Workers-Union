/** Pause every video on the page, e.g. when a dialog opens. */
export function pauseAllVideos() {
  for (const video of document.querySelectorAll('video')) video.pause()
}

/**
 * Only one film plays at a time. `play` does not bubble, so listen in the capture phase.
 * Replaces the per-player pause wiring of the old scripts.
 */
export function playOneVideoAtATime() {
  document.addEventListener('play', event => {
    if (!(event.target instanceof HTMLVideoElement)) return
    for (const video of document.querySelectorAll('video')) {
      if (video !== event.target) video.pause()
    }
  }, true)
}

/** Resolve a path in /public against the page, so the build works from any folder. */
export const media = (path: string) => import.meta.env.BASE_URL + 'assets/' + path
