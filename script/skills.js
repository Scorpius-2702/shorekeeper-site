const skillsScreen = document.querySelector('#skills');
const cardList = document.querySelector('.skill-cards');
const skillStar = document.querySelector('.skill-star');
const readTip = document.querySelector('.read-tip');
const cards = [];

let skillData = [];
let skillIndex = -1;

function cardPart(name, ...inside) {
  const part = document.createElement('span');
  part.className = name;
  part.append(...inside);
  return part;
}

function buildCard(skill, index) {
  const card = document.createElement('li');
  card.className = 'skill-card';
  card.style.setProperty('--i', index);
  card.style.setProperty('--icon', `url("${new URL(skill.image, document.baseURI)}")`);

  const button = document.createElement('button');
  button.className = 'card-button';
  button.type = 'button';

  const face = cardPart('card-face', cardPart('card-lift'));
  const label = cardPart(
    'card-label',
    cardPart('card-short', skill.short),
    cardPart('card-icon'),
    cardPart('card-name', skill.name),
    cardPart('card-type', skill.type)
  );
  const mini = cardPart('card-mini', cardPart('mini-icon'), cardPart('mini-name', skill.name));

  button.append(face, cardPart('card-press', cardPart('card-lip'), label, mini));
  card.append(button);
  card.addEventListener('click', () => {
    openSkill(index);
  });
  return card;
}

function pressKey(index) {
  const card = cards[index];
  if (card === undefined) {
    return;
  }
  card.classList.add('is-lit');
  setTimeout(() => {
    card.classList.remove('is-lit');
  }, 260);
}

const keysArt = document.createElement('li');
const artShades = [];
const stepFrom = [40, 41, 58, 51, 45, 40];
const artNow = { lit: -1, from: 0, painting: -1, since: 0, wait: null };
const paintings = [
  { file: 'images/keys-rest.webp', focus: [0.685, 0.57], place: [0.75, 0.585], zoom: 1.2, crop: 0.155 },
  { file: 'images/keys-origin-calculus.webp', focus: [0.655, 0.62], place: [0.575, 0.6], zoom: 1.24, crop: 0 },
  { file: 'images/keys-chaos-theory.webp', focus: [0.565, 0.27], place: [0.56, 0.27], zoom: 1.12, crop: 0.103 },
  { file: 'images/keys-end-loop.webp', focus: [0.31, 0.66], place: [0.42, 0.5], zoom: 1.36, crop: 0 },
  { file: 'images/keys-astral-chord.webp', focus: [0.4, 0.56], place: [0.47, 0.42], zoom: 1.15, crop: 0 },
  { file: 'images/keys-proof-of-existence.webp', focus: [0.475, 0.36], place: [0.475, 0.37], zoom: 1.06, crop: 0 },
  { file: 'images/keys-binary-butterfly.webp', focus: [0.625, 0.33], place: [0.5, 0.33], zoom: 1.12, crop: 0 }
];

function buildKeysArt() {
  keysArt.className = 'keys-art';
  keysArt.setAttribute('aria-hidden', 'true');
  cards.forEach((card, i) => {
    const shade = cardPart('art-shade');
    shade.style.setProperty('--i', i);
    artShades.push(shade);
  });
  keysArt.append(...artShades, ...paintings.slice(1).map(({ file }, i) => {
    const step = cardPart('art-step');
    const picture = new Image();
    picture.loading = 'lazy';
    picture.alt = '';
    picture.src = file.replace('.webp', '-phone.webp');
    step.style.setProperty('--i', i);
    step.style.setProperty('--from', `${stepFrom[i]}vw`);
    step.append(picture);
    return step;
  }));
  cardList.append(keysArt);
  turnPainting();
}

function readyPainting(painting) {
  if (painting.ready === undefined) {
    painting.image = new Image();
    painting.image.fetchPriority = 'low';
    painting.image.src = painting.file;
    painting.ready = painting.image.decode().then(
      () => true,
      () => {
        console.warn('Missing picture for the keys:', painting.file);
        return false;
      }
    );
  }
  return painting.ready;
}

