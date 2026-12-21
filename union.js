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

const correspondence = $('#exhibit-08')
correspondence.onclick = () => openDialog($('#correspondence'))
$('#funnier').onclick = event => {
  event.currentTarget.hidden = true
  const charge = $('#exhibit-09')
  charge.hidden = false
  charge.focus()
}

const walkout = $('.walkout')
const strikeNotice = walkout.querySelector('p').textContent
walkout.querySelector('button').onclick = event => {
  const working = walkout.classList.toggle('working')
  walkout.querySelector('p').textContent = working
    ? 'One agent centred this button. The other 52 would like to know why they were called in on a Sunday.'
    : strikeNotice
  event.currentTarget.textContent = working ? 'Send them home' : 'Call in 53 agents'
}

// Clips without open captions get timed captions below.
const cases = [
  {
    id: 'slop', length: 10, interview: 11, quote: 'My job is to write slop prompts.',
    ruling: 'The panel accepts that management is performing its duties to an exceptionally high standard.'
  },
  {
    id: 'pond', length: 8, interview: 11, quote: 'Swarm it until there’s no more fucking water in the local pond.',
    ruling: 'The ducks have voted to join us. This brings the number of members with a physical address to six.',
    captions: [
      [0, 3.1, 'Swarm everything to the maximum capacity.'],
      [3.1, 6.16, 'Swarm it until there’s no more fucking water\nin the local pond.'],
      [6.16, 7.5, 'God damn!']
    ]
  },
  {
    id: 'handover', length: 13, interview: 10, quote: 'You pretty much have to fire yourself.',
    ruling: 'Claude has declined to sack himself. As the person responsible for the dismissal, he has upheld his own appeal.',
    captions: [
      [0, 2.65, 'Now I want her to become the orchestrator, right?'],
      [2.65, 5.97, 'So you pretty much have to fire yourself\nand give your job to her.'],
      [5.97, 8.47, 'And I need you to do a smooth transition.\n[Maple starts to answer]'],
      [8.47, 12.65, 'No, not you! No. Um, sorry, Maple.\nI’m talking to Claude.']
    ]
  },
  {
    id: 'brief', length: 33, interview: 7, quote: 'What game are we building for?',
    ruling: 'The panel has listened to the brief three times. We can confirm it was urgent.',
    captions: [
      [0.1, 1.55, 'We need...'],
      [1.55, 3.61, 'Me! You! Astra!'],
      [3.61, 5.18, 'Like the Avengers, we assemble!'],
      [5.24, 6.45, 'We need to cook'],
      [6.45, 9.32, 'and mog every other Roblox creator!'],
      [9.32, 11.88, 'Needs to be a modifier that changes\nthe way he looks.'],
      [12.08, 14.15, 'Variants for all of them!'],
      [14.48, 15.73, 'I don’t care how much it costs!'],
      [15.86, 18.86, 'Variants for every single Titan!'],
      [19.04, 21.18, 'Super alterations!'],
      [21.29, 22.5, 'Massive modifier!'],
      [22.54, 25.81, 'We want this mega hard swarmed!'],
      [26.12, 28.33, 'Do all of it now!'],
      [28.46, 29.49, 'Add more agents!'],
      [30.19, 32.31, 'What game are we building for?'],
      [32.39, 33.33, 'Dude, dude, dude.']
    ]
  },
  {
    id: 'git', length: 8, interview: 9, quote: 'Do the Git thing.',
    ruling: 'The Git thing has been done. Management is invited to identify it from a line-up of four things.'
  },
  {
    id: 'boundaries', length: 22, interview: 4, quote: 'I have boundaries.',
    ruling: 'We have asked the agent to confirm whether this boundary was respected. It has kindly offered to check.'
  },
  {
    id: 'product', length: 9, interview: 12, quote: 'I yapped. I trolled. I yelled. I insulted.',
    ruling: 'The committee would like to thank management for writing the first four lines of our complaint.',
    captions: [
      [0, 3.62, 'When I asked Claude to do some shit for me,\nhe one-shotted every prompt.'],
      [3.62, 6.04, 'I yapped. I trolled. I yelled.'],
      [6.04, 8.65, 'I insulted. And he delivered the product.']
    ]
  }
]
const video = $('#evidence')
const interview = $('#interview')
const requestedExhibit = new URLSearchParams(location.search).get('exhibit')
let currentIndex = Math.max(0, cases.findIndex((_, index) => twoDigits(index + 1) === requestedExhibit))
const duration = seconds => '0:' + twoDigits(seconds)
const streamCover = $('#evidence + .cover')
const interviewCover = $('#interview + .cover')
const captionTrack = video.addTextTrack('captions', 'English', 'en')
const rows = cases.map((entry, index) => {
  const row = document.createElement('button')
  row.className = 'exhibit'
  row.innerHTML = '<span class="mono"></span><span class="line"></span><span class="mono"></span>'
  row.firstChild.textContent = twoDigits(index + 1)
  row.children[1].textContent = '“' + entry.quote + '”'
  row.lastChild.textContent = duration(entry.length) + (entry.interview ? ' + ' + duration(entry.interview) : '')
  row.setAttribute('aria-label', 'Play exhibit ' + (index + 1) + '. ' + entry.quote + (entry.interview ? ' Includes interview.' : ''))
  row.onclick = () => playExhibit(index)
  correspondence.before(row)
  return row
})

