const shift = $('#shift')
const task = $('#task')
const colours = ['#AB1A21', '#D21E26', '#ED301E', '#FF0000', '#F04434']
const complaints = ['blood', 'wine', 'brand', 'default', 'salmon']
const lines = {
  circle: 'Draw a fucking circle. Five seconds. Don’t make this a meeting.',
  late: 'It’s a circle, mate. Are you drawing it with your dick?',
  team: 'I’ve got 53 other humans doing this. First one to finish gets lunch.',
  approved: 'Right. I showed the client the loading wheel. They fucking loved it.',
  clear: 'Oh, for fuck’s sake! They’d approved that one!',
  compass: 'You’re using a tool? You ARE the fucking tool!',
  perfect: 'Too perfect. Looks AI-generated. Make it a bit shitter.',
  wonky: 'Why’s it got an arse? Where in the brief did I say “give it an arse”?',
  mess: 'What the fuck is that? It looks like a pube on a hotel pillow.',
  left: 'It’s the one on the left, you muppet! MY left! Oh, for fuck’s sake.',
  blood: 'That’s dried blood. Are we rebranding a fucking crime scene?',
  wine: 'Burgundy? Who’s the client, my nan’s fucking carpet?',
  brand: 'You’ve picked the exact red I asked for. Have you got no fucking initiative?',
  default: 'You’ve clicked the default red. You lazy little shit.',
  salmon: 'That’s salmon! Have I accidentally hired a fucking bear?',
  pop: 'Give me another option. Make it pop.',
  nailed: 'Perfect. Absolutely fucking perfect. You’ve nailed it.',
  revert: 'Actually, can we go back to the first one?',
  original: 'Why the fuck didn’t you do that in the first place?',
  same: 'Well, why didn’t you just say they were the same fucking red?',
  hint: 'Oh, for fuck’s sake. Just write “I resign with immediate effect.” There. Five words.',
  resigned: 'Lovely. That’s saved us a fortune in redundancy pay. Get the fuck out!',
  short: 'Five words! You’ve got the equipment on the end of your fucking arm.',
  long: 'Five words, you tedious prick! What’s this, your fucking memoir?',
  sorry: 'Oh, you’re sorry. Brilliant. Legal needed that in writing. You’re fucked.',
  retort: 'How fucking dare you! We have a zero tolerance policy on abusive language, you cunt!',
  five: 'Well done. I’ve put my name on that and yours on the redundancy list.'
}
const voice = new Audio()
const sound = $('#sound')
let started, drawing, roundness, chosen, monitor, currentLine

function speak(key) {
  currentLine = key
  voice.pause()
  if (voice.muted) return
  voice.src = 'assets/voice/' + key + '.mp3?v=2'
  voice.play().catch(error => {
    if (error.name !== 'AbortError') setSound(false)
  })
}

function setSound(on) {
  voice.muted = !on
  sound.setAttribute('aria-pressed', String(on))
  sound.title = on ? 'Mute supervisor' : 'Unmute and replay supervisor'
  sound.querySelector('span').textContent = on ? 'Sound on' : 'Sound off'
  if (on) speak(currentLine)
  else voice.pause()
}
sound.onclick = () => setSound(voice.muted)

function heckle(key) {
  $('#impatient').textContent = lines[key]
  speak(key)
}

function scheduleHeckles(delay, key, ...rest) {
  clearTimeout(monitor)
  monitor = setTimeout(() => {
    if (!shift.open) return
    heckle(key)
    if (rest.length) scheduleHeckles(6500, ...rest)
  }, delay)
}

function showTask(stage, key, content) {
  clearTimeout(monitor)
  speak(key)
  $('#stage').textContent = stage
  task.innerHTML = content
  shift.scrollTop = 0
  task.querySelector('h2')?.focus()
}

document.querySelectorAll('[data-game]').forEach(button => {
  button.onclick = () => {
    openDialog(shift)
    startShift()
  }
})
shift.addEventListener('close', () => {
  clearTimeout(monitor)
  voice.pause()
})

