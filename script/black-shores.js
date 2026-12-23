const bsBars = document.querySelector('.bs-bars');
const bars = [];

let sectorData = [];

function buildBar(sector, index) {
  const bar = document.createElement('button');
  bar.className = 'bar';
  bar.type = 'button';

  const art = document.createElement('img');
  art.className = 'bar-art';
  art.src = sector.art;
  art.alt = '';

  const inner = document.createElement('span');
  inner.className = 'bar-in';

  const num = document.createElement('span');
  num.className = 'bar-num';
  num.textContent = twoDigits(index + 1);
  num.setAttribute('aria-hidden', 'true');

  const label = document.createElement('span');
  label.className = 'bar-label';
  label.textContent = sector.label;

  inner.append(num, label);
  bar.append(art, inner);
  bar.addEventListener('click', () => {
    openSector(index);
  });

  return bar;
}

async function loadSectors() {
  const response = await fetch('data/blackshores.json');
  sectorData = await response.json();
  for (let i = 0; i < sectorData.length; i++) {
    const bar = buildBar(sectorData[i], i);
    bsBars.append(bar);
    bars.push(bar);
  }
  console.log(`Loaded ${sectorData.length} sectors from blackshores.json`);
}

const bsSection = document.querySelector('.black-shores');
const bsStage = document.querySelector('.bs-stage');

let currentSector = -1;

const bsWorld = document.querySelector('.bs-world');

const backSlots = [
  { x: '-29rem', y: '-28%', z: '-6rem', rx: '14deg', ry: '26deg', rz: '-6deg' },
  { x: '29rem', y: '30%', z: '-8rem', rx: '-10deg', ry: '-24deg', rz: '6deg' },
  { x: '28rem', y: '-30%', z: '-12rem', rx: '12deg', ry: '-20deg', rz: '4deg' },
  { x: '-28rem', y: '30%', z: '-10rem', rx: '-12deg', ry: '22deg', rz: '-4deg' },
  { x: '0rem', y: '36%', z: '-14rem', rx: '-16deg', ry: '6deg', rz: '-3deg' },
  { x: '0rem', y: '-38%', z: '-16rem', rx: '18deg', ry: '-8deg', rz: '3deg' }
];

function frontSlot(k, count) {
  const x = (k - (count - 1) / 2) * 19;
  return { x: `${x}rem`, y: '0rem', z: '6rem', rx: '8deg', ry: '-10deg', rz: '-2deg' };
}

function placeTape(tape, slot) {
  tape.style.setProperty('--x', slot.x);
  tape.style.setProperty('--y', slot.y);
  tape.style.setProperty('--z', slot.z);
  tape.style.setProperty('--rx', slot.rx);
  tape.style.setProperty('--ry', slot.ry);
  tape.style.setProperty('--rz', slot.rz);
}

function addHudEvents(target, entry, sector) {
  target.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse' && !bsHud.classList.contains('is-expanding')) {
      showHud(target, entry, sector);
    }
  });
  target.addEventListener('pointerleave', () => {
    if (hudTape === target && readerTape === null) {
      hideHud();
    }
  });
  target.addEventListener('focus', () => {
    if (target.matches(':focus-visible')) {
      showHud(target, entry, sector);
    }
  });
  target.addEventListener('blur', () => {
    if (hudTape === target && readerTape === null) {
      hideHud();
    }
  });
  target.addEventListener('click', () => {
    openReader(target, entry, sector);
  });
}

