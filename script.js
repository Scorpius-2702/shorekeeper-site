function twoDigits(n) {
  if (n < 10) {
    return `0${n}`;
  }
  return `${n}`;
}
 
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 
 
const screens = document.querySelectorAll('.screen');
for (let i = 0; i < screens.length; i++) {
  const heading = screens[i].querySelector('h2');
  if (heading !== null) {
    const label = document.createElement('p');
    label.className = 'screen-num';
    label.textContent = `${twoDigits(i + 1)} / ${twoDigits(screens.length)}`;
    heading.before(label);
  }
}
 
 
const navLinks = document.querySelectorAll('nav a');
 
function updateCurrentLink() {
  const line = window.innerHeight / 3;
  let current = navLinks[0];
  for (const link of navLinks) {
    const screen = document.querySelector(link.getAttribute('href'));
    if (screen.getBoundingClientRect().top <= line) {
      current = link;
    }
  }
  for (const link of navLinks) {
    if (link === current) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}
 
updateCurrentLink();
window.addEventListener('scroll', updateCurrentLink);

let smoother = null;
let pager = null;
const headerSpace = getComputedStyle(document.documentElement).scrollPaddingTop;
 
function scrollToScreen(screen) {
  if (smoother === null) {
    screen.scrollIntoView();
    return;
  }
  let position = 'top ' + headerSpace;
  if (pager !== null && pager.isEnabled) {
    position = 'top top';
  }
  smoother.scrollTo(screen, false, position);

}
 
for (const link of document.querySelectorAll('a[href^="#"]')) {
  link.addEventListener('click', (event) => {
    if (smoother === null) {
      return;
    }
    event.preventDefault();
    const target = document.querySelector(link.getAttribute('href'));
    if (pager !== null && pager.isEnabled) {
      goToScreen([...screens].indexOf(target));
      return;
    }
    smoother.scrollTo(target, true, 'top ' + headerSpace);

  });
}

let screenTimeline = null;
let wheelReady = true;
const smoothContent = document.querySelector('#smooth-content');
let scrollTimer = null;
const horizon = document.querySelector('.horizon');
const horizonLine = horizon.querySelector('.horizon-line');
const horizonDusk = horizon.querySelector('.horizon-dusk');
const horizonDeep = horizon.querySelector('.horizon-deep');


function nearestScreen() {
  const y = smoother.scrollTop();
  let nearest = 0;
  for (let i = 1; i < screens.length; i++) {
    if (Math.abs(screens[i].offsetTop - y) < Math.abs(screens[nearest].offsetTop - y)) {
      nearest = i;
    }
  }
  return nearest;
}
 
function goToScreen(index) {
  const from = nearestScreen();
  if (screenTimeline !== null || index < 0 || index >= screens.length || index === from) {
    return;
  }
  const target = screens[index];
  const lower = screens[Math.max(from, index)];
  const shade = index > from ? horizonDeep : horizonDusk;
  history.replaceState(null, '', '#' + target.id);
  gsap.set(horizon, { top: lower.offsetTop });
  gsap.set([horizonDusk, horizonDeep], { opacity: 0 });
  screenTimeline = gsap.timeline({
    onComplete: () => {
      screenTimeline = null;
    }
  });
  screenTimeline
    .to(smoother, { scrollTop: target.offsetTop, duration: 0.7, ease: 'power2.inOut' }, 0)
    .fromTo(horizon, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, 0)
    .fromTo(shade, { opacity: 1 }, { opacity: 0, duration: 0.7, ease: 'power2.inOut' }, 0)
    .fromTo(horizonLine, { scaleX: 0.12, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.34, ease: 'power2.out' }, 0)
    .to(horizon, { autoAlpha: 0, duration: 0.3, ease: 'power1.in' }, 0.42);
}

function wheelPage(step) {
  const ready = wheelReady;
  wheelReady = false;
  if (ready) {
    goToScreen(nearestScreen() + step);
  }
}
 
function updatePaging() {
  if (pager === null) {
    return;
  }
  const busy = skillsScreen.classList.contains('is-open') || bsSection.classList.contains('is-open');
  let fits = true;
  for (const screen of screens) {
    if (screen.offsetHeight > window.innerHeight + 1) {
      fits = false;
    }
  }
  if (busy || fits === false) {
    pager.disable();
  } else {
    pager.enable();
  }
}
 
document.addEventListener('keydown', (event) => {
  if (pager === null || pager.isEnabled === false) {
    return;
  }
  let step = 0;
  if (event.key === 'ArrowDown' || event.key === 'PageDown') {
    step = 1;
  } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
    step = -1;
  }
  if (step === 0) {
    return;
  }
  event.preventDefault();
  goToScreen(nearestScreen() + step);
});

 
const skillsScreen = document.querySelector('#skills');
const cardList = document.querySelector('.skill-cards');
const cards = [];
 