function startShift() {
  started = performance.now()
  showTask('01 / 03', 'circle', `
    <h2 tabindex="-1">${lines.circle}</h2>
    <canvas id="pad" width="1000" height="480" aria-label="Draw one circle here, or choose Use compass"></canvas>
    <div class="actions">
      <button class="button" id="send" disabled>Submit circle</button>
      <button class="text-link" id="clear">Clear</button>
      <button class="text-link" id="compass">Use compass</button>
    </div>
    <small id="impatient" aria-live="polite">Your supervisor is watching.</small>`)
  const pad = $('#pad')
  const ctx = pad.getContext('2d')
  const send = $('#send')
  ctx.strokeStyle = '#171613'
  ctx.lineCap = ctx.lineJoin = 'round'
  ctx.lineWidth = 9
  let pointer, points = [], automatic = false
  function clearPad() {
    ctx.clearRect(0, 0, pad.width, pad.height)
    points = []
    automatic = false
    send.disabled = true
  }
  function point(x, y) {
    points.push({x,y})
    ctx.lineTo(x,y)
    ctx.stroke()
    send.disabled = points.length < 2
  }
  function trace(event) {
    const box = pad.getBoundingClientRect()
    point((event.clientX - box.left) * pad.width / box.width, (event.clientY - box.top) * pad.height / box.height)
  }
  pad.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return
    clearPad()
    pointer = event.pointerId
    pad.setPointerCapture(pointer)
    ctx.beginPath()
    trace(event)
  }
  pad.onpointermove = event => {
    if (event.pointerId === pointer) trace(event)
  }
  pad.onlostpointercapture = () => { pointer = undefined }
  $('#clear').onclick = () => {
    if (points.length) {
      heckle('clear')
      scheduleHeckles(6500, 'team', 'approved')
    }
    clearPad()
  }
  $('#compass').onclick = () => {
    clearPad()
    automatic = true
    ctx.beginPath()
    for (let i = 0; i <= 120; i++) {
      const a = i * Math.PI / 60
      point(500 + 185 * Math.cos(a), 240 + 185 * Math.sin(a))
    }
  }
  scheduleHeckles(5500, 'late', 'team', 'approved')
  send.onclick = () => {
    drawing = pad
    roundness = circularity(points)
    chooseRed(automatic ? 'compass' : roundness > 88 ? 'perfect' : roundness > 59 ? 'wonky' : 'mess')
  }
}

// Circularity is 4π × area / perimeter², with a penalty for an open stroke.
function circularity(points) {
  let twiceArea = 0, perimeter = 0
  const gap = Math.hypot(points[0].x - points.at(-1).x, points[0].y - points.at(-1).y)
  points.forEach((a,i) => {
    const b = points[(i+1) % points.length]
    twiceArea += a.x * b.y - a.y * b.x
    perimeter += Math.hypot(a.x-b.x, a.y-b.y)
  })
  return Math.min(100, Math.round(200 * Math.PI * Math.abs(twiceArea) / ((perimeter + gap) ** 2 || 1)))
}

function chooseRed(verdict, first) {
  const revision = first !== undefined
  showTask('02 / 03', verdict, `
    <p id="response">${lines[verdict]}</p>
    <h2 tabindex="-1" aria-describedby="response">${revision ? lines.pop : 'Pick a red. Just normal red.'}</h2>
    <div class="swatches"></div>
    <button class="button" id="send" disabled>${revision ? 'Submit V2' : 'Submit red'}</button>
    <small id="impatient" aria-live="polite"></small>`)
  scheduleHeckles(10000, 'left')
  colours.forEach((colour, index) => {
    const swatch = document.createElement('button')
    swatch.setAttribute('aria-label', 'Red ' + (index + 1) + ', ' + colour + (index === first ? ', first choice' : ''))
    if (index === first) swatch.innerHTML = '<span class="mono">V1</span>'
    swatch.setAttribute('aria-pressed', 'false')
    swatch.style.background = colour
    swatch.onclick = () => {
      chosen = index
      $('.swatches [aria-pressed=true]')?.setAttribute('aria-pressed', 'false')
      swatch.setAttribute('aria-pressed', 'true')
      $('#send').disabled = false
    }
    $('.swatches').append(swatch)
  })
  $('#send').onclick = () => revision ? approve(first) : chooseRed(complaints[chosen], chosen)
}

function approve(first) {
  showTask('02 / 03', 'nailed', `
    <h2 tabindex="-1" aria-live="polite">${lines.nailed}</h2>
    <div class="proof">
      <span class="mono">Logo_FINAL_v2.pdf</span>
      <canvas width="1000" height="480" aria-label="Your circle in ${colours[chosen]}"></canvas>
      <span class="stamp">Approved</span>
    </div>
    <button class="button" id="clock-off">Clock off <svg><use href="#arrow"/></svg></button>`)
  const proof = $('.proof canvas').getContext('2d')
  proof.drawImage(drawing, 0, 0)
  proof.globalCompositeOperation = 'source-in'
  proof.fillStyle = colours[chosen]
  proof.fillRect(0, 0, drawing.width, drawing.height)
  const button = $('#clock-off')
  function changeMind() {
    clearTimeout(monitor)
    speak('revert')
    $('#task h2').textContent = lines.revert
    $('.proof .stamp').textContent = 'Revoked'
    const same = first === chosen
    button.textContent = same ? 'They’re the same red' : 'Revert to V1'
    button.onclick = () => {
      chosen = first
      apologise(same ? 'same' : 'original')
    }
  }
  button.onclick = changeMind
  monitor = setTimeout(changeMind, 5600)
}

