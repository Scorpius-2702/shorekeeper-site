const storyScreen = document.querySelector('#story');
const storyArt = storyScreen.querySelector('.story-art');
const storyPhoto = storyScreen.querySelector('.story-photo');
const storyPlates = storyScreen.querySelectorAll('.story-plate');
const storyDim = storyScreen.querySelector('.story-dim');
const storyVeil = storyScreen.querySelector('.story-veil');
const storyHead = storyScreen.querySelector('.story-head');
const storyStar = storyScreen.querySelector('.story-star');
const storyRead = storyScreen.querySelector('.story-read');
const storyBar = storyScreen.querySelector('.story-bar');
const storyWhere = storyScreen.querySelector('.story-bar-where');
const storyRail = storyScreen.querySelector('.story-rail');
const railBox = storyScreen.querySelector('.story-rail-box');
const railLine = storyScreen.querySelector('.rail-line');
const railTip = storyScreen.querySelector('.rail-tip');
const railList = storyScreen.querySelector('.story-rail-list');

const storyParts = {
  reports: { word: 'Record', chapters: [], near: null },
  stories: { word: 'Story', chapters: [], near: null }
};
const storyLangBox = storyScreen.querySelector('.story-lang');
const langButtons = storyScreen.querySelectorAll('.lang-button');
const storyLangs = { en: [], vi: [] };
let storyLang = localStorage.getItem('story-lang') === 'vi' ? 'vi' : 'en';
let storyPart = 'profile';
let storyAsked = null;
let storyClosing = null;
let storyChapter = 0;
let storyProgress = 0;
let storyContext = null;
let plateShown = storyPhoto;
let platesAsked = false;
let railStops = [];
const storySong = 0;

function splitBlocks(text) {
  const blocks = text.replace(/\r\n/g, '\n').trim().split(/\n\s*\n/);
  return blocks.map((block) => block.trim());
}

function addInline(element, line) {
  const pieces = line.split(/(▇+)/);
  for (const piece of pieces) {
    if (piece === '') {
      continue;
    }
    if (piece.startsWith('▇')) {
      const bar = document.createElement('span');
      bar.className = 'redact';
      bar.setAttribute('role', 'img');
      bar.setAttribute('aria-label', 'redacted');
      bar.textContent = piece;
      element.append(bar);
    } else {
      element.append(piece);
    }
  }
}

function addLines(element, text) {
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (i > 0) {
      element.append(document.createElement('br'));
    }
    addInline(element, lines[i]);
  }
}

