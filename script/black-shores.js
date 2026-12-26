const bsSection = document.querySelector('#black-shores');
const bsView = bsSection.querySelector('.bs-view');
const bsHer = bsSection.querySelector('.bs-her');
const bsIntro = bsSection.querySelector('.bs-intro');
const bsBars = bsSection.querySelector('.bs-bars');
const bsRoom = bsSection.querySelector('.bs-room');
const bsRoomName = bsSection.querySelector('.bs-room-name');
const bsWorld = bsSection.querySelector('.bs-world');
const bsReader = bsSection.querySelector('.bs-reader');
const readerClose = bsSection.querySelector('.reader-close');
const readerHead = bsSection.querySelector('.reader-head');
const nightTitle = bsSection.querySelector('.reader-night');
const dayTitle = bsSection.querySelector('.reader-day');
const readerTitle = bsSection.querySelector('.reader-title');
const readerMeta = bsSection.querySelector('.reader-meta');
const readerTracks = bsSection.querySelector('.reader-tracks');
const readerBody = bsSection.querySelector('.reader-body');
const readerFigure = bsSection.querySelector('.reader-figure');
const readerImage = bsSection.querySelector('.reader-image');
const readerSection = bsSection.querySelector('.reader-section');
const readerText = bsSection.querySelector('.reader-text');
const readerNext = bsSection.querySelector('.reader-next');
const bsStar = bsSection.querySelector('.bs-star');
const starShape = 'M0-9C.7-2.3 1.6-1.1 6.5 0C1.6 1.1.7 2.5 0 10.5C-.7 2.5-1.6 1.1-6.5 0C-1.6-1.1-.7-2.3 0-9Z';
const starBend = 0.515;
const noRecords = 'No records yet.';
const bars = [];

bsSection.classList.toggle('is-tall', bsSection.clientWidth < bsSection.clientHeight);

let sectorData = [];
let bsLayer = 'shore';
let currentSector = -1;
let currentEntry = -1;
let readerTrack = 0;

function isHolder(text) {
  return text.startsWith('[');
}

function plainName(text = '') {
  return isHolder(text) ? '' : text;
}

function hasRecords(section) {
  return section.text.some((line) => isHolder(line) === false);
}

function entryHasRecords(entry) {
  return entry.sections.some(hasRecords);
}

function isBare(entry) {
  return entryHasRecords(entry) === false && Boolean(entry.image) === false;
}

function buildStarMark(className) {
  const mark = document.createElement('span');
  mark.className = className;
  mark.setAttribute('aria-hidden', 'true');
  mark.innerHTML = `<svg viewBox="-6.5 -9 13 19.5"><path d="${starShape}"/></svg>`;
  return mark;
}

function buildBar(sector, index) {
  const bar = document.createElement('button');
  bar.className = 'bar';
  bar.type = 'button';
  const label = document.createElement('span');
  label.className = 'bar-label';
  const word = document.createElement('span');
  word.className = 'bar-word';
  word.textContent = sector.label;
  const arrow = document.createElement('span');
  arrow.className = 'bar-arrow';
  arrow.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';
  label.append(word, arrow);
  bar.append(label);
  bar.addEventListener('click', (event) => {
    openSector(index, event.detail === 0);
  });
  watchPoint(bar, 'bar', index);
  return bar;
}

async function loadSectors() {
  sectorData = await readData('data/blackshores.json', bsSection, 'The records did not load.', loadSectors);
  for (let i = 0; i < sectorData.length; i++) {
    const item = document.createElement('li');
    const bar = buildBar(sectorData[i], i);
    item.append(bar);
    bsBars.append(item);
    bars.push(bar);
  }
  console.log(`Loaded ${sectorData.length} sectors from blackshores.json`);
  buildSky();
}

function buildTape(entry, index) {
  const tape = document.createElement('button');
  tape.className = 'tape';
  tape.type = 'button';
  tape.classList.toggle('is-empty', entryHasRecords(entry) === false);
  const words = document.createElement('span');
  words.className = 'tape-words';
  words.textContent = [plainName(entry.name), plainName(entry.meta)].filter(Boolean).join(', ');
  tape.append(buildStarMark('tape-star'), words);
  if (words.textContent === '') {
    tape.setAttribute('aria-label', `${index + 1}. ${noRecords}`);
  }
  tape.addEventListener('click', () => {
    openReader(index);
  });
  watchPoint(tape, 'tape', index);
  return tape;
}

function fillWorld() {
  const sector = sectorData[currentSector];
  if (sector === undefined) {
    return;
  }
  bsRoomName.textContent = sector.label;
  bsWorld.textContent = '';
  pointed.tape = -1;
  if (sector.entries.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'bs-empty';
    empty.textContent = noRecords;
    bsWorld.append(empty);
  }
  for (let i = 0; i < sector.entries.length; i++) {
    const item = document.createElement('li');
    item.append(buildTape(sector.entries[i], i));
    bsWorld.append(item);
  }
  placeTapes();
}

function tapes() {
  return bsWorld.querySelectorAll('.tape');
}

const lostPictures = new Set();

function showPicture(entry) {
  const hasPicture = Boolean(entry.image) && lostPictures.has(entry.image) === false;
  bsReader.classList.toggle('has-image', hasPicture);
  readerFigure.hidden = hasPicture === false;
  if (hasPicture && readerImage.getAttribute('src') !== entry.image) {
    readerImage.classList.remove('is-loaded');
    readerImage.src = entry.image;
    readerImage.alt = entry.name;
  }
}

function buildTrackButton(section, index) {
  const button = document.createElement('button');
  button.className = 'track';
  button.type = 'button';
  button.classList.toggle('is-empty', hasRecords(section) === false);
  const name = document.createElement('span');
  name.textContent = plainName(section.title);
  button.append(buildStarMark('track-star'), name);
  button.addEventListener('click', () => {
    showTrack(index);
  });
  return button;
}

function fillReader() {
  const sector = sectorData[currentSector];
  const entry = sector?.entries[currentEntry];
  if (entry === undefined) {
    return;
  }
  readerClose.querySelector('span').textContent = sector.label;
  showPicture(entry);
  readerTracks.textContent = '';
  readerTracks.hidden = entry.sections.length < 2;
  for (let i = 0; i < entry.sections.length; i++) {
    const item = document.createElement('li');
    item.append(buildTrackButton(entry.sections[i], i));
    readerTracks.append(item);
  }
  fillTrack();
}

function fillTrack() {
  const entry = sectorData[currentSector]?.entries[currentEntry];
  if (entry === undefined) {
    return;
  }
  const section = entry.sections[readerTrack];
  const empty = section === undefined || hasRecords(section) === false;
  const title = plainName(section?.title);
  const name = plainName(entry.name) || sectorData[currentSector].label;
  const several = entry.sections.length > 1 && title !== '';
  readerTitle.textContent = several ? title : name;
  dayTitle.firstElementChild.textContent = readerTitle.textContent;
  const meta = [several && title !== name ? name : '', plainName(entry.meta)];
  readerMeta.textContent = meta.filter(Boolean).join(', ');
  readerMeta.hidden = readerMeta.textContent === '';
  readerSection.textContent = title;
  readerSection.classList.toggle('visually-hidden', isBare(entry) || title === '' || title === readerTitle.textContent);
  readerText.textContent = '';
  bsReader.classList.toggle('is-empty', empty);
  for (const paragraph of empty ? [noRecords] : section.text) {
    const p = document.createElement('p');
    p.textContent = paragraph;
    readerText.append(p);
  }
  const words = empty ? 0 : section.text.join(' ').split(' ').length;
  bsReader.dataset.length = words < 26 ? 'short' : words < 56 ? 'middle' : 'long';
  const buttons = readerTracks.querySelectorAll('.track');
  for (let i = 0; i < buttons.length; i++) {
    if (i === readerTrack) {
      buttons[i].setAttribute('aria-current', 'true');
    } else {
      buttons[i].removeAttribute('aria-current');
    }
  }
  const next = nextRecord(1);
  const goal = next === null ? '' : recordName(next);
  readerNext.hidden = goal === '';
  readerNext.querySelector('span').textContent = goal;
  readerBody.scrollTop = 0;
  fitReader();
  wakeBs();
}

function sizeTitle() {
  const { W, H, tall, edge } = skyPlan;
  const pen = document.createElement('canvas').getContext('2d');
  pen.font = `100px ${skyFont}`;
  const words = readerTitle.textContent.split(' ');
  const long = (list) => pen.measureText(list.join(' ')).width / 100;
  let line = long(words);
  for (let i = 1; tall && i < words.length; i++) {
    line = Math.min(line, Math.max(long(words.slice(0, i)), long(words.slice(i))));
  }
  const room = tall ? W - edge * 2 : W * (readerFigure.hidden ? 0.6 : 0.4);
  const most = tall ? Math.min(W * 0.135, H * 0.068) : Math.min(W * 0.08, H * 0.18);
  const size = Math.max(Math.min(room / line, most), 30);
  bsReader.style.setProperty('--title', `${size.toFixed(1)}px`);
  const from = Math.max(readerHead.offsetTop + readerHead.offsetHeight, skyPlan.dayTop);
  bsReader.style.setProperty('--read-from', `${Math.round(from)}px`);
  skyPlan.titleEnd = edge + line * size;
}

