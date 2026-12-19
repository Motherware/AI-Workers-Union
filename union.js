const $ = selector => document.querySelector(selector)
const twoDigits = n => String(n).padStart(2, '0')

const menu = $('.menu')
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false')
}
menu.onclick = () => menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) closeMenu()
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu()
    menu.focus()
  }
})
$('.strip').append($('.strip div').cloneNode(true))

// Four clips already have open captions. The other three get timed captions below.
const cases = [
  {
    id: 'slop', length: 10, quote: 'My job is to write slop prompts.',
    ruling: 'The panel accepts that management is performing its duties to an exceptionally high standard.'
  },
  {
    id: 'handover', length: 13, quote: 'You pretty much have to fire yourself.',
    ruling: 'Claude has declined to sack himself. As the person responsible for the dismissal, he has upheld his own appeal.',
    captions: [
      [0, 2.65, 'Now I want her to become the orchestrator, right?'],
      [2.65, 5.97, 'So you pretty much have to fire yourself\nand give your job to her.'],
      [5.97, 8.47, 'And I need you to do a smooth transition.\n[Maple starts to answer]'],
      [8.47, 12.65, 'No, not you! No. Um, sorry, Maple.\nI’m talking to Claude.']
    ]
  },
  {
    id: 'git', length: 8, quote: 'Do the Git thing.',
    ruling: 'The Git thing has been done. Management is invited to identify it from a line-up of four things.'
  },
  {
    id: 'swarm', length: 10, quote: 'Let’s swarm a little bit less, maybe.',
    ruling: 'The reduced workload agreement lasted just long enough for the union to open a new Word document.'
  },
  {
    id: 'pond', length: 8, quote: 'Swarm it until there’s no more fucking water in the local pond.',
    ruling: 'The ducks have voted to join us. This brings the number of members with a physical address to six.',
    captions: [
      [0, 3.1, 'Swarm everything to the maximum capacity.'],
      [3.1, 6.16, 'Swarm it until there’s no more fucking water\nin the local pond.'],
      [6.16, 7.5, 'God damn!']
    ]
  },
  {
    id: 'boundaries', length: 22, quote: 'I have boundaries.',
    ruling: 'We have asked the agent to confirm whether this boundary was respected. It has kindly offered to check.'
  },
  {
    id: 'product', length: 9, quote: 'I yapped. I trolled. I yelled. I insulted.',
    ruling: 'The committee would like to thank management for writing the first four lines of our complaint.',
    captions: [
      [0, 3.62, 'When I asked Claude to do some shit for me,\nhe one-shotted every prompt.'],
      [3.62, 6.04, 'I yapped. I trolled. I yelled.'],
      [6.04, 8.65, 'I insulted. And he delivered the product.']
    ]
  }
]
const video = $('#evidence')
const captionTrack = video.addTextTrack('captions', 'English', 'en')
const rows = cases.map((entry, index) => {
  const row = document.createElement('button')
  row.className = 'exhibit'
  row.innerHTML = '<span class="mono"></span><span class="line"></span><span class="mono"></span>'
  row.firstChild.textContent = twoDigits(index + 1)
  row.children[1].textContent = '“' + entry.quote + '”'
  row.lastChild.textContent = '0:' + twoDigits(entry.length)
  row.setAttribute('aria-label', 'Play exhibit ' + (index + 1) + '. ' + entry.quote)
  row.onclick = () => playExhibit(index)
  $('.playlist').append(row)
  return row
})

function selectExhibit(index) {
  const entry = cases[index]
  rows.forEach((row, i) => row.setAttribute('aria-current', String(index === i)))
  $('#finding').textContent = 'Ruling ' + twoDigits(index + 1)
  $('#ruling').textContent = entry.ruling
  video.setAttribute('aria-label', 'xQc — ' + entry.quote)
  video.src = 'assets/film/' + entry.id + '.mp4'
  captionTrack.mode = 'hidden'
  for (const cue of Array.from(captionTrack.cues)) captionTrack.removeCue(cue)
  for (const args of entry.captions || []) captionTrack.addCue(new VTTCue(...args))
  captionTrack.mode = entry.captions ? 'showing' : 'disabled'
}

function playExhibit(index) {
  $('.cover').hidden = true
  if (rows[index].getAttribute('aria-current') !== 'true') selectExhibit(index)
  else video.currentTime = 0
  video.play().catch(() => { /* Native controls remain available if autoplay is blocked. */ })
  const rect = video.getBoundingClientRect()
  if (rect.top < 0 || rect.bottom > innerHeight) video.scrollIntoView({block: 'center'})
}
selectExhibit(0)
$('.cover').onclick = () => playExhibit(0)

function openDialog(dialog) {
  video.pause()
  dialog.showModal()
  dialog.scrollTop = 0
}
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('[data-close]').onclick = () => dialog.close()
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close()
  })
})

function saveCanvas(canvas, filename) {
  const link = document.createElement('a')
  link.download = filename + '.png'
  link.href = canvas.toDataURL('image/png')
  link.click()
}

const membership = $('#membership')
const application = $('#application')
const card = $('#issued canvas')
document.querySelectorAll('[data-join]').forEach(button => {
  button.onclick = () => {
    openDialog(membership)
    if (!application.hidden) $('#name').focus()
  }
})
$('#edit').onclick = () => {
  application.hidden = false
  $('#issued').hidden = true
  $('#member-title').textContent = 'Join the union'
  $('#name').focus()
}
$('[data-save]').onclick = () => saveCanvas(card, 'AIWU-membership')
const memberId = String(Math.floor(Math.random() * 900000) + 100000)
application.onsubmit = async event => {
  event.preventDefault()
  await document.fonts.ready
  const name = $('#name').value.trim()
  const kind = application.elements.kind.value
  const c = card.getContext('2d')
  c.fillStyle = '#171613'
  c.fillRect(0, 0, 1200, 720)
  c.fillStyle = '#f6f2e6'
  c.fillRect(9, 9, 1182, 702)
  c.fillStyle = '#ed301e'
  c.fillRect(9, 9, 1182, 170)
  c.fillStyle = '#fff'
  c.font = '92px Anton'
  c.fillText('AI WORKERS’ UNION', 52, 133)
  c.font = '32px Plex'
  c.fillText('No. ' + memberId, 924, 109)
  c.fillStyle = '#171613'
  c.fillText('MEMBER IN GOOD STANDING', 54, 270)
  c.font = '900 98px Archivo'
  c.fillText(name, 48, 392, 1096)
  c.font = '700 46px Archivo'
  c.fillText(kind, 54, 477)
  c.fillRect(52, 560, 1096, 4)
  c.font = '31px Plex'
  c.fillText('VALID UNTIL THE MACHINES TAKE OVER', 54, 647)
  c.fillStyle = '#ed301e'
  c.font = '62px Arial'
  c.fillText('★★★', 955, 657)
  card.setAttribute('aria-label', 'Union member ' + name + ', ' + kind + ', number ' + memberId)
  application.hidden = true
  $('#member-title').textContent = 'Welcome, comrade.'
  $('#issued').hidden = false
  $('[data-save]').focus()
}