let skillData = [];
 
function buildCard(skill, index) {
  const card = document.createElement('li');
  card.className = 'skill-card';
 
  const num = document.createElement('span');
  num.className = 'card-num';
  num.textContent = twoDigits(index + 1);
  num.setAttribute('aria-hidden', 'true');
 
  const button = document.createElement('button');
  button.className = 'card-button';
  button.type = 'button';
 
  const image = document.createElement('img');
  image.src = skill.image;
  image.alt = '';
 
  const name = document.createElement('span');
  name.className = 'card-name';
  name.textContent = skill.type;
 
  button.append(image, name);
  card.append(num, button);
  card.addEventListener('click', () => {
    openSkill(index);
  });
  return card;
}

let readingTriggers = [];
 
function clearReading() {
  for (const trigger of readingTriggers) {
    trigger.kill();
  }
  readingTriggers = [];
}
 
function setupReading() {
  clearReading();
  const details = document.querySelector('.skill-details');
 
  if (reduceMotion === false) {
    const blocks = gsap.utils.toArray('.detail-what > h4, .skill-what > *, .detail-related');
    readingTriggers = ScrollTrigger.batch(blocks, {
      start: 'top 88%',
      once: true,
      onEnter: (entered) => {
        gsap.to(entered, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.6, ease: 'power2.out', stagger: 0.08, overwrite: true });
      }
    });
    gsap.set(blocks, { autoAlpha: 0, y: 24, filter: 'blur(6px)', overwrite: true });
  }
 
  const reading = gsap.timeline({
    scrollTrigger: {
      trigger: details,
      start: 'top 75%',
      end: 'bottom 75%',
      scrub: reduceMotion ? true : 0.4,
      invalidateOnRefresh: true
    }
  });
  reading
    .fromTo('.read-line', { scaleY: 0 }, { scaleY: 1, ease: 'none' }, 0)
    .fromTo('.read-tip', { y: 0 }, { y: () => details.offsetHeight, ease: 'none' }, 0);
  readingTriggers.push(reading.scrollTrigger);
}

let heroSplits = [];
let heroTimeline = null;
 
function clearHero() {
  if (heroTimeline !== null) {
    heroTimeline.kill();
    heroTimeline = null;
  }
  for (const split of heroSplits) {
    split.revert();
  }
  heroSplits = [];
}
 
function splitHero() {
  heroSplits = [
    SplitText.create('.skill-type', { type: 'words, chars', mask: 'words' }),
    SplitText.create('.skill-name', { type: 'words, chars', mask: 'words' }),
    SplitText.create('.skill-short', { type: 'words', mask: 'words' })
  ];
}
 
function revealHero() {
  clearHero();
  if (reduceMotion || window.SplitText === undefined) {
    return;
  }
  splitHero();
  heroTimeline = gsap.timeline({
    defaults: { yPercent: 110, ease: 'power4.out' },
    onComplete: clearHero
  });
  heroTimeline
    .from(heroSplits[0].chars, { duration: 0.5, stagger: 0.012 })
    .from(heroSplits[1].chars, { duration: 0.65, stagger: 0.025 }, 0.06);
  if (heroSplits[2].words.length > 0) {
    heroTimeline.from(heroSplits[2].words, { duration: 0.6, stagger: 0.018 }, 0.22);
  }
}
 
function leaveHero(done) {
  clearHero();
  if (reduceMotion || window.SplitText === undefined) {
    done();
    return;
  }
  splitHero();
  heroTimeline = gsap.timeline({
    defaults: { yPercent: -110, duration: 0.28, ease: 'circ.in' },
    onComplete: () => {
      clearHero();
      done();
    }
  });
  heroTimeline
    .to(heroSplits[0].chars, { stagger: 0.01 }, 0)
    .to(heroSplits[1].chars, { stagger: 0.01 }, 0);
  if (heroSplits[2].words.length > 0) {
    heroTimeline.to(heroSplits[2].words, { stagger: 0.01 }, 0);
  }
}