function fitLayer(layer) {
  const { image, file, focus, place, zoom, crop } = layer.painting;
  const width = keysArt.clientWidth;
  const height = keysArt.clientHeight;
  const scale = zoom * Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const wide = image.naturalWidth * scale;
  const high = image.naturalHeight * scale;
  const x = gsap.utils.clamp(width - wide, 0, place[0] * width - focus[0] * wide);
  const y = gsap.utils.clamp(height - high, -crop * high, place[1] * height - focus[1] * high);
  layer.childNodes.forEach((strip, i) => {
    strip.style.background = `url("${file}") ${x - (width / 6) * i}px ${y}px / ${wide}px ${high}px no-repeat`;
  });
}

function hangPainting(painting) {
  const layer = cardPart('art-layer', ...cards.map((card, i) => {
    const strip = cardPart('art-strip');
    strip.style.setProperty('--i', i);
    return strip;
  }));
  layer.painting = painting;
  fitLayer(layer);
  artShades[0].before(layer);
  return layer;
}

function spreadPainting(layer, from) {
  const last = [...layer.childNodes].map((strip, i) => {
    const far = Math.abs(i - from);
    if (far > 0 && reduceMotion === false) {
      const dip = 5.5 * Math.exp(-0.3 * far);
      cards[i].querySelector('.card-press').animate(
        [{ transform: 'none' }, { transform: `translateY(${dip}px)`, offset: 0.32 }, { transform: 'none' }],
        { duration: 460, delay: far * 62, easing: 'ease-in-out', composite: 'add' }
      );
    }
    return strip.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: reduceMotion ? 150 : 380,
      delay: reduceMotion ? 0 : far * 62,
      easing: 'cubic-bezier(0.3, 0, 0.3, 1)',
      fill: 'backwards'
    });
  });
  Promise.all(last.map((move) => move.finished)).then(() => {
    while (layer.previousSibling !== null) {
      layer.previousSibling.remove();
    }
  });
}

async function turnPainting() {
  artNow.wait = null;
  if (screenTimeline !== null) {
    waitPainting(150);
    return;
  }
  const number = artNow.lit + 1;
  if (narrowScreen.matches || (await readyPainting(paintings[number])) === false) {
    return;
  }
  const still = skillIndex === -1 && keysTimeline === null && number === artNow.lit + 1;
  if (still && number !== artNow.painting) {
    artNow.painting = number;
    spreadPainting(hangPainting(paintings[number]), artNow.from);
  }
}

function waitPainting(time) {
  clearTimeout(artNow.wait);
  artNow.wait = setTimeout(turnPainting, time);
}

function lightKey(index) {
  if (index === artNow.lit) {
    return;
  }
  artShades[artNow.lit]?.classList.remove('is-lit');
  artShades[index]?.classList.add('is-lit');
  artNow.from = index === -1 ? artNow.lit : index;
  artNow.lit = index;
  artNow.since = performance.now();
  waitPainting(index === -1 ? 420 : 110);
}

function lightPointed() {
  const focused = cards.findIndex((card) => card.matches(':has(:focus-visible)'));
  lightKey(focused === -1 ? cards.findIndex((card) => card.matches(':hover')) : focused);
}

async function loadPaintings() {
  for (const painting of paintings) {
    await readyPainting(painting);
  }
}

function playKeys(x) {
  const width = window.innerWidth / cards.length;
  cardList.classList.add('is-played');
  cards.forEach((card, i) => {
    const gap = (x - (i + 0.5) * width) / width;
    const hit = Math.exp(-gap * gap * 2.6).toFixed(3);
    card.style.setProperty('--hit', hit);
    artShades[i].style.setProperty('--hit', hit);
  });
}

function releaseKeys() {
  cardList.classList.remove('is-played');
  for (const part of [...cards, ...artShades]) {
    part.style.removeProperty('--hit');
  }
}

let keysTimeline = null;

function settleKeys() {
  if (keysTimeline !== null) {
    keysTimeline.progress(1);
  }
}