function buildBlock(block) {
  const lines = block.split('\n');
  if (lines.every((line) => line.startsWith('>'))) {
    const epigraph = document.createElement('p');
    epigraph.className = 'story-epigraph';
    addLines(epigraph, lines.map((line) => line.replace(/^>\s?/, '')).join('\n'));
    return epigraph;
  }
  if (lines.every((line) => /^[a-z]\.\s/.test(line))) {
    const list = document.createElement('ol');
    list.className = 'story-list';
    for (const line of lines) {
      const item = document.createElement('li');
      const mark = document.createElement('span');
      mark.className = 'story-mark';
      mark.textContent = line.slice(0, 2);
      const text = document.createElement('span');
      addInline(text, line.slice(2).trim());
      item.append(mark, text);
      list.append(item);
    }
    return list;
  }
  const paragraph = document.createElement('p');
  if (/^▇+$/.test(block)) {
    paragraph.className = 'story-blackout';
  } else if (block.startsWith('*') && block.endsWith('*')) {
    paragraph.className = 'story-note';
    block = block.slice(1, -1);
  } else if (/^["“]/.test(block)) {
    paragraph.className = 'story-say';
  }
  addLines(paragraph, block);
  return paragraph;
}

function buildStory(text, index) {
  const blocks = splitBlocks(text);
  const article = document.createElement('article');
  article.className = 'story-chapter';
  const head = document.createElement('div');
  head.className = 'story-chapter-head story-reveal';
  if (index > 0 && index < storyPlates.length) {
    const plate = storyPlates[index].cloneNode();
    plate.classList.replace('story-plate', 'chapter-plate');
    plate.loading = 'lazy';
    plate.src = plate.dataset.src;
    head.append(plate);
  }
  const title = document.createElement('h3');
  title.className = 'story-title';
  title.textContent = blocks[0];
  head.append(title);
  let hint = '';
  let first = 1;
  if (blocks.length > 1 && blocks[1].startsWith('>')) {
    head.append(buildBlock(blocks[1]));
    hint = blocks[1].replace(/^>\s?/gm, '');
    first = 2;
  }
  article.append(head);
  for (let i = first; i < blocks.length; i++) {
    const element = buildBlock(blocks[i]);
    element.classList.add('story-reveal');
    article.append(element);
  }
  return { element: article, title: blocks[0], hint };
}

function buildRecord(text, index) {
  const blocks = splitBlocks(text);
  const lines = blocks[0].split('\n');
  const article = document.createElement('article');
  article.className = 'story-chapter story-record story-reveal';
  const scan = document.createElement('span');
  scan.className = 'record-scan';
  const label = document.createElement('p');
  label.className = 'record-label';
  label.textContent = lines[0];
  const meta = document.createElement('dl');
  meta.className = 'record-meta';
  let segment = twoDigits(index + 1);
  for (const line of lines.slice(1)) {
    const colon = line.indexOf(':');
    const row = document.createElement('div');
    const key = document.createElement('dt');
    key.textContent = line.slice(0, colon + 1);
    const value = document.createElement('dd');
    addInline(value, line.slice(colon + 1).trim());
    row.append(key, value);
    meta.append(row);
    if (key.textContent === 'Record Segment:') {
      segment = value.textContent;
    }
  }
  article.append(scan, label, meta);
  for (let i = 1; i < blocks.length; i++) {
    article.append(buildBlock(blocks[i]));
  }
  return { element: article, title: `Record ${segment}`, hint: blocks.slice(0, 2).join('\n\n') };
}

function buildNext(labelText, titleText, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'story-next story-reveal';
  const text = document.createElement('span');
  text.className = 'story-next-text';
  const label = document.createElement('span');
  label.className = 'story-next-label';
  label.textContent = labelText;
  const title = document.createElement('span');
  title.className = 'story-next-title';
  title.textContent = titleText;
  text.append(label, title);
  const arrow = document.createElement('span');
  arrow.className = 'story-arrow';
  arrow.setAttribute('aria-hidden', 'true');
  const line = document.createElement('span');
  line.className = 'arrow-line';
  const head = document.createElement('span');
  head.className = 'arrow-head';
  arrow.append(line, head);
  button.append(text, arrow);
  button.addEventListener('click', onClick);
  return button;
}

function buildSong() {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'story-song';
  button.hidden = true;
  const keys = musicToggle.querySelector('.music-bars').cloneNode(true);
  const title = document.createElement('span');
  title.className = 'story-song-title';
  button.append(keys, title);
  button.addEventListener('click', () => {
    if (currentTrack === storySong) {
      setMusic(musicToggle.getAttribute('aria-pressed') === 'false');
    } else {
      pickTrack(storySong);
    }
  });
  return button;
}

function showSong() {
  const track = musicTracks[storySong];
  if (track === undefined) {
    return;
  }
  const [latin, english] = trackNames(track);
  const playing = currentTrack === storySong && musicToggle.getAttribute('aria-pressed') === 'true';
  for (const lang of Object.values(storyLangs)) {
    const button = lang.at(-1)?.element.querySelector('.story-song');
    if (button === undefined || button === null) {
      continue;
    }
    const title = button.querySelector('.story-song-title');
    const line = document.createElement('i');
    line.textContent = english ?? '';
    title.replaceChildren(latin, line);
    button.setAttribute('aria-pressed', String(playing));
    button.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} ${track.title}`);
    button.hidden = false;
  }
}

music.addEventListener('statechange', showSong);
new MutationObserver(showSong).observe(musicList, { childList: true });

async function readyPlate(plate) {
  if (plate.hasAttribute('src') === false) {
    plate.src = plate.dataset.src;
  }
  if (plate.complete === false) {
    await new Promise((resolve) => {
      plate.addEventListener('load', resolve, { once: true });
      plate.addEventListener('error', resolve, { once: true });
    });
  }
  while (screenTimeline !== null) {
    await screenTimeline;
  }
  return plate.decode().then(() => true, () => false);
}

async function loadPlates() {
  if (platesAsked || narrowScreen.matches) {
    return;
  }
  platesAsked = true;
  for (const plate of storyPlates) {
    await new Promise(whenIdle);
    await readyPlate(plate);
  }
}

async function showPlate(index) {
  const plate = storyPlates[index] ?? storyPhoto;
  if (plate === plateShown) {
    return;
  }
  plateShown = plate;
  const ready = await readyPlate(plate);
  if (ready && plate === plateShown) {
    for (const other of storyPlates) {
      other.classList.toggle('is-on', other === plate);
    }
  }
}

function turnPlate(index) {
  showPlate(storyPart === 'stories' && narrowScreen.matches === false ? index : 0);
}

function nearChapter(part, index) {
  const items = storyScreen.querySelectorAll(`.story-toc[data-part="${part}"] .story-toc-item`);
  for (let i = 0; i < items.length; i++) {
    items[i].classList.toggle('is-near', i === index);
  }
  placeTabStar();
  const chapter = storyParts[part].chapters[index];
  if (chapter === storyParts[part].near) {
    return;
  }
  storyParts[part].near = chapter;
  const hint = storyScreen.querySelector(`#panel-${part} .story-hint`);
  hint.textContent = '';
  addLines(hint, chapter.hint);
}

function fillToc(part) {
  const list = storyScreen.querySelector(`.story-toc[data-part="${part}"]`);
  const chapters = storyParts[part].chapters;
  list.textContent = '';
  for (let i = 0; i < chapters.length; i++) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'story-toc-item';
    const title = document.createElement('span');
    title.className = 'toc-title';
    title.textContent = chapters[i].title;
    button.append(title);
    const point = () => {
      nearChapter(part, i);
      if (part === 'stories') {
        showPlate(i);
      }
    };
    button.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'touch') {
        point();
      }
    });
    button.addEventListener('focus', () => {
      if (button.matches(':focus-visible')) {
        point();
      }
    });
    button.addEventListener('click', () => {
      goToChapter(i);
    });
    item.append(button);
    list.append(item);
  }
  if (chapters.length > 0) {
    nearChapter(part, 0);
  }
}