function buildTape(entry, sector, index) {
  const tape = document.createElement('button');
  tape.className = 'tape';
  tape.type = 'button';
  tape.classList.add(entry.look);
  if (entry.featured === true) {
    tape.classList.add('featured');
  }
  tape.setAttribute('aria-label', `${entry.name}, ${entry.meta}`);

  const label = document.createElement('span');
  label.className = 'tape-label';

  const code = document.createElement('span');
  code.className = 'tape-code';
  code.textContent = `BLACK SHORES · ${sector.code}-${twoDigits(index + 1)}`;

  const name = document.createElement('span');
  name.className = 'tape-name';
  name.textContent = entry.name;

  const head = document.createElement('span');
  head.className = 'tape-head';
  const side = document.createElement('span');
  side.className = 'tape-side';
  side.textContent = 'A';
  head.append(side, code);

  label.append(head, name);

  const tapeWindow = document.createElement('span');
  tapeWindow.className = 'tape-window';
  for (let i = 0; i < 2; i++) {
    const reel = document.createElement('span');
    reel.className = 'tape-reel';
    tapeWindow.append(reel);
  }

  const front = document.createElement('span');
  front.className = 'tape-face tape-front';
  front.append(label, tapeWindow);
  tape.append(front);

  for (const side of ['back', 'top', 'bottom', 'left', 'right']) {
    const face = document.createElement('span');
    face.className = `tape-face tape-${side}`;
    tape.append(face);
  }

  addHudEvents(tape, entry, sector);
  return tape;
}

let dimTimer = 0;

function buildEvent(entry, sector, index) {
  const item = document.createElement('li');
  item.className = 'tl-event';
  const button = document.createElement('button');
  button.className = 'tl-button';
  button.type = 'button';
  const dot = document.createElement('span');
  dot.className = 'tl-dot';
  const date = document.createElement('span');
  date.className = 'tl-date';
  date.textContent = `${twoDigits(index + 1)} · ${entry.meta}`;
  const name = document.createElement('span');
  name.className = 'tl-name';
  name.textContent = entry.name;
  const corners = document.createElement('span');
  corners.className = 'tl-corners';
  button.append(dot, date, name, corners);
  button.addEventListener('click', () => {
    openReader(button, entry, sector);
  });
  button.addEventListener('pointerenter', () => {
    clearTimeout(dimTimer);
    button.closest('.tl-list').classList.add('is-dimmed');
  });
  button.addEventListener('pointerleave', () => {
    dimTimer = setTimeout(() => {
      button.closest('.tl-list').classList.remove('is-dimmed');
    }, 250);
  });

  item.append(button);
  return item;
}

function fillTimeline(sector) {
  const timeline = document.createElement('div');
  timeline.className = 'tl';
  const list = document.createElement('ol');
  list.className = 'tl-list';
  for (let i = 0; i < sector.entries.length; i++) {
    list.append(buildEvent(sector.entries[i], sector, i));
  }
  timeline.append(list);
  timeline.addEventListener('scroll', () => {
    if (hudTape !== null) {
      placeHud();
    }
  });
  bsWorld.append(timeline);
}

function fillWorld(sector) {
  bsWorld.textContent = '';
  clearSpace();
  if (sector.entries.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'bs-empty';
    empty.textContent = 'No records yet.';
    bsWorld.append(empty);
    return;
  }
  if (sector.layout === 'timeline') {
    fillTimeline(sector);
    return;
  }
  let frontCount = 0;
  for (const entry of sector.entries) {
    if (entry.featured === true) {
      frontCount++;
    }
  }
  const allFront = frontCount === 0;
  if (allFront) {
    frontCount = sector.entries.length;
  }

  let f = 0;
  let b = 0;
  for (let i = 0; i < sector.entries.length; i++) {
    const entry = sector.entries[i];
    const tape = buildTape(entry, sector, i);
    if (entry.featured === true || allFront) {
      placeTape(tape, frontSlot(f, frontCount));
      f++;
    } else {
      placeTape(tape, backSlots[b % backSlots.length]);
      b++;
    }
    bsWorld.append(tape);
  }
  fillSpace(sector);
}