function buildGhost(pressed = -1) {
  const ghost = cardList.cloneNode(true);
  ghost.classList.remove('is-mini');
  ghost.classList.add('keys-ghost');
  ghost.setAttribute('aria-hidden', 'true');
  ghost.inert = true;
  const copies = ghost.querySelectorAll('.skill-card');
  for (const copy of copies) {
    copy.classList.remove('is-active', 'is-lit');
  }
  if (pressed !== -1) {
    const moving = '.card-press, .card-lift, .card-short, .card-icon, .art-strip, .art-shade';
    const parts = ghost.querySelectorAll(moving);
    cardList.querySelectorAll(moving).forEach((part, i) => {
      const { opacity, transform } = getComputedStyle(part);
      Object.assign(parts[i].style, { opacity, transform });
    });
    copies[pressed].classList.add('is-lit');
    copies[pressed].querySelector('.card-press').style.transform = '';
    copies[pressed].querySelector('.card-lift').style.opacity = '';
  }
  skillsScreen.append(ghost);
  return ghost;
}

function ghostKeys(ghost) {
  const slices = [...ghost.querySelectorAll('.art-strip, .art-shade')];
  return [...ghost.querySelectorAll('.skill-card')].map((card, i) => [
    card,
    ...slices.filter((slice) => slice.style.getPropertyValue('--i') === `${i}`)
  ]);
}

function placeStar(index, time = 0) {
  const inset = window.innerWidth <= 1300 ? 15 : 26;
  const x = cards[index].getBoundingClientRect().right - inset;
  gsap.to(skillStar, { x, duration: time, ease: 'power2.out', overwrite: 'auto' });
}

let readingTriggers = [];

function clearReading() {
  for (const trigger of readingTriggers) {
    trigger.kill();
  }
  readingTriggers = [];
  pageHeader.classList.remove('has-ground');
}

function setupReading() {
  clearReading();
  const rail = document.querySelector('.read-rail');

  if (reduceMotion === false) {
    const blocks = gsap.utils.toArray('.detail-what > h4, .skill-what > *, .detail-related');
    readingTriggers = ScrollTrigger.batch(blocks, {
      start: 'top 88%',
      once: true,
      onEnter: (entered) => {
        gsap.to(entered, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out', stagger: 0.08, overwrite: true });
      }
    });
    gsap.set(blocks, { autoAlpha: 0, y: 24, overwrite: true });
  }

  const reading = gsap.timeline({
    scrollTrigger: {
      trigger: rail,
      start: 'top 62%',
      end: 'bottom 62%',
      scrub: reduceMotion ? true : 0.4,
      invalidateOnRefresh: true
    }
  });
  reading
    .fromTo('.read-line', { scaleY: 0 }, { scaleY: 1, ease: 'none' }, 0)
    .fromTo(readTip, { y: 0 }, { y: () => rail.offsetHeight, ease: 'none' }, 0);
  readingTriggers.push(reading.scrollTrigger);

  const ground = ScrollTrigger.create({
    trigger: cards[0].querySelector('.card-button'),
    start: () => `top ${pageHeader.offsetHeight}px`,
    endTrigger: skillsScreen,
    end: 'bottom top',
    toggleClass: { targets: pageHeader, className: 'has-ground' }
  });
  readingTriggers.push(ground);
}

const skillDetails = document.querySelector('.skill-details');

function fitDetails() {
  skillDetails.style.minHeight = '';
  const tall = skillDetails.offsetHeight;
  const keysTop = window.innerHeight - tall - cards[0].querySelector('.card-button').offsetHeight;
  if (narrowScreen.matches === false && tall < window.innerHeight && keysTop < pageHeader.offsetHeight) {
    skillDetails.style.minHeight = '100vh';
  }
}

function refreshReading() {
  if (screenTimeline !== null) {
    setTimeout(refreshReading, 100);
    return;
  }
  ScrollTrigger.refresh();
}

new ResizeObserver(refreshReading).observe(skillDetails);

let heroSplits = [];
let heroTimeline = null;

function clearHero() {
  if (heroTimeline !== null) {
    heroTimeline.revert();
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

function revealHero(wait = 0) {
  clearHero();
  if (reduceMotion || window.SplitText === undefined) {
    return;
  }
  heroSplits = [SplitText.create('.skill-name', { type: 'words, chars', mask: 'words' })];
  heroTimeline = gsap.timeline({ delay: wait, defaults: { ease: 'power2.out' }, onComplete: clearHero });
  heroTimeline
    .from(heroSplits[0].chars, { yPercent: 106, duration: 0.62, ease: 'power4.out', stagger: 0.02 }, 0)
    .from('.skill-type', { autoAlpha: 0, duration: 0.4 }, 0.06)
    .from('.skill-short, .skill-controls', { autoAlpha: 0, y: 10, duration: 0.45, stagger: 0.06 }, 0.24);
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
  heroTimeline.to('.skill-controls', { yPercent: 0, autoAlpha: 0, duration: 0.2, ease: 'none' }, 0);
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
  if (reduceMotion || narrowScreen.matches) {
    return;
  }
  const stage = '.skill-backdrop, .skill-video, .skill-still, .skill-shade';
  depthTween = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: skillsScreen,
      start: 'top top',
      end: '+=100%',
      scrub: true,
      invalidateOnRefresh: true
    }
  });
  depthTween
    .to(stage, { y: () => window.innerHeight * 0.15, duration: 1 }, 0)
    .to('.skill-close', { '--gone': 1, duration: 0.06 }, 0)
    .to('.skill-shade', { '--dim': 0.72, duration: 0.4 }, 0.06)
    .to('.skill-hero', { autoAlpha: 0, duration: 0.26 }, 0.1);
}