function linkStories(chapters) {
  for (let i = 0; i < chapters.length; i++) {
    if (i === chapters.length - 1) {
      chapters[i].element.append(buildSong(), buildNext('End of stories', 'Back to profile', closeStory));
    } else {
      chapters[i].element.append(buildNext('Next story', chapters[i + 1].title, () => {
        goToChapter(i + 1);
      }));
    }
  }
}

async function readText(file) {
  const response = await fetch(file);
  if (response.ok === false) {
    return null;
  }
  return response.text();
}

async function loadStoryPart(part, files) {
  const box = storyScreen.querySelector(`.story-text[data-part="${part}"]`);
  const texts = await Promise.all(files.map(readText));
  const textsVi =
    part === 'stories' ? await Promise.all(files.map((file) => readText(file.replace('story/', 'story/vi/')))) : [];
  for (let i = 0; i < files.length; i++) {
    if (texts[i] === null) {
      console.warn(`Story file not found: ${files[i]}`);
    } else if (part === 'reports') {
      const { chapters } = storyParts.reports;
      chapters.push(buildRecord(texts[i], chapters.length));
    } else {
      storyLangs.en.push(buildStory(texts[i], storyLangs.en.length));
      storyLangs.vi.push(buildStory(textsVi[i] ?? texts[i], storyLangs.vi.length));
    }
  }
  if (part === 'stories') {
    linkStories(storyLangs.en);
    linkStories(storyLangs.vi);
    storyParts.stories.chapters = storyLangs[storyLang];
  }
  for (const chapter of storyParts[part].chapters) {
    box.append(chapter.element);
  }
  if (part === 'reports') {
    box.append(buildNext('Next part', 'Stories', () => {
      openStoryPart('stories', true);
    }));
  } else {
    showSong();
  }
  fillToc(part);
  if (storyAsked === part) {
    openStoryPart(part, false);
  }
}