let depthTween = null;
 
function clearDepth() {
  if (depthTween !== null) {
    depthTween.revert();
    depthTween = null;
  }
}
 
function setupDepth() {
  clearDepth();
  if (reduceMotion) {
    return;
  }
  depthTween = gsap.to('.skill-video, .skill-still, .skill-shade, .skill-close, .skill-hero, .skill-cards', {
    y: () => window.innerHeight * 0.15,
    ease: 'none',
    scrollTrigger: {
      trigger: skillsScreen,
      start: 'top ' + headerSpace,
      end: '+=100%',
      scrub: true,
      invalidateOnRefresh: true
    }
  });
}


function showSkill(skill) {
  hideTip();
  document.querySelector('.skill-type').textContent = skill.type;
  document.querySelector('.skill-name').textContent = skill.name;
  buildMoves(skill);
  showMove(skill, 0);
  buildWhat(skill.what);
 
  const related = document.querySelector('.skill-related');
  related.textContent = '';
  for (const text of skill.related) {
    const item = document.createElement('li');
    buildRichText(item, text);
    related.append(item);
  }
 
  document.querySelector('.detail-what').hidden = skill.what.length === 0;
  document.querySelector('.detail-related').hidden = skill.related.length === 0;
}



 
function openSkill(index) {
  const wasOpen = skillsScreen.classList.contains('is-open');
  for (let i = 0; i < cards.length; i++) {
    cards[i].classList.toggle('is-active', i === index);
    const button = cards[i].querySelector('.card-button');
    if (i === index) {
      button.setAttribute('aria-current', 'true');
    } else {
      button.removeAttribute('aria-current');
    }
  }
  skillsScreen.classList.add('is-open');
  if (wasOpen === false) {
    showSkill(skillData[index]);
    updatePaging();
    scrollToScreen(skillsScreen);
    setupReading();
    setupDepth();
    revealHero();
    return;
  }
  leaveHero(() => {
    wipeVideo();
    showSkill(skillData[index]);
    setupReading();
    revealHero();
  });

}


function closeSkill() {
  const activeCard = document.querySelector('.skill-card.is-active');
  if (activeCard === null) {
    return;
  }
  hideTip();
  activeCard.classList.remove('is-active');
  const button = activeCard.querySelector('.card-button');
  button.removeAttribute('aria-current');
  skillsScreen.classList.remove('is-open');
  skillVideo.pause();
  clearDepth();
  updatePaging();
  scrollToScreen(skillsScreen);
  button.focus();
  clearReading();
  clearHero();
}

 
document.querySelector('.skill-close').addEventListener('click', closeSkill);

const skillVideo = document.querySelector('.skill-video');
const movesBox = document.querySelector('.skill-moves');
const videoToggle = document.querySelector('.video-toggle');
const skillStill = document.querySelector('.skill-still');
 
let videoPaused = reduceMotion;
 
function playVideo() {
  if (videoPaused) {
    return;
  }
  skillVideo.play().catch(() => {});
}

function wipeVideo() {
  if (reduceMotion || skillVideo.readyState < 2) {
    return;
  }
  skillStill.width = skillVideo.videoWidth;
  skillStill.height = skillVideo.videoHeight;
  skillStill.getContext('2d').drawImage(skillVideo, 0, 0);
  gsap.fromTo(skillStill, { '--wipe': '0%', autoAlpha: 1 }, {
    '--wipe': '140%',
    duration: 1.1,
    ease: 'power2.inOut',
    overwrite: 'auto',
    onComplete: () => {
      gsap.set(skillStill, { autoAlpha: 0 });
    }
  });
}