const tilt = {x : 0, y : 0, targetX: 0, targetY: 0};
let driftFrame = 0;
let driftClock = 0;
let lastFrame = 0;
bsSection.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse') {
    return;
  }
  const box = bsSection.getBoundingClientRect();
  const px = (event.clientX - box.left) / box.width - 0.5;
  const py = (event.clientY - box.top) / box.height - 0.5;
  tilt.targetX = py * 6;
  tilt.targetY = -px * 8;
});

bsSection.addEventListener('pointerleave', () => {
  tilt.targetX = 0;
  tilt.targetY = 0;
});

let bsInView = false;

new IntersectionObserver((items) => {
  bsInView = items[0].isIntersecting;
}).observe(bsSection);

function drift(time) {
  if (bsInView === false) {
    lastFrame = time;
    driftFrame = requestAnimationFrame(drift);
    return;
  }
  if (lastFrame !== 0) {
  driftClock += time - lastFrame;
  }
  lastFrame = time;
  const seconds = driftClock / 1000;
  const tapes = bsWorld.querySelectorAll('.tape');
  if (bsSection.classList.contains('has-space') === false) {
    for (let i = 0; i < tapes.length; i++) {
      const dx = Math.cos(seconds * 0.6 + i * 2.3) * 4;
      const dy = Math.sin(seconds * 0.9 + i * 1.7) * 8;
      tapes[i].style.translate = `${dx.toFixed(2)}px ${dy.toFixed(2)}px`;
    }
  }
  tilt.x += (tilt.targetX - tilt.x) * 0.08;
  tilt.y += (tilt.targetY - tilt.y) * 0.08;
  bsStage.style.setProperty('--tilt-x', `${tilt.x.toFixed(3)}deg`);
  bsStage.style.setProperty('--tilt-y', `${tilt.y.toFixed(3)}deg`);
  renderSpace(seconds);
  aimSpace();
  if (hudTape !== null) {
    placeHud();
  }

  driftFrame = requestAnimationFrame(drift);
}

function startDrift() {
  if (reduceMotion || driftFrame !== 0) {
    return;
  }
  driftFrame = requestAnimationFrame(drift);
}

function stopDrift() {
  cancelAnimationFrame(driftFrame);
  driftFrame = 0;
  lastFrame = 0;
  tilt.x = 0;
  tilt.y = 0;
  tilt.targetX = 0;
  tilt.targetY = 0;
  bsStage.style.removeProperty('--tilt-x');
  bsStage.style.removeProperty('--tilt-y');
}

const bsHud = document.querySelector('.bs-hud');
const hudFrame = bsHud.querySelector('.hud-frame');
const hudName = bsHud.querySelector('.hud-name');
const hudMeta = bsHud.querySelector('.hud-meta');
const hudXY = bsHud.querySelector('.hud-xy');
const hudWH = bsHud.querySelector('.hud-wh');
const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/_';
const tileColors = ['var(--color-ice)', 'var(--color-accent)', 'var(--color-text)', '#2b3a55'];

let hudTape = null;
let hudTimers = [];
let scrambleTimer = 0;

function scramble(element, text) {
  clearInterval(scrambleTimer);
  if (reduceMotion) {
    element.textContent = text;
    return;
  }
  let step = 0;
  element.textContent = '';
  scrambleTimer = setInterval(() => {
    step++;
    const shown = Math.min(text.length, Math.round(step * text.length / 16));
    let out = text.slice(0, shown);
    for (let i = shown; i < text.length; i++) {
      if (text[i] === ' ') {
        out += ' ';
      } else {
        out += glyphs[Math.floor(Math.random() * glyphs.length)];
      }
    }
    element.textContent = out;
    if (shown === text.length) {
      clearInterval(scrambleTimer);
    }
  }, 30);
}