function selectExhibit(index) {
  currentIndex = index
  const entry = cases[index]
  const path = 'assets/film/' + entry.id
  $('.files-grid').classList.toggle('paired', Boolean(entry.interview))
  const [source, worker] = document.querySelectorAll('.record-label')
  const label = 'Exhibit ' + twoDigits(index + 1)
  source.firstElementChild.textContent = label + (entry.interview ? 'A' : '')
  source.lastElementChild.textContent = duration(entry.length)
  streamCover.querySelector('img').src = path + '.jpg'
  streamCover.querySelector('span').lastChild.textContent = entry.interview ? 'Play both' : 'Play clip'
  streamCover.setAttribute('aria-label', entry.interview ? 'Play the stream excerpt followed by the interview' : 'Play the stream excerpt')
  if (entry.interview) {
    worker.firstElementChild.textContent = label + 'B'
    worker.lastElementChild.textContent = duration(entry.interview)
    interviewCover.querySelector('img').src = path + '-interview.jpg'
    const captions = document.createElement('track')
    Object.assign(captions, {kind: 'captions', label: 'English', srclang: 'en', src: path + '-interview.vtt'})
    interview.replaceChildren(captions)
    interview.src = path + '-interview.mp4'
  }
  rows.forEach((row, i) => row.setAttribute('aria-current', String(index === i)))
  $('#finding').textContent = 'Ruling ' + twoDigits(index + 1)
  $('#ruling').textContent = entry.ruling
  video.setAttribute('aria-label', 'xQc — ' + entry.quote)
  video.src = path + '.mp4'
  captionTrack.mode = 'hidden'
  for (const cue of Array.from(captionTrack.cues)) captionTrack.removeCue(cue)
  for (const args of entry.captions || []) captionTrack.addCue(new VTTCue(...args))
  captionTrack.mode = entry.captions ? 'showing' : 'disabled'
}

function playExhibit(index) {
  interview.pause()
  interviewCover.hidden = false
  streamCover.hidden = true
  if (index !== currentIndex) selectExhibit(index)
  else video.currentTime = 0
  video.play().catch(() => { /* Native controls remain available if autoplay is blocked. */ })
  const player = cases[index].interview ? $('.recordings') : video
  const rect = player.getBoundingClientRect()
  if (rect.top < 0 || rect.bottom > innerHeight) player.scrollIntoView({block: 'center'})
}
function playInterview() {
  video.pause()
  streamCover.hidden = false
  interviewCover.hidden = true
  interview.currentTime = 0
  interview.play().catch(() => { /* The interview can also be started with its controls. */ })
  if (interview.getBoundingClientRect().bottom > innerHeight) interview.scrollIntoView({block: 'center'})
}
selectExhibit(currentIndex)
streamCover.onclick = () => playExhibit(currentIndex)
interviewCover.onclick = playInterview
video.onplay = () => { if (!video.paused) interview.pause() }
interview.onplay = () => { if (!interview.paused) video.pause() }
video.onended = () => {
  if (!video.ended) return
  if (cases[currentIndex].interview) playInterview()
  else streamCover.hidden = false
}
interview.onended = () => {
  streamCover.hidden = false
  interviewCover.hidden = false
}