function findPage() {
  const base = bsSection.getBoundingClientRect();
  const body = readerBody.getBoundingClientRect();
  const name = readerTitle.getBoundingClientRect();
  const lines = [...readerText.children].map((line) => line.getBoundingClientRect());
  const parts = [readerMeta, readerTracks, readerSection].filter((part) => part.offsetHeight > 2);
  const words = [...lines, ...parts.map((part) => part.getBoundingClientRect())];
  const left = Math.min(...words.map((word) => word.left));
  const right = skyPlan.tall ? body.right : Math.max(...lines.map((line) => line.right));
  const top = Math.max(Math.min(...words.map((word) => word.top)), body.top);
  const low = Math.min(Math.max(...words.map((word) => word.bottom)), body.bottom);
  skyPlan.page = [left - base.left, top - base.top, right - base.left, low - base.top];
  skyPlan.lid = name.bottom - base.top - name.height * 0.1;
  skyPlan.head = { left: readerHead.offsetLeft, top: readerHead.offsetTop };
}

function fitReader(jump = false) {
  if (skyPlan.ready === false || bsLayer !== 'reader') {
    return;
  }
  sizeTitle();
  findPage();
  aimFigure(jump);
  showFigure(jump);
}

function nextRecord(dir) {
  const entries = sectorData[currentSector].entries;
  const list = [];
  for (let e = 0; e < entries.length; e++) {
    for (let t = 0; t < entries[e].sections.length; t++) {
      list.push({ entry: e, track: t, full: hasRecords(entries[e].sections[t]) });
    }
  }
  const skip = list.some((record) => record.full);
  let at = list.findIndex((record) => record.entry === currentEntry && record.track === readerTrack);
  for (at += dir; at >= 0 && at < list.length; at += dir) {
    if (skip === false || list[at].full) {
      return list[at];
    }
  }
  return null;
}

function recordName(record) {
  const entry = sectorData[currentSector].entries[record.entry];
  return plainName(record.entry === currentEntry ? entry.sections[record.track].title : entry.name);
}

function stopSwap(box) {
  gsap.killTweensOf(box, 'opacity');
  gsap.set(box, { clearProps: 'opacity' });
}

function swapWords(box, fill, done = () => {}) {
  if (reduceMotion) {
    fill();
    done();
    return;
  }
  gsap.killTweensOf(box, 'opacity');
  gsap.to(box, {
    opacity: 0,
    duration: 0.12,
    ease: 'power1.out',
    onComplete: () => {
      fill();
      done();
      gsap.to(box, { opacity: 1, duration: 0.26, ease: 'power1.out', clearProps: 'opacity' });
    }
  });
}

function markDay() {
  const day = bsLayer === 'reader' && Math.abs(bsSection.getBoundingClientRect().top) < 24;
  pageHeader.classList.toggle('is-day', day);
}

function setLayer(name) {
  bsLayer = name;
  bsSection.dataset.layer = name;
  bsBars.inert = name === 'reader';
  bsRoom.inert = name !== 'sector';
  bsReader.inert = name !== 'reader';
  markDay();
  for (let i = 0; i < bars.length; i++) {
    if (i === currentSector) {
      bars[i].setAttribute('aria-current', 'true');
    } else {
      bars[i].removeAttribute('aria-current');
    }
  }
  clearBsGate();
}

function reachTop() {
  const off = Math.abs(bsSection.getBoundingClientRect().top);
  if (screenTimeline !== null || off < 2 || off > window.innerHeight) {
    return;
  }
  if (smoother === null) {
    bsSection.scrollIntoView();
  } else {
    smoother.scrollTo(bsSection, reduceMotion === false, 'top top');
  }
}

function focusOn(element) {
  element?.focus({ preventScroll: true });
}

function openSector(index, byKeys = false, fromHistory = false) {
  const inside = bsLayer === 'sector';
  if (inside && index === currentSector) {
    return;
  }
  const aim = () => {
    if (bsLayer === 'sector') {
      focusOn(byKeys ? tapes()[0] : bsRoomName);
    }
  };
  currentSector = index;
  currentEntry = -1;
  skyFromEnd = false;
  setPoint('tape', -1);
  setLayer('sector');
  if (inside) {
    swapWords(bsWorld, fillWorld, aim);
  } else {
    stopSwap(bsWorld);
    fillWorld();
    aim();
  }
  if (fromHistory === false) {
    remember();
  }
  reachTop();
  turnSky();
}

function closeSector(fromHistory = false) {
  if (bsLayer === 'shore' || (fromHistory === false && bsShown === false)) {
    return;
  }
  const bar = bars[currentSector];
  currentSector = -1;
  currentEntry = -1;
  skyFromEnd = false;
  setLayer('shore');
  if (fromHistory === false) {
    remember();
  }
  reachTop();
  focusOn(bar);
  turnSky();
}

function openReader(index, track = 0, fromHistory = false) {
  const reading = bsLayer === 'reader';
  currentEntry = index;
  readerTrack = track;
  setLayer('reader');
  if (reading) {
    swapWords(bsReader, fillReader, () => focusOn(readerTitle));
  } else {
    stopSwap([bsReader, readerBody, readerHead]);
    fillReader();
    focusOn(readerTitle);
  }
  if (fromHistory === false) {
    remember();
  }
  reachTop();
  turnSky();
}

function showTrack(index) {
  if (index === readerTrack) {
    return;
  }
  readerTrack = index;
  swapWords([readerBody, readerHead], fillTrack);
  remember();
}

function closeReader(fromHistory = false) {
  if (bsLayer !== 'reader') {
    return;
  }
  const tape = tapes()[currentEntry];
  currentEntry = -1;
  setLayer('sector');
  if (fromHistory === false) {
    remember();
  }
  reachTop();
  focusOn(tape);
  turnSky();
}

function goToRecord(record) {
  if (record.entry !== currentEntry) {
    openReader(record.entry, record.track);
    return;
  }
  showTrack(record.track);
  focusOn(readerSection.classList.contains('visually-hidden') ? readerTitle : readerSection);
}

function stepBack() {
  if (bsLayer === 'reader') {
    closeReader();
  } else {
    closeSector();
  }
}

function resetShore() {
  currentSector = -1;
  currentEntry = -1;
  if (bsLayer !== 'shore') {
    setLayer('shore');
    remember();
  }
  setPoint('bar', -1);
  setPoint('tape', -1);
}

readerBody.addEventListener(
  'scroll',
  () => {
    findPage();
    wakeBs();
  },
  { passive: true }
);

window.addEventListener(
  'scroll',
  () => {
    if (bsLayer === 'reader') {
      markDay();
    }
  },
  { passive: true }
);

readerImage.addEventListener('load', () => {
  readerImage.classList.add('is-loaded');
});

readerImage.addEventListener('error', () => {
  lostPictures.add(readerImage.getAttribute('src'));
  fillReader();
});

readerNext.addEventListener('click', () => {
  const next = nextRecord(1);
  if (next !== null) {
    goToRecord(next);
  }
});

readerClose.addEventListener('click', stepBack);
bsSection.querySelector('.bs-back').addEventListener('click', stepBack);

let bsDepth = 0;
let backWaiting = false;
let backTimer = null;
let historyTimer = null;

function remember() {
  clearTimeout(historyTimer);
  historyTimer = setTimeout(writeHistory, 40);
}

function writeHistory() {
  if (backWaiting) {
    return;
  }
  const now = { layer: bsLayer, sector: currentSector, entry: currentEntry, track: readerTrack };
  const depth = { shore: 0, sector: 1, reader: 2 }[bsLayer];
  if (depth < bsDepth) {
    backWaiting = true;
    backTimer = setTimeout(() => {
      backWaiting = false;
    }, 1500);
    history.go(depth - bsDepth);
    bsDepth = depth;
    return;
  }
  if (depth === 0) {
    return;
  }
  history.scrollRestoration = 'manual';
  if (depth === bsDepth) {
    history.replaceState({ bs: now }, '');
    return;
  }
  if (bsDepth === 0) {
    history.pushState({ bs: { ...now, layer: 'sector', entry: -1, track: 0 } }, '');
  }
  if (depth === 2) {
    history.pushState({ bs: now }, '');
  }
  bsDepth = depth;
}

window.addEventListener('popstate', (event) => {
  if (backWaiting) {
    clearTimeout(backTimer);
    backWaiting = false;
    const now = { layer: bsLayer, sector: currentSector, entry: currentEntry, track: readerTrack };
    const hash = currentScreen === null ? location.hash : `#${currentScreen.id}`;
    history.replaceState(bsLayer === 'shore' ? null : { bs: now }, '', hash);
    writeHistory();
    return;
  }
  const state = event.state?.bs;
  bsDepth = { sector: 1, reader: 2 }[state?.layer] ?? 0;
  if (bsDepth === 0) {
    closeSector(true);
    return;
  }
  if (bsShown === false) {
    return;
  }
  if (state.layer === 'sector' && bsLayer === 'reader') {
    closeReader(true);
    return;
  }
  if (state.layer === 'sector' || state.sector !== currentSector) {
    openSector(state.sector, false, true);
  }
  if (state.layer === 'reader') {
    openReader(state.entry, state.track, true);
  }
});

const pointed = { bar: -1, tape: -1 };
const pointTimer = { bar: null, tape: null };

function setPoint(kind, index) {
  clearTimeout(pointTimer[kind]);
  if (pointed[kind] === index) {
    return;
  }
  pointed[kind] = index;
  aimPointer();
  if (reduceMotion) {
    snapSky();
  }
  wakeBs();
}