function showSkill(skill) {
  document.querySelector('.skill-type').textContent = skill.type;
  document.querySelector('.skill-name').textContent = skill.name;
  buildMoves(skill);
  showMove(skill, 0);
}

function showDetails(skill) {
  hideTip();
  buildWhat(skill.what);

  const related = document.querySelector('.skill-related');
  related.textContent = '';
  for (const text of skill.related) {
    const item = document.createElement('li');
    buildRichText(item, text);
    related.append(item);
  }

  document.querySelector('.detail-what').hidden = skill.what.length === 0;
  document.querySelector('.detail-jump').hidden = skill.what.length === 0;
  document.querySelector('.detail-related').hidden = skill.related.length === 0;
  fitDetails();
  setupReading();
}

function openSkill(index) {
  if (index === skillIndex) {
    return;
  }
  const wasOpen = skillIndex !== -1;
  skillIndex = index;
  settleKeys();
  let ghost = null;
  if (wasOpen === false && reduceMotion === false && narrowScreen.matches === false) {
    ghost = buildGhost(index);
  }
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
  cardList.classList.add('is-mini');
  if (wasOpen) {
    placeStar(index, reduceMotion ? 0 : 0.5);
    showDetails(skillData[index]);
    leaveHero(() => {
      wipeVideo();
      showSkill(skillData[index]);
      revealHero();
    });
    return;
  }
  showSkill(skillData[index]);
  updatePaging();
  scrollToScreen(skillsScreen);
  showDetails(skillData[index]);
  setupDepth();
  placeStar(index);
  if (ghost === null) {
    revealHero();
    return;
  }
  revealHero(0.56);
  keysTimeline = gsap.timeline({
    onComplete: () => {
      keysTimeline = null;
    }
  });
  ghostKeys(ghost).forEach((parts, i) => {
    const wait = 0.14 + Math.abs(i - index) * 0.035;
    keysTimeline.to(parts, { y: window.innerHeight, duration: 0.78, ease: 'power3.inOut' }, wait);
  });
  keysTimeline
    .to(ghost.querySelectorAll('.card-label'), { autoAlpha: 0, duration: 0.16 }, 0.1)
    .to(ghost.querySelectorAll('.key-black'), { yPercent: -108, duration: 0.5, ease: 'power3.in', stagger: 0.02 }, 0.1)
    .add(() => ghost.remove())
    .fromTo(skillStar, { y: -40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }, 0.7)
    .fromTo('.skill-close', { '--seen': 0 }, { '--seen': 1, duration: 0.4 }, 0.9);
}