function placeHud() {
  let target = hudTape.querySelector('.tape-front');
  if (target === null) {
    target = hudTape;
  }
  const box = target.getBoundingClientRect();
  const stageBox = bsStage.getBoundingClientRect();
  hudFrame.style.left = `${box.left - stageBox.left - 40}px`;
  hudFrame.style.top = `${box.top - stageBox.top - 28}px`;
  hudFrame.style.width = `${box.width + 80}px`;
  hudFrame.style.height = `${box.height + 56}px`;
  hudXY.textContent = `x: ${Math.round(box.left)}  y: ${Math.round(box.top)}`;
  hudWH.textContent = `w: ${Math.round(box.width)}  h: ${Math.round(box.height)}`;
  const high = box.top + box.height / 2 < stageBox.top + stageBox.height * 0.35;
  hudFrame.classList.toggle('is-flipped', high);
}

function addTiles(entry) {
  const count = 10;
  for (let i = 0; i < count; i++) {
    const tile = document.createElement('span');
    tile.className = 'hud-tile';
    const angle = (i + Math.random() * 0.8) / count * Math.PI * 2;
    const big = i < 3;
    const width = big ? 60 + Math.random() * 60 : 22 + Math.random() * 40;
    const height = big ? 40 + Math.random() * 36 : 16 + Math.random() * 24;
    tile.style.left = `${50 + Math.cos(angle) * 77}%`;
    tile.style.top = `${50 + Math.sin(angle) * 57}%`;
    tile.style.width = `${Math.round(width)}px`;
    tile.style.height = `${Math.round(height)}px`;
    tile.style.setProperty('--tile-color', tileColors[i % tileColors.length]);
    hudFrame.append(tile);

    let delay = 60 + i * 35 + Math.random() * 60;
    if (reduceMotion) {
      delay = 0;
    }
    hudTimers.push(setTimeout(() => {
      tile.classList.add('is-on');
    }, delay));

    let tileImage = null;
    if (entry.tiles && entry.tiles.length > 0) {
      tileImage = entry.tiles[i];
    } else if (entry.image !== '' && i % 4 !== 3) {
      tileImage = { image: entry.image, position: 'center' };
    }
    if (tileImage) {
      let imageDelay = delay + 180 + Math.random() * 220;
      if (reduceMotion) {
        imageDelay = 0;
      }
      hudTimers.push(setTimeout(() => {
        tile.style.backgroundImage = `url("${tileImage.image}")`;
        if (tileImage.position) {
          tile.style.backgroundPosition = tileImage.position;
        }
        tile.classList.add('is-image');
      }, imageDelay));
    }
  }
}

function showHud(tape, entry, sector) {
  hideHud();
  hudTape = tape;
  hudMeta.textContent = `Black Shores · ${sector.label} · ${entry.meta}`;
  scramble(hudName, entry.name);
  bsHud.hidden = false;
  renderSpace(driftClock / 1000);
  placeHud();
  addTiles(entry);
}

function hideHud() {
  if (hudTape === null) {
    return;
  }
  hudTape = null;
  bsHud.hidden = true;
  bsHud.classList.remove('is-expanding');
  clearInterval(scrambleTimer);
  for (const timer of hudTimers) {
    clearTimeout(timer);
  }
  hudTimers = [];
  for (const tile of hudFrame.querySelectorAll('.hud-tile')) {
    tile.remove();
  }
  renderSpace(driftClock / 1000);
}

const bsReader = document.querySelector('.bs-reader');
const readerMeta = bsReader.querySelector('.reader-meta');
const readerTitle = bsReader.querySelector('.reader-title');
const readerClose = bsReader.querySelector('.reader-close');
const readerSideLabel = bsReader.querySelector('.reader-side-label');
const readerTracks = bsReader.querySelector('.reader-tracks');
const readerBody = bsReader.querySelector('.reader-body');
const readerFigure = bsReader.querySelector('.reader-figure');
const readerImage = bsReader.querySelector('.reader-image');
const readerCount = bsReader.querySelector('.reader-count');
const readerSection = bsReader.querySelector('.reader-section');
const readerText = bsReader.querySelector('.reader-text');