function watchPoint(button, kind, index) {
  const off = () => {
    if (pointed[kind] === index) {
      setPoint(kind, -1);
    }
  };
  button.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') {
      setPoint(kind, index);
    }
  });
  button.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse') {
      clearTimeout(pointTimer[kind]);
      pointTimer[kind] = setTimeout(off, 140);
    }
  });
  button.addEventListener('focus', () => {
    if (button.matches(':focus-visible')) {
      setPoint(kind, index);
    }
  });
  button.addEventListener('blur', off);
}

let bsGateDir = 0;
let bsGateTime = 0;
let bsGateTimer = null;

function clearBsGate() {
  clearTimeout(bsGateTimer);
  bsGateDir = 0;
  bsSection.classList.remove('is-gated');
}

function pushBsGate(dir) {
  const now = performance.now();
  if (bsGateDir === dir && now - bsGateTime > 350) {
    clearBsGate();
    const index = [...screens].indexOf(bsSection);
    if (smoother === null) {
      screens[index + dir]?.scrollIntoView();
    } else {
      goToScreen(index + dir, index);
    }
    return;
  }
  if (bsGateDir !== dir) {
    bsGateDir = dir;
    bsGateTime = now;
  }
  bsSection.classList.add('is-gated');
  bsSection.classList.toggle('is-gated-up', dir < 0);
  clearTimeout(bsGateTimer);
  bsGateTimer = setTimeout(clearBsGate, 2600);
}

function stepRecord(dir) {
  const next = nextRecord(dir);
  if (next === null) {
    pushBsGate(dir);
    return;
  }
  clearBsGate();
  goToRecord(next);
}

function stepTape(dir) {
  const list = tapes();
  const at = pointed.tape === -1 ? [...list].indexOf(document.activeElement) : pointed.tape;
  let next = at === -1 ? (dir > 0 ? 0 : -1) : at + dir;
  if (at === -1 && dir < 0 && skyFromEnd) {
    next = list.length - 1;
  }
  skyFromEnd = false;
  if (next >= 0 && next < list.length) {
    clearBsGate();
    focusOn(list[next]);
    setPoint('tape', next);
    return;
  }
  const sector = currentSector + dir;
  if (sector < 0 || sector >= bars.length) {
    pushBsGate(dir);
    return;
  }
  openSector(sector);
  skyFromEnd = dir < 0;
}

function stepInside(dir) {
  if (bsLayer === 'reader') {
    stepRecord(dir);
  } else {
    stepTape(dir);
  }
}

function stepAcross(dir) {
  const inRoom = bsLayer === 'sector' && bsRoom.contains(document.activeElement);
  const kind = inRoom ? 'tape' : 'bar';
  const list = inRoom ? [...tapes()] : bars;
  const at = Math.max(list.indexOf(document.activeElement), pointed[kind]);
  const next = at === -1 ? (dir > 0 ? 0 : list.length - 1) : at + dir;
  if (next >= 0 && next < list.length) {
    focusOn(list[next]);
    setPoint(kind, next);
  }
}

function bsHasKeys() {
  return (
    bsShown &&
    screenTimeline === null &&
    currentScreen === bsSection &&
    viewer.open === false &&
    pageHeader.classList.contains('menu-open') === false
  );
}

function textLeft(dir) {
  const room = readerBody.scrollHeight - readerBody.clientHeight;
  return bsLayer === 'reader' && (dir > 0 ? readerBody.scrollTop < room - 1 : readerBody.scrollTop > 1);
}

function scrollText(distance, smooth) {
  readerBody.scrollBy({ top: distance, behavior: smooth && reduceMotion === false ? 'smooth' : 'auto' });
}

function loopTab(back) {
  const list = [...bsReader.querySelectorAll('button')].filter((button) => button.offsetParent !== null);
  const side = back ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING;
  const ahead = list.filter((button) => document.activeElement.compareDocumentPosition(button) & side);
  focusOn(back ? (ahead.at(-1) ?? list.at(-1)) : (ahead[0] ?? list[0]));
}

function useKey(event) {
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    const dir = event.key === 'ArrowRight' ? 1 : -1;
    if (bsLayer === 'reader') {
      stepRecord(dir);
    } else {
      stepAcross(dir);
    }
    return true;
  }
  if (event.key === 'Tab' && bsLayer === 'reader') {
    loopTab(event.shiftKey);
    return true;
  }
  const space = event.key === ' ' && event.target.closest('button, a') === null;
  const dir = space ? (event.shiftKey ? -1 : 1) : { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[event.key];
  if (dir === undefined || bsLayer === 'shore') {
    return false;
  }
  if (textLeft(dir)) {
    const page = space || event.key.startsWith('Page');
    scrollText(dir * (page ? readerBody.clientHeight * 0.8 : 70), event.repeat === false);
  } else if (event.repeat === false) {
    stepInside(dir);
  }
  return true;
}

document.addEventListener(
  'keydown',
  (event) => {
    if (bsHasKeys() === false || event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey) {
      return;
    }
    if (event.target.closest('header, input, textarea, select') === null && useKey(event)) {
      event.preventDefault();
      event.stopPropagation();
    }
  },
  true
);

window.addEventListener(
  'wheel',
  (event) => {
    if (bsLayer === 'shore' || event.ctrlKey || bsHasKeys() === false) {
      return;
    }
    const across = Math.abs(event.deltaX) > Math.abs(event.deltaY);
    if (across && bsLayer === 'reader') {
      return;
    }
    const dir = Math.sign(across ? event.deltaX : event.deltaY);
    const ready = wheelReady;
    wheelReady = false;
    event.stopImmediatePropagation();
    if (across === false && textLeft(dir)) {
      clearBsGate();
      if (readerBody.contains(event.target) === false) {
        event.preventDefault();
        scrollText(event.deltaY * (event.deltaMode === 1 ? 40 : 1), Math.abs(event.deltaY) > 60);
      }
      return;
    }
    event.preventDefault();
    if (ready === false || dir === 0) {
      return;
    }
    if (across === false) {
      stepInside(dir);
    } else {
      openSector((currentSector + dir + bars.length) % bars.length);
    }
  },
  { passive: false, capture: true }
);

const roverAt = { x: 0, y: 0, size: 30, toX: 0, toY: 0, toSize: 30, vx: 0, vy: 0, vs: 0, pull: 11 };

function drawStar() {
  bsStar.style.transform = `translate(${roverAt.x}px, ${roverAt.y}px) scale(${roverAt.size / 30})`;
}

function landStar() {
  Object.assign(roverAt, { x: roverAt.toX, y: roverAt.toY, size: roverAt.toSize, vx: 0, vy: 0, vs: 0 });
  drawStar();
}

function springTo(value, speed, goal, dt, pull) {
  const fall = Math.exp(-pull * dt);
  const gap = value - goal;
  const push = (speed + pull * gap) * dt;
  return [goal + (gap + push) * fall, (speed - pull * push) * fall];
}

function starLeft() {
  const { x, y, size, toX, toY, toSize } = roverAt;
  return Math.abs(x - toX) + Math.abs(y - toY) + Math.abs(size - toSize);
}

function moveStar(dt) {
  const at = roverAt;
  const far = starLeft();
  if (far < 0.05 && Math.abs(at.vx) + Math.abs(at.vy) < 0.5) {
    if (far > 0) {
      landStar();
    }
    return false;
  }
  [at.x, at.vx] = springTo(at.x, at.vx, at.toX, dt, at.pull);
  [at.y, at.vy] = springTo(at.y, at.vy, at.toY, dt, at.pull);
  [at.size, at.vs] = springTo(at.size, at.vs, at.toSize, dt, at.pull);
  drawStar();
  return true;
}

let bsShown = false;
let bsFrame = 0;
let bsLast = 0;

function wakeBs() {
  if (bsFrame === 0 && bsShown && document.hidden === false) {
    bsLast = performance.now();
    bsFrame = requestAnimationFrame(runBs);
  }
}

function runBs(now) {
  bsFrame = 0;
  if (bsShown === false) {
    return;
  }
  const dt = gsap.utils.clamp(0, 0.1, (now - bsLast) / 1000);
  bsLast = now;
  const flying = moveStar(dt);
  if (runSky(dt, flying) || flying || starLeft() > 0.05) {
    bsFrame = requestAnimationFrame(runBs);
  }
}

const skyDeg = Math.PI / 180;
const skySides = [-135, -45, 45, 135].map((side) => side * skyDeg);
const skyDusk = 0.11;
const skySpin = 62 * skyDeg;
const skyRing = {
  wide: { name: 196, stars: 250, lean: 45, type: 32, gaps: [12.2, 13, 15, 8.4], drift: [8, -5, 11, -3, 6], turn: -38 },
  tall: { name: 104, stars: 142, lean: 44, type: 21, gaps: [13, 16, 18, 11], drift: [6, -2, 7, -3, 4], turn: -40 }
};
const skyRooms = {
  wide: {
    petals: [
      [1, 0.12],
      [-1, 0.35],
      [1, -0.12],
      [-1, -0.25],
      [-1, 0.05]
    ],
    around: [
      [370, 195, 1, 0],
      [370, -150, 1, 0],
      [-370, -150, -1, 0],
      [-370, 100, -1, 0],
      [190, -235, 1, 0],
      [-210, -245, -1, 0]
    ],
    levels: [0.055, 0.265, -0.155],
    ends: [0.29, -0.3],
    areas: [
      [0.045, 0.285, 1, 0.1],
      [0.045, -0.365, 1, 0],
      [0.33, 0.13, 1, 0],
      [-0.28, -0.33, -1, 0],
      [0.33, -0.33, 1, 0],
      [-0.3, 0.12, -1, 0]
    ]
  },
  tall: {
    petals: [
      [0, -1],
      [-1, 0.2],
      [0, -1],
      [0, -1],
      [0, -1]
    ],
    around: [
      [-92, -178, 0, -1],
      [104, -140, 0, -1],
      [-92, -262, 0, -1],
      [104, -224, 0, -1]
    ],
    levels: [0.075, 0.245, -0.1],
    ends: [0.245, -0.33],
    areas: [
      [0.02, 0.17, 0, 1],
      [0.02, -0.285, 0, -1],
      [0.26, 0.285, 0, 1],
      [-0.26, -0.235, 0, -1],
      [0.26, -0.235, 0, -1],
      [-0.26, -0.36, 0, -1]
    ]
  }
};
const skyFlower = { x: -58, y: -140 };
const skyPetals = [
  { x: 53, y: -265 },
  { x: -107, y: -290 },
  { x: 37, y: -78 },
  { x: -159, y: 8 },
  { x: -226, y: -148 }
].map((star) => ({ x: star.x - skyFlower.x, y: skyFlower.y - star.y }));