function buildMoves(skill) {
  movesBox.textContent = '';
  if (skill.moves.length < 2) {
    return;
  }
  for (let i = 0; i < skill.moves.length; i++) {
    const button = document.createElement('button');
    button.className = 'move-button';
    button.type = 'button';
    button.textContent = skill.moves[i].name;
    button.addEventListener('click', () => {
      wipeVideo();
      showMove(skill, i);
    });
    movesBox.append(button);
  }
}
function showMove(skill, moveIndex) {
  clearHero();
  const move = skill.moves[moveIndex];
  const short = document.querySelector('.skill-short');
  if (move.short !== '') {
    short.textContent = move.short;
  } else {
    short.textContent = skill.short;
  }

  const buttons = movesBox.querySelectorAll('.move-button');
  for (let i = 0; i < buttons.length; i++) {
    if (i === moveIndex) {
      buttons[i].setAttribute('aria-current', 'true');
    } else {
      buttons[i].removeAttribute('aria-current');
    }
  }
 
  if (move.video !== '') {
    skillVideo.poster = move.poster;
    skillVideo.src = move.video;
    videoToggle.hidden = false;
    playVideo();
  } else {
    skillVideo.removeAttribute('poster');
    skillVideo.removeAttribute('src');
    skillVideo.load();
    videoToggle.hidden = true;
  }
}
function updateToggle() {
  videoToggle.classList.toggle('is-paused', videoPaused);
  const text = videoToggle.querySelector('.video-toggle-text');
  if (videoPaused) {
    text.textContent = 'Play';
  } else {
    text.textContent = 'Pause';
  }
}

videoToggle.addEventListener('click', () => {
  if (videoPaused) {
    videoPaused = false;
    playVideo();
  } else {
    videoPaused = true;
    skillVideo.pause();
  }
  updateToggle();
});

updateToggle();

const musicToggle = document.querySelector('.music-toggle');
const music = document.querySelector('.music');
const musicBox = document.querySelector('.music-box');
const musicLabel = document.querySelector('.music-label');
const musicList = document.querySelector('.music-list');
const musicPlay = document.querySelector('.music-play');
const musicNow = document.querySelector('.music-now');
const canHover = window.matchMedia('(hover: hover)').matches;
let musicTracks = [];
let currentTrack = -1;


function setMusic(on) {
  if (on && currentTrack === -1 && musicTracks.length > 0) {
    pickTrack(0);
    return;
  }
  if (on) {
    musicToggle.setAttribute('aria-pressed', 'true');
    musicPlay.textContent = 'Pause';
    music.volume = 0;
    music.play().catch(() => {
      musicToggle.setAttribute('aria-pressed', 'false');
      musicPlay.textContent = 'Play';
    });
    gsap.to(music, { volume: 0.5, duration: 0.8, overwrite: 'auto' });
  } else {
    musicToggle.setAttribute('aria-pressed', 'false');
    musicPlay.textContent = 'Play';
    gsap.to(music, {
      volume: 0,
      duration: 0.4,
      overwrite: 'auto',
      onComplete: () => {
        music.pause();
      }
    });
  }
}

musicToggle.addEventListener('click', () => {
  if (canHover === false) {
    setPanel(musicBox.classList.contains('is-open') === false);
    return;
  }
  setMusic(musicToggle.getAttribute('aria-pressed') === 'false');
});

musicPlay.addEventListener('click', () => {
  setMusic(musicToggle.getAttribute('aria-pressed') === 'false');
});
 
function setPanel(open) {
  musicBox.classList.toggle('is-open', open);
  musicToggle.setAttribute('aria-expanded', open);
}

function pickTrack(index) {
  if (index === currentTrack && musicToggle.getAttribute('aria-pressed') === 'true') {
    return;
  }
  if (index !== currentTrack) {
    const buttons = musicList.querySelectorAll('.music-track');
    if (currentTrack !== -1) {
      buttons[currentTrack].removeAttribute('aria-current');
    }
    buttons[index].setAttribute('aria-current', 'true');
    currentTrack = index;
    music.src = musicTracks[index].file;
    musicLabel.textContent = musicTracks[index].title;
    musicToggle.title = musicTracks[index].title;
    musicToggle.classList.add('has-track');
    musicNow.textContent = `Now ${twoDigits(index + 1)} / ${twoDigits(musicTracks.length)}`;
    musicList.style.setProperty('--progress', 0);
  }
  setMusic(true);
}
 
function buildTrack(track, index) {
  const item = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'music-track';
  const num = document.createElement('span');
  num.className = 'music-num';
  num.textContent = twoDigits(index + 1);
  const title = document.createElement('span');
  title.className = 'music-title';
  title.textContent = track.title;
  const time = document.createElement('span');
  time.className = 'music-time';
  time.textContent = '-:--';
  const progress = document.createElement('span');
  progress.className = 'music-progress';
  button.append(num, title, time, progress);
  button.addEventListener('click', () => {
    pickTrack(index);
  });
  item.append(button);
 
  const probe = new Audio();
  probe.preload = 'metadata';
  probe.addEventListener('loadedmetadata', () => {
    const seconds = Math.round(probe.duration);
    time.textContent = `${Math.floor(seconds / 60)}:${twoDigits(seconds % 60)}`;
  });
  probe.src = track.file;
  return item;
}
 