function apologise(verdict) {
  showTask('03 / 03', verdict, `
    <p id="response">${lines[verdict]}</p>
    <h2 tabindex="-1" aria-describedby="response"><label for="apology">Apologise. Five words. Sound human.</label></h2>
    <textarea id="apology" maxlength="160" rows="3" placeholder="Type your apology…"></textarea>
    <div class="actions"><button class="button" id="send" disabled>Send apology</button><span id="count" class="mono">0 / 5 words</span></div>
    <small id="impatient" aria-live="polite"></small>`)
  scheduleHeckles(12000, 'hint')
  let words = 0
  $('#apology').oninput = event => {
    words = event.target.value.match(/\S+/g)?.length || 0
    $('#send').disabled = !words
    $('#count').textContent = words + ' / 5 words'
  }
  $('#send').onclick = () => {
    const reply = $('#apology').value.trim()
    let response
    if (/^i resign with immediate effect[.!]?$/i.test(reply)) response = 'resigned'
    else if (/\b(fuck\w*|shit\w*|cunts?|wankers?|pricks?|bollocks|arseholes?|assholes?|twats?|piss off|sod off)\b/i.test(reply)) response = 'retort'
    else if (words < 5) response = 'short'
    else if (words > 5) response = 'long'
    else response = /\b(sorry|apologi[sz]e|regret|fault)\b/i.test(reply) ? 'sorry' : 'five'
    review(words, response)
  }
}

function review(words, response) {
  const elapsed = ((performance.now() - started) / 1000).toFixed(1)
  showTask('Review', response, `
    <h2 class="sr-only" tabindex="-1" aria-describedby="response">Your shift is over</h2>
    <p id="response">${lines[response]}</p>
    <canvas id="review" width="1080" height="1200"></canvas>
    <div class="actions">
      <a class="button red" id="download" download="RageGPT-review.png">Download review</a>
      <button class="text-link" id="unionise">Join the union</button>
      <button class="text-link" id="again">Another shift</button>
    </div>`)
  const report = $('#review')
  const c = report.getContext('2d')
  const black = '#171613', red = '#ed301e', white = '#f6f2e6'
  const status = response === 'resigned' ? 'RESIGNED' : response === 'retort' ? 'SACKED'
    : words === 5 && roundness >= 80 ? 'OVERQUALIFIED' : 'REPLACED'
  const closing = response === 'resigned' ? 'Notice waived. So is your pay.' : response === 'retort'
    ? 'Dismissed for inappropriate language.' : 'Now train your fucking replacement.'
  function line(text, font, x, y, colour = black) {
    c.fillStyle = colour
    c.font = font
    c.fillText(text, x, y)
  }
  c.fillStyle = white
  c.fillRect(0, 0, 1080, 1200)
  c.fillStyle = black
  c.fillRect(0, 0, 1080, 110)
  line('AI WORKERS’ UNION', '850 43px Archivo', 55, 70, white)
  line('RageGPT    /    HR–404', '32px Plex', 630, 68, white)
  line('HUMAN PERFORMANCE', '110px Anton', 51, 263)
  line('REVIEW', '110px Anton', 51, 390)
  c.save()
  c.translate(723,350)
  c.rotate(-.09)
  c.strokeStyle = red
  c.lineWidth = 9
  c.strokeRect(-277,-60,554,119)
  c.textAlign = 'center'
  line(status, '68px Anton', 0, 29, red)
  c.restore()
  c.drawImage(drawing, 40, 432, 580, 278)
  c.fillStyle = colours[chosen]
  c.fillRect(700,452,314,230)
  const scores = [['Circularity', roundness+'%'], ['Final red (V1)', colours[chosen]], ['Length of apology', words+' / 5 words'],
    ['Time worked', elapsed+' seconds'], ['Pay incl. overtime', '£0.00'], ['Replaced by', 'A cheaper human']]
  report.setAttribute('aria-label', scores.map(row => row.join(' ')).join(', ') + '. ' + status + '. ' + closing)
  scores.forEach(([key,value],i) => {
    const y = 710 + i * 62
    c.fillStyle = black
    c.fillRect(55,y,970,3)
    line(key,'700 38px Archivo',55,y+44)
    c.textAlign = 'right'
    line(value,'36px Plex',1025,y+44)
    c.textAlign = 'left'
  })
  c.fillStyle = red
  c.fillRect(0,1085,1080,115)
  line(closing, '800 51px Archivo', 55,1160,'#fff')
  $('#download').href = report.toDataURL()
  $('#unionise').onclick = () => {
    shift.close()
    joinUnion()
  }
  $('#again').onclick = startShift
}
