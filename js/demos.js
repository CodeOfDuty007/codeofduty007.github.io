(() => {
'use strict';
// Convert a bundled image locally. The page never reads files dropped from the computer.
const sample = document.querySelector('.photo-sample');
const formats = document.querySelectorAll('[data-format]');
const result = document.querySelector('.conversion-result');
const save = result.querySelector('a');
const statusText = result.querySelector('span');
let convertedURL, currentExport = 0;
function clearExport() {
  currentExport++;
  if (convertedURL) URL.revokeObjectURL(convertedURL);
  convertedURL = undefined;
  save.hidden = true;
  save.removeAttribute('href');
  statusText.textContent = '';
  for (const choice of formats) {
    choice.classList.remove('over');
    choice.setAttribute('aria-pressed', 'false');
  }
}
async function convert(choice) {
  clearExport();
  const token = currentExport;
  const type = choice.dataset.format;
  const mime = 'image/' + type;
  choice.setAttribute('aria-pressed', 'true');
  statusText.textContent = 'Converting…';
  try {
    await sample.decode();
    const canvas = document.createElement('canvas');
    canvas.width = sample.naturalWidth;
    canvas.height = sample.naturalHeight;
    canvas.getContext('2d').drawImage(sample, 0, 0);
    const data = await new Promise(resolve => canvas.toBlob(resolve, mime, .95));
    if (token !== currentExport) return;
    if (!data || data.type !== mime) {
      statusText.textContent = 'This browser can’t export ' + choice.textContent + '. Try another format.';
      return;
    }
    convertedURL = URL.createObjectURL(data);
    save.href = convertedURL;
    save.download = type === 'jpeg' ? 'summit.jpg' : 'summit.webp';
    save.querySelector('span').textContent = 'Save ' + save.download + ' (' + Math.round(data.size / 1024) + ' KB)';
    statusText.textContent = '';
    save.hidden = false;
  } catch {
    if (token === currentExport) statusText.textContent = 'The sample could not be converted. Open the hosted site and try again.';
  }
}
let draggingSample = false;
sample.addEventListener('dragstart', event => {
  draggingSample = true;
  event.dataTransfer.effectAllowed = 'copy';
  event.dataTransfer.setData('text/plain', 'summit.png');
});
sample.addEventListener('dragend', () => {
  draggingSample = false;
  for (const button of formats) button.classList.remove('over');
});
for (const choice of formats) {
  choice.setAttribute('aria-pressed', 'false');
  choice.addEventListener('click', () => convert(choice));
  choice.addEventListener('dragover', event => {
    event.preventDefault();
    event.dataTransfer.dropEffect = draggingSample ? 'copy' : 'none';
    if (draggingSample) choice.classList.add('over');
  });
  choice.addEventListener('dragleave', () => choice.classList.remove('over'));
  choice.addEventListener('drop', event => {
    event.preventDefault();
    if (draggingSample) convert(choice);
  });
}
document.querySelector('#panel-zest').addEventListener('close', clearExport);

// Let readers follow each example task to the speaker and time it came from.
const taskButtons = document.querySelectorAll('[data-line]');
const lines = document.querySelectorAll('.transcript li');
for (const task of taskButtons) {
  task.addEventListener('click', () => {
    for (const button of taskButtons) button.setAttribute('aria-pressed', String(task === button));
    const source = document.getElementById(task.dataset.line);
    for (const line of lines) line.removeAttribute('aria-current');
    source.setAttribute('aria-current', 'true');
    document.getElementById('source-status').textContent = 'Source at ' +
      source.querySelector('span').textContent + ', ' + source.querySelector('p').textContent;
  });
}

// Like the Mac app, measure from a deadline so a suspended tab doesn't add time.
const timer = document.querySelector('.focus-clock');
const clock = timer.querySelector('time');
const timerStatus = timer.querySelector('[role=status]');
const start = timer.querySelector('.start');
const duration = 10000;
let remaining = duration, deadline = 0, interval;
function updateClock() {
  const seconds = Math.ceil(remaining / 1000);
  clock.dateTime = 'PT' + seconds + 'S';
  clock.textContent = '00:' + String(seconds).padStart(2, '0');
}
function stopClock() {
  clearInterval(interval);
  deadline = 0;
}
function tick() {
  if (!deadline) return;
  remaining = Math.max(0, deadline - Date.now());
  updateClock();
  if (remaining === 0) {
    stopClock();
    timer.classList.add('done');
    timerStatus.textContent = 'Time for a break';
    start.textContent = 'Again';
  }
}
function resetClock() {
  stopClock();
  remaining = duration;
  timer.classList.remove('done');
  updateClock();
  timerStatus.textContent = 'Ready to focus';
  start.textContent = 'Start';
}
start.addEventListener('click', () => {
  if (deadline) {
    tick();
    if (!remaining) return;
    stopClock();
    timerStatus.textContent = 'Paused';
    start.textContent = 'Resume';
  } else {
    if (!remaining) resetClock();
    deadline = Date.now() + remaining;
    timerStatus.textContent = 'Focusing';
    start.textContent = 'Pause';
    interval = setInterval(tick, 200);
    tick();
  }
});
timer.querySelector('.reset').addEventListener('click', resetClock);
document.addEventListener('visibilitychange', tick);
document.getElementById('panel-notchstation').addEventListener('close', resetClock);
})();