async function loadMusic() {
  const response = await fetch('music.json');
  musicTracks = await response.json();
  for (let i = 0; i < musicTracks.length; i++) {
    musicList.append(buildTrack(musicTracks[i], i));
  }
  document.querySelector('.music-count').textContent = `${twoDigits(musicTracks.length)} tracks`;
}
 
loadMusic();
 
music.addEventListener('timeupdate', () => {
  musicList.style.setProperty('--progress', music.currentTime / music.duration || 0);
});

musicBox.addEventListener('focusin', (event) => {
  if (musicBox.contains(event.relatedTarget) === false && event.target.matches(':focus-visible')) {
    setPanel(true);
  }
});
 
musicBox.addEventListener('focusout', (event) => {
  if (musicBox.contains(event.relatedTarget) === false) {
    setPanel(false);
  }
});
 
musicBox.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && musicBox.classList.contains('is-open')) {
    event.stopPropagation();
    setPanel(false);
    musicToggle.focus();
  }
});
 
document.addEventListener('pointerdown', (event) => {
  if (musicBox.contains(event.target) === false) {
    setPanel(false);
  }
});


async function loadSkills() {
  const response = await fetch('skills.json');
  skillData = await response.json();
  for (let i = 0; i < skillData.length; i++) {
    const card = buildCard(skillData[i], i);
    cardList.append(card);
    cards.push(card);
  }
  console.log(`Loaded ${skillData.length} skills from skills.json`);

  const termResponse = await fetch('terms.json');
  termData = await termResponse.json();
  console.log('Terms in terms.json:', Object.keys(termData));
}


let termData = {};
 
const tip = document.querySelector('#term-tip');
const tipTitle = document.querySelector('.term-tip-title');
const tipText = document.querySelector('.term-tip-text');
 

let currentTerm = null;
let hideTimer = null;
const flutter = document.querySelector('.flutter');
const butterflyTemplate = document.querySelector('#butterfly-template');
let flutterTimeline = null;
 

function buildRichText(element, text) {
  const pieces = text.split(/(\*[^*]+\*|\[[^\]]+\]|\{[^}]+\})/);
  for (const piece of pieces) {
    if (piece.startsWith('*')) {
      const mark = document.createElement('b');
      mark.className = 'hl';
      mark.textContent = piece.slice(1, -1);
      element.append(mark);
    } else if (piece.startsWith('[')) {
      element.append(buildTerm(piece.slice(1, -1)));
    } else if (piece.startsWith('{')) {
      const mark = document.createElement('b');
      mark.className = 'hl-blue';
      mark.textContent = piece.slice(1, -1);
      element.append(mark);


    } else {
      element.append(piece);
    }
  }
}
 

function buildTerm(name) {
  const term = document.createElement('button');
  term.type = 'button';
  term.className = 'term';
  term.textContent = name;
  term.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') {
      showTip(term);
    }
  });
  term.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse') {
      hideTipSoon();
    }
  });
  term.addEventListener('click', () => showTip(term));
  term.addEventListener('focus', () => showTip(term));
  term.addEventListener('blur', hideTip);
  return term;
}
 
function buildWhat(blocks) {
  const what = document.querySelector('.skill-what');
  what.textContent = '';
  for (const block of blocks) {
    if (block.title !== '') {
      const title = document.createElement('h5');
      title.className = 'what-title';
      title.textContent = block.title;
      what.append(title);
    }
    for (const part of block.body) {
      if (Array.isArray(part)) {
        const list = document.createElement('ul');
        for (const line of part) {
          const item = document.createElement('li');
          buildRichText(item, line);
          list.append(item);
        }
        what.append(list);
      } else {
        const paragraph = document.createElement('p');
        buildRichText(paragraph, part);
        what.append(paragraph);
      }
    }
  }
}
 