let readerTape = null;
let readerEntry = null;
let readerTimer = 0;

function showTrack(index) {
  const section = readerEntry.sections[index];
  readerCount.textContent = `Track ${twoDigits(index + 1)} / ${twoDigits(readerEntry.sections.length)}`;
  readerSection.textContent = section.title;
  readerText.textContent = '';
  for (const paragraph of section.text) {
    const p = document.createElement('p');
    p.textContent = paragraph;
    readerText.append(p);
  }
  if (index < readerEntry.sections.length - 1) {
    const next = document.createElement('button');
    next.className = 'track-next';
    next.type = 'button';
    const label = document.createElement('span');
    label.className = 'track-next-label';
    label.textContent = `Next · ${twoDigits(index + 2)}`;
    const name = document.createElement('span');
    name.textContent = readerEntry.sections[index + 1].title;
    next.append(label, name);
    next.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>');
    next.addEventListener('click', () => {
      showTrack(index + 1);
      readerTracks.querySelectorAll('.track')[index + 1].focus();
    });
    readerText.append(next);
  }
  const buttons = readerTracks.querySelectorAll('.track');
  for (let i = 0; i < buttons.length; i++) {
    if (i === index) {
      buttons[i].setAttribute('aria-current', 'true');
    } else {
      buttons[i].removeAttribute('aria-current');
    }
  }
  readerBody.scrollTop = 0;
  markRead();
}

function markRead() {
  const room = readerBody.scrollHeight - readerBody.clientHeight;
  let read = 1;
  if (room > 0) {
    read = readerBody.scrollTop / room;
  }
  readerTracks.style.setProperty('--track-read', read.toFixed(3));
}

readerBody.addEventListener('scroll', markRead, { passive: true });

function fitReader() {
  if (narrowScreen.matches) {
    bsStage.style.removeProperty('--reader-lift');
    bsStage.style.removeProperty('--reader-drop');
    return;
  }
  const bsClose = document.querySelector('.bs-close');
  const lift = bsStage.offsetTop - bsClose.offsetTop - bsClose.offsetHeight - 16;
  const drop = window.innerHeight - parseFloat(headerSpace) - 20 - bsStage.offsetTop - bsStage.offsetHeight;
  bsStage.style.setProperty('--reader-lift', `${Math.max(0, lift)}px`);
  bsStage.style.setProperty('--reader-drop', `${Math.max(0, drop)}px`);
}

window.addEventListener('resize', () => {
  if (readerTape !== null) {
    fitReader();
  }
});

function expandHud(tape, entry, sector) {
  if (hudTape !== tape) {
    showHud(tape, entry, sector);
  }
  const lift = parseFloat(bsStage.style.getPropertyValue('--reader-lift')) || 0;
  const drop = parseFloat(bsStage.style.getPropertyValue('--reader-drop')) || 0;
  hudFrame.getBoundingClientRect();
  bsHud.classList.add('is-expanding');
  hudFrame.style.left = '0px';
  hudFrame.style.top = `${-lift}px`;
  hudFrame.style.width = `${bsStage.clientWidth}px`;
  hudFrame.style.height = `${bsStage.clientHeight + lift + drop}px`;
}

function showReader() {
  bsReader.hidden = false;
  markRead();
  scramble(readerTitle, readerEntry.name);
  bsReader.focus();
}

function sweepFrom(button) {
  const dot = button.querySelector('.tl-dot').getBoundingClientRect();
  const stageBox = bsStage.getBoundingClientRect();
  bsStage.style.setProperty('--sweep-x', `${dot.left + dot.width / 2 - stageBox.left}px`);
  bsStage.style.setProperty('--sweep-y', `${dot.top + dot.height / 2 - stageBox.top}px`);
  bsStage.classList.add('is-sweeping');
}