async function loadStory() {
  for (const box of storyScreen.querySelectorAll('.lost-box')) {
    box.remove();
  }
  const empty = Object.keys(storyParts).filter((part) => storyParts[part].chapters.length === 0);
  try {
    const response = await fetch('data/story.json');
    const files = await response.json();
    for (const part of empty) {
      await loadStoryPart(part, files[part]);
    }
  } catch (error) {
    for (const part of empty.filter((part) => storyParts[part].chapters.length === 0)) {
      storyScreen.querySelector(`#panel-${part}`).append(showLost('These pages did not load.', loadStory));
    }
    throw error;
  }
  showLang();
}

function showLang() {
  for (const button of langButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === storyLang));
  }
}

function readingSpot() {
  const blocks = storyParts.stories.chapters[storyChapter].element.children;
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].getBoundingClientRect().bottom > readTop()) {
      return i;
    }
  }
  return 0;
}

function setStoryLang(lang) {
  if (lang === storyLang) {
    return;
  }
  const reading = storyPart === 'stories';
  const chapterIndex = storyChapter;
  const spot = reading ? readingSpot() : 0;
  const box = storyScreen.querySelector('.story-text[data-part="stories"]');
  storyLang = lang;
  localStorage.setItem('story-lang', lang);
  showLang();
  if (reading) {
    clearStoryReading();
  }
  storyParts.stories.chapters = storyLangs[lang];
  box.replaceChildren(...storyLangs[lang].map((chapter) => chapter.element));
  fillToc('stories');
  if (reading === false) {
    return;
  }
  fillRail('stories');
  ScrollTrigger.refresh();
  const blocks = storyLangs[lang][chapterIndex].element.children;
  scrollStoryTo(blocks[Math.min(spot, blocks.length - 1)], readTop(), false);
  setupStoryReading(true);
  setChapter(chapterIndex);
  gsap.fromTo(box, { autoAlpha: 0 }, { autoAlpha: 1, duration: reduceMotion ? 0 : 0.45, ease: 'power2.out' });
}

for (const button of langButtons) {
  button.addEventListener('click', () => {
    setStoryLang(button.dataset.lang);
  });
}

function showWhere() {
  const part = storyParts[storyPart];
  storyWhere.textContent = `${part.word} ${twoDigits(storyChapter + 1)} / ${twoDigits(part.chapters.length)} · ${storyProgress}%`;
}

function setChapter(index) {
  storyChapter = index;
  const items = railList.querySelectorAll('.rail-item');
  for (let i = 0; i < items.length; i++) {
    if (i === index) {
      items[i].setAttribute('aria-current', 'true');
    } else {
      items[i].removeAttribute('aria-current');
    }
  }
  if (index === 0) {
    nearChapter(storyPart, 0);
  }
  showWhere();
}

function fillRail(part) {
  railList.textContent = '';
  const chapters = storyParts[part].chapters;
  for (let i = 0; i < chapters.length; i++) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'rail-item';
    button.textContent = chapters[i].title;
    button.addEventListener('click', () => {
      goToChapter(i);
    });
    item.append(button);
    railList.append(item);
  }
  storyProgress = 0;
  setChapter(0);
}

function barTop() {
  return pageHeader.offsetHeight;
}

function readTop() {
  return barTop() + storyBar.offsetHeight + 24;
}

function railTop() {
  return readTop() + 16;
}

function measureRail(trigger) {
  const items = railList.querySelectorAll('.rail-item');
  const chapters = storyParts[storyPart].chapters;
  const top = trigger.trigger.getBoundingClientRect().top;
  const early = window.innerHeight / 2 - railTop();
  const length = trigger.end - trigger.start;
  railStops = [];
  for (let i = 0; i < chapters.length; i++) {
    const start = chapters[i].element.getBoundingClientRect().top - top;
    const spot = (items[i].offsetTop + items[i].offsetHeight / 2 - railLine.offsetTop) / railLine.offsetHeight;
    railStops.push({ scroll: Math.min(start - early, length), spot }, { scroll: Math.min(start, length), spot });
  }
  railStops.push({ scroll: length, spot: 1 });
  railBox.style.setProperty('--rail', `${railLine.offsetHeight}px`);
  moveRail(trigger);
}