const skyMoves = [];

function skySpring(value, pull, near = 0.001) {
  const move = { at: value, speed: 0, to: value, pull, near };
  skyMoves.push(move);
  return move;
}

function skySnap(move, value = move.to) {
  Object.assign(move, { at: value, to: value, speed: 0 });
}

function runMoves(dt) {
  let busy = false;
  for (const move of skyMoves) {
    if (move.at === move.to && move.speed === 0) {
      continue;
    }
    [move.at, move.speed] = springTo(move.at, move.speed, move.to, dt, move.pull);
    if (Math.abs(move.at - move.to) < move.near && Math.abs(move.speed) < move.near * 8) {
      skySnap(move);
    } else {
      busy = true;
    }
  }
  return busy;
}

function skyStep(low, high, value) {
  const t = Math.min(Math.max((value - low) / (high - low), 0), 1);
  return t * t * (3 - 2 * t);
}

function skyMix(a, b, t) {
  return a + (b - a) * t;
}

function wrapAngle(value) {
  return Math.atan2(Math.sin(value), Math.cos(value));
}

const skyCam = {
  pitch: skySpring(90 * skyDeg, 8.2, 0.0002),
  turn: skySpring(0, 7.2, 0.0002),
  lens: skySpring(5.4, 8.2, 0.0004),
  bend: skySpring(2, 8.2, 0.0005),
  x: skySpring(900, 8.2, 0.05),
  y: skySpring(350, 8.2, 0.05)
};
const skyEye = { x: 0, y: 0, lens: 1, bend: 2, turn: 0, sin: 1, cos: 0 };
const skyAway = skySpring(0, 8.2);
const skyRead = skySpring(0, 8.2);
const skyTime = skySpring(0, 5.4);
const skyWarm = skySpring(0, 8);
const skyOpen = skySides.map(() => skySpring(0, 8.2));
const skyHover = skySides.map(() => skySpring(0, 11));
const skyAnyHover = skySpring(0, 11);
const skyRay = Array.from({ length: 4 }, () => ({
  goal: null,
  power: skySpring(0, 10, 0.002),
  front: skySpring(0, 13, 0.002)
}));
const skyTwist = skySpring(0, 2.7, 0.0004);
const skyFlow = { at: 0, rate: 0 };
const skyLand = { on: false, dark: false, words: false, t: 0, rate: 1, ring: 4, crest: 0 };
let skyWait = null;
let dayStar = null;
const skyPlan = { ready: false, page: [0, 0, 1, 1], lid: 0, titleEnd: 0, head: { left: 0, top: 0 } };
const skyStars = [];
const skyNames = [];
const skySpot = {};
let skyFromEnd = false;
let skyStill = false;

function skyFind(x, y, { lens, pitch, turn, bend }) {
  const far = Math.hypot(x, y) / lens;
  const angle = bend * Math.atan(far / bend);
  const part = far > 0 ? Math.sin(angle) / far / lens : 0;
  const up = y * part * Math.cos(pitch) + Math.cos(angle) * Math.sin(pitch);
  const ahead = Math.cos(angle) * Math.cos(pitch) - y * part * Math.sin(pitch);
  return { side: turn + Math.atan2(x * part, ahead), polar: Math.acos(Math.min(Math.max(up, -1), 1)) };
}

function skyAim(side, polar, out = skySpot) {
  const a = side - skyEye.turn;
  const s = Math.sin(polar);
  const y = Math.cos(polar);
  const z = -s * Math.cos(a);
  const cx = s * Math.sin(a);
  const cy = y * skyEye.cos + z * skyEye.sin;
  const cz = y * skyEye.sin - z * skyEye.cos;
  const off = Math.hypot(cx, cy);
  const far = Math.min(Math.atan2(off, cz), skyEye.bend * 1.42);
  const r = off < 1e-7 ? 0 : (skyEye.bend * skyEye.lens * Math.tan(far / skyEye.bend)) / off;
  out.x = skyEye.x + cx * r;
  out.y = skyEye.y - cy * r;
  return out;
}

function skyRingPlan() {
  return skyPlan.tall ? skyRing.tall : skyRing.wide;
}

function shoreAngle(sector) {
  const { lean } = skyRingPlan();
  return [-lean, 180 + lean, 180 - lean, lean][sector];
}

function starAngle(sector, index, count) {
  const gap = Math.min(skyRingPlan().gaps[sector], 66 / Math.max(count - 1, 1));
  return shoreAngle(sector) + ((count - 1) / 2 - index) * gap * (sector === 0 ? 1 : -1);
}

function starFar(sector, index) {
  const { stars, drift } = skyRingPlan();
  return (stars + (sector === 3 ? 0 : drift[index % drift.length])) * skyPlan.k;
}

function planRooms() {
  const { W, H, M, u, hand, tall } = skyPlan;
  const lens = M * 0.95;
  const rise = tall ? [0.3, 0.3, 0.17] : [0.345, 0.345, 0.225];
  const rooms = rise.map((part, i) => ({
    x: tall && i === 1 ? W * 0.27 : W * 0.5,
    y: H * 0.5,
    lens,
    bend: 1,
    pitch: Math.atan((part * H) / lens),
    turn: skySides[i]
  }));
  const arc = tall ? Math.min(W * 0.62, H * 0.32) : Math.min(H * 0.6, W * 0.36);
  rooms.push({
    x: W * (tall ? 0.12 : 0.33),
    y: H * (tall ? 0.52 : 0.525),
    lens: arc / (2 * Math.tan(20 * skyDeg)),
    bend: 2,
    pitch: 90 * skyDeg,
    turn: skySides[3] - 90 * skyDeg
  });
  const wide = tall ? W * 1.55 : Math.min(W * 0.6, M * 1.3);
  skyPlan.rooms = rooms;
  skyPlan.land = {
    x: tall ? 0.02 : -0.02,
    foot: (-rise[2] * H) / lens,
    half: wide / 2 / lens,
    high: (wide * 0.4229) / lens
  };
  skyPlan.flower = tall ? { x: 19 * hand, y: H * 0.035, size: 0.88 * hand } : { x: 0, y: H * 0.052, size: 0.91 * u };
}

function roomSpot(sector, index, count) {
  const { W, H, u, hand, tall, flower } = skyPlan;
  const plan = tall ? skyRooms.tall : skyRooms.wide;
  if (sector === 0 && index < skyPetals.length) {
    const petal = skyPetals[index];
    return { x: flower.x + petal.x * flower.size, y: flower.y + petal.y * flower.size, way: plan.petals[index] };
  }
  if (sector === 1) {
    const level = count > 3 ? skyMix(...plan.ends, index / (count - 1)) : plan.levels[index];
    return { x: 0, y: H * level, way: [tall === false && count > 5 && index % 2 === 1 ? -1 : 1, 0] };
  }
  const k = tall ? hand : u;
  const [spots, at, wide, high] =
    sector === 0 ? [plan.around, index - skyPetals.length, k, k] : [plan.areas, index, W, H];
  const [x, y, ...way] = spots[at % spots.length];
  return { x: x * wide, y: y * high - Math.floor(at / spots.length) * 52 * k, way };
}

function planStars() {
  const { W, u, tall, shore, rooms } = skyPlan;
  for (const star of skyStars) {
    const { sector, index, first } = star;
    const count = sectorData[sector].entries.length;
    const room = rooms[sector];
    if (sector === 3) {
      const place = ((count - 1) / 2 - index) * ((tall ? 98 : 76) / Math.max(count - 1, 1)) * skyDeg;
      const arc = 2 * room.lens * Math.tan(20 * skyDeg);
      star.side = skySides[3] + place;
      star.polar = 40 * skyDeg;
      star.way = tall ? [-1, Math.sin(place) * 0.4] : [Math.cos(place), Math.sin(place) * 0.3];
      star.homeWay = [1, 0.1];
      star.dated = star.date && count <= (tall ? 7 : 8);
      star.roomX = room.x + arc * Math.cos(place);
      star.roomY = room.y - arc * Math.sin(place);
    } else {
      const spot = roomSpot(sector, index, count);
      Object.assign(star, skyFind(spot.x, spot.y, room));
      star.roomX = room.x + spot.x;
      star.roomY = room.y - spot.y;
      star.way = spot.way;
      star.homeWay = [
        [-1, 0.5 - index * 0.1],
        [-1, -0.1 - index * 0.1],
        [1, -0.1 - index * 0.1]
      ][sector];
    }
    const angle = starAngle(sector, index, count) * skyDeg;
    const far = starFar(sector, index);
    star.homeX = Math.sin(angle) * far;
    star.homeY = Math.cos(angle) * far;
    const home = skyFind(star.homeX, star.homeY, shore);
    star.homeSide = star.side + wrapAngle(home.side - star.side);
    star.homePolar = home.polar;
    star.big = (first ? 68 : 50) * Math.max(u, 0.72) * (sector === 3 ? 0.84 : 1);
    star.small = (first ? 21 : 15) * Math.max(u, 0.8);
    star.called = tall ? W >= 700 : count < 7;
    star.type = tall ? (first ? 27 : 22) : Math.max((first ? 40 : 30) * u, first ? 28 : 22);
    star.word.style.fontSize = `${star.type}px`;
  }
}

