const hero = document.getElementById('manifesto')
const film = hero.querySelector('video')
const toggle = hero.querySelector('.film-toggle')
const filmSound = hero.querySelector('.film-sound')
const seek = hero.querySelector('input')
const time = hero.querySelector('.film-time')
const art = hero.querySelector('img')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
let timer
let attempted = false
let visible = 0
hero.querySelector('.film-controls').hidden = false

function showSound() {
  hero.classList.toggle('unmuted', !film.muted)
  const action = film.muted ? 'Unmute' : 'Mute'
  filmSound.querySelector('span').textContent = action
  filmSound.setAttribute('aria-label', action + ' film')
  filmSound.title = action
}
function progress() {
  const t = film.currentTime
  seek.value = t
  seek.style.setProperty('--time', t / 15 * 100 + '%')
  if (!film.ended) time.textContent = '0:' + String(Math.ceil(15 - t)).padStart(2,'0')
}
function play() {
  attempted = true
  clearTimeout(timer)
  if (film.ended) film.currentTime = 0
  film.play().catch(() => { /* Keep the poster and manual play control if autoplay is blocked. */ })
}
function playPause() {
  if (film.paused) play()
  else film.pause()
}
toggle.onclick = art.onclick = film.onclick = playPause
filmSound.onclick = () => {
  film.muted = !film.muted
}
seek.oninput = () => { film.currentTime = +seek.value; progress() }
film.onvolumechange = showSound
film.ontimeupdate = progress
film.onplaying = () => {
  video.pause()
  interview.pause()
  hero.classList.add('started','playing')
  toggle.setAttribute('aria-label','Pause film')
}
film.onpause = () => {
  hero.classList.remove('playing')
  toggle.setAttribute('aria-label','Play film')
}
film.onended = () => {
  hero.classList.remove('started','playing')
  time.textContent = '0:15'
  toggle.setAttribute('aria-label','Replay film')
  toggle.querySelector('span').textContent = 'Replay film'
}
showSound()

// Give the artwork a beat before the first play. Never compete with the exhibits or game.
function checkView() {
  clearTimeout(timer)
  if (visible < .4 || document.hidden || document.querySelector('dialog[open]') || !video.paused || !interview.paused) {
    film.pause()
  } else if (visible >= .99 && !attempted && !motion.matches && !navigator.connection?.saveData) {
    timer = setTimeout(play, 2000)
  }
}
new IntersectionObserver(([entry]) => {
  visible = entry.intersectionRatio
  checkView()
}, {threshold:[.4,.99]}).observe(hero)
document.addEventListener('visibilitychange', checkView)
for (const dialog of document.querySelectorAll('dialog')) {
  new MutationObserver(checkView).observe(dialog, {attributes:true, attributeFilter:['open']})
}
for (const player of [video,interview]) player.addEventListener('play', checkView)
motion.onchange = checkView