function moveRail(trigger) {
  const percent = Math.round(trigger.progress * 100);
  if (percent !== storyProgress) {
    storyProgress = percent;
    showWhere();
  }
  const scroll = trigger.progress * (trigger.end - trigger.start);
  const next = railStops.findIndex((stop) => stop.scroll > scroll);
  if (next === -1) {
    railBox.style.setProperty('--read', 1);
    return;
  }
  const from = railStops[next - 1];
  const to = railStops[next];
  const part = (scroll - from.scroll) / (to.scroll - from.scroll);
  railBox.style.setProperty('--read', from.spot + (to.spot - from.spot) * part);
}

function scrollStoryTo(target, offset, smooth = true) {
  if (smoother === null) {
    window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY - offset);
    return;
  }
  const last = storyScreen.offsetTop + storyScreen.offsetHeight - window.innerHeight;
  smoother.scrollTo(Math.min(smoother.offset(target, `top ${offset}px`), last), smooth);
}

function keepStory() {
  if (storyClosing !== null) {
    storyClosing.kill();
    storyClosing = null;
  }
}

function goToChapter(index) {
  keepStory();
  turnPlate(index);
  scrollStoryTo(storyParts[storyPart].chapters[index].element, readTop());
}

function placeTabStar() {
  const panel = storyScreen.querySelector('.story-panel:not([hidden])');
  const words = panel.querySelector('.is-near .toc-title, .story-about span:last-child') ?? panel.querySelector('.story-toc');
  const size = parseFloat(getComputedStyle(words).fontSize) / 60;
  let x = words.offsetWidth + size * 30;
  let y = words.offsetHeight * 0.54;
  for (let box = words; box !== storyHead; box = box.offsetParent) {
    x += box.offsetLeft;
    y += box.offsetTop;
  }
  storyStar.style.transform = `translate(${x}px, ${y}px) scale(${size})`;
}

function setStoryTab(part) {
  for (const tab of storyScreen.querySelectorAll('.story-tab, .story-bar-tab')) {
    if (tab.dataset.tab === part) {
      tab.setAttribute('aria-current', 'true');
    } else {
      tab.removeAttribute('aria-current');
    }
  }
  for (const panel of storyScreen.querySelectorAll('.story-panel')) {
    panel.hidden = panel.id !== `panel-${part}`;
  }
  placeTabStar();
}

function clearStoryReading() {
  clearGate();
  if (storyContext !== null) {
    storyContext.revert();
    storyContext = null;
  }
  for (const element of storyScreen.querySelectorAll('.is-seen')) {
    element.classList.remove('is-seen');
  }
}