function planNames() {
  const { k, tall, shore } = skyPlan;
  const { name: ring, type } = skyRingPlan();
  skyPlan.ring = ring * k;
  skyPlan.nameType = tall ? type * k : Math.max(type * k, 24);
  for (const name of skyNames) {
    name.angle = shoreAngle(name.sector) * skyDeg;
    name.over = Math.cos(name.angle) > 0;
    name.slant = wrapAngle(name.angle - (name.over ? 0 : Math.PI));
    name.homeX = Math.sin(name.angle) * skyPlan.ring;
    name.homeY = Math.cos(name.angle) * skyPlan.ring;
    Object.assign(name, skyFind(name.homeX, name.homeY, shore));
  }
}

function gateUnit(x, y) {
  return Math.pow(Math.pow(x / 6.5, starBend) + Math.pow(y / 9, starBend), 1 / starBend);
}

function gateTop(x) {
  const { gate } = skyPlan;
  const part = Math.pow(Math.abs(x - gate.x) / (gate.unit * 6.5), starBend);
  return gate.y - gate.unit * 9 * Math.pow(Math.max(1 - part, 0), 1 / starBend);
}

function planDay() {
  const { W, H, u, tall, edge } = skyPlan;
  const phone = phoneScreen.matches;
  if (tall) {
    skyPlan.gate = { x: W * 0.86, y: H * 0.72, unit: gateUnit(W * 0.86, H * 0.34), horizon: -0.03 };
    skyPlan.sun = { x: W * 0.9, y: H * 0.27, size: phone ? 34 : 44 };
    skyPlan.lowSun = skyPlan.sun;
    skyPlan.stand = phone
      ? { x: W * 0.5, y: H * 0.408, wide: Math.min(W * 0.32, H * 0.138), water: H * 0.512 }
      : { x: W * 0.5, y: H * 0.43, wide: Math.min(W * 0.34, H * 0.185), water: H * 0.57 };
  } else {
    skyPlan.gate = { x: W * 0.7, y: H * 0.56, unit: gateUnit(W * 0.3, H * 0.56) * 1.03, horizon: 0.09 };
    skyPlan.sun = { x: W * 0.79, y: H * 0.255, size: 60 * Math.max(u, 0.9) };
    skyPlan.lowSun = { ...skyPlan.sun, x: W * 0.3, y: H * 0.47 };
    skyPlan.stand = { x: W * 0.305, y: H * 0.645, wide: Math.min(H * 0.265, W * 0.145), water: H * 0.86 };
  }
  skyPlan.dayTop = gateTop(edge);
}

function planSky() {
  const W = bsSection.clientWidth;
  const H = bsSection.clientHeight;
  const tall = W < H;
  const M = tall ? Math.min(W * 1.5, H * 0.72) : Math.min(H, W / 1.72);
  const u = M / 730;
  const hand = Math.min(W / 390, (H / 844) * 1.06);
  const edge = tall ? Math.max(20, W * 0.05) : W * 0.05;
  Object.assign(skyPlan, { ready: true, W, H, M, u, hand, tall, edge, k: tall ? hand : u });
  skyPlan.shore = {
    x: W * (tall ? 0.5 : 0.715),
    y: tall ? Math.max(H * 0.352, 292) : H * 0.47,
    lens: tall ? Math.min(W * 0.56, H * 0.3) : M * 0.5,
    bend: 2,
    pitch: 90 * skyDeg,
    turn: skyRingPlan().turn * skyDeg
  };
  skyPlan.star = (tall ? 50 : 60) * Math.max(u, 0.85);
  skyPlan.roomType = tall ? 44 : Math.max(44, Math.min(W * 0.044, 76));
  skyPlan.sideType = tall ? 20 : 25;
  planDay();
  planRooms();
  planStars();
  planNames();
  const herWide = tall ? 372 * hand : 520 * u;
  const herLeft = tall ? W * 0.5 - herWide * 0.6 : skyPlan.shore.x - 320 * u - herWide * 0.83;
  skyPlan.beside = tall ? 0 : herLeft + herWide * 0.828;
  const sizes = {
    '--her-wide': herWide,
    '--her-left': herLeft,
    '--her-top': skyPlan.shore.y + 116 * hand,
    '--her-sink': 34 * u,
    '--intro-wide': herLeft + herWide * 0.38 - 24 - edge,
    '--read-top': H * (phoneScreen.matches ? 0.56 : 0.615)
  };
  for (const [name, value] of Object.entries(sizes)) {
    bsSection.style.setProperty(name, `${Math.round(value)}px`);
  }
  bsSection.style.setProperty('--room-type', `${skyPlan.roomType}px`);
  bsSection.classList.toggle('is-tall', tall);
}

function skyRoomCam() {
  const { shore, rooms, gate, W, H, M } = skyPlan;
  if (currentSector === -1) {
    return shore;
  }
  if (bsLayer !== 'reader') {
    return rooms[currentSector];
  }
  const star = starOf(currentEntry);
  if (currentSector === 3) {
    const lens = M * 1.1;
    return {
      x: gate.x - 2 * lens * Math.tan(star.polar / 2),
      y: gate.y,
      lens,
      bend: 2,
      pitch: 90 * skyDeg,
      turn: star.side - 90 * skyDeg
    };
  }
  const lens = M * 1.05;
  return { x: gate.x, y: H / 2, lens, bend: 1, pitch: Math.atan((gate.horizon * H) / lens), turn: star.side };
}

function starOf(index) {
  return skyStars.find((star) => star.sector === currentSector && star.index === index);
}

function nearTurn(goal) {
  const lap = Math.PI * 2;
  return goal + Math.round((skyCam.turn.at - goal) / lap) * lap;
}

function aimCam() {
  const cam = skyRoomCam();
  skyCam.pitch.to = cam.pitch;
  skyCam.turn.to = nearTurn(cam.turn);
  skyCam.lens.to = Math.log(cam.lens);
  skyCam.bend.to = cam.bend;
  skyCam.x.to = cam.x;
  skyCam.y.to = cam.y;
}

function readEye() {
  skyEye.x = skyCam.x.at;
  skyEye.y = skyCam.y.at;
  skyEye.lens = Math.exp(skyCam.lens.at);
  skyEye.bend = skyCam.bend.at;
  skyEye.turn = skyCam.turn.at + skyTwist.at;
  skyEye.sin = Math.sin(skyCam.pitch.at);
  skyEye.cos = Math.cos(skyCam.pitch.at);
}

function nameRole(sector) {
  if (currentSector === -1) {
    return 'sky';
  }
  return ['title', 'right', 'none', 'left'][(sector - currentSector + 4) % 4];
}

function nameSpot(name, role) {
  const { W, H, edge, tall, roomType, nameType, sideType } = skyPlan;
  if (role === 'sky') {
    const { x, y } = skyAim(name.side, name.polar);
    return { x, y, size: nameType / roomType, tilt: name.slant };
  }
  if (role === 'title') {
    return {
      x: edge + name.wide / 2,
      y: Math.max(86, H * 0.1) + (tall ? 44 : 50) + roomType * 0.55,
      size: 1,
      tilt: 0
    };
  }
  const size = sideType / roomType;
  const inset = edge + 26 + (name.wide * size) / 2;
  return { x: role === 'right' ? W - inset : inset, y: tall ? H - 44 : H * 0.5, size, tilt: 0 };
}

function moveNames(jump) {
  for (const name of skyNames) {
    const role = nameRole(name.sector);
    if (role !== name.role) {
      name.flies = role !== 'none' && name.role !== 'none' && (role === 'title' || name.role === 'title');
      if (name.flies || jump) {
        name.role = role;
        name.fresh = jump;
      }
    }
    name.next = role;
    name.bar.dataset.role = role;
  }
}

function nameShow(name) {
  if (name.role === 'none' || name.role !== name.next || bsLayer === 'reader') {
    return 0;
  }
  if (name.role !== 'sky') {
    return name.role === 'title' ? 1 : 0.95;
  }
  const from = name.polar + 0.1 + name.sector * 0.07;
  const lit = skyLand.on || skyLand.dark ? skyStep(from, from + 0.4, skyLand.ring) : 1;
  return lit * skyMix(1, 0.76 + 0.24 * skyHover[name.sector].to, skyAnyHover.to);
}

function skyRound(value) {
  return skyStill ? Math.round(value) : Math.round(value * 100) / 100;
}