function openReader(tape, entry, sector) {
  clearTimeout(readerTimer);
  stopDrift();
  readerTape = tape;
  readerEntry = entry;
  readerMeta.textContent = `Black Shores · ${sector.label} · ${entry.meta}`;
  readerTitle.textContent = entry.name;
  readerFigure.hidden = entry.image === '';
  if (entry.image !== '') {
    readerImage.src = entry.image;
    readerImage.alt = entry.name;
  }

  let trackWord = 'tracks';
  if (entry.sections.length === 1) {
    trackWord = 'track';
  }
  readerSideLabel.textContent = `Side A · ${entry.sections.length} ${trackWord}`;
  readerTracks.textContent = '';
  for (let i = 0; i < entry.sections.length; i++) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.className = 'track';
    button.type = 'button';
    button.style.setProperty('--i', i);
    const num = document.createElement('span');
    num.className = 'track-num';
    num.textContent = twoDigits(i + 1);
    const name = document.createElement('span');
    name.textContent = entry.sections[i].title;
    const fill = document.createElement('span');
    fill.className = 'track-fill';
    button.append(num, name, fill);
    button.addEventListener('click', () => {
      showTrack(i);
    });
    item.append(button);
    readerTracks.append(item);
  }
  if (entry.sections.length === 0) {
    readerCount.textContent = '';
    readerSection.textContent = '';
    readerText.textContent = 'No records yet.';
  } else {
    showTrack(0);
  }

  bsWorld.inert = true;
  bsSection.classList.add('is-reading');
  fitReader();
  if (reduceMotion || narrowScreen.matches) {
    hideHud();
    showReader();
  } else if (tape.classList.contains('tl-button')) {
    sweepFrom(tape);
    readerTimer = setTimeout(showReader, 250);
  } else {
    expandHud(tape, entry, sector);
    readerTimer = setTimeout(showReader, 400);
  }
}

function closeReader(returnFocus) {
  clearTimeout(readerTimer);
  if (readerTape === null) {
    return;
  }
  const tape = readerTape;
  readerTape = null;
  readerEntry = null;
  bsReader.hidden = true;
  bsSection.classList.remove('is-reading');
  bsWorld.inert = false;
  const sweeping = bsStage.classList.contains('is-sweeping');
  bsStage.classList.remove('is-sweeping');
  if (returnFocus && sweeping) {
    readerTimer = setTimeout(() => {
      startDrift();
      tape.focus();
    }, 250);
  } else if (returnFocus && bsHud.classList.contains('is-expanding')) {
    placeHud();
    readerTimer = setTimeout(() => {
      hideHud();
      startDrift();
      tape.focus();
    }, 480);
  } else {
    hideHud();
    startDrift();
    if (returnFocus) {
      tape.focus();
    }
  }
}

readerClose.addEventListener('click', () => {
  closeReader(true);
});

function openSector(index) {
  closeReader(false);
  hideHud();
  const sector = sectorData[index];
  currentSector = index;
  for (let i = 0; i < bars.length; i++) {
    if (i === index) {
      bars[i].setAttribute('aria-current', 'true');
    } else {
      bars[i].removeAttribute('aria-current');
    }
  }
  fillWorld(sector);
  startDrift();
  bsSection.classList.add('is-open');
  updatePaging();
  scrollToScreen(bsSection);
  const firstTape = bsStage.querySelector('.tape, .tl-button');
  if (firstTape !== null) {
    firstTape.focus({ preventScroll: true });
  }
}

function closeSector() {
  if (currentSector === -1) {
    return;
  }
  const bar = bars[currentSector];
  bar.removeAttribute('aria-current');
  bsSection.classList.remove('is-open');
  closeReader(false);
  hideHud();
  bsWorld.textContent = '';
  clearSpace();
  stopDrift();
  currentSector = -1;
  updatePaging();
  scrollToScreen(bsSection);
  bar.focus();
}

document.querySelector('.bs-close').addEventListener('click', closeSector);