function setupStoryReading(revealAll = false) {
  clearStoryReading();
  const text = storyScreen.querySelector(`.story-text[data-part="${storyPart}"]`);
  const chapters = storyParts[storyPart].chapters;

  storyContext = gsap.matchMedia();
  storyContext.add({ narrow: narrowScreen.media, any: 'all' }, () => {
    ScrollTrigger.create({
      trigger: storyScreen,
      start: 'top 2px',
      end: 'bottom bottom-=2px',
      onLeave: () => leaveStory(1),
      onLeaveBack: () => leaveStory(-1)
    });

    ScrollTrigger.create({
      trigger: storyBar,
      start: () => `top ${barTop()}px`,
      endTrigger: storyRead,
      end: 'bottom bottom',
      pin: true,
      pinSpacing: false,
      toggleClass: 'is-pinned'
    });

    ScrollTrigger.create({
      trigger: storyScreen.querySelector('.story-name'),
      start: () => `top ${barTop()}px`,
      endTrigger: storyScreen,
      end: 'bottom top',
      toggleClass: { targets: pageHeader, className: 'has-ground' }
    });

    if (narrowScreen.matches === false) {
      ScrollTrigger.create({
        trigger: storyScreen,
        start: 'top top',
        end: 'bottom bottom',
        pin: storyArt,
        pinSpacer: storyArt.parentElement,
        pinSpacing: false
      });
      ScrollTrigger.create({
        trigger: storyRail,
        start: () => `top ${railTop()}px`,
        endTrigger: storyRead,
        end: 'bottom bottom',
        pin: true,
        pinSpacing: false
      });
      ScrollTrigger.create({
        trigger: text,
        start: () => `top ${railTop()}px`,
        end: 'bottom bottom',
        onRefresh: measureRail,
        onUpdate: moveRail
      });
    }

    ScrollTrigger.create({
      trigger: storyRead,
      start: 'bottom bottom+=150',
      end: 'bottom top',
      toggleClass: { targets: storyBar, className: 'is-end' }
    });

    gsap.timeline({
      scrollTrigger: {
        trigger: storyRead,
        start: 'top bottom',
        end: 'top 20%',
        scrub: true
      }
    })
      .fromTo(storyDim, { opacity: 0 }, { opacity: 0.18, ease: 'none' }, 0)
      .fromTo(storyVeil, { opacity: 0 }, { opacity: 1, ease: 'none' }, 0);

    for (let i = 0; i < chapters.length; i++) {
      ScrollTrigger.create({
        trigger: chapters[i].element,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (self) => {
          if (self.isActive) {
            setChapter(i);
          }
        },
        onUpdate: (self) => {
          const farther = self.direction > 0 ? Math.max : Math.min;
          const goal = farther(self.scroll(), window.scrollY);
          if (goal <= self.end && (i === 0 || goal >= self.start) && gsap.isTweening(smoother) === false) {
            turnPlate(i);
          }
        }
      });
    }

    const units = text.querySelectorAll('.story-reveal');
    if (reduceMotion || revealAll) {
      for (const unit of units) {
        unit.classList.add('is-seen');
      }
    } else {
      ScrollTrigger.batch(units, {
        start: 'top 88%',
        once: true,
        onEnter: (entered) => {
          for (const unit of entered) {
            unit.classList.add('is-seen');
          }
        }
      });
    }
    revealAll = true;
  });
  ScrollTrigger.refresh();
}

function openStoryPart(part, jump) {
  storyAsked = null;
  if (part === 'profile') {
    if (storyPart === 'profile') {
      setStoryTab('profile');
    }
    closeStory();
    return;
  }
  if (storyParts[part].chapters.length === 0) {
    storyAsked = part;
    setStoryTab(part);
    return;
  }
  keepStory();
  if (part !== storyPart) {
    const wasOpen = storyPart !== 'profile';
    storyPart = part;
    setStoryTab(part);
    storyLangBox.hidden = part !== 'stories';
    for (const box of storyScreen.querySelectorAll('.story-text')) {
      box.hidden = box.dataset.part !== part;
    }
    fillRail(part);
    showPlate(0);
    storyRead.hidden = false;
    storyScreen.classList.add('is-open');
    updatePaging();
    if (part === 'stories') {
      loadPlates();
    }
    if (wasOpen && jump && smoother !== null) {
      smoother.scrollTo(storyRead, false, `top ${barTop()}px`);
    }
    setupStoryReading();
  }
  if (jump) {
    scrollStoryTo(storyRead, barTop());
  }
}

function resetStory() {
  keepStory();
  clearStoryReading();
  storyPart = 'profile';
  setStoryTab('profile');
  showPlate(0);
  storyRead.hidden = true;
  storyScreen.classList.remove('is-open');
  layOrbit();
  updatePaging();
  ScrollTrigger.refresh();
}

function closeStory() {
  if (storyPart === 'profile') {
    return;
  }
  if (smoother === null) {
    resetStory();
    storyScreen.scrollIntoView();
    return;
  }
  showPlate(0);
  storyClosing = gsap.to(smoother, {
    scrollTop: storyScreen.offsetTop,
    duration: smoother.scrollTop() > storyScreen.offsetTop + 1 ? 0.8 : 0,
    ease: 'power2.inOut',
    overwrite: true,
    onComplete: resetStory
  });
}

function leaveStory(step) {
  if (resizing || screenTimeline !== null || screensFit() === false) {
    return;
  }
  const index = [...screens].indexOf(storyScreen);
  if (step < 0) {
    resetStory();
    goToScreen(index - 1, index);
    return;
  }
  const next = screens[index + 1];
  goToScreen(index + 1, index, () => {
    resetStory();
    smoother.scrollTo(next, false);
  });
}