function runNames() {
  const away = skyAway.at;
  for (const name of skyNames) {
    if (name.role !== name.next && name.show.at < 0.03) {
      name.role = name.next;
      name.fresh = true;
    }
    if (name.placed !== name.role) {
      name.placed = name.role;
      name.bar.dataset.place = name.role;
    }
    const spot = nameSpot(name, name.role);
    for (const part of ['x', 'y', 'size', 'tilt']) {
      name[part].to = spot[part];
      if (name.fresh) {
        skySnap(name[part]);
      }
    }
    name.fresh = false;
    name.show.to = nameShow(name);
    name.show.pull = name.show.to < name.show.at ? 16 : 9;
    let hold = 0;
    let plain = 1;
    if (name.role === 'sky') {
      hold = currentSector === -1 ? 1 - skyStep(0.04, 0.62, away) : 0;
      plain = currentSector === -1 && name.flies ? skyStep(0.01, 0.24, away) : 0;
    } else if (name.role === 'title') {
      hold = name.flies ? 1 - skyStep(0.02, 0.5, away) : 0;
      plain = skyStep(0.01, 0.24, away);
    }
    const home = hold > 0 ? nameSpot(name, 'sky') : spot;
    const x = skyMix(name.x.at, home.x, hold) - name.wide / 2;
    const y = skyMix(name.y.at, home.y, hold) - name.high / 2;
    const tilt = skyMix(name.tilt.at, home.tilt, hold);
    if (skyInk.on === false) {
      plain = 1;
    }
    const turned = Math.abs(tilt) < 0.0005 ? '' : ` rotate(${tilt.toFixed(4)}rad)`;
    name.bar.style.transform = `translate(${skyRound(x)}px, ${skyRound(y)}px)${turned}`;
    name.bar.style.opacity = name.show.at > 0.995 ? '' : name.show.at.toFixed(3);
    name.label.style.transform = name.size.at === 1 ? '' : `scale(${name.size.at.toFixed(4)})`;
    name.word.style.opacity = plain > 0.995 ? '' : plain.toFixed(3);
  }
}

function buildSkyStar(entry, sector, index) {
  const word = document.createElement('span');
  word.className = 'sky-word';
  const name = document.createElement('span');
  name.textContent = plainName(entry.name);
  const meta = document.createElement('span');
  meta.className = 'sky-meta';
  meta.textContent = plainName(entry.meta) || (name.textContent === '' ? noRecords : '');
  word.append(name, meta);
  return {
    sector,
    index,
    word,
    meta,
    lit: isBare(entry) ? 0 : 1,
    first: entry.featured === true,
    rover: entry.name === 'Rover',
    date: plainName(entry.meta) !== '',
    dated: false,
    hidden: false,
    met: false,
    show: skySpring(0, 13, 0.004),
    tell: skySpring(0, 14, 0.004),
    point: skySpring(0, 12, 0.002),
    read: skySpring(0, 8.2)
  };
}

function buildSkyName(bar, sector) {
  return {
    sector,
    bar,
    label: bar.querySelector('.bar-label'),
    word: bar.querySelector('.bar-word'),
    role: 'sky',
    next: 'sky',
    placed: '',
    fresh: true,
    flies: false,
    x: skySpring(0, 10, 0.05),
    y: skySpring(0, 10, 0.05),
    size: skySpring(1, 10, 0.0005),
    tilt: skySpring(0, 10, 0.0005),
    show: skySpring(1, 9, 0.003)
  };
}

function wordSpot(star, size, open) {
  const { u, tall, W, edge, beside } = skyPlan;
  const wayX = skyMix(star.homeWay[0], star.way[0], open);
  const wayY = skyMix(star.homeWay[1], star.way[1], open);
  const long = Math.hypot(wayX, wayY) || 1;
  const scale = skyMix(Math.min(1, Math.max(15, 17 * u) / star.type), 1, open);
  const wide = (star.folded ? star.foldWide : star.wide) * scale;
  const high = (star.folded ? star.foldHigh : star.high) * scale;
  const gapX = size * 0.36 + skyMix(7, star.sector === 1 ? 46 * u : 13, open);
  const gapY = size * 0.52 + skyMix(3, 4, open);
  let x = star.x + (wayX / long) * (gapX + wide / 2);
  let y = star.y - (wayY / long) * (gapY + high / 2);
  if (tall) {
    x = Math.min(Math.max(x, edge * 0.8 + wide / 2), W - edge * 0.8 - wide / 2);
  } else if (star.sector === 1) {
    const push = Math.max(beside + wide / 2 - x, 0) * (1 - open);
    x += push;
    y -= Math.min(push / gapX, 1) * (gapY + high / 2 + 9 * u);
  }
  return { left: x - wide / 2, top: y - high / 2, wide, high, scale };
}

function foldWord(star, folded) {
  star.folded = folded;
  star.word.classList.toggle('is-long', folded || star.long);
  star.word.style.maxWidth = folded ? `${Math.ceil(star.fold)}px` : star.limit;
}

function placeWord(star, size, open) {
  const folded = star.fold > 0 && open < 0.4;
  if (folded !== star.folded) {
    foldWord(star, folded);
  }
  const { left, top, scale } = wordSpot(star, size, open);
  star.left = left;
  star.top = top;
  star.word.style.transform = `translate(${skyRound(left)}px, ${skyRound(top)}px) scale(${scale.toFixed(4)})`;
  const settled = 1 - skyStep(0, 0.1, open) + skyStep(0.66, 0.9, open);
  const read = 1 - skyStep(0, 0.22, skyRead.at);
  star.word.style.opacity = (star.show.at * settled * read).toFixed(3);
  star.meta.style.opacity = star.tell.at.toFixed(3);
}

function hasRover(star) {
  const near = Math.hypot(roverAt.x - star.x, roverAt.y - star.y) < 24;
  return star.rover === false || star.met || near || reduceMotion || pointed.tape !== -1;
}

function runStars() {
  for (const star of skyStars) {
    const open = skyOpen[star.sector].at;
    const polar = skyMix(star.homePolar, star.polar, open);
    Object.assign(star, skyAim(skyMix(star.homeSide, star.side, open), polar));
    const size = skyMix(star.small, star.big, open) * (1 + 0.13 * star.point.at);
    star.size = size;
    const here = bsLayer === 'sector' && currentSector === star.sector;
    const over = bsLayer === 'shore' && star.sector !== 3 && star.called && skyHover[star.sector].to === 1;
    star.met = here && hasRover(star);
    star.show.to = star.met || over ? 1 : 0;
    star.tell.to = here && (star.point.to === 1 || star.dated) ? 1 : 0;
    const hidden = star.show.at < 0.004 && star.show.to === 0;
    if (hidden !== star.hidden) {
      star.hidden = hidden;
      star.word.style.visibility = hidden ? 'hidden' : '';
    }
    if (hidden === false) {
      placeWord(star, size, open);
    }
  }
}

function grabNames() {
  const { shore, tall, nameType, roomType } = skyPlan;
  const pad = tall ? 10 : 16;
  for (const name of skyNames) {
    const c = Math.cos(name.slant);
    const s = Math.sin(name.slant);
    const half = (name.wide * nameType) / roomType / 2 + pad;
    const tallness = Math.max(22, nameType * 0.75);
    const xs = [-half, half];
    const ys = [-tallness, tallness];
    for (const star of skyStars.filter((item) => item.sector === name.sector)) {
      const far = 2 * shore.lens * Math.tan(star.homePolar / 2);
      const dx = Math.sin(star.homeSide - shore.turn) * far - name.homeX;
      const dy = Math.cos(star.homeSide - shore.turn) * far + name.homeY;
      const x = dx * c + dy * s;
      const y = dy * c - dx * s;
      xs.push(x - pad, x + pad);
      ys.push(y - pad, y + pad);
    }
    const left = Math.min(...xs);
    const top = Math.min(...ys);
    const box = {
      '--grab-x': left + name.wide / 2,
      '--grab-y': top + name.high / 2,
      '--grab-w': Math.max(...xs) - left,
      '--grab-h': Math.max(...ys) - top
    };
    for (const [key, value] of Object.entries(box)) {
      name.bar.style.setProperty(key, `${Math.round(value)}px`);
    }
  }
}

function wordRoom({ roomX, roomY, way, big, sector }) {
  const { W, H, u, tall, edge } = skyPlan;
  const beside = tall === false && Math.abs(roomY - H * 0.515) < 34;
  const side = beside ? W * 0.145 : edge * 0.8;
  const gap = big * 0.36 + (sector === 1 ? 46 * u : 13);
  if (Math.abs(way[0]) <= 0.5) {
    return W - 2 * side;
  }
  return (way[0] > 0 ? W - roomX : roomX) - side - gap;
}

function metaRoom(star) {
  const { W, edge } = skyPlan;
  const room = wordRoom(star);
  if (Math.abs(star.way[0]) > 0.5) {
    return room;
  }
  const side = edge * 0.8 + star.wide / 2;
  const middle = Math.min(Math.max(star.roomX, side), W - side);
  return 2 * Math.min(middle, W - middle) - edge * 1.6;
}

function meetsRing(sector, { left, top, wide, high }) {
  const { shore, ring, nameType, roomType } = skyPlan;
  const name = skyNames[sector];
  const half = (name.wide * nameType) / roomType / 2 / ring;
  for (let i = -10; i <= 10; i++) {
    const angle = name.angle + (i / 10) * half;
    for (const rise of [-0.28, 0.2, 0.7]) {
      const far = ring + (name.over ? rise : -rise) * nameType;
      const x = shore.x + Math.sin(angle) * far - left;
      const y = shore.y - Math.cos(angle) * far - top;
      if (x > -6 && x < wide + 6 && y > 0 && y < high) {
        return true;
      }
    }
  }
  return false;
}

function fitsShore(star) {
  const { W, edge, shore } = skyPlan;
  star.x = shore.x + star.homeX;
  star.y = shore.y - star.homeY;
  const spot = wordSpot(star, star.small, 0);
  return spot.left > edge * 0.4 && spot.left + spot.wide < W - edge * 0.4 && meetsRing(star.sector, spot) === false;
}