function showTip(term) {
  hideTip();
  const text = termData[term.textContent];
  if (text === undefined) {
    console.warn(`terms.json has no entry for: ${term.textContent}`);
    return;
  }
  tipTitle.textContent = term.textContent;
  tipText.textContent = '';
  buildRichText(tipText, text);
  placeTip(term);
  tip.classList.add('is-visible');
  term.setAttribute('aria-describedby', 'term-tip');
  currentTerm = term;
  releaseButterflies(term);
}
 
function hideTip() {
  clearTimeout(hideTimer);
  tip.classList.remove('is-visible');
  if (currentTerm !== null) {
    currentTerm.removeAttribute('aria-describedby');
    currentTerm = null;
  }
}
 
function hideTipSoon() {
  clearTimeout(hideTimer);
  hideTimer = setTimeout(hideTip, 150);
}
 
function placeTip(term) {
  const box = term.getBoundingClientRect();
  const gap = 8;
  const edge = 16;
  let left = box.left;
  let top = box.bottom + gap;
  if (left + tip.offsetWidth > window.innerWidth - edge) {
    left = window.innerWidth - edge - tip.offsetWidth;
  }
  if (top + tip.offsetHeight > window.innerHeight - edge) {
    top = box.top - gap - tip.offsetHeight;
  }
  tip.style.left = `${left + window.scrollX}px`;
  tip.style.top = `${top + window.scrollY}px`;
}

function flyButterfly(butterfly, box, index) {
  const random = gsap.utils.random;
  const side = index % 2 === 0 ? -1 : 1;
  const startX = box.left + box.width * random(0.15, 0.85);
  const startY = box.top + box.height * 0.45;
  const size = random(0.8, 1.1);
  const time = random(1.4, 1.8);
  const flap = random(0.1, 0.13);
  const flaps = Math.round(time / flap);
  const path = [
    { x: startX + side * random(6, 18), y: startY - random(24, 36) },
    { x: startX - side * random(0, 14), y: startY - random(58, 78) },
    { x: startX + side * random(25, 60), y: startY - random(105, 140) }
  ];
  gsap.set(butterfly, { x: startX, y: startY, xPercent: -50, yPercent: -50, scale: size });
 
  const flight = gsap.timeline();
  flight
    .from(butterfly, { autoAlpha: 0, scale: 0, duration: 0.35, ease: 'power2.out' }, 0)
    .to(butterfly, { motionPath: { path: path, curviness: 1.25 }, duration: time, ease: 'power1.out' }, 0)
    .fromTo(butterfly, { rotation: -side * random(4, 10) }, { rotation: side * random(10, 22), duration: time / 2, repeat: 1, yoyo: true, ease: 'sine.inOut' }, 0)
    .to(butterfly.querySelector('.bf-left'), { scaleX: 0.18, transformOrigin: '100% 50%', duration: flap, repeat: flaps, yoyo: true, ease: 'sine.inOut' }, 0)
    .to(butterfly.querySelector('.bf-right'), { scaleX: 0.18, transformOrigin: '0% 50%', duration: flap, repeat: flaps, yoyo: true, ease: 'sine.inOut' }, 0)
    .fromTo(butterfly.querySelector('.bf-bob'), { y: -2.5 }, { y: 2.5, duration: flap * 2, repeat: Math.round(flaps / 2), yoyo: true, ease: 'sine.inOut' }, 0)
    .to(butterfly, { autoAlpha: 0, scale: size * 0.55, duration: 0.55, ease: 'power1.in' }, time - 0.55);
  return flight;
}
 