const storyGate = storyScreen.querySelector('.story-gate');
const gateNeed = 160;
const gateHold = 2000;
let gatePush = 0;
let gateReady = false;
let gateTimer = null;
let gateSince = 0;
let wheelTime = 0;

function setGate(push) {
  gatePush = push;
  storyGate.style.setProperty('--gate', Math.min(push / gateNeed, 1));
}

function clearGate() {
  clearTimeout(gateTimer);
  gateReady = false;
  gateSince = 0;
  setGate(0);
  storyScreen.classList.remove('is-gated');
}

function holdAtEnd(event) {
  if (storyPart === 'profile' || smoother === null || screensFit() === false) {
    return;
  }
  const delta = event.deltaMode === 1 ? event.deltaY * 40 : event.deltaY;
  if (delta < 0) {
    clearGate();
    return;
  }
  const now = performance.now();
  const fresh = now - wheelTime > 250;
  wheelTime = now;
  const y = window.scrollY;
  const last = storyScreen.offsetTop + storyScreen.offsetHeight - window.innerHeight;
  if (y + delta < last - 1) {
    return;
  }
  event.preventDefault();
  clearTimeout(gateTimer);
  gateTimer = setTimeout(() => {
    setGate(0);
  }, 250);
  storyScreen.classList.add('is-gated');
  if (y < last - 1 || gateSince === 0) {
    gateSince = now;
    gateReady = false;
  } else if (fresh) {
    gateReady = now - gateSince >= gateHold;
  }
  if (y < last - 1) {
    smoother.scrollTo(last, true);
    return;
  }
  if (gateReady === false) {
    return;
  }
  setGate(gatePush + delta);
  if (gatePush >= gateNeed) {
    leaveStory(1);
  }
}

function keepAtEnd() {
  if (gateSince === 0 || screenTimeline !== null || performance.now() - wheelTime > 300) {
    return;
  }
  const last = storyScreen.offsetTop + storyScreen.offsetHeight - window.innerHeight;
  if (window.scrollY > last) {
    smoother.scrollTo(last, true);
  }
}

window.addEventListener('wheel', holdAtEnd, { passive: false });
window.addEventListener('scroll', keepAtEnd, { capture: true });

for (const tab of storyScreen.querySelectorAll('.story-tab')) {
  tab.addEventListener('click', () => {
    openStoryPart(tab.dataset.tab, false);
  });
}

for (const tab of storyScreen.querySelectorAll('.story-bar-tab')) {
  tab.addEventListener('click', () => {
    openStoryPart(tab.dataset.tab, true);
  });
}

const storiesTab = storyScreen.querySelector('.story-tab[data-tab="stories"]');
storiesTab.addEventListener('pointerenter', loadPlates, { once: true });
storiesTab.addEventListener('focus', loadPlates, { once: true });

window.addEventListener('resize', placeTabStar);

function storyWords() {
  return storyScreen.querySelectorAll('.story-name, .story-alias, .story-tabs, .story-panel:not([hidden])');
}

arrivals.story = {
  loose: 'top 55%',
  star: () => {
    const reading = storyPart !== 'profile' && storyRead.getBoundingClientRect().top < window.innerHeight / 2;
    return reading ? railTip : storyStar;
  },
  prepare: () => {
    gsap.set([storyStar, ...storyWords()], { opacity: 0, overwrite: true });
    whenStill(openOrbit);
    hideOrbit();
  },
  arrive: () => {
    gsap.set(storyStar, { opacity: 1 });
    gsap.to(storyWords(), { opacity: 1, duration: 0.42, ease: 'power1.out', stagger: 0.07, clearProps: 'opacity' });
    playOrbit();
  },
  rest: () => {
    gsap.set([storyStar, ...storyWords()], { clearProps: 'opacity', overwrite: true });
    restOrbit();
  },
  leave: () => {
    pageHeader.classList.remove('has-ground');
    gsap.set([storyStar, railTip], { opacity: 0 });
    stopArrival();
    screenTimeline.set([storyStar, railTip], { opacity: 1 }, 0.2).call(restOrbit, null, 0.2);
  }
};