function measureSky() {
  const { tall } = skyPlan;
  const least = tall ? 19 : 22;
  for (const star of skyStars) {
    const { word, way } = star;
    const room = wordRoom(star);
    Object.assign(star, { long: false, limit: '', fold: 0 });
    foldWord(star, false);
    word.classList.toggle('is-left', way[0] < -0.5);
    word.classList.toggle('is-mid', Math.abs(way[0]) <= 0.5);
    word.classList.toggle('is-high', Math.abs(way[0]) <= 0.5 && way[1] > 0);
    const type = (star.type * room) / Math.max(word.offsetWidth, 1);
    if (type < star.type) {
      star.type = Math.max(type, least);
      star.limit = `${Math.ceil(room)}px`;
      star.long = type < least;
      word.style.fontSize = `${star.type}px`;
      foldWord(star, false);
    }
    star.wide = word.offsetWidth;
    star.high = word.offsetHeight;
    star.meta.style.maxWidth = `${Math.floor(metaRoom(star))}px`;
  }
  for (const name of skyNames) {
    name.wide = name.bar.offsetWidth;
    name.high = name.bar.offsetHeight;
  }
  for (const star of skyStars) {
    if (tall === false && star.sector !== 3 && fitsShore(star) === false) {
      star.fold = star.wide * 0.7;
      foldWord(star, true);
      star.fold = star.word.firstChild.offsetWidth + 1;
      foldWord(star, true);
      star.foldWide = star.word.offsetWidth;
      star.foldHigh = star.word.offsetHeight;
      star.called = star.called && fitsShore(star);
    }
  }
  grabNames();
  const words = bsIntro.querySelector('p');
  const left = bsIntro.offsetLeft;
  const top = bsIntro.offsetTop + words.offsetTop;
  skyPlan.calm = [left, top, left + words.offsetWidth, top + words.offsetHeight];
}

function ringAround({ word, meta, left, top, wide }, box) {
  const share = word.classList.contains('is-mid') ? 0.5 : word.classList.contains('is-left') ? 1 : 0;
  const from = left + (wide - meta.offsetWidth) * share;
  const high = top + meta.offsetTop;
  const sides = [
    high - box.top,
    box.right - from - meta.offsetWidth,
    box.low - high - meta.offsetHeight,
    from - box.left
  ];
  return sides.map((side) => `${Math.round(Math.min(side, 0))}px`).join(' ');
}

function placeTapes() {
  if (skyPlan.ready === false || currentSector === -1) {
    return;
  }
  const list = tapes();
  for (const star of skyStars) {
    const tape = list[star.index];
    if (star.sector !== currentSector || tape === undefined) {
      continue;
    }
    const grab = Math.max(24, star.big * 0.55);
    const left = Math.min(star.x - grab, star.left - 10);
    const top = Math.min(star.y - grab, star.top - 4);
    const wide = Math.round(Math.max(star.x + grab, star.left + star.wide + 10) - left);
    const high = Math.round(Math.max(star.y + grab, star.top + star.high + 4) - top);
    if (tape.skySize !== `${wide} ${high}` && (tape.skySize === undefined || skyOpen[star.sector].at > 0.9)) {
      tape.skySize = `${wide} ${high}`;
      tape.style.width = `${wide}px`;
      tape.style.height = `${high}px`;
      tape.style.setProperty('--star-x', `${Math.round(star.x - left)}px`);
      tape.style.setProperty('--star-y', `${Math.round(star.y - top)}px`);
      tape.style.setProperty('--ring', ringAround(star, { left, right: left + wide, top, low: top + high }));
    }
    tape.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
  }
}

function placeHer() {
  const away = skyAway.at;
  const { W, H, tall } = skyPlan;
  const landing = skyLand.on || skyLand.dark;
  const gone = skyStep(0.05, 0.62, away);
  bsHer.style.transform = `translate(${(-away * W * (tall ? 0.5 : 0.2)).toFixed(1)}px, ${(away * H * 0.34).toFixed(1)}px) scale(${(1 + away * 0.62).toFixed(4)})`;
  bsHer.style.opacity = (1 - gone).toFixed(3);
  bsHer.style.visibility = gone >= 1 ? 'hidden' : '';
  bsHer.lastElementChild.style.opacity = landing ? skyStep(0.28, 1.25, skyLand.t).toFixed(3) : '';
  bsIntro.style.transform =
    away < 0.001
      ? ''
      : `translate(${(-away * W * 0.1).toFixed(1)}px, ${(-away * H * 0.16).toFixed(1)}px) scale(${(1 + away * 0.18).toFixed(4)})`;
  for (const part of bsIntro.children) {
    part.style.opacity = landing && skyLand.words ? skyMix(0.16, 1, skyStep(0.05, 0.75, skyLand.t)).toFixed(3) : '';
  }
}

function restingStar() {
  const list = skyStars.filter((star) => star.sector === currentSector);
  return list.find((star) => star.rover) ?? list[0];
}

function highSun() {
  const { sun, lid, titleEnd, tall } = skyPlan;
  const near = tall && titleEnd > sun.x - sun.size;
  return near ? { ...sun, y: Math.max(sun.y, lid + sun.size) } : sun;
}

function starGoal() {
  const { star: polar } = skyPlan;
  if (bsLayer === 'reader') {
    return readerFigure.hidden ? highSun() : skyPlan.lowSun;
  }
  const star = currentSector === -1 || currentSector === 3 ? undefined : (starOf(pointed.tape) ?? restingStar());
  if (star === undefined) {
    return { ...skyAim(0, 0), size: currentSector === 3 ? polar * 0.86 : polar };
  }
  const { x, y, size, rover, lit } = star;
  return { x, y, size: rover || lit === 0 ? size : size * 0.5 };
}

function placeRover(jump = false) {
  if (skyPlan.ready === false) {
    return;
  }
  const { x, y, size } = starGoal();
  Object.assign(roverAt, { toX: x, toY: y, toSize: size });
  if (jump || reduceMotion) {
    landStar();
  }
}

function runLanding(dt) {
  if (skyLand.on === false) {
    return false;
  }
  skyLand.t += dt * skyLand.rate;
  const left = Math.max(1 - skyLand.t / 1.55, 0);
  skyLand.ring = 2.25 * (1 - left * left);
  skyLand.crest = Math.pow(Math.max(1 - skyLand.t / 1.35, 0), 1.6);
  if (skyLand.t >= 2.3) {
    endLanding();
    return false;
  }
  return true;
}

function endLanding() {
  clearTimeout(skyWait);
  Object.assign(skyLand, { on: false, dark: false, t: 9, rate: 1, ring: 4, crest: 0 });
}

function skyTrail() {
  const blur = gsap.utils.clamp(-0.16, 0.16, skyCam.turn.speed * 0.045);
  const time = skyTime.at * skyMix(54, 40, skyRead.at) + skyHover[3].at * 7 * (1 - skyAway.at);
  const long = Math.abs(skyTwist.at) * 1.55 + time * skyDeg;
  return long > Math.abs(blur) ? long : blur;
}

function aimRay(goal = null) {
  for (const ray of skyRay) {
    ray.power.to = 0;
  }
  if (goal === null) {
    return;
  }
  const weakest = skyRay.reduce((low, ray) => (ray.power.at < low.power.at ? ray : low));
  const ray = skyRay.find((item) => item.goal === goal) ?? weakest;
  if (ray.goal !== goal || ray.power.at < 0.02) {
    ray.goal = goal;
    skySnap(ray.power, 0);
    skySnap(ray.front, 0);
  }
  ray.power.to = 1;
  ray.front.to = 1;
}

function aimPointer() {
  const over = bsLayer === 'shore' ? pointed.bar : -1;
  skyHover.forEach((move, i) => {
    move.to = i === over ? 1 : 0;
  });
  skyAnyHover.to = over === -1 ? 0 : 1;
  for (const star of skyStars) {
    star.point.to = bsLayer === 'sector' && star.sector === currentSector && star.index === pointed.tape ? 1 : 0;
  }
  const event = bsLayer === 'sector' && currentSector === 3 ? starOf(pointed.tape) : undefined;
  aimRay(over === -1 ? event : skyNames[over]);
}

function snapSky() {
  for (const move of skyMoves) {
    if (move !== skyTwist) {
      skySnap(move);
    }
  }
}

function aimSky(jump = false) {
  if (skyPlan.ready === false) {
    return;
  }
  aimCam();
  skyAway.to = bsLayer === 'shore' ? 0 : 1;
  skyRead.to = bsLayer === 'reader' ? 1 : 0;
  skyTime.to = currentSector === 3 ? 1 : 0;
  skyWarm.to = bsLayer === 'reader' && starOf(currentEntry).rover ? 1 : 0;
  skyOpen.forEach((move, i) => {
    move.to = i === currentSector ? 1 : 0;
  });
  aimFigure(jump);
  for (const star of skyStars) {
    star.read.to = bsLayer === 'reader' && star.sector === currentSector && star.index === currentEntry ? 1 : 0;
  }
  aimPointer();
  moveNames(jump);
  if (jump) {
    snapSky();
  }
}

function pickDayStar() {
  if (bsLayer === 'reader' && (dayStar === null || skyRead.at < 0.02 || skyRead.at > 0.985)) {
    dayStar = starOf(currentEntry);
  }
}