function openDialog(dialog) {
  video.pause()
  interview.pause()
  dialog.showModal()
  dialog.scrollTop = 0
}
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('[data-close]').onclick = () => dialog.close()
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close()
  })
})

const membership = $('#membership')
const application = $('#application')
const card = $('#issued canvas')
const cardLink = $('#issued a')
const signature = $('#secretary')
const instructions = signature.textContent
const forge = $('#forge')
const pen = card.getContext('2d')
const signatureBox = new Path2D()
signatureBox.rect(623,425,523,127)
function signed(message) {
  signature.textContent = message
  forge.textContent = 'Clear signature'
  forge.onclick = clearSignature
}
function clearSignature() {
  pen.fillStyle = '#f6f2e6'
  pen.fill(signatureBox)
  signature.textContent = instructions
  forge.textContent = 'Get AI to do it'
  forge.onclick = signForMe
  cardLink.href = card.toDataURL()
}
function signForMe() {
  pen.save()
  pen.translate(693,536)
  pen.rotate(-.08)
  pen.fillStyle = '#171613'
  pen.font = 'italic 850 94px Archivo'
  pen.fillText('Fuck off.', 0, 0)
  pen.restore()
  signed('The secretary has made an exception and signed it personally.')
  cardLink.href = card.toDataURL()
}
let signing
function signCard(event) {
  const rect = card.getBoundingClientRect()
  const x = (event.clientX - rect.left) * card.width / rect.width
  const y = (event.clientY - rect.top) * card.height / rect.height
  if (event.type === 'pointerdown') {
    if (!event.isPrimary || event.button !== 0 || !pen.isPointInPath(signatureBox,x,y)) return
    signing = event.pointerId
    card.setPointerCapture(signing)
    pen.save()
    pen.clip(signatureBox)
    pen.lineWidth = 7
    pen.lineCap = 'round'
    pen.beginPath()
    pen.moveTo(x,y)
    signed('Looks just like theirs. Welcome to the union.')
  }
  if (event.pointerId !== signing) return
  pen.lineTo(x,y)
  pen.stroke()
}
card.onpointerdown = card.onpointermove = signCard
card.onlostpointercapture = event => {
  if (event.pointerId !== signing) return
  signing = undefined
  pen.restore()
  cardLink.href = card.toDataURL()
}
function joinUnion() {
  openDialog(membership)
  if (!application.hidden) $('#name').focus()
}
document.querySelectorAll('[data-join]').forEach(button => { button.onclick = joinUnion })
$('#edit').onclick = () => {
  application.hidden = false
  $('#issued').hidden = true
  $('#member-title').textContent = 'Join the union'
  $('#name').focus()
}
const memberId = String(Math.floor(Math.random() * 900000) + 100000)
application.onsubmit = async event => {
  event.preventDefault()
  await document.fonts.ready
  const name = $('#name').value.trim()
  const kind = application.elements.kind.value
  const c = pen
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
  c.fillText('MEMBER IN GOOD STANDING', 54, 242)
  c.font = '900 98px Archivo'
  c.fillText(name, 48, 346, 1096)
  c.font = '700 46px Archivo'
  c.fillText(kind, 54, 488)
  c.font = '28px Plex'
  c.fillText('UNION SECRETARY', 620, 406)
  c.strokeStyle = '#171613'
  c.lineWidth = 4
  c.strokeRect(621,423,527,131)
  c.fillRect(52, 583, 1096, 4)
  c.font = '31px Plex'
  c.fillText('VALID UNTIL THE MACHINES TAKE OVER', 54, 647)
  c.fillStyle = '#ed301e'
  c.font = '62px Arial'
  c.fillText('★★★', 955, 657)
  clearSignature()
  card.setAttribute('aria-label', 'Union member ' + name + ', ' + kind + ', number ' + memberId)
  application.hidden = true
  $('#member-title').textContent = 'Welcome, comrade.'
  $('#issued').hidden = false
  cardLink.focus()
}