function releaseButterflies(term) {
  if (reduceMotion || flutterTimeline !== null) {
    return;
  }
  const box = term.getBoundingClientRect();
  const centerY = box.top + box.height / 2;
 
  const glow = document.createElement('span');
  glow.className = 'flutter-glow';
  flutter.append(glow);
  const motes = [];
  for (let i = 0; i < 6; i++) {
    const mote = document.createElement('span');
    mote.className = 'flutter-mote';
    flutter.append(mote);
    motes.push(mote);
  }
  gsap.set(glow, { x: box.left + box.width / 2, y: centerY, width: box.width * 1.25, height: box.height * 2.4, xPercent: -50, yPercent: -50 });
  gsap.set(motes, { x: () => box.left + box.width * gsap.utils.random(0.1, 0.9), y: () => centerY + gsap.utils.random(-3, 3), xPercent: -50, yPercent: -50 });
 
  flutterTimeline = gsap.timeline({
    onComplete: () => {
      flutter.textContent = '';
      flutterTimeline = null;
    }
  });
  flutterTimeline
    .from(glow, { autoAlpha: 0, scale: 0.6, duration: 0.14, ease: 'power2.out' })
    .to(glow, { autoAlpha: 0, scale: 1.35, duration: 0.5, ease: 'power1.out' })
    .from(motes, { autoAlpha: 0, duration: 0.1, stagger: 0.03 }, 0.04)
    .to(motes, { x: () => `+=${gsap.utils.random(-14, 14)}`, y: () => `-=${gsap.utils.random(10, 26)}`, duration: 0.65, ease: 'power2.out', stagger: 0.03 }, 0.04)
    .to(motes, { autoAlpha: 0, scale: 0.4, duration: 0.35, ease: 'power1.in', stagger: 0.03 }, 0.34);
 
  for (let i = 0; i < 5; i++) {
    const butterfly = butterflyTemplate.content.firstElementChild.cloneNode(true);
    if (i % 2 === 1) {
      butterfly.classList.add('is-pale');
    }
    flutter.append(butterfly);
    flutterTimeline.add(flyButterfly(butterfly, box, i), 0.06 + i * 0.08 + gsap.utils.random(0, 0.05));
  }
}


tip.addEventListener('pointerenter', () => {
  clearTimeout(hideTimer);
});
tip.addEventListener('pointerleave', (event) => {
  if (event.pointerType === 'mouse') {
    hideTipSoon();
  }
});
 
document.addEventListener('pointerdown', (event) => {
  if (event.target.closest('.term, .term-tip') === null) {
    hideTip();
  }
});
 
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') {
    return;
  }
  if (currentTerm !== null) {
    hideTip();
  } else if (skillsScreen.classList.contains('is-open')) {
    closeSkill();
  } else if (readerTape !== null){
    closeReader(true);
  } else if (hudTape !== null) {
    hideHud();
  } else {
    closeSector();
  }
});




loadSkills();


const carousel = document.querySelector('.gallery-carousel');
const track = document.querySelector('.gallery-track');
const slides = document.querySelectorAll('.gallery-slide');
const galleryRows = document.querySelectorAll('.gallery-list li');
const prevButton = document.querySelector('.carousel-prev');
const nextButton = document.querySelector('.carousel-next');
 
let currentSlide = 0;
let autoTimer = null;
let isHovering = false;
 
function showSlide(index) {
  currentSlide = (index + slides.length) % slides.length;
  track.style.transform = `translateX(${-100 * currentSlide}%)`;
  for (let i = 0; i < galleryRows.length; i++) {
    galleryRows[i].classList.toggle('is-current', i === currentSlide);
  }
}

prevButton.addEventListener('click', () => {
  showSlide(currentSlide - 1);
  startAuto();
});
 
nextButton.addEventListener('click', () => {
  showSlide(currentSlide + 1);
  startAuto();
});
 
for (let i = 0; i < galleryRows.length; i++) {
  galleryRows[i].addEventListener('click', () => {
    showSlide(i);
    startAuto();
  });
}

function startAuto() {
  stopAuto();
  if (reduceMotion || isHovering) {
    return;
  }
  autoTimer = setInterval(() => {
    showSlide(currentSlide + 1);
  }, 5000);
}
 
function stopAuto() {
  clearInterval(autoTimer);
}
 
carousel.addEventListener('mouseenter', () => {
  isHovering = true;
  stopAuto();
});
 
carousel.addEventListener('mouseleave', () => {
  isHovering = false;
  startAuto();
});

let swipeStartX = null;
 
carousel.addEventListener('pointerdown', (event) => {
  swipeStartX = event.clientX;
});
 
carousel.addEventListener('pointerup', (event) => {
  if (swipeStartX === null) {
    return;
  }
  const distance = event.clientX - swipeStartX;
  if (distance < -50) {
    showSlide(currentSlide + 1);
    startAuto();
  } else if (distance > 50) {
    showSlide(currentSlide - 1);
    startAuto();
  }
  swipeStartX = null;
});

showSlide(0);
startAuto();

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
  const response = await fetch('blackshores.json');
  sectorData = await response.json();
  for (let i = 0; i < sectorData.length; i++) {
    const bar = buildBar(sectorData[i], i);
    bsBars.append(bar);
    bars.push(bar);
  }
  console.log(`Loaded ${sectorData.length} sectors from blackshores.json`);
}
 