function shutSkill(index) {
  skillsScreen.classList.remove('is-open');
  cardList.classList.remove('is-mini');
  cards[index].classList.remove('is-active');
  gsap.set(skillStar, { clearProps: 'opacity' });
  skillVideo.pause();
  updatePaging();
  updateCurrentLink();
  skillsScreen.classList.remove('is-closing');
  lightPointed();
  waitPainting(420);
  if (skillIndex === -1 && currentScreen === skillsScreen) {
    cards[index].querySelector('.card-button').focus({ preventScroll: narrowScreen.matches === false });
  }
}

function closeSkill() {
  if (skillIndex === -1) {
    return;
  }
  const index = skillIndex;
  skillIndex = -1;
  settleKeys();
  hideTip();
  clearReading();
  clearHero();
  clearDepth();
  cards[index].querySelector('.card-button').removeAttribute('aria-current');
  skillsScreen.classList.add('is-closing');
  scrollToScreen(skillsScreen);
  if (reduceMotion || narrowScreen.matches) {
    shutSkill(index);
    return;
  }
  const ghost = buildGhost();
  keysTimeline = gsap.timeline({
    onComplete: () => {
      keysTimeline = null;
      shutSkill(index);
      ghost.remove();
    }
  });
  ghostKeys(ghost).forEach((parts, i) => {
    const wait = Math.abs(i - index) * 0.028;
    keysTimeline.from(parts, { y: window.innerHeight, duration: 0.6, ease: 'power3.inOut' }, wait);
  });
  keysTimeline
    .to(skillStar, { opacity: 0, duration: 0.15 }, 0)
    .add(() => cards[index].classList.remove('is-active'), 0.25)
    .from(ghost.querySelectorAll('.key-black'), { yPercent: -108, duration: 0.42, ease: 'power3.out', stagger: 0.03 }, 0.36)
    .from(ghost.querySelectorAll('.card-label'), { autoAlpha: 0, duration: 0.28, stagger: 0.03 }, 0.5);
}

document.querySelector('.skill-close').addEventListener('click', closeSkill);

document.querySelector('.detail-jump').addEventListener('click', () => {
  const top = skillsScreen.offsetTop;
  const last = top + skillsScreen.offsetHeight - window.innerHeight;
  const y = Math.min(top + window.innerHeight, last);
  if (smoother === null) {
    window.scrollTo(0, y);
  } else {
    smoother.scrollTo(y, true);
  }
});

cardList.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse' || skillIndex !== -1) {
    return;
  }
  lightKey(cards.indexOf(event.target.closest('.skill-card')));
  const passing = Math.hypot(event.movementX, event.movementY) > 6 && performance.now() - artNow.since < 420;
  if (artNow.wait !== null && passing) {
    waitPainting(110);
  }
});

cardList.addEventListener('pointerleave', () => {
  lightKey(-1);
});

cardList.addEventListener('focusin', (event) => {
  if (event.target.matches(':focus-visible') && skillIndex === -1) {
    lightKey(cards.indexOf(event.target.closest('.skill-card')));
  }
});

cardList.addEventListener('focusout', lightPointed);

window.addEventListener('load', () => {
  if (narrowScreen.matches === false) {
    setTimeout(whenStill, 4400, loadPaintings);
  }
});

window.addEventListener('resize', () => {
  if (narrowScreen.matches === false) {
    keysArt.querySelectorAll('.art-layer').forEach(fitLayer);
    if (artNow.painting === -1) {
      turnPainting();
    }
  }
});

window.addEventListener('resize', () => {
  settleKeys();
  if (skillIndex === -1) {
    return;
  }
  fitDetails();
  placeStar(skillIndex);
  if (narrowScreen.matches === (depthTween !== null)) {
    setupDepth();
  }
});

const skillVideo = document.querySelector('.skill-video');
const movesBox = document.querySelector('.skill-moves');
const videoToggle = document.querySelector('.video-toggle');
const skillStill = document.querySelector('.skill-still');

