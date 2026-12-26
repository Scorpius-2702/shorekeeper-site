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
    if (block.title) {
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

let tipRoom = window.innerWidth;

window.addEventListener('resize', () => {
  if (window.innerWidth !== tipRoom) {
    tipRoom = window.innerWidth;
    hideTip();
    tip.style.left = '0px';
  }
});

function placeTip(term) {
  const box = term.getBoundingClientRect();
  const gap = 10;
  const edge = 16;
  let left = Math.max(edge, box.left - 24);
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
  } else if (openInView(skillsScreen)) {
    closeSkill();
  } else {
    stepBack();
  }
});