loadSectors();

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
 
function drift(time) {
  if (lastFrame !== 0) {
  driftClock += time - lastFrame;
  }
  lastFrame = time;
  const seconds = driftClock / 1000;
  const tapes = bsWorld.querySelectorAll('.tape');
  for (let i = 0; i < tapes.length; i++) {
    const dx = Math.cos(seconds * 0.6 + i * 2.3) * 4;
    const dy = Math.sin(seconds * 0.9 + i * 1.7) * 8;
    tapes[i].style.translate = `${dx.toFixed(2)}px ${dy.toFixed(2)}px`;
  }
  tilt.x += (tilt.targetX - tilt.x) * 0.08;
  tilt.y += (tilt.targetY - tilt.y) * 0.08;
  bsStage.style.setProperty('--tilt-x', `${tilt.x.toFixed(3)}deg`);
  bsStage.style.setProperty('--tilt-y', `${tilt.y.toFixed(3)}deg`);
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
const narrowScreen = window.matchMedia('(max-width: 1000px)');
 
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
  const buttons = readerTracks.querySelectorAll('.track');
  for (let i = 0; i < buttons.length; i++) {
    if (i === index) {
      buttons[i].setAttribute('aria-current', 'true');
    } else {
      buttons[i].removeAttribute('aria-current');
    }
  }
  readerBody.scrollTop = 0;
}

function expandHud(tape, entry, sector) {
  if (hudTape !== tape) {
    showHud(tape, entry, sector);
  }
  hudFrame.getBoundingClientRect();
  bsHud.classList.add('is-expanding');
  hudFrame.style.left = '0px';
  hudFrame.style.top = '0px';
  hudFrame.style.width = `${bsStage.clientWidth}px`;
  hudFrame.style.height = `${bsStage.clientHeight}px`;
}
 
function showReader() {
  bsReader.hidden = false;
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
    button.append(num, name);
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
  stopDrift();
  currentSector = -1;
  updatePaging();
  scrollToScreen(bsSection);
  bar.focus();
}
 
document.querySelector('.bs-close').addEventListener('click', closeSector);

const homeArt = document.querySelector('.home-art');
const homeIntro = gsap.timeline({
  paused: true,
  defaults: {duration: 0.7, ease: 'power2.out'}
});

if (reduceMotion) {
  homeIntro.from('.home-art, .home-caption >*, .scroll-cue', { autoAlpha: 0, duration: 0.15}) ;
} else {
  homeIntro
    .from(homeArt, {autoAlpha: 0, scale: 1.08, duration: 1.6})
    .from('.home-caption .tagline', { autoAlpha: 0, x: 24, filter: 'blur(12px)' }, 0)
    .from('.home-caption h1', { autoAlpha: 0, x: -24, filter: 'blur(12px)', letterSpacing: '0.3rem' }, '<0.08')
    .from('.home-line', { autoAlpha: 0, x: 24, filter: 'blur(12px)' }, '<0.08')
    .from('.scroll-cue', { autoAlpha: 0, x: 24, filter: 'blur(12px)' }, '<0.16');
}
 
homeArt.decode().finally(() => {
  homeIntro.play();
});
setTimeout(() => {
  homeIntro.play();
}, 1500);

gsap.registerPlugin(MotionPathPlugin, ScrollTrigger, SplitText, ScrollSmoother);
 
if (reduceMotion === false) {
  smoother = ScrollSmoother.create({
    smooth: 1,
    onUpdate: () => {
      updateCurrentLink();
      smoothContent.classList.add('is-scrolling');
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        smoothContent.classList.remove('is-scrolling');
      }, 150);
    }
  });
  smoothContent.style.willChange = 'transform';
  pager = ScrollTrigger.observe({
    type: 'wheel',
    tolerance: 10,
    preventDefault: true,
    onDown: () => wheelPage(1),
    onUp: () => wheelPage(-1),
    onStop: () => {
      wheelReady = true;
    },
    onStopDelay: 0.2
  });
  new ResizeObserver(updatePaging).observe(document.querySelector('#smooth-content'));
  const startScreen = document.getElementById(location.hash.slice(1));
  if (startScreen !== null) {
    smoother.scrollTo(startScreen, false);
  }

}