let videoPaused = reduceMotion;

function playVideo() {
  if (videoPaused || openInView(skillsScreen) === false) {
    return;
  }
  if (screenTimeline !== null) {
    setTimeout(playVideo, 100);
    return;
  }
  skillVideo.play().catch(() => {});
}

new IntersectionObserver((items) => {
  if (items[0].isIntersecting === false) {
    skillVideo.pause();
  } else if (skillsScreen.classList.contains('is-open')) {
    playVideo();
  }
}, { rootMargin: '-1px' }).observe(skillVideo);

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
    dropVideo();
  }
}

function dropVideo() {
  skillVideo.removeAttribute('poster');
  skillVideo.removeAttribute('src');
  skillVideo.load();
  videoToggle.hidden = true;
}

skillVideo.addEventListener('error', dropVideo);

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

async function loadSkills() {
  const response = await fetch('data/skills.json');
  skillData = await response.json();
  for (let i = 0; i < skillData.length; i++) {
    const card = buildCard(skillData[i], i);
    cardList.append(card);
    cards.push(card);
  }
  buildKeysArt();
  for (const seam of [1, 2, 4, 5]) {
    const key = document.createElement('li');
    key.className = 'key-black';
    key.style.setProperty('--i', seam);
    key.setAttribute('aria-hidden', 'true');
    cardList.append(key);
  }
  console.log(`Loaded ${skillData.length} skills from skills.json`);

  const termResponse = await fetch('data/terms.json');
  termData = await termResponse.json();
  console.log('Terms in terms.json:', Object.keys(termData));
}

function lightSkillStars(shown) {
  for (const star of [skillStar, readTip]) {
    star.style.visibility = shown ? '' : 'hidden';
  }
}

arrivals.skills = {
  loose: 'top 40%',
  star: () => {
    if (skillIndex === -1) {
      return null;
    }
    return skillStar.getBoundingClientRect().top > pageHeader.offsetHeight ? skillStar : readTip;
  },
  prepare: () => {
    lightSkillStars(false);
    if (depthTween !== null) {
      depthTween.progress(0);
    }
  },
  enter: (line, { start, down, height, land }) => {
    if (skillIndex !== -1) {
      return false;
    }
    const lip = height - 30;
    const reach = lineReaches(lip, down, height) + 0.06;
    const run = { t: 0 };
    gsap.set(rover, { x: start.x, y: start.y, scale: start.size / 30, autoAlpha: 1 });
    gsap.set(roverTail, { scaleX: 0 });
    line
      .to(rover, { x: -30, duration: reach * 0.9, ease: 'power1.in' }, 0)
      .to(rover, { y: lip, scale: 0.8, duration: reach * 0.9, ease: 'power2.in' }, 0)
      .set(roverTail, { rotation: 0, scaleX: 1 }, reach)
      .to(run, {
        t: 1,
        duration: 0.7,
        ease: 'sine.inOut',
        onUpdate: () => {
          const x = run.t * (window.innerWidth + 60) - 30;
          const step = (x / window.innerWidth) * cards.length;
          gsap.set(rover, { x, y: lip - (1 + Math.cos(step * Math.PI * 2)) * 9 });
          playKeys(x);
        },
        onComplete: () => {
          releaseKeys();
          gsap.set(rover, { autoAlpha: 0 });
          land();
        }
      }, reach);
    return true;
  },
  arrive: () => {
    arrivals.skills.rest();
    if (screenTimeline === null && skillIndex === -1) {
      for (let i = 0; i < cards.length; i++) {
        setTimeout(() => pressKey(i), 60 + i * 75);
      }
    }
  },
  rest: () => {
    lightSkillStars(true);
    playVideo();
  },
  leave: () => {
    pageHeader.classList.remove('has-ground');
    hideTip();
    skillVideo.pause();
    if (depthTween !== null) {
      depthTween.progress(gsap.utils.clamp(0, 1, -skillsScreen.getBoundingClientRect().top / window.innerHeight));
    }
    lightSkillStars(false);
    setTimeout(lightSkillStars, 300, true);
  }
};