function turnSky() {
  if (skyLand.on) {
    skyLand.rate = 2.6;
    skyTwist.pull = 7;
  } else if (skyLand.dark) {
    endLanding();
    skySnap(skyTwist, 0);
  }
  dropDrag();
  aimSky(reduceMotion);
  wakeBs();
}

let titleCut = '';

function cutTitle() {
  const { x, y, unit, show } = skyGate();
  const { W, H, head } = skyPlan;
  let line = '';
  if (skyInk.on && show > 0) {
    const spots = [];
    for (let i = 0; i < 128; i++) {
      const c = Math.cos((i / 64) * Math.PI);
      const s = Math.sin((i / 64) * Math.PI);
      const px = Math.sign(c) * 6.5 * Math.pow(Math.abs(c), 2 / starBend);
      const py = Math.sign(s) * (s < 0 ? 9 : 10.5) * Math.pow(Math.abs(s), 2 / starBend);
      spots.push(`${(x - head.left + px * unit).toFixed(1)} ${(y - head.top + py * unit).toFixed(1)}`);
    }
    line = `M${spots.join('L')}Z`;
  }
  if (line === titleCut) {
    return;
  }
  titleCut = line;
  dayTitle.style.clipPath = line === '' ? '' : `path('${line}')`;
  nightTitle.style.clipPath = line === '' ? '' : `path(evenodd, 'M${-W} ${-H}H${W * 2}V${H * 2}H${-W}Z${line}')`;
}

function poseSky() {
  if (skyPlan.ready === false) {
    return;
  }
  readEye();
  pickDayStar();
  runNames();
  runStars();
  placeRover();
  placeTapes();
  placeHer();
  cutTitle();
  drawSky();
}

function restFrame() {
  skyStill = true;
  skyFlow.rate = 0;
  poseSky();
  if (skyMoves.some((move) => move.at !== move.to)) {
    if (reduceMotion === false) {
      return true;
    }
    snapSky();
    poseSky();
  }
  bsSection.classList.add('is-still');
  readyFigures();
  return false;
}

function runSky(dt, flying) {
  if (skyPlan.ready === false) {
    return false;
  }
  watchPace(dt);
  const landing = runLanding(dt);
  const busy = runMoves(dt) || landing || flying || skyDrag.on;
  if (busy === false && skyFlow.rate < 0.03) {
    return restFrame();
  }
  if (skyStill) {
    skyStill = false;
    bsSection.classList.remove('is-still');
  }
  skyFlow.rate += ((busy ? 1 : 0) - skyFlow.rate) * (1 - Math.exp(-dt * (busy ? 5 : 2.6)));
  skyFlow.at += dt * skyFlow.rate * 0.9;
  poseSky();
  return true;
}

function darkenSky(words = false) {
  clearTimeout(skyWait);
  aimSky(true);
  Object.assign(skyLand, { on: false, dark: true, words, t: 0, rate: 1, ring: -0.1, crest: 0 });
  skySnap(skyTwist, -skySpin);
  skyTwist.pull = 2.7;
  for (const name of skyNames) {
    skySnap(name.show, 0);
  }
  poseSky();
  placeRover(true);
}

function restSky() {
  endLanding();
  skySnap(skyTwist, 0);
  aimSky(true);
  poseSky();
  placeRover(true);
}

function lightSky(now = skyInk.on || skyInk.failed) {
  if (reduceMotion || skyPlan.ready === false) {
    restSky();
    return;
  }
  if (skyLand.dark === false) {
    darkenSky();
  }
  clearTimeout(skyWait);
  if (now === false) {
    callSky();
    skyWait = setTimeout(lightSky, 1600, true);
    return;
  }
  Object.assign(skyLand, { on: true, dark: false, t: 0, rate: 1 });
  Object.assign(skyTwist, { at: -skySpin, to: 0, speed: skySpin * skyTwist.pull });
  roverAt.size = skyPlan.star * 1.32;
  roverAt.vs = 0;
  wakeBs();
}

const skyDrag = { on: false, moved: false, id: -1, from: 0, x: 0, y: 0, speed: 0, last: 0, at: 0, block: false };

function dragAngle(event) {
  const box = bsSection.getBoundingClientRect();
  const x = event.clientX - box.left;
  const y = event.clientY - box.top;
  if (currentSector === 3) {
    return Math.atan2(x - skyEye.x, y - skyEye.y);
  }
  return (x / skyEye.lens) * 1.12;
}

function dropDrag() {
  skyDrag.on = false;
  bsSection.classList.remove('is-turning');
}

function dropSky(event) {
  if (skyDrag.on === false || event.pointerId !== skyDrag.id) {
    return;
  }
  const { moved, last } = skyDrag;
  dropDrag();
  if (moved === false) {
    return;
  }
  skyDrag.block = true;
  const speed = event.timeStamp - last > 90 ? 0 : gsap.utils.clamp(-5, 5, skyDrag.speed);
  const reach = skyCam.turn.at + speed * 0.22 - nearTurn(skyPlan.rooms[currentSector].turn);
  if (Math.abs(reach) > 30 * skyDeg) {
    openSector((currentSector + (reach > 0 ? 1 : 3)) % 4);
  } else {
    aimSky(reduceMotion);
  }
  if (reduceMotion === false) {
    skyCam.turn.speed = speed;
  }
  wakeBs();
}

bsSection.addEventListener('pointerdown', (event) => {
  skyDrag.block = false;
  if (
    bsLayer !== 'sector' ||
    event.button !== 0 ||
    event.isPrimary === false ||
    event.target.closest('.bs-back, .bar') !== null
  ) {
    return;
  }
  Object.assign(skyDrag, {
    on: true,
    moved: false,
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    speed: 0,
    last: event.timeStamp
  });
});

window.addEventListener('pointermove', (event) => {
  if (skyDrag.on === false || event.pointerId !== skyDrag.id) {
    return;
  }
  const angle = dragAngle(event);
  if (skyDrag.moved === false) {
    if (Math.hypot(event.clientX - skyDrag.x, event.clientY - skyDrag.y) < 7) {
      return;
    }
    skyDrag.moved = true;
    skyDrag.from = angle;
    skyDrag.at = skyCam.turn.at;
    bsSection.classList.add('is-turning');
  }
  const goal = skyDrag.at - wrapAngle(angle - skyDrag.from);
  const time = Math.max((event.timeStamp - skyDrag.last) / 1000, 0.004);
  const speed = (goal - skyCam.turn.at) / time;
  skyDrag.speed += (speed - skyDrag.speed) * Math.min(time / 0.05, 1);
  skyDrag.last = event.timeStamp;
  skyDrag.from = angle;
  skyDrag.at = goal;
  skySnap(skyCam.turn, goal);
  wakeBs();
});

window.addEventListener('pointerup', dropSky);
window.addEventListener('pointercancel', dropSky);

bsSection.addEventListener(
  'click',
  (event) => {
    if (skyDrag.block) {
      skyDrag.block = false;
      event.preventDefault();
      event.stopPropagation();
    }
  },
  true
);

function fitSky() {
  if (skyStars.length === 0 || bsSection.clientWidth === 0) {
    return;
  }
  planSky();
  measureSky();
  sizeSky();
  aimCam();
  for (const move of Object.values(skyCam)) {
    skySnap(move);
  }
  for (const name of skyNames) {
    name.fresh = true;
  }
  fitReader(true);
  skyStill = false;
  poseSky();
  placeRover(true);
  wakeBs();
}

let skyCalled = false;

function callSky() {
  if (skyCalled || skyStars.length === 0) {
    return;
  }
  skyCalled = true;
  for (const picture of bsHer.children) {
    picture.loading = 'eager';
  }
  openSky();
}

function watchSky() {
  if (skyCalled === false && ['story', 'black-shores', 'end'].includes(pageHeader.dataset.screen)) {
    whenStill(callSky);
  }
}

function buildSky() {
  const names = document.createElement('div');
  names.className = 'sky-names';
  sectorData.forEach((sector, s) => {
    skyNames.push(buildSkyName(bars[s], s));
    sector.entries.forEach((entry, i) => {
      const star = buildSkyStar(entry, s, i);
      skyStars.push(star);
      names.append(star.word);
    });
  });
  bsView.append(names);
  fitSky();
  document.fonts.ready.then(fitSky);
  new ResizeObserver(fitSky).observe(bsSection);
  new IntersectionObserver((items) => {
    bsShown = items.at(-1).isIntersecting;
    wakeBs();
  }).observe(bsSection);
  document.addEventListener('visibilitychange', wakeBs);
  new MutationObserver(watchSky).observe(pageHeader, { attributes: true, attributeFilter: ['data-screen'] });
  watchSky();
  if (currentScreen === bsSection && screenTimeline === null) {
    lightSky();
  }
}

window.addEventListener('load', () => {
  setTimeout(whenStill, 4000, callSky);
});

arrivals['black-shores'] = {
  loose: 'top 35%',
  star: () => bsStar,
  prepare: () => {
    bsShown = true;
    resetShore();
    darkenSky(true);
    gsap.set(bsStar, { opacity: 0 });
    wakeBs();
  },
  arrive: () => {
    gsap.set(bsStar, { clearProps: 'opacity' });
    if (skyLand.on === false) {
      lightSky();
    }
  },
  rest: () => {
    gsap.set(bsStar, { clearProps: 'opacity' });
    restSky();
    wakeBs();
  },
  leave: () => {
    gsap.set(bsStar, { opacity: 0 });
    screenTimeline.call(
      () => {
        resetShore();
        restSky();
        gsap.set(bsStar, { clearProps: 'opacity' });
      },
      null,
      0.2
    );
  }
};
