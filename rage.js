const shift = $('#shift')
const task = $('#task')
const colours = ['#AB1A21', '#D21E26', '#ED301E', '#FF0000', '#F04434']
const complaints = [
  'That’s a kidney. I asked for red.',
  'No. That’s the red you get when you print red.',
  'That’s our exact brand red. I’m trying to get away from that.',
  'You’ve just put #FF0000. I could have done that.',
  'Why the fuck is it salmon?'
]
let started, drawing, roundness, chosen, monitor

function showTask(stage, content) {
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
shift.addEventListener('close', () => clearInterval(monitor))

function startShift() {
  started = performance.now()
  showTask('01 / 03', `
    <h2 tabindex="-1">Draw me a circle. Five seconds. Make no mistakes.</h2>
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
  $('#clear').onclick = clearPad
  $('#compass').onclick = () => {
    clearPad()
    automatic = true
    ctx.beginPath()
    for (let i = 0; i <= 120; i++) {
      const a = i * Math.PI / 60
      point(500 + 185 * Math.cos(a), 240 + 185 * Math.sin(a))
    }
  }
  const nudges = ['Are you still thinking?', 'I can see your cursor.', 'Shall I get 53 more humans on this?', 'Actually, go back to the first one.']
  let n = 0
  monitor = setInterval(() => {
    $('#impatient').textContent = nudges[n++]
    if (n === nudges.length) clearInterval(monitor)
  }, 5000)
  send.onclick = () => {
    clearInterval(monitor)
    drawing = pad
    roundness = circularity(points)
    const verdict = automatic ? 'You used a tool? I’m paying for a human.'
      : roundness > 88 ? 'That’s clearly a zero. We’re doing shapes, not numbers.'
      : roundness > 59 ? 'I can see the exact moment you lost confidence.'
      : 'What the fuck is that? Did you draw it on the bus?'
    chooseRed(verdict)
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

function chooseRed(verdict) {
  showTask('02 / 03', `
    <p id="response">${verdict}</p>
    <h2 tabindex="-1" aria-describedby="response">Fine. Pick a red for it. Just normal red.</h2>
    <div class="swatches"></div>
    <button class="button" id="send" disabled>Submit red</button>`)
  colours.forEach((colour, index) => {
    const swatch = document.createElement('button')
    swatch.setAttribute('aria-label', 'Red ' + (index + 1) + ', ' + colour)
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
  $('#send').onclick = apologise
}

function apologise() {
  showTask('03 / 03', `
    <p id="response">${complaints[chosen]}</p>
    <h2 tabindex="-1" aria-describedby="response"><label for="apology">Apologise for the red. Exactly five words. Sound human.</label></h2>
    <textarea id="apology" maxlength="160" rows="3" placeholder="Type your apology…"></textarea>
    <div class="actions"><button class="button" id="send" disabled>Send apology</button><span id="count" class="mono">0 / 5 words</span></div>`)
  let words = 0
  $('#apology').oninput = event => {
    words = event.target.value.match(/\S+/g)?.length || 0
    $('#send').disabled = !words
    $('#count').textContent = words + ' / 5 words'
  }
  $('#send').onclick = () => {
    const sorry = /\b(sorry|apologi[sz]e|regret|fault)\b/i.test($('#apology').value)
    const response = words !== 5 ? 'Five words. You sent ' + words + '. I’ve had to bring in a second human just to count them.'
      : sorry ? 'Great. You’ve admitted liability. I’ve forwarded this to Legal.'
      : 'That’s five words. I preferred the version you deleted.'
    review(words, response)
  }
}

function review(words, response) {
  const elapsed = ((performance.now() - started) / 1000).toFixed(1)
  showTask('Performance review', `
    <h2 class="sr-only" tabindex="-1" aria-describedby="response">Your shift is over</h2>
    <p id="response">${response}</p>
    <canvas id="review" width="1080" height="1200"></canvas>
    <div class="actions">
      <button class="button red" id="download">Download review</button>
      <button class="text-link" id="again">Another shift</button>
    </div>`)
  const report = $('#review')
  const c = report.getContext('2d')
  const black = '#171613', red = '#ed301e', white = '#f6f2e6'
  const status = words === 5 && roundness >= 80 ? 'OVERQUALIFIED' : 'REPLACED'
  report.setAttribute('aria-label', 'Circle ' + roundness + '% round, red ' + colours[chosen] + ', apology ' + words + (words === 1 ? ' word' : ' words') + ', shift ' + elapsed + ' seconds. ' + status + '. Please train your replacement.')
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
  const scores = [['Circularity', roundness+'%'], ['Red (incorrect)', colours[chosen]], ['Length of apology', words+' / 5 words'], ['Time on payroll', elapsed+' seconds']]
  scores.forEach(([key,value],i) => {
    const y = 745 + i * 80
    c.fillStyle = black
    c.fillRect(55,y,970,3)
    line(key,'700 40px Archivo',55,y+54)
    c.textAlign = 'right'
    line(value,'37px Plex',1025,y+54)
    c.textAlign = 'left'
  })
  c.fillStyle = red
  c.fillRect(0,1085,1080,115)
  line('Please train your replacement.', '800 55px Archivo', 55,1160,'#fff')
  $('#download').onclick = () => saveCanvas(report, 'RageGPT-review')
  $('#again').onclick = startShift
}
