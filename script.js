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
const navTargets = [...navLinks].map((link) => document.querySelector(link.getAttribute('href')));
let linkLocked = false;

function markLink(current) {
  for (const link of navLinks) {
    if (link === current) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

function updateCurrentLink() {
  if (linkLocked) {
    return;
  }
  const line = window.innerHeight / 3;
  let current = navLinks[0];
  for (let i = 0; i < navLinks.length; i++) {
    if (navTargets[i].getBoundingClientRect().top <= line) {
      current = navLinks[i];
    }
  }
  markLink(current);
}

function markScreen(screen) {
  const link = navLinks[navTargets.indexOf(screen)];
  if (link !== undefined) {
    markLink(link);
  }
}
 
updateCurrentLink();
window.addEventListener('scroll', () => {
  if (smoother === null) {
    updateCurrentLink();
  }
});

let smoother = null;
let pager = null;
const headerSpace = getComputedStyle(document.documentElement).scrollPaddingTop;
 
function scrollToScreen(screen) {
  if (smoother === null) {
    screen.scrollIntoView();
    return;
  }
  finishScreen();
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
    if (storyPart !== 'profile') {
      if (target === storyScreen) {
        closeStory();
        return;
      }
      resetStory();
      smoother.scrollTo(storyScreen, false);
    }
    if (pager !== null && pager.isEnabled) {
      goToScreen([...screens].indexOf(target));
      return;
    }
    const from = middleScreen();
    if (target !== screens[from] && screensFit()) {
      goToScreen([...screens].indexOf(target), from);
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
const horizonGlow = horizon.querySelector('.horizon-glow');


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
 
let screenTarget = 0;
let screenIndex = 0;
let screenTop = 0;
let screenDone = null;
let settleTween = null;
// Bản v2 (đánh giá thẩm mỹ 19/12): bớt chồng chữ giữa hai màn.
// screenZoom 1.04 -> 1.015: bớt chuyển động phóng to chạy cùng lúc với vạch quét dọc.
// screenEdge 90 -> 40: dải mờ ở mép màn cũ hẹp lại, chữ hai màn ít chồng nhau hơn.
// Bản v3 (19/12): bỏ hẳn mặt nước dưới vạch, chỉ giữ vạch, quầng sáng và điểm sáng của đường chân trời.
const screenZoom = 1.015;
const screenEdge = 40;
const look = { sweep: 0, glow: 0, line: 0, shade: 0, veil: 0 };

// Lớp che màn cũ: một tấm cùng màu nền đặt trong màn cũ, đậm dần trong 0,2 giây đầu,
// nên chữ và thẻ của màn cũ tắt gần hết trước khi vạch chân trời đi tới chúng.
// Vạch vẫn quét qua như cũ, nhưng chỉ còn lộ màn mới, không còn hai lớp chữ chồng lên nhau.
// Tấm che nằm trong màn cũ nên cũng bị mặt nạ của màn cũ cắt theo vạch.
const screenVeil = document.createElement('div');
screenVeil.className = 'screen-veil';
screenVeil.setAttribute('aria-hidden', 'true');
Object.assign(screenVeil.style, {
  position: 'absolute',
  inset: '0',
  zIndex: '9999',
  pointerEvents: 'none',
  opacity: '0',
  willChange: 'opacity'
});
const setHorizonY = gsap.quickSetter(horizon, 'y', 'px');

function finishScreen() {
  if (settleTween !== null) {
    settleTween.progress(1);
  }
  if (screenTimeline !== null) {
    screenTarget = screenIndex;
    screenTimeline.progress(1);
  }
}

// Chuyển màn kiểu hòa tan tại chỗ (Wuthering Waves): trang nhảy thẳng tới màn đích một lần,
// màn cũ được nâng lên phủ đúng chỗ cũ rồi bị đường chân trời quét qua để lộ màn mới.
// Trong lúc chuyển không có cuộn, nên ScrollTrigger và sự kiện scroll chỉ chạy một lần.
function goToScreen(index, from = nearestScreen(), done = null) {
  if (index < 0 || index >= screens.length) {
    return;
  }
  const target = screens[index];
  if (screenTimeline !== null) {
    if (screenDone !== null || done !== null || index === screenTarget) {
      return;
    }
    screenTarget = index;
    screenTimeline.timeScale(2);
    history.replaceState(null, '', '#' + target.id);
    markScreen(target);
    return;
  }
  if (index === from) {
    return;
  }
  if (settleTween !== null) {
    settleTween.kill();
    settleTween = null;
  }
  const old = screens[from];
  const top = target.classList.contains('is-open') ? target.offsetTop - parseFloat(headerSpace) : target.offsetTop;
  const height = window.innerHeight;
  const down = index > from;
  const above = old.classList.contains('is-open') ? -parseFloat(headerSpace) : 0;
  const offset = above < 0 ? -old.getBoundingClientRect().top : smoother.scrollTop() - old.offsetTop;
  const slice = gsap.utils.clamp(above, Math.max(old.offsetHeight - height, 0), offset);
  const dim = down ? horizonDusk : horizonDeep;
  history.replaceState(null, '', '#' + target.id);
  linkLocked = true;
  markScreen(target);
  screenIndex = index;
  screenTarget = index;
  screenTop = top;
  screenDone = done;
  smoothContent.classList.add('is-scrolling');

  gsap.set(old, {
    y: top - old.offsetTop - slice,
    position: 'relative',
    zIndex: 4,
    backgroundColor: getComputedStyle(document.body).backgroundColor,
    willChange: 'transform'
  });
  gsap.set(target, {
    scale: screenZoom,
    transformOrigin: '50% ' + (top - target.offsetTop + height / 2) + 'px',
    willChange: 'transform'
  });
  look.sweep = 0;
  look.glow = 0;
  look.line = 0;
  look.shade = 0;
  look.veil = 0;
  screenVeil.style.backgroundColor = getComputedStyle(document.body).backgroundColor;
  screenVeil.style.opacity = '0';
  old.appendChild(screenVeil);
  gsap.set([horizonDusk, horizonDeep], { opacity: 0 });
  gsap.set(horizonLine, { scaleX: 0.12 });

  const draw = () => {
    const travel = look.sweep * (height + screenEdge);
    const line = down ? height - travel : travel;
    setHorizonY(top + line);
    const edge = slice + line;
    const mask = down
      ? 'linear-gradient(to bottom, #000 ' + edge + 'px, transparent ' + (edge + screenEdge) + 'px)'
      : 'linear-gradient(to bottom, transparent ' + (edge - screenEdge) + 'px, #000 ' + edge + 'px)';
    old.style.maskImage = mask;
    old.style.webkitMaskImage = mask;
    horizonGlow.style.opacity = look.glow;
    horizonLine.style.opacity = look.glow * look.line;
    dim.style.opacity = look.shade;
    screenVeil.style.opacity = look.veil;
  };
  draw();

  screenTimeline = gsap.timeline({
    onUpdate: draw,
    onComplete: () => {
      screenTimeline = null;
      screenVeil.remove();
      old.style.removeProperty('mask-image');
      old.style.removeProperty('-webkit-mask-image');
      gsap.set(old, { clearProps: 'transform,position,zIndex,backgroundColor,willChange' });
      gsap.set(target, { clearProps: 'transform,transformOrigin,willChange' });
      gsap.set([horizonGlow, horizonLine, horizonDusk, horizonDeep], { opacity: 0 });
      const finish = screenDone;
      screenDone = null;
      if (finish !== null) {
        finish();
      }
      if (screenTarget !== index) {
        goToScreen(screenTarget, index);
        return;
      }
      linkLocked = false;
      smoothContent.classList.remove('is-scrolling');
      updateCurrentLink();
      updatePaging();
    }
  });
  // Hai pha, không chồng chữ: 0 tới 0,2 giây màn cũ tắt (tấm che đậm tới 0,92);
  // từ 0,08 giây vạch quét 0,62 giây để lộ màn mới. Tổng vẫn khoảng 0,7 giây như bản trước.
  screenTimeline
    .to(look, { veil: 0.92, duration: 0.2, ease: 'power1.out' }, 0)
    .to(look, { sweep: 1, duration: 0.62, ease: 'power2.inOut' }, 0.08)
    .to(target, { scale: 1, duration: 0.7, ease: 'power2.out' }, 0)
    .to(look, { glow: 1, duration: 0.15 }, 0)
    .to(look, { shade: 0.8, duration: 0.4, ease: 'power1.out' }, 0)
    .to(horizonLine, { scaleX: 1, duration: 0.34, ease: 'power2.out' }, 0)
    .to(look, { line: 1, duration: 0.34, ease: 'power2.out' }, 0)
    .to(look, { glow: 0, duration: 0.2, ease: 'power1.in' }, 0.5);
  // Nhảy tới màn đích sau khi đã có screenTimeline, để các trình nghe cuộn biết đang chuyển màn.
  smoother.scrollTop(top);
  ScrollTrigger.update();
}

function warmTransition() {
  if (smoother === null || screenTimeline !== null) {
    return;
  }
  const index = nearestScreen();
  const parts = [horizonGlow, horizonLine, horizonDusk, horizonDeep];
  gsap.set(horizon, { y: screens[index].offsetTop + window.innerHeight / 2 });
  gsap.set(parts, { opacity: 0.01 });
  setTimeout(() => {
    if (screenTimeline === null) {
      gsap.set(parts, { opacity: 0 });
    }
  }, 400);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden === false) {
    warmTransition();
  }
});

function settlePage() {
  if (pager === null || pager.isEnabled === false || screenTimeline !== null || settleTween !== null) {
    return;
  }
  const index = nearestScreen();
  const target = screens[index];
  const top = target.classList.contains('is-open') ? target.offsetTop - parseFloat(headerSpace) : target.offsetTop;
  if (Math.abs(smoother.scrollTop() - top) > 2) {
    screenTop = top;
    settleTween = gsap.to(smoother, {
      scrollTop: top,
      duration: 0.45,
      ease: 'power2.out',
      onComplete: () => {
        settleTween = null;
      }
    });
  }
}

function stepScreen(step) {
  const current = screenTimeline === null ? nearestScreen() : screenTarget;
  goToScreen(current + step);
}

let pageTime = 0;

function wheelPage(step) {
  const ready = wheelReady;
  wheelReady = false;
  if (ready) {
    pageTime = performance.now();
    stepScreen(step);
  }
}
 
let lastWheel = 0;
let wheelPeak = 0;
let wheelSize = 0;
let wheelFading = false;

// Touchpad: quán tính của một cú vuốt nhỏ dần. Nếu đang nhỏ dần mà độ lớn bỗng tăng gấp đôi
// thì đó là một cú vuốt mới, nên cho lật tiếp mà không chờ 0,2 giây im lặng.
// capture: true để chạy trước trình nghe của pager.
window.addEventListener('wheel', (event) => {
  const now = event.timeStamp;
  const size = Math.abs(event.deltaY);
  if (now - lastWheel > 200) {
    wheelReady = true;
    wheelPeak = 0;
    wheelFading = false;
  } else if (wheelFading && size >= 30 && size > wheelSize * 2 && now - pageTime > 300) {
    wheelReady = true;
    wheelPeak = 0;
    wheelFading = false;
  }
  wheelPeak = Math.max(wheelPeak, size);
  if (size < wheelPeak * 0.5) {
    wheelFading = true;
  }
  wheelSize = size;
  lastWheel = now;
}, { passive: true, capture: true });

function openInView(screen) {
  if (screen.classList.contains('is-open') === false) {
    return false;
  }
  const box = screen.getBoundingClientRect();
  return box.bottom > 0 && box.top < window.innerHeight;
}

function updatePaging() {
  if (pager === null) {
    return;
  }
  const busy = viewer.open || openInView(skillsScreen) || openInView(bsSection) || openInView(storyScreen);
  let fits = true;
  for (const screen of screens) {
    if (screen.classList.contains('is-open') === false && screen.offsetHeight > window.innerHeight + 1) {
      fits = false;
    }
  }
  if (busy || fits === false) {
    pager.disable();
  } else if (pager.isEnabled === false) {
    pager.enable();
    if (performance.now() - lastWheel < 250) {
      wheelReady = false;
    }
  }
}
 
// Khi một mục con đang mở (Skills, Black Shores), pager tắt để phần đó cuộn được bên trong.
// Các hàm dưới đây lo phần mép: cuộn tới mép trên hay mép dưới thì dừng lại,
// cú lướt tiếp theo mới chuyển sang phần khác, bằng cùng hiệu ứng đường chân trời.
// Story đang đọc có cách rời riêng (leaveStory), nên không đi qua đây.
function middleScreen() {
  const line = window.innerHeight / 2;
  for (let i = 0; i < screens.length; i++) {
    const box = screens[i].getBoundingClientRect();
    if (box.top <= line && box.bottom > line) {
      return i;
    }
  }
  return nearestScreen();
}

function screensFit() {
  if (pager === null) {
    return false;
  }
  for (const screen of screens) {
    let height = screen.offsetHeight;
    if (screen === storyScreen) {
      height = height - storyRead.offsetHeight;
    } else if (screen.classList.contains('is-open')) {
      continue;
    }
    if (height > window.innerHeight + 1) {
      return false;
    }
  }
  return true;
}

function edgePaging() {
  return pager !== null && pager.isEnabled === false && viewer.open === false
    && pageHeader.classList.contains('menu-open') === false && screensFit();
}

function edgeOf(screen, step) {
  if (step > 0) {
    return screen.offsetTop + screen.offsetHeight - window.innerHeight;
  }
  return screen.classList.contains('is-open') ? screen.offsetTop - parseFloat(headerSpace) : screen.offsetTop;
}

function innerScroll(element, step) {
  for (let box = element; box !== null && box !== document.body; box = box.parentElement) {
    const style = getComputedStyle(box);
    const room = box.scrollHeight - box.clientHeight;
    if (room > 1 && (style.overflowY === 'auto' || style.overflowY === 'scroll')) {
      const more = step > 0 ? box.scrollTop < room - 1 : box.scrollTop > 1;
      if (more || style.overscrollBehaviorY === 'contain') {
        return true;
      }
    }
  }
  return false;
}

let edgeScreen = null;

// Trả về true khi đã tự xử lý, tức là trình duyệt không cần cuộn nữa.
function leaveAtEdge(step, distance, ready) {
  const index = middleScreen();
  const screen = screens[index];
  edgeScreen = null;
  if (screen === storyScreen && storyPart !== 'profile') {
    return false;
  }
  const edge = edgeOf(screen, step);
  const left = (edge - window.scrollY) * step;
  const short = screen.offsetHeight <= window.innerHeight + parseFloat(headerSpace);
  if (short === false && left > 1) {
    if (distance < left) {
      edgeScreen = screen;
      return false;
    }
    window.scrollTo(0, edge);
    return true;
  }
  if (ready) {
    goToScreen(index + step, index);
  }
  return true;
}

window.addEventListener('wheel', (event) => {
  if (event.ctrlKey || event.deltaY === 0 || Math.abs(event.deltaX) > Math.abs(event.deltaY) || edgePaging() === false) {
    return;
  }
  if (screenTimeline !== null) {
    event.preventDefault();
    wheelReady = false;
    return;
  }
  const step = Math.sign(event.deltaY);
  const ready = wheelReady;
  wheelReady = false;
  if (innerScroll(event.target, step)) {
    edgeScreen = null;
    return;
  }
  const delta = event.deltaMode === 1 ? event.deltaY * 40 : event.deltaY;
  if (leaveAtEdge(step, Math.abs(delta), ready)) {
    event.preventDefault();
  }
}, { passive: false });

// Trình duyệt cuộn mượt nên vài nấc lăn dồn lại có thể đi quá mép: kéo về đúng mép.
window.addEventListener('scroll', () => {
  if (edgeScreen === null || screenTimeline !== null || performance.now() - lastWheel > 300) {
    return;
  }
  const top = edgeOf(edgeScreen, -1);
  const bottom = Math.max(edgeOf(edgeScreen, 1), top);
  const y = gsap.utils.clamp(top, bottom, window.scrollY);
  if (Math.abs(y - window.scrollY) > 1) {
    window.scrollTo(0, y);
  }
}, { capture: true });

document.addEventListener('keydown', (event) => {
  if (pager === null || event.defaultPrevented) {
    return;
  }
  if (event.target.closest('input, textarea, select') !== null) {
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
  if (pager.isEnabled === false) {
    if (edgePaging() === false || innerScroll(event.target, step)) {
      return;
    }
    const distance = event.key.startsWith('Page') ? window.innerHeight * 0.9 : 40;
    if (screenTimeline !== null || leaveAtEdge(step, distance, event.repeat === false)) {
      event.preventDefault();
    }
    return;
  }
  event.preventDefault();
  if (event.repeat && screenTimeline !== null) {
    return;
  }
  stepScreen(step);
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
  card.addEventListener('pointerenter', () => {
    queuePreview(index);
  });
  card.addEventListener('focusin', () => {
    queuePreview(index);
  });
  return card;
}

let previewIndex = -1;
let previewTimer = 0;

function heroText(skill) {
  document.querySelector('.skill-type').textContent = skill.type;
  document.querySelector('.skill-name').textContent = skill.name;
  const short = document.querySelector('.skill-short');
  if (skill.moves[0].short !== '') {
    short.textContent = skill.moves[0].short;
  } else {
    short.textContent = skill.short;
  }
}

function queuePreview(index) {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => {
    previewSkill(index);
  }, 100);
}

function previewSkill(index) {
  if (index === previewIndex || skillsScreen.classList.contains('is-open') || narrowScreen.matches) {
    return;
  }
  previewIndex = index;
  leaveHero(() => {
    heroText(skillData[index]);
    revealHero();
  });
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
 
function moveHero(before) {
  clearHero();
  if (reduceMotion) {
    return;
  }
  const after = document.querySelector('.skill-hero').getBoundingClientRect();
  heroTimeline = gsap.timeline({ onComplete: clearHero });
  heroTimeline
    .from('.skill-type, .skill-name, .skill-short', {
      x: before.left - after.left,
      y: before.top - after.top,
      duration: 0.7,
      ease: 'power3.inOut'
    }, 0)
    .from('.skill-controls', { autoAlpha: 0, duration: 0.4 }, 0.4);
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
  const before = document.querySelector('.skill-hero').getBoundingClientRect();
  const previewed = before.height > 0 && index === previewIndex;
  clearTimeout(previewTimer);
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
  previewIndex = index;
  if (wasOpen === false) {
    showSkill(skillData[index]);
    updatePaging();
    scrollToScreen(skillsScreen);
    setupReading();
    setupDepth();
    if (previewed) {
      moveHero(before);
    } else {
      revealHero();
    }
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

new IntersectionObserver((items) => {
  if (items[0].isIntersecting === false) {
    skillVideo.pause();
  } else if (skillsScreen.classList.contains('is-open')) {
    playVideo();
  }
}).observe(skillsScreen);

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
const musicVol = document.querySelector('.music-vol');
const musicVolValue = document.querySelector('.music-vol-value');
let musicLevel = 0.5;

function setLevel(percent) {
  musicLevel = percent / 100;
  musicVol.style.setProperty('--vol', `${percent}%`);
  musicVolValue.textContent = percent;
  if (musicToggle.getAttribute('aria-pressed') === 'true') {
    gsap.killTweensOf(music);
    music.volume = musicLevel;
  }
}

musicVol.addEventListener('input', () => {
  setLevel(Number(musicVol.value));
});

setLevel(Number(musicVol.value));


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
    gsap.to(music, { volume: musicLevel, duration: 0.8, overwrite: 'auto' });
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
  if (skillData.length > 0) {
    previewIndex = 0;
    heroText(skillData[0]);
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
const slide = carousel.querySelector('.gallery-slide');
const slideBlur = carousel.querySelector('.gallery-blur');
const slidePages = carousel.querySelector('.gallery-pages');
const slideInfo = carousel.querySelector('.gallery-info');
const slideTag = slideInfo.querySelector('.tag');
const slideSource = slideInfo.querySelector('.gallery-source');
const slideTitle = slideInfo.querySelector('.gallery-title');
const openButton = slideInfo.querySelector('.gallery-open');
const openLabel = openButton.querySelector('.gallery-open-label');
const postLink = slideInfo.querySelector('.gallery-post');
const galleryTabs = document.querySelectorAll('.gallery-tab');
const galleryRows = document.querySelectorAll('.gallery-list li');
const prevButton = document.querySelector('.carousel-prev');
const nextButton = document.querySelector('.carousel-next');
const openLabels = { trailer: 'Watch trailer', art: 'View art', comic: 'Read comic', ani: 'Watch' };
const groupNames = {};

let groupRows = [];
let currentSlide = 0;
let autoTimer = null;
let isHovering = false;
let slideToken = 0;

function rowPages(row) {
  const pages = row.dataset.pages || '';
  return pages.split(',').map((page) => page.trim()).filter((page) => page !== '');
}

function rowSource(row) {
  if (row.dataset.group === 'comic') {
    return row.dataset.author ? row.dataset.author + ' · X' : '';
  }
  return row.dataset.date ? row.dataset.date + ' · Kuro Games' : 'Kuro Games';
}

function rowReady(row) {
  if (row.dataset.group === 'comic') {
    return rowPages(row).length > 0;
  }
  if (row.dataset.group === 'art') {
    return Boolean(row.dataset.full);
  }
  return Boolean(row.dataset.youtube);
}

function rowTitle(row) {
  return row.querySelector('.item-title').textContent.trim();
}

function showSlide(index, follow = true) {
  if (groupRows.length === 0) {
    return;
  }
  currentSlide = (index + groupRows.length) % groupRows.length;
  const row = groupRows[currentSlide];
  const group = row.dataset.group;
  const thumb = row.querySelector('.gallery-thumb');
  for (const item of groupRows) {
    item.classList.toggle('is-current', item === row);
  }
  slideToken += 1;
  const token = slideToken;
  carousel.classList.remove('is-tall');
  carousel.classList.toggle('is-comic', group === 'comic');
  carousel.classList.toggle('is-art', group === 'art');
  slidePages.replaceChildren();
  if (group === 'comic') {
    slide.removeAttribute('srcset');
    slide.removeAttribute('src');
    if (rowPages(row).length > 0) {
      slideBlur.src = rowPages(row)[0];
    } else {
      slideBlur.removeAttribute('src');
    }
    for (const page of rowPages(row).slice(0, 3)) {
      const image = document.createElement('img');
      image.src = page;
      image.alt = '';
      image.draggable = false;
      slidePages.append(image);
    }
  } else {
    slide.srcset = row.dataset.srcset || '';
    slide.sizes = '90vw';
    slide.src = row.dataset.full || (thumb === null ? '' : thumb.getAttribute('src'));
    slide.alt = thumb === null ? '' : thumb.alt;
    slide.decode().then(() => {
      if (token === slideToken && slide.naturalHeight > slide.naturalWidth) {
        slideBlur.src = slide.currentSrc;
        carousel.classList.add('is-tall');
      }
    }).catch(() => {});
  }
  const title = rowTitle(row);
  slideTag.textContent = groupNames[group];
  slideSource.textContent = rowSource(row);
  slideTitle.textContent = title;
  slideTitle.classList.toggle('is-waiting', title.startsWith('['));
  openLabel.textContent = openLabels[group];
  openButton.classList.toggle('is-video', group === 'trailer' || group === 'ani');
  openButton.hidden = rowReady(row) === false;
  postLink.hidden = group !== 'comic' || Boolean(row.dataset.link) === false;
  postLink.href = row.dataset.link || '';
  prevButton.hidden = groupRows.length < 2;
  nextButton.hidden = groupRows.length < 2;
  if (reduceMotion === false) {
    gsap.fromTo([slide, slidePages, slideInfo], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: 'power1.out', overwrite: true });
  }
  if (follow) {
    aimStrip(currentSlide);
  }
  wakeStrip();
}

function showGroup(group) {
  groupRows = Array.from(galleryRows).filter((row) => row.dataset.group === group);
  for (const tab of galleryTabs) {
    if (tab.dataset.group === group) {
      tab.setAttribute('aria-current', 'true');
    } else {
      tab.removeAttribute('aria-current');
    }
  }
  for (const row of galleryRows) {
    row.hidden = row.dataset.group !== group;
  }
  galleryList.scrollLeft = 0;
  currentSlide = 0;
  measureStrip();
  showSlide(0);
}

for (const row of galleryRows) {
  const pick = row.querySelector('.gallery-pick');
  const pages = rowPages(row);
  if (pick.querySelector('.gallery-thumb') === null && pages.length > 0) {
    const thumb = document.createElement('img');
    thumb.src = pages[0];
    thumb.alt = '';
    thumb.className = 'gallery-thumb';
    thumb.draggable = false;
    pick.prepend(thumb);
  }
  const source = document.createElement('small');
  source.className = 'gallery-row-source';
  source.textContent = rowSource(row);
  pick.append(source);
  pick.addEventListener('click', () => {
    showSlide(groupRows.indexOf(row));
    startAuto();
  });
}

for (const tab of galleryTabs) {
  const group = tab.dataset.group;
  const count = Array.from(galleryRows).filter((row) => row.dataset.group === group).length;
  groupNames[group] = tab.firstChild.textContent.trim();
  tab.disabled = count === 0;
  tab.addEventListener('click', () => {
    showGroup(group);
    startAuto();
  });
}

prevButton.addEventListener('click', () => {
  showSlide(currentSlide - 1);
  startAuto();
});
 
nextButton.addEventListener('click', () => {
  showSlide(currentSlide + 1);
  startAuto();
});

let galleryInView = false;

new IntersectionObserver((items) => {
  galleryInView = items[0].isIntersecting;
  startAuto();
}).observe(carousel);

function startAuto() {
  stopAuto();
  if (reduceMotion || isHovering || galleryInView === false || groupRows.length < 2 || viewer.open) {
    return;
  }
  autoTimer = setInterval(() => {
    // Đang chuyển màn thì không đổi ảnh: ảnh mờ dần 0,4 giây của showSlide() sẽ nháy
    // trên màn Gallery cũ đang tắt hay màn Gallery mới đang hiện (bản v4, 19/12).
    if (screenTimeline !== null || stripInUse()) {
      return;
    }
    showSlide(currentSlide + 1, strip.lit === currentSlide);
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

carousel.addEventListener('focusin', () => {
  isHovering = true;
  stopAuto();
});

carousel.addEventListener('focusout', (event) => {
  if (carousel.contains(event.relatedTarget)) {
    return;
  }
  isHovering = carousel.matches(':hover');
  startAuto();
});

let swipeStartX = null;
let swipeMoved = false;

carousel.addEventListener('pointerdown', (event) => {
  swipeStartX = event.clientX;
  swipeMoved = false;
});

carousel.addEventListener('pointerup', (event) => {
  if (swipeStartX === null) {
    return;
  }
  const distance = event.clientX - swipeStartX;
  swipeMoved = Math.abs(distance) > 10;
  if (distance < -50) {
    showSlide(currentSlide + 1);
    startAuto();
  } else if (distance > 50) {
    showSlide(currentSlide - 1);
    startAuto();
  }
  swipeStartX = null;
});

carousel.addEventListener('click', (event) => {
  if (swipeMoved) {
    return;
  }
  if (event.target.parentElement === slidePages) {
    openViewer(Array.from(slidePages.children).indexOf(event.target));
  } else if (event.target === slide && carousel.classList.contains('is-art')) {
    openViewer(0);
  }
});

const galleryList = document.querySelector('.gallery-list');
const stripBar = document.querySelector('.strip-bar');
const stripPen = stripBar.getContext('2d');
const stripBleed = 14;
const stripHeight = 66;
const stripWater = 44;
const stripEdge = 30;
const stripGold = '212 176 106';
const stripCyan = '150 230 255';
const stripBlue = '58 128 255';
const stripViolet = '132 98 255';
const strip = {
  width: 0, max: 0, place: 0, goal: null, exact: 0, frame: 0, clock: 0,
  holding: false, hold: 0, moved: false, pressed: -1, hover: -1, startX: 0, offset: 0,
  lit: -1, pools: [], rings: [], dust: [],
  x: 0, flap: 0, beat: 0, flow: 0, side: 1, face: 1, tilt: 0, travel: 0
};
const stripWings = [
  { far: true, shape: new Path2D('M0 1C3 3 5 7 6 11C7 14 9 17 13 19C7 19.5 3.5 15 2.5 11C1.5 7 0 4 0 1Z'), rays: [[4.6, 11, 0.8]] },
  { far: true, shape: new Path2D('M0 0C5-1 11-2 15 0L14 1.5L17.5 3C14 5.5 11 6 9 5.5L10 8C6 8 2 5 0 2Z'), rays: [[11, 1.6, 1.1], [7.6, 5, 0.8]] },
  { far: true, shape: new Path2D('M0 0C4-5 8-10 14-14C19-18 23-21 28-27C27-21 24-17 21.5-14L23-13C20-10 18-8.5 17-8L18-6.5C13-4 6-1 1 1Z'), rays: [[15, -11.5, 1.3], [12, -6, 1]], fleck: [12.5, -10.5, -0.78] },
  { far: false, shape: new Path2D('M0 1C-3 4-5 8-5 12C-5.5 15-7 18-10 21C-5 19.5-2.5 15-1.5 12C-0.5 8 0.5 4 0 1Z'), rays: [[-3.2, 12, 0.9]] },
  { far: false, shape: new Path2D('M0 0C-6-3-12-4-16-2L-15-0.5L-19.5 0C-18 3-15 4-13 4L-14.5 6C-11 8-8 8-6.5 7.5L-8 10.5C-5 10-2 6 0 2Z'), rays: [[-12, 0.6, 1.2], [-8.4, 5, 0.9]] },
  { far: false, shape: new Path2D('M0 0C-2-6-4-12-9-19C-10-22-11-25-13-29C-12.5-24-14-21-15-18L-13.6-17C-16-15-16.5-12-15.5-10L-17-8.5C-16-6-13-4.5-11-4C-7-2.5-3-1 0 1Z'), rays: [[-9.6, -15, 1.3], [-11, -8, 1.1]], fleck: [-8.4, -12.5, 1.05] }
];
const stripTails = [[-18, 0.5, -26, 5], [-9, 20, -16, 21], [16, 3, 23, 1]];

function stripAt(share) {
  return stripEdge + share * (strip.width - 2 * stripEdge);
}

function poolAt(index) {
  return stripAt(index / (groupRows.length - 1));
}

function stripHash(value, scale) {
  const wild = Math.sin(value) * scale;
  return wild - Math.floor(wild);
}

function lightRow(index) {
  strip.lit = index;
  for (const row of galleryRows) {
    row.classList.toggle('is-lit', row === groupRows[index]);
  }
}

function measureStrip() {
  strip.width = galleryList.clientWidth;
  strip.max = galleryList.scrollWidth - strip.width;
  stripBar.hidden = strip.max < 2;
  if (stripBar.hidden) {
    strip.goal = null;
    lightRow(-1);
    return;
  }
  const ratio = Math.min(window.devicePixelRatio, 2);
  stripBar.width = Math.round((strip.width + stripBleed * 2) * ratio);
  stripBar.height = Math.round((stripHeight + stripBleed) * ratio);
  stripPen.setTransform(ratio, 0, 0, ratio, stripBleed * ratio, stripBleed * ratio);
  strip.exact = galleryList.scrollLeft;
  strip.place = gsap.utils.clamp(0, 1, strip.exact / strip.max);
  strip.x = stripAt(strip.place);
  strip.hover = -1;
  strip.pools = groupRows.map(() => 0);
  strip.rings = [];
  strip.dust = [];
  lightRow(Math.round(strip.place * (groupRows.length - 1)));
  drawStrip();
  wakeStrip();
}

function wakeStrip() {
  if (strip.frame === 0 && stripBar.hidden === false) {
    strip.clock = 0;
    strip.frame = requestAnimationFrame(tickStrip);
  }
}

function tickStrip(now) {
  strip.frame = 0;
  if (stripBar.hidden) {
    return;
  }
  if (strip.clock === 0 || now - strip.clock > 70) {
    strip.clock = now - 17;
  }
  let busy = true;
  while (now - strip.clock >= 16) {
    strip.clock += 1000 / 60;
    busy = moveStrip();
  }
  drawStrip();
  if (busy) {
    strip.frame = requestAnimationFrame(tickStrip);
  }
}

function aimStrip(index) {
  if (stripBar.hidden === false) {
    strip.goal = index / (groupRows.length - 1) * strip.max;
    wakeStrip();
  }
}

function moveStrip() {
  let busy = strip.holding;
  if (Math.abs(strip.exact - galleryList.scrollLeft) > 1.5) {
    strip.exact = galleryList.scrollLeft;
  }
  if (strip.goal !== null) {
    const left = strip.goal - strip.exact;
    if (reduceMotion || Math.abs(left) < 0.4) {
      strip.exact = strip.goal;
      if (strip.holding === false) {
        strip.goal = null;
      }
    } else {
      strip.exact += left * (strip.holding ? 0.3 : 0.14);
      busy = true;
    }
    galleryList.scrollLeft = strip.exact;
  }
  strip.place = gsap.utils.clamp(0, 1, strip.exact / strip.max);
  const before = strip.x;
  strip.x = stripAt(strip.place);
  const near = Math.round(strip.place * (groupRows.length - 1));
  if (near !== strip.lit) {
    lightRow(near);
  }
  for (let i = 0; i < strip.pools.length; i++) {
    const gap = Math.exp(-(((poolAt(i) - strip.x) / 30) ** 2)) - strip.pools[i];
    strip.pools[i] += gap * (reduceMotion ? 1 : gap > 0 ? 0.3 : 0.035);
    busy = busy || Math.abs(gap) > 0.02;
  }
  if (reduceMotion) {
    return busy;
  }
  return flyStrip(strip.x - before, before) || busy;
}

function flyStrip(step, before) {
  const speed = Math.abs(step);
  strip.hold += ((strip.holding ? 1 : 0) - strip.hold) * 0.18;
  strip.flap += (Math.min(1, speed / 9) - strip.flap) * (speed > 0.3 ? 0.16 : 0.045);
  if (strip.flap < 0.012) {
    strip.flap = 0;
  }
  strip.beat += 0.12 + strip.flap * 0.42;
  strip.flow += strip.flap * 0.16;
  if (speed > 0.6) {
    strip.side = Math.sign(step);
  }
  strip.face += (strip.side - strip.face) * 0.2;
  strip.tilt += (Math.min(speed * 0.03, 0.5) - strip.tilt) * 0.12;
  for (let i = 0; i < strip.pools.length; i++) {
    const x = poolAt(i);
    if (Math.abs(before - x) > 0.001 && (before - x) * (strip.x - x) <= 0) {
      strip.rings.push({ x: x, life: 1, turn: i });
    }
  }
  strip.travel += speed;
  while (strip.travel > 9) {
    strip.travel -= 9;
    strip.dust.push({
      x: strip.x + (Math.random() - 0.7) * 18 * strip.side,
      y: 24 + Math.random() * 10,
      driftX: (Math.random() - 0.5) * 0.3,
      driftY: 0.1 + Math.random() * 0.25,
      size: 0.8 + Math.random() * 1.1,
      color: Math.random() < 0.3 ? '255 232 170' : '200 238 255',
      life: 1
    });
  }
  for (const ring of strip.rings) {
    ring.life -= 1 / 55;
  }
  for (const speck of strip.dust) {
    speck.life -= 1 / 50;
    speck.x += speck.driftX;
    speck.y += speck.driftY;
  }
  strip.rings = strip.rings.filter((ring) => ring.life > 0);
  strip.dust = strip.dust.filter((speck) => speck.life > 0).slice(-90);
  return strip.flap > 0 || strip.rings.length > 0 || strip.dust.length > 0
    || Math.abs(strip.face - strip.side) > 0.02 || Math.abs((strip.holding ? 1 : 0) - strip.hold) > 0.01;
}

function stripGlow(x, y, radius, color, alpha) {
  const glow = stripPen.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, `rgb(${color} / ${alpha})`);
  glow.addColorStop(0.45, `rgb(${color} / ${alpha * 0.32})`);
  glow.addColorStop(1, `rgb(${color} / 0)`);
  stripPen.fillStyle = glow;
  stripPen.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function drawRing(x, y, wide, flat, dash, turn) {
  stripPen.setLineDash(dash.map((part) => part * wide));
  stripPen.lineDashOffset = turn;
  stripPen.beginPath();
  stripPen.ellipse(x, y, wide, wide * flat, 0, 0, Math.PI * 2);
  stripPen.stroke();
  stripPen.setLineDash([]);
}

function drawPool(index, wide, glow) {
  const x = poolAt(index);
  const y = stripWater + 7;
  stripPen.save();
  stripPen.translate(x, y);
  stripPen.scale(1, 0.34);
  stripGlow(0, 0, wide * 1.25, stripBlue, 0.22 + glow * 0.6);
  stripGlow(0, 0, wide * 0.7, stripCyan, 0.05 + glow * 0.4);
  stripPen.restore();
  stripPen.fillStyle = `rgb(214 246 255 / ${0.3 + glow * 0.7})`;
  for (let k = 0; k < 7; k++) {
    const turn = stripHash((index + 1) * 12.9 + k * 78.2, 43758.5) * Math.PI * 2;
    const far = Math.sqrt(stripHash((index + 1) * 39.3 + k * 11.1, 24634.6)) * wide * 0.75;
    stripPen.fillRect(x + Math.cos(turn) * far, y + Math.sin(turn) * far * 0.32, 1.1, 1.1);
  }
  const outer = wide * (1 + glow * 0.14);
  stripPen.lineWidth = 0.7 + glow * 0.4;
  stripPen.strokeStyle = `rgb(206 238 255 / ${0.3 + glow * 0.65})`;
  drawRing(x, y, outer, 0.27, [1.7, 0.4, 0.7, 0.55], index * 1.7 * outer);
  stripPen.strokeStyle = `rgb(206 238 255 / ${0.2 + glow * 0.65})`;
  drawRing(x, y, outer * 0.68, 0.27, [1.7, 0.4, 0.7, 0.55], (index * 2.9 + 1) * outer * 0.68);
}

function drawTrail(top) {
  const paint = stripPen.createLinearGradient(0, 0, strip.x, 0);
  paint.addColorStop(0, `rgb(${stripViolet} / 0)`);
  paint.addColorStop(0.45, `rgb(${stripViolet} / 0.6)`);
  paint.addColorStop(0.8, `rgb(${stripBlue} / 0.9)`);
  paint.addColorStop(1, `rgb(${stripCyan} / 1)`);
  stripPen.save();
  stripPen.globalCompositeOperation = 'lighter';
  stripPen.strokeStyle = paint;
  for (let s = 0; s < 5; s++) {
    const path = new Path2D();
    for (let x = 0; x <= strip.x; x += 7) {
      const free = 1 - Math.exp((x - strip.x) / 130);
      const sway = Math.sin(x * (0.0105 + s * 0.0012) + s * 1.25 + strip.flow * (1 + s * 0.12)) * (3.6 + strip.flap * 5);
      const fine = Math.sin(x * 0.031 + s * 2.1 - strip.flow * 1.7) * (0.7 + strip.flap * 1.6);
      path.lineTo(x, gsap.utils.interpolate(top + 2, 29, free) + (sway + fine) * free);
    }
    path.lineTo(strip.x, top + 2);
    if (s % 3 === 0) {
      stripPen.lineWidth = 7;
      stripPen.globalAlpha = 0.12 + strip.flap * 0.07;
      stripPen.stroke(path);
    }
    stripPen.lineWidth = s === 2 ? 1.7 : 0.9;
    stripPen.globalAlpha = s === 2 ? 1 : 0.6;
    stripPen.stroke(path);
  }
  stripPen.restore();
}

function drawWings(open, alpha) {
  const face = Math.abs(strip.face) < 0.2 ? 0.2 * strip.side : strip.face;
  const light = stripPen.createRadialGradient(0, 0, 0.5, 0, 0, 27);
  light.addColorStop(0, '#ffffff');
  light.addColorStop(0.16, '#c9f5ff');
  light.addColorStop(0.36, '#4fd0ff');
  light.addColorStop(0.62, '#2b86ff');
  light.addColorStop(0.85, '#3b4be0');
  light.addColorStop(1, 'rgb(74 58 200 / 0.85)');
  stripPen.save();
  stripPen.scale(face, 1);
  stripPen.rotate(strip.tilt);
  stripPen.globalAlpha = alpha;
  stripPen.lineCap = 'round';
  for (const wing of stripWings) {
    stripPen.save();
    stripPen.scale(wing.far ? 0.34 + 0.66 * open : 0.4 + 0.6 * open, 1);
    stripPen.rotate((wing.far ? 0.55 : -0.4) * (open - 0.86));
    stripPen.fillStyle = light;
    stripPen.fill(wing.shape);
    stripPen.strokeStyle = 'rgb(108 150 255 / 0.75)';
    stripPen.lineWidth = 0.5;
    stripPen.stroke(wing.shape);
    stripPen.fillStyle = 'rgb(255 255 255 / 0.88)';
    for (const [x, y, wide] of wing.rays) {
      const sideX = -y / Math.hypot(x, y) * wide;
      const sideY = x / Math.hypot(x, y) * wide;
      stripPen.beginPath();
      stripPen.moveTo(0, 0);
      stripPen.quadraticCurveTo(x * 0.5 + sideX, y * 0.5 + sideY, x, y);
      stripPen.quadraticCurveTo(x * 0.5 - sideX, y * 0.5 - sideY, 0, 0);
      stripPen.fill();
    }
    if (wing.fleck) {
      stripPen.fillStyle = '#ffe071';
      stripPen.beginPath();
      stripPen.ellipse(wing.fleck[0], wing.fleck[1], 2.7, 1, wing.fleck[2], 0, Math.PI * 2);
      stripPen.fill();
    }
    stripPen.restore();
  }
  stripPen.strokeStyle = 'rgb(92 128 255 / 0.9)';
  stripPen.lineWidth = 0.8;
  for (const [fromX, fromY, toX, toY] of stripTails) {
    const sway = Math.sin(strip.beat + fromX) * 2.4;
    const thin = fromX < 0 ? 0.4 + 0.6 * open : 0.34 + 0.66 * open;
    const long = toX - fromX;
    stripPen.beginPath();
    stripPen.moveTo(fromX * thin, fromY);
    stripPen.bezierCurveTo((fromX + long * 0.4) * thin, fromY + 2.5 + sway, (fromX + long * 0.7) * thin, toY - 2 - sway, toX * thin, toY + sway * 0.7);
    stripPen.stroke();
  }
  stripGlow(0, 0, 7, '255 255 255', 0.95);
  stripPen.restore();
}

function drawStar(x, y) {
  stripGlow(x, y, 16, stripGold, 0.45);
  stripPen.fillStyle = '#ffe7b0';
  stripPen.beginPath();
  for (let k = 0; k < 8; k++) {
    const far = k % 2 === 1 ? 1.7 : k % 4 === 2 ? 5.3 : 8.5;
    const turn = k * Math.PI / 4 - Math.PI / 2;
    stripPen.lineTo(x + Math.cos(turn) * far, y + Math.sin(turn) * far);
  }
  stripPen.fill();
}

function drawStrip() {
  const top = 20 - strip.hold * 1.5 + Math.sin(strip.beat) * 2 * strip.flap;
  const wide = Math.min(24, (strip.width - 2 * stripEdge) / (groupRows.length - 1) * 0.42);
  const mood = Math.min(strip.flap * 3, 1);
  const open = gsap.utils.interpolate(0.9, 0.5 + 0.5 * Math.cos(strip.beat), mood * mood * (3 - 2 * mood));
  stripPen.clearRect(-stripBleed, -stripBleed, strip.width + stripBleed * 2, stripHeight + stripBleed);

  const lake = stripPen.createLinearGradient(0, stripWater, 0, stripHeight);
  lake.addColorStop(0, 'rgb(28 62 190 / 0.3)');
  lake.addColorStop(1, 'rgb(28 62 190 / 0)');
  stripPen.fillStyle = lake;
  stripPen.fillRect(0, stripWater, strip.width, stripHeight - stripWater);
  const shore = stripPen.createLinearGradient(strip.x - 300, 0, strip.x + 300, 0);
  shore.addColorStop(0, `rgb(${stripCyan} / 0.14)`);
  shore.addColorStop(0.5, `rgb(${stripCyan} / 0.7)`);
  shore.addColorStop(1, `rgb(${stripCyan} / 0.14)`);
  stripPen.fillStyle = shore;
  stripPen.fillRect(0, stripWater - 0.5, strip.width, 1);

  drawTrail(top);
  for (let i = 0; i < strip.pools.length; i++) {
    drawPool(i, wide, Math.max(strip.pools[i], i === strip.hover ? 0.6 : 0));
  }
  stripPen.lineWidth = 0.9;
  for (const ring of strip.rings) {
    stripPen.strokeStyle = `rgb(224 246 255 / ${ring.life * 0.8})`;
    drawRing(ring.x, stripWater + 7, wide * (2.5 - ring.life * ring.life * 1.5), 0.25, [1.9, 0.3, 0.8, 0.5], ring.turn * 9);
  }

  stripPen.save();
  stripPen.beginPath();
  stripPen.rect(-stripBleed, stripWater + 1, strip.width + stripBleed * 2, stripHeight);
  stripPen.clip();
  stripPen.translate(strip.x, stripWater + 11);
  stripPen.scale(1, -0.45);
  drawWings(open, 0.3);
  stripPen.restore();
  const sink = stripPen.createLinearGradient(0, stripHeight - 9, 0, stripHeight);
  sink.addColorStop(0, 'rgb(0 0 0 / 0)');
  sink.addColorStop(1, 'rgb(0 0 0 / 1)');
  stripPen.save();
  stripPen.globalCompositeOperation = 'destination-out';
  stripPen.fillStyle = sink;
  stripPen.fillRect(-stripBleed, stripHeight - 9, strip.width + stripBleed * 2, 10);
  stripPen.restore();

  drawStar(poolAt(currentSlide), stripWater + 7);
  for (const speck of strip.dust) {
    stripPen.fillStyle = `rgb(${speck.color} / ${speck.life})`;
    stripPen.fillRect(speck.x, speck.y, speck.size, speck.size);
  }
  stripGlow(strip.x, top, 32, stripBlue, 0.85);
  stripPen.save();
  stripPen.translate(strip.x, top);
  stripPen.scale(1.08, 1.08);
  drawWings(open, 1);
  stripPen.restore();
}

function stripPointer(event) {
  const box = stripBar.getBoundingClientRect();
  return { x: event.clientX - box.left - stripBleed, y: event.clientY - box.top - stripBleed };
}

function poolUnder(point) {
  return strip.pools.findIndex((glow, i) => Math.hypot(poolAt(i) - point.x, (stripWater + 7 - point.y) * 0.7) < 15);
}

function pullStrip(x) {
  strip.goal = gsap.utils.clamp(0, 1, (x - stripEdge) / (strip.width - 2 * stripEdge)) * strip.max;
}

function dropStrip() {
  strip.holding = false;
  stripBar.classList.remove('is-held');
  wakeStrip();
}

function stripInUse() {
  if (stripBar.hidden) {
    return false;
  }
  return strip.holding || (canHover && (galleryList.matches(':hover') || stripBar.matches(':hover')));
}

stripBar.addEventListener('pointerdown', (event) => {
  if (event.button !== 0) {
    return;
  }
  const point = stripPointer(event);
  stripBar.setPointerCapture(event.pointerId);
  stripBar.classList.add('is-held');
  strip.holding = true;
  strip.moved = false;
  strip.startX = point.x;
  strip.pressed = poolUnder(point);
  strip.offset = Math.abs(point.x - strip.x) <= 26 ? point.x - strip.x : 0;
  if (strip.offset === 0 && strip.pressed === -1) {
    pullStrip(point.x);
  }
  wakeStrip();
});

stripBar.addEventListener('pointermove', (event) => {
  const point = stripPointer(event);
  if (strip.holding) {
    strip.moved = strip.moved || Math.abs(point.x - strip.startX) > 4;
    if (strip.moved) {
      pullStrip(point.x - strip.offset);
    }
    return;
  }
  const hover = poolUnder(point);
  if (hover !== strip.hover) {
    strip.hover = hover;
    stripBar.classList.toggle('is-pick', hover !== -1);
    stripBar.title = hover === -1 ? '' : rowTitle(groupRows[hover]);
    wakeStrip();
  }
});

stripBar.addEventListener('pointerup', () => {
  if (strip.holding === false) {
    return;
  }
  dropStrip();
  if (strip.moved === false && strip.pressed !== -1) {
    showSlide(strip.pressed);
    startAuto();
  } else {
    const spot = (strip.goal === null ? strip.exact : strip.goal) / strip.max;
    aimStrip(Math.round(spot * (groupRows.length - 1)));
  }
});

stripBar.addEventListener('pointercancel', dropStrip);

stripBar.addEventListener('pointerenter', () => {
  if (reduceMotion === false) {
    strip.flap = Math.max(strip.flap, 0.42);
    wakeStrip();
  }
});

stripBar.addEventListener('pointerleave', () => {
  strip.hover = -1;
  wakeStrip();
});

galleryList.addEventListener('scroll', wakeStrip, { passive: true });

galleryList.addEventListener('touchstart', () => {
  strip.goal = null;
}, { passive: true });

for (const area of [galleryList, stripBar]) {
  area.addEventListener('wheel', (event) => {
    if (stripBar.hidden || event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) {
      return;
    }
    event.preventDefault();
    const from = strip.goal === null ? strip.exact : strip.goal;
    const delta = event.deltaMode === 1 ? event.deltaX * 40 : event.deltaX;
    strip.goal = gsap.utils.clamp(0, strip.max, from + delta);
    wakeStrip();
  }, { passive: false });
}

new ResizeObserver(() => {
  if (galleryList.clientWidth !== strip.width) {
    measureStrip();
  }
}).observe(galleryList);

const viewer = document.querySelector('.gallery-viewer');
const viewerStage = viewer.querySelector('.viewer-stage');
const viewerTag = viewer.querySelector('.tag');
const viewerTitle = viewer.querySelector('.viewer-title');
const viewerSource = viewer.querySelector('.viewer-source');
const viewerPost = viewer.querySelector('.viewer-post');
const viewerCount = viewer.querySelector('.viewer-count');
const viewerPrev = viewer.querySelector('.viewer-prev');
const viewerNext = viewer.querySelector('.viewer-next');
const viewerMeta = viewer.querySelector('.viewer-meta');
const viewerPageCount = document.createElement('span');
const zoomBox = document.createElement('span');
const zoomOut = document.createElement('button');
const zoomLevel = document.createElement('button');
const zoomIn = document.createElement('button');
const zoomHint = document.createElement('span');
const finePointer = window.matchMedia('(pointer: fine)');

viewerPageCount.className = 'viewer-page';
zoomBox.className = 'viewer-zoom';
zoomBox.setAttribute('role', 'group');
zoomBox.setAttribute('aria-label', 'Zoom');
zoomOut.type = 'button';
zoomOut.className = 'zoom-button';
zoomOut.textContent = '−';
zoomOut.setAttribute('aria-label', 'Zoom out');
zoomLevel.type = 'button';
zoomLevel.className = 'zoom-level';
zoomLevel.title = 'Fit to screen (0)';
zoomIn.type = 'button';
zoomIn.className = 'zoom-button';
zoomIn.textContent = '+';
zoomIn.setAttribute('aria-label', 'Zoom in');
zoomHint.className = 'viewer-hint';
zoomBox.append(zoomOut, zoomLevel, zoomIn);
viewerMeta.insertBefore(zoomHint, viewerCount);
viewerMeta.insertBefore(zoomBox, viewerCount);
viewerMeta.insertBefore(viewerPageCount, viewerCount);

const zoom = { image: null, width: 0, height: 0, fit: 1, scale: 1, x: 0, y: 0 };
const pointers = new Map();
let viewerPage = 0;
let gesture = null;
let wheelLock = 0;

function stageSize() {
  return { width: viewerStage.clientWidth, height: viewerStage.clientHeight };
}

function stagePoint(event) {
  const box = viewerStage.getBoundingClientRect();
  return { x: event.clientX - box.left, y: event.clientY - box.top };
}

function maxZoom() {
  return Math.max(zoom.fit * 4, 2);
}

function isZoomed() {
  return zoom.image !== null && zoom.scale > zoom.fit * 1.01;
}

function readZoom() {
  const box = stageSize();
  return Math.min(maxZoom(), Math.max(zoom.fit * 2, Math.min(box.width, 960) / zoom.width));
}

function showZoom() {
  const ready = zoom.image !== null;
  zoomBox.hidden = ready === false;
  zoomHint.hidden = ready === false;
  if (ready === false) {
    return;
  }
  const zoomed = isZoomed();
  zoomLevel.textContent = Math.round(zoom.scale * 100) + '%';
  zoomLevel.disabled = zoomed === false;
  zoomOut.disabled = zoomed === false;
  zoomIn.disabled = zoom.scale >= maxZoom() * 0.99;
  viewer.classList.toggle('is-zoomed', zoomed);
  if (finePointer.matches) {
    zoomHint.textContent = zoomed ? 'Drag or scroll to move · Click to fit' : 'Click or scroll to zoom';
  } else {
    zoomHint.textContent = zoomed ? 'Drag to move · Tap to fit' : 'Tap or pinch to zoom';
  }
}

function placeImage(animate) {
  const image = zoom.image;
  if (image === null) {
    return;
  }
  const box = stageSize();
  const width = zoom.width * zoom.scale;
  const height = zoom.height * zoom.scale;
  if (width <= box.width) {
    zoom.x = (box.width - width) / 2;
  } else {
    zoom.x = Math.min(0, Math.max(box.width - width, zoom.x));
  }
  if (height <= box.height) {
    zoom.y = (box.height - height) / 2;
  } else {
    zoom.y = Math.min(0, Math.max(box.height - height, zoom.y));
  }
  image.style.transition = animate && reduceMotion === false ? 'transform 0.32s cubic-bezier(0.2, 0, 0, 1)' : 'none';
  image.style.transform = 'translate(' + zoom.x + 'px, ' + zoom.y + 'px) scale(' + zoom.scale + ')';
  showZoom();
}

function zoomAt(scale, x, y, animate) {
  const next = Math.min(maxZoom(), Math.max(zoom.fit, scale));
  const ratio = next / zoom.scale;
  zoom.x = x - (x - zoom.x) * ratio;
  zoom.y = y - (y - zoom.y) * ratio;
  zoom.scale = next;
  placeImage(animate);
}

function zoomCenter(scale) {
  const box = stageSize();
  zoomAt(scale, box.width / 2, box.height / 2, true);
}

function fitImage(keep) {
  if (zoom.image === null || zoom.width === 0) {
    return;
  }
  const box = stageSize();
  const factor = keep ? zoom.scale / zoom.fit : 1;
  zoom.fit = Math.min(box.width / zoom.width, box.height / zoom.height);
  zoom.scale = zoom.fit * factor;
  placeImage(false);
}

function onImage(image) {
  const box = image.getBoundingClientRect();
  return image === zoom.image && box.width > 0;
}

function showImage(file, alt) {
  const image = document.createElement('img');
  image.alt = alt;
  image.draggable = false;
  image.className = 'viewer-image';
  viewerStage.replaceChildren(image);
  zoom.image = null;
  showZoom();
  image.addEventListener('load', () => {
    if (image.isConnected === false) {
      return;
    }
    zoom.image = image;
    zoom.width = image.naturalWidth;
    zoom.height = image.naturalHeight;
    image.style.width = zoom.width + 'px';
    image.style.height = zoom.height + 'px';
    fitImage(false);
    image.classList.add('is-ready');
  });
  image.src = file;
}

function preloadPage(row, page) {
  const pages = rowPages(row);
  if (page >= 0 && page < pages.length) {
    new Image().src = pages[page];
  }
}

function fillViewer() {
  const row = groupRows[currentSlide];
  const group = row.dataset.group;
  const title = rowTitle(row);
  const ready = groupRows.filter(rowReady);
  viewer.dataset.group = group;
  pointers.clear();
  gesture = null;
  if (group === 'comic') {
    const pages = rowPages(row);
    viewerPage = Math.min(Math.max(viewerPage, 0), pages.length - 1);
    showImage(pages[viewerPage], title + ', page ' + (viewerPage + 1));
    preloadPage(row, viewerPage + 1);
    viewerPageCount.textContent = 'Page ' + (viewerPage + 1) + ' / ' + pages.length;
    viewerPageCount.hidden = pages.length < 2;
  } else if (group === 'art') {
    const thumb = row.querySelector('.gallery-thumb');
    showImage(row.dataset.full, thumb === null ? title : thumb.alt);
    viewerPageCount.hidden = true;
  } else {
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(row.dataset.youtube) + '?autoplay=1&rel=0';
    frame.title = title;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    viewerStage.replaceChildren(frame);
    zoom.image = null;
    showZoom();
    viewerPageCount.hidden = true;
  }
  const many = ready.length > 1 || (group === 'comic' && rowPages(row).length > 1);
  viewerTag.textContent = groupNames[group];
  viewerTitle.textContent = title;
  viewerSource.textContent = rowSource(row);
  viewerPost.hidden = group !== 'comic' || Boolean(row.dataset.link) === false;
  viewerPost.href = row.dataset.link || '';
  viewerCount.textContent = (ready.indexOf(row) + 1) + ' / ' + ready.length;
  viewerCount.hidden = ready.length < 2;
  viewerPrev.hidden = many === false;
  viewerNext.hidden = many === false;
}

function openViewer(page = 0) {
  if (viewer.open || rowReady(groupRows[currentSlide]) === false) {
    return;
  }
  stopAuto();
  viewerPage = page;
  viewer.showModal();
  fillViewer();
  if (smoother !== null) {
    smoother.paused(true);
  } else {
    document.body.style.overflow = 'hidden';
  }
  if (pager !== null) {
    pager.disable();
  }
}

function stepViewer(step) {
  const row = groupRows[currentSlide];
  if (row.dataset.group === 'comic') {
    const next = viewerPage + step;
    if (next >= 0 && next < rowPages(row).length) {
      viewerPage = next;
      fillViewer();
      return;
    }
  }
  const total = groupRows.length;
  for (let i = 1; i < total; i++) {
    const index = ((currentSlide + step * i) % total + total) % total;
    if (rowReady(groupRows[index])) {
      showSlide(index);
      viewerPage = step < 0 ? rowPages(groupRows[index]).length - 1 : 0;
      fillViewer();
      return;
    }
  }
}

function tapImage(point) {
  if (isZoomed()) {
    zoom.scale = zoom.fit;
    placeImage(true);
  } else {
    zoomAt(readZoom(), point.x, point.y, true);
  }
}

viewerStage.addEventListener('pointerdown', (event) => {
  if (zoom.image === null || event.button > 0) {
    return;
  }
  event.preventDefault();
  viewerStage.setPointerCapture(event.pointerId);
  const point = stagePoint(event);
  pointers.set(event.pointerId, point);
  if (pointers.size === 1) {
    gesture = { type: 'tap', startX: point.x, startY: point.y, lastX: point.x, lastY: point.y, time: event.timeStamp, onImage: onImage(event.target) };
  } else if (pointers.size === 2) {
    const [a, b] = Array.from(pointers.values());
    const midX = (a.x + b.x) / 2;
    const midY = (a.y + b.y) / 2;
    gesture = {
      type: 'pinch',
      distance: Math.hypot(a.x - b.x, a.y - b.y) || 1,
      scale: zoom.scale,
      imageX: (midX - zoom.x) / zoom.scale,
      imageY: (midY - zoom.y) / zoom.scale
    };
  }
});

viewerStage.addEventListener('pointermove', (event) => {
  if (pointers.has(event.pointerId) === false || gesture === null) {
    return;
  }
  const point = stagePoint(event);
  pointers.set(event.pointerId, point);
  if (gesture.type === 'pinch' && pointers.size === 2) {
    const [a, b] = Array.from(pointers.values());
    const midX = (a.x + b.x) / 2;
    const midY = (a.y + b.y) / 2;
    zoom.scale = Math.min(maxZoom(), Math.max(zoom.fit, gesture.scale * Math.hypot(a.x - b.x, a.y - b.y) / gesture.distance));
    zoom.x = midX - gesture.imageX * zoom.scale;
    zoom.y = midY - gesture.imageY * zoom.scale;
    placeImage(false);
    return;
  }
  if (gesture.type === 'tap' && Math.hypot(point.x - gesture.startX, point.y - gesture.startY) > 6) {
    gesture.type = isZoomed() ? 'pan' : 'swipe';
    viewer.classList.toggle('is-dragging', gesture.type === 'pan');
  }
  if (gesture.type === 'pan') {
    zoom.x += point.x - gesture.lastX;
    zoom.y += point.y - gesture.lastY;
    placeImage(false);
  }
  gesture.lastX = point.x;
  gesture.lastY = point.y;
});

function endPointer(event) {
  if (pointers.has(event.pointerId) === false) {
    return;
  }
  const point = stagePoint(event);
  pointers.delete(event.pointerId);
  if (gesture === null) {
    return;
  }
  if (gesture.type === 'pinch') {
    if (pointers.size === 1) {
      const rest = Array.from(pointers.values())[0];
      gesture = { type: 'pan', startX: rest.x, startY: rest.y, lastX: rest.x, lastY: rest.y, time: event.timeStamp };
    } else if (pointers.size === 0) {
      gesture = null;
      placeImage(true);
    }
    return;
  }
  if (pointers.size > 0) {
    return;
  }
  const done = gesture;
  gesture = null;
  viewer.classList.remove('is-dragging');
  if (event.type === 'pointercancel') {
    return;
  }
  if (done.type === 'tap' && event.timeStamp - done.time < 500) {
    if (done.onImage || isZoomed()) {
      tapImage(point);
    } else {
      viewer.close();
    }
  } else if (done.type === 'swipe') {
    const dx = point.x - done.startX;
    const dy = point.y - done.startY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) {
      stepViewer(dx < 0 ? 1 : -1);
    }
  }
}

viewerStage.addEventListener('pointerup', endPointer);
viewerStage.addEventListener('pointercancel', endPointer);

viewerStage.addEventListener('wheel', (event) => {
  if (zoom.image === null) {
    return;
  }
  event.preventDefault();
  const point = stagePoint(event);
  const unit = event.deltaMode === 1 ? 40 : 1;
  const dx = (event.shiftKey && event.deltaX === 0 ? event.deltaY : event.deltaX) * unit;
  const dy = (event.shiftKey ? 0 : event.deltaY) * unit;
  if (event.ctrlKey) {
    zoomAt(zoom.scale * Math.exp(-dy * 0.01), point.x, point.y, false);
    return;
  }
  if (event.timeStamp < wheelLock) {
    return;
  }
  if (isZoomed() === false) {
    if (Math.abs(dy) <= Math.abs(dx)) {
      return;
    }
    zoomAt(readZoom(), point.x, point.y, true);
    wheelLock = event.timeStamp + 400;
    return;
  }
  zoom.x -= dx;
  zoom.y -= dy;
  placeImage(false);
}, { passive: false });

viewerStage.addEventListener('gesturestart', (event) => {
  event.preventDefault();
});

zoomIn.addEventListener('click', () => {
  zoomCenter(Math.max(zoom.scale * 1.5, isZoomed() ? 0 : readZoom()));
});
zoomOut.addEventListener('click', () => {
  zoomCenter(zoom.scale / 1.5);
});
zoomLevel.addEventListener('click', () => {
  zoomCenter(zoom.fit);
});

window.addEventListener('resize', () => {
  if (viewer.open) {
    fitImage(true);
  }
});

openButton.addEventListener('click', () => {
  openViewer(0);
});
viewerPrev.addEventListener('click', () => {
  stepViewer(-1);
});
viewerNext.addEventListener('click', () => {
  stepViewer(1);
});
viewer.querySelector('.viewer-close').addEventListener('click', () => {
  viewer.close();
});

viewer.addEventListener('click', (event) => {
  if (event.target === viewer) {
    viewer.close();
  }
});

viewer.addEventListener('keydown', (event) => {
  const box = stageSize();
  if (event.key === 'Escape') {
    event.stopPropagation();
    if (isZoomed()) {
      event.preventDefault();
      zoomCenter(zoom.fit);
    }
  } else if (event.key === 'ArrowLeft') {
    stepViewer(-1);
  } else if (event.key === 'ArrowRight') {
    stepViewer(1);
  } else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp' || (event.key === ' ' && event.target.closest('button, a') === null)) && isZoomed()) {
    event.preventDefault();
    const step = (event.key === 'ArrowUp' || event.shiftKey ? 1 : -1) * box.height * (event.key === ' ' ? 0.8 : 0.25);
    zoom.y += step;
    placeImage(true);
  } else if ((event.key === '+' || event.key === '=') && zoom.image !== null) {
    zoomCenter(zoom.scale * 1.5);
  } else if (event.key === '-' && zoom.image !== null) {
    zoomCenter(zoom.scale / 1.5);
  } else if (event.key === '0' && zoom.image !== null) {
    zoomCenter(zoom.fit);
  }
});

viewer.addEventListener('close', () => {
  viewerStage.replaceChildren();
  zoom.image = null;
  pointers.clear();
  gesture = null;
  viewer.classList.remove('is-zoomed', 'is-dragging');
  if (smoother !== null) {
    smoother.paused(false);
  } else {
    document.body.style.overflow = '';
  }
  updatePaging();
  startAuto();
});

showGroup(galleryTabs[0].dataset.group);
startAuto();

const storyScreen = document.querySelector('#story');
const storyArt = storyScreen.querySelector('.story-art');
const storyPhoto = storyScreen.querySelector('.story-photo');
const storyDim = storyScreen.querySelector('.story-dim');
const storyVeil = storyScreen.querySelector('.story-veil');
const storyRead = storyScreen.querySelector('.story-read');
const storyBar = storyScreen.querySelector('.story-bar');
const storyWhere = storyScreen.querySelector('.story-bar-where');
const storyRail = storyScreen.querySelector('.story-rail');
const railLabel = storyScreen.querySelector('.story-rail-label');
const railBox = storyScreen.querySelector('.story-rail-box');
const railList = storyScreen.querySelector('.story-rail-list');
const pageHeader = document.querySelector('header');

const storyParts = {
  reports: { label: 'Reports', word: 'Record', chapters: [] },
  stories: { label: 'Stories', word: 'Story', chapters: [] }
};
const storyLangBox = storyScreen.querySelector('.story-lang');
const langButtons = storyScreen.querySelectorAll('.lang-button');
const storyLangs = { en: [], vi: [] };
let storyLang = localStorage.getItem('story-lang') === 'vi' ? 'vi' : 'en';
let storyPart = 'profile';
let storyChapter = 0;
let storyProgress = 0;
let storyContext = null;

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

function buildStory(text, index, total) {
  const blocks = splitBlocks(text);
  const article = document.createElement('article');
  article.className = 'story-chapter';
  const head = document.createElement('div');
  head.className = 'story-chapter-head story-reveal';
  const num = document.createElement('p');
  num.className = 'story-num';
  num.textContent = twoDigits(index + 1);
  const title = document.createElement('h3');
  title.className = 'story-title';
  title.textContent = blocks[0];
  const count = document.createElement('p');
  count.className = 'story-count';
  count.textContent = `Story ${twoDigits(index + 1)} / ${twoDigits(total)}`;
  head.append(num, title, count);
  let first = 1;
  if (blocks.length > 1 && blocks[1].startsWith('>')) {
    head.append(buildBlock(blocks[1]));
    first = 2;
  }
  article.append(head);
  for (let i = first; i < blocks.length; i++) {
    const element = buildBlock(blocks[i]);
    element.classList.add('story-reveal');
    article.append(element);
  }
  return { element: article, title: blocks[0] };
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
  return { element: article, title: `Record ${segment}` };
}

function buildEnd() {
  const end = document.createElement('div');
  end.className = 'story-end story-reveal';
  end.setAttribute('aria-hidden', 'true');
  end.append(document.createElement('span'));
  return end;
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

function fillToc(part) {
  const list = storyScreen.querySelector(`.story-toc[data-part="${part}"]`);
  const chapters = storyParts[part].chapters;
  list.textContent = '';
  for (let i = 0; i < chapters.length; i++) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'story-toc-item';
    const num = document.createElement('span');
    num.className = 'toc-num';
    num.textContent = twoDigits(i + 1);
    const title = document.createElement('span');
    title.className = 'toc-title';
    title.textContent = chapters[i].title;
    button.append(num, title);
    button.addEventListener('click', () => {
      goToChapter(i);
    });
    item.append(button);
    list.append(item);
  }
}

function linkStories(chapters) {
  for (let i = 0; i < chapters.length; i++) {
    chapters[i].element.append(buildEnd());
    if (i === chapters.length - 1) {
      chapters[i].element.append(buildNext('End of stories', 'Back to profile', closeStory));
    } else {
      chapters[i].element.append(buildNext(`Next story · ${twoDigits(i + 2)}`, chapters[i + 1].title, () => {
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

async function loadStory() {
  const response = await fetch('story.json');
  const files = await response.json();
  for (const part of ['reports', 'stories']) {
    const box = storyScreen.querySelector(`.story-text[data-part="${part}"]`);
    const texts = [];
    const textsVi = [];
    for (const file of files[part]) {
      const text = await readText(file);
      if (text === null) {
        console.warn(`Story file not found: ${file}`);
        continue;
      }
      texts.push(text);
      if (part === 'stories') {
        const textVi = await readText(file.replace('story/', 'story/vi/'));
        textsVi.push(textVi === null ? text : textVi);
      }
    }
    if (part === 'reports') {
      const chapters = storyParts.reports.chapters;
      for (let i = 0; i < texts.length; i++) {
        chapters.push(buildRecord(texts[i], i));
        box.append(chapters[i].element);
      }
      box.append(buildNext('Next part', 'Stories', () => {
        openStoryPart('stories', true);
      }));
    } else {
      for (let i = 0; i < texts.length; i++) {
        storyLangs.en.push(buildStory(texts[i], i, texts.length));
        storyLangs.vi.push(buildStory(textsVi[i], i, texts.length));
      }
      linkStories(storyLangs.en);
      linkStories(storyLangs.vi);
      storyParts.stories.chapters = storyLangs[storyLang];
      for (const chapter of storyParts.stories.chapters) {
        box.append(chapter.element);
      }
    }
    fillToc(part);
  }
  showLang();
}

loadStory();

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
  showWhere();
}

function fillRail(part) {
  railLabel.textContent = storyParts[part].label;
  railList.textContent = '';
  const chapters = storyParts[part].chapters;
  for (let i = 0; i < chapters.length; i++) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'rail-item';
    const num = document.createElement('span');
    num.className = 'rail-num';
    num.textContent = twoDigits(i + 1);
    const title = document.createElement('span');
    title.textContent = chapters[i].title;
    button.append(num, title);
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

function scrollStoryTo(target, offset, smooth = true) {
  if (smoother === null) {
    window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY - offset);
    return;
  }
  const last = storyScreen.offsetTop + storyScreen.offsetHeight - window.innerHeight;
  smoother.scrollTo(Math.min(smoother.offset(target, `top ${offset}px`), last), smooth);
}

function goToChapter(index) {
  scrollStoryTo(storyParts[storyPart].chapters[index].element, readTop());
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
  const railTop = () => readTop() + 16;

  storyContext = gsap.context(() => {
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
      end: () => `bottom ${barTop() + storyBar.offsetHeight}px`,
      pin: true,
      pinSpacing: false,
      toggleClass: 'is-pinned'
    });

    if (narrowScreen.matches === false) {
      ScrollTrigger.create({
        trigger: storyScreen,
        start: 'top top',
        end: 'bottom bottom',
        pin: storyArt,
        pinSpacing: false
      });
      ScrollTrigger.create({
        trigger: storyRail,
        start: () => `top ${railTop()}px`,
        endTrigger: text,
        end: () => `bottom ${railTop() + storyRail.offsetHeight}px`,
        pin: true,
        pinSpacing: false
      });
    }

    gsap.timeline({
      scrollTrigger: {
        trigger: storyRead,
        start: 'top bottom',
        end: 'top 20%',
        scrub: true
      }
    })
      .fromTo(storyDim, { opacity: 0 }, { opacity: 0.2, ease: 'none' }, 0)
      .fromTo(storyVeil, { opacity: 0 }, { opacity: 1, ease: 'none' }, 0)
      .fromTo(storyPhoto, { xPercent: 0, yPercent: 0 }, { xPercent: -10, yPercent: -6, ease: 'none' }, 0);

    gsap.timeline({
      scrollTrigger: {
        trigger: text,
        start: () => `top ${railTop()}px`,
        end: 'bottom bottom',
        scrub: reduceMotion ? true : 0.4,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const percent = Math.round(self.progress * 100);
          if (percent !== storyProgress) {
            storyProgress = percent;
            showWhere();
          }
        }
      }
    })
      .fromTo('.rail-fill', { scaleY: 0 }, { scaleY: 1, ease: 'none' }, 0)
      .fromTo('.rail-tip', { y: 0 }, { y: () => railBox.offsetHeight - 11, ease: 'none' }, 0);

    for (let i = 0; i < chapters.length; i++) {
      ScrollTrigger.create({
        trigger: chapters[i].element,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (self) => {
          if (self.isActive) {
            setChapter(i);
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
      gsap.set(units, { autoAlpha: 0, y: 14 });
      ScrollTrigger.batch(units, {
        start: 'top 88%',
        once: true,
        onEnter: (entered) => {
          for (const unit of entered) {
            unit.classList.add('is-seen');
          }
          gsap.to(entered, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out', stagger: 0.08, overwrite: true });
        }
      });
    }
  }, storyScreen);
  ScrollTrigger.refresh();
}

function openStoryPart(part, jump) {
  if (part === 'profile') {
    closeStory();
    return;
  }
  if (storyParts[part].chapters.length === 0) {
    return;
  }
  if (part !== storyPart) {
    const wasOpen = storyPart !== 'profile';
    storyPart = part;
    setStoryTab(part);
    storyLangBox.hidden = part !== 'stories';
    for (const box of storyScreen.querySelectorAll('.story-text')) {
      box.hidden = box.dataset.part !== part;
    }
    fillRail(part);
    storyRead.hidden = false;
    storyScreen.classList.add('is-open');
    updatePaging();
    if (wasOpen && smoother !== null) {
      smoother.scrollTo(storyRead, false, `top ${barTop()}px`);
    }
    setupStoryReading();
  }
  if (jump) {
    scrollStoryTo(storyRead, barTop());
  }
}

function resetStory() {
  clearStoryReading();
  storyPart = 'profile';
  setStoryTab('profile');
  storyRead.hidden = true;
  storyScreen.classList.remove('is-open');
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
  gsap.to(smoother, {
    scrollTop: storyScreen.offsetTop,
    duration: 0.8,
    ease: 'power2.inOut',
    overwrite: true,
    onComplete: resetStory
  });
}

function leaveStory(step) {
  if (screenTimeline !== null || screensFit() === false) {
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

const bsSpace = document.querySelector('.bs-space');
const orbitTime = 90;
const spaceRings = [
  { radius: 2.7, width: 0.62, turn: 1 / 0.55, phase: 0.9, stony: 0.5, shine: 0.3, dust: 1700, rocks: 90 },
  { radius: 4.7, width: 0.8, turn: 1 / 0.78, phase: 2.2, stony: 0.3, shine: 0.24, dust: 1900, rocks: 110 },
  { radius: 6.7, width: 0.95, turn: 1, phase: 0.2, stony: 0.15, shine: 0.2, dust: 2100, rocks: 130 }
];
const rockColors = { dark: [66, 64, 61], stony: [146, 124, 100] };
const planetKinds = {
  'Shorekeeper': 'shorekeeper',
  'Rover': 'rover',
  'Consultant': 'consultant',
  'Bloom Bearer': 'bloom',
  'Blake Bloom': 'blake',
  'Tethys System': 'tethys',
  'Anchor': 'anchor',
  'Modulation Device': 'modulation',
  'Black Shores Archipelago': 'archipelago',
  "Tethys' Deep": 'deep'
};
const emblemShapes = [
  [[163, 225, 159, 225, 56, 339, 56, 343, 109, 347, 127, 345], [145, 249, 147, 254, 123, 333, 119, 337, 72, 335, 70, 329]],
  [[-214, 189, -228, 201, -228, 207, -186, 286, -186, 247, -194, 219, -210, 191]],
  [[-342, 73, -443, 314, -263, 276, -269, 254, -277, 254, -376, 276, -388, 276, -395, 280, -415, 280, -372, 160, -340, 83]],
  [[66, 67, 31, 65, 17, 61, 11, 63, -169, 225, -177, 239, -177, 298]],
  [[334, 148, 244, 28, 234, 20, 309, 134, 305, 138, 293, 138, 137, 170, 129, 174, 78, 181, 52, 207, 52, 211, 133, 191, 145, 191, 208, 176, 332, 152]],
  [[-435, -79, -451, -75, -500, -49, -472, 75, -468, 69], [-447, -71, -445, -65, -466, 22, -468, 41, -474, 43, -494, -37, -494, -49]],
  [[319, -150, 313, -150, 190, -32, 246, 79, 242, 83, 106, 69, 82, 71, -177, 321, -177, 414, 117, 107, 100, 95, 100, 89, 269, 101, 220, 6, 220, 0, 342, -128]],
  [[-421, -176, -397, -110, -186, 408, -186, 320, -238, 213, -244, 213, -250, 221, -253, 219, -255, 176, -360, -41, -358, -47, -350, -37, -259, 146, -255, 146, -257, 108]],
  [[500, -280, 348, -249, 356, -247, 362, -250, 376, -250, 384, -254, 397, -254, 405, -258, 419, -258, 470, -270, 478, -268, 344, -146, 352, -140, 360, -144]],
  [[-350, -268, -346, -256, -334, -249, -319, -250, -309, -258, -269, -256, -299, -268, -307, -276, -309, -284, -322, -292, -338, -288, -346, -280]],
  [[269, -325, 194, -302, 190, -296, 194, -294, 236, -310, 240, -306, 182, -187, 182, -181, 194, -176, 210, -176, 246, -168, 265, -176, 273, -174, 167, -77, 182, -45, 186, -45, 305, -162, 283, -179, 200, -189, 196, -193, 210, -199]],
  [[-366, -355, -368, -339, -362, -329, -354, -325, -342, -325, -334, -329, -299, -312, -322, -335, -324, -355, -336, -367, -352, -367]],
  [[-281, -371, -291, -361, -295, -351, -291, -339, -279, -331, -265, -331, -238, -304, -253, -335, -250, -359, -259, -371]],
  [[-198, -410, -188, -393, -182, -393, -169, -400, -171, -406, -186, -406]],
  [[226, -377, 48, -335, 29, -327, 9, -316, -17, -290, -27, -274, -29, -282, -25, -288, -23, -314, -25, -325, -33, -339, -125, -414, -129, -410, -141, -375, -147, -367, -177, -369, -129, -349, -123, -349, -119, -355, -102, -310, -92, -308, -68, -314, -64, -312, -68, -306, -100, -288, -88, -241, -90, -239, -123, -276, -151, -268, -155, -270, -123, -302, -123, -341, -161, -325, -180, -274, -180, -243, -175, -229, -159, -213, -161, -211, -190, -223, -226, -217, -271, -189, -267, -181, -269, -178, -291, -178, -364, -132, -362, -128, -261, -65, -224, -65, -196, -79, -192, -77, -222, -43, -236, -10, -244, 178, -90, 41, -70, 4, -66, -16, -68, -36, -64, -41, -58, -24, -46, -4, -31, 10, -3, 22, 200, 41, 117, -136, 102, -152, 84, -162, 70, -166, 48, -166, 40, -170, 68, -176, 86, -183, 109, -199, 125, -215], [-119, -69, -117, -63, -143, -20, -111, 10, -113, 12, -149, 4, -157, 6, -192, 75, -196, 77, -198, 69, -194, 65, -175, -2, -200, -22, -163, -28], [72, -126, 74, -122, 56, -95, 56, -85, 111, -24, 107, -22, 36, -63, 29, -61, -5, -30, -7, -36, 13, -77, -23, -110, -17, -112, 17, -105, 35, -105], [-50, -152, -46, -148, -46, -136, -56, -126, -68, -126, -74, -134, -70, -146, -58, -154], [-218, -195, -216, -168, -212, -164, -175, -152, -167, -146, -173, -142, -218, -142, -226, -130, -234, -107, -240, -101, -246, -140, -250, -146, -281, -142, -297, -144, -240, -166, -224, -191], [125, -320, 66, -272, 66, -260, 78, -231, 76, -225, 42, -249, 36, -249, 7, -215, 3, -217, 27, -268, 19, -294, 21, -300, 52, -286, 121, -321]]
];
const planetSize = { width: 384, height: 192 };
const planetPixels = {};
let THREE = null;
let space = null;

function waveNoise() {
  const waves = [];
  for (let i = 0; i < 7; i++) {
    waves.push({ size: 3 + Math.random() * 60, shift: Math.random() * Math.PI * 2, weight: 0.3 + Math.random() * 0.7 });
  }
  return (r) => {
    let sum = 0;
    let total = 0;
    for (const wave of waves) {
      sum += wave.weight * Math.sin(r * wave.size + wave.shift);
      total += wave.weight;
    }
    return 0.5 + 0.5 * sum / total;
  };
}

function bellRandom() {
  let u = 0;
  let v = 0;
  while (u === 0) {
    u = Math.random();
  }
  while (v === 0) {
    v = Math.random();
  }
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function hashCell(x, y, z, seed) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683) ^ Math.imul(seed, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

function valueNoise(x, y, z, seed) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const z0 = Math.floor(z);
  let u = x - x0;
  let v = y - y0;
  let w = z - z0;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  w = w * w * (3 - 2 * w);
  const a = hashCell(x0, y0, z0, seed);
  const b = hashCell(x0 + 1, y0, z0, seed);
  const c = hashCell(x0, y0 + 1, z0, seed);
  const d = hashCell(x0 + 1, y0 + 1, z0, seed);
  const e = hashCell(x0, y0, z0 + 1, seed);
  const f = hashCell(x0 + 1, y0, z0 + 1, seed);
  const g = hashCell(x0, y0 + 1, z0 + 1, seed);
  const h = hashCell(x0 + 1, y0 + 1, z0 + 1, seed);
  const ab = a + (b - a) * u;
  const cd = c + (d - c) * u;
  const ef = e + (f - e) * u;
  const gh = g + (h - g) * u;
  const bottom = ab + (cd - ab) * v;
  const top = ef + (gh - ef) * v;
  return bottom + (top - bottom) * w;
}

function layeredNoise(x, y, z, seed, octaves = 5) {
  let amount = 0.5;
  let scale = 1;
  let sum = 0;
  let total = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amount * valueNoise(x * scale, y * scale, z * scale, seed + i * 17);
    total += amount;
    amount *= 0.5;
    scale *= 2.03;
  }
  return sum / total;
}

function smoothStep(from, to, value) {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

function mixColor(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function hexColor(value) {
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function thinLine(value, width) {
  return 1 - smoothStep(0, width, Math.abs(value - 0.5));
}

const planetStyles = {
  shorekeeper: {
    radius: 0.52, tilt: 0.3, spin: 0.25, roughness: 0.5, lights: true, seed: 3,
    paint(x, y, z, lat, lon, out) {
      const depth = layeredNoise(x * 2.5, y * 2.5, z * 2.5, 3);
      let color = mixColor(hexColor(0x4f8fc8), hexColor(0x9fcff0), smoothStep(0.28, 0.72, depth));
      const warp = layeredNoise(x * 1.4, y * 1.4, z * 1.4, 6, 3);
      const cloud = layeredNoise(x * 1.5 + warp * 1.4, y * 6 + warp * 2.6, z * 1.5 + warp * 1.4, 10, 4);
      color = mixColor(color, hexColor(0xf5f9fd), smoothStep(0.58, 0.72, cloud) * 0.92);
      color = mixColor(color, hexColor(0xf2f7fc), smoothStep(0.88, 0.95, Math.abs(y)));
      out.color = color;
      if (cloud < 0.56 && hashCell(Math.floor(lon * 420), Math.floor(lat * 420), 3, 3) > 0.9965) {
        out.light = [190, 220, 255];
      }
    }
  },
  rover: {
    radius: 0.5, tilt: 0.4, spin: 0.35, roughness: 0.55, bump: true, seed: 5,
    paint(x, y, z, lat, lon, out) {
      const warp = layeredNoise(x * 2, y * 2, z * 2, 5, 4);
      const marble = layeredNoise(x * 1.6 + warp * 2.2, y * 1.6 + warp * 2.2, z * 1.6 + warp * 2.2, 7);
      let color = mixColor(hexColor(0x0f1014), hexColor(0x24252b), smoothStep(0.3, 0.7, layeredNoise(x * 4, y * 4, z * 4, 10, 4)));
      const veins = Math.max(thinLine(marble, 0.03), thinLine(marble + 0.18, 0.02) * 0.8, thinLine(marble - 0.2, 0.016) * 0.6);
      color = mixColor(color, hexColor(0xe2e3e8), veins * 0.95);
      const gold = layeredNoise(x * 2.2 - warp, y * 2.2 + warp, z * 2.2 - warp, 14, 4);
      color = mixColor(color, hexColor(0xd4b06a), thinLine(gold, 0.018));
      const center = [Math.cos(0.6) * Math.cos(1), Math.sin(0.6), Math.cos(0.6) * Math.sin(1)];
      const distance = Math.acos(Math.max(-1, Math.min(1, x * center[0] + y * center[1] + z * center[2])));
      const ripple = 0.5 + 0.5 * Math.cos(distance * 30);
      const reach = 1 - smoothStep(0.05, 0.75, distance);
      out.color = color;
      out.height = 0.5 + (ripple - 0.5) * reach * 0.5 + (marble - 0.5) * 0.35;
    }
  },
  consultant: {
    radius: 0.46, tilt: 0.35, spin: 0.5, roughness: 0.85, seed: 7,
    paint(x, y, z, lat, lon, out) {
      const land = layeredNoise(x * 1.8, y * 1.8, z * 1.8, 7, 6);
      let color = hexColor(0x1a2430);
      if (land > 0.5) {
        const palette = [0x8e7148, 0x5a6640, 0x6c6760, 0x86553a];
        const pick = layeredNoise(x * 1.1, y * 1.1, z * 1.1, 18, 2);
        color = hexColor(palette[Math.min(3, Math.floor(pick * 4))]);
        color = mixColor(color, color.map((value) => value * 0.75), layeredNoise(x * 7, y * 7, z * 7, 11, 3));
        color = mixColor(hexColor(0x3a4650), color, smoothStep(0.5, 0.53, land));
      }
      const cloud = layeredNoise(x * 3, y * 7, z * 3, 13, 4);
      out.color = mixColor(color, hexColor(0xe6e9ec), smoothStep(0.66, 0.8, cloud) * 0.7);
    }
  },
  bloom: {
    radius: 0.46, tilt: 0.2, spin: 0.45, roughness: 0.8, seed: 9,
    paint(x, y, z, lat, lon, out) {
      const land = layeredNoise(x * 1.7, y * 1.7, z * 1.7, 9, 6);
      let color = hexColor(0x1f5c66);
      if (land > 0.47) {
        color = mixColor(hexColor(0x3f6e3c), hexColor(0x7a9a52), layeredNoise(x * 5, y * 5, z * 5, 11, 4));
        const blossom = layeredNoise(x * 14, y * 14, z * 14, 17, 3);
        color = mixColor(color, hexColor(0xf1dbe2), smoothStep(0.62, 0.7, blossom) * 0.9);
        color = mixColor(hexColor(0xd9cfa8), color, smoothStep(0.47, 0.5, land));
      }
      const cloud = layeredNoise(x * 2.6, y * 6, z * 2.6, 15, 4);
      out.color = mixColor(color, hexColor(0xf4f6f8), smoothStep(0.64, 0.78, cloud) * 0.75);
    }
  },
  blake: {
    radius: 0.44, tilt: 0.45, spin: 0.8, roughness: 0.8, ring: 'blake', seed: 11,
    paint(x, y, z, lat, lon, out) {
      const turbulence = layeredNoise(x * 3, y * 9, z * 3, 11);
      const band = 0.5 + 0.5 * Math.sin((lat + (turbulence - 0.5) * 0.1) * 18 + Math.sin(lat * 5) * 1.5);
      const color = mixColor(hexColor(0x1a1626), hexColor(0x4a3f63), smoothStep(0.2, 0.85, band));
      out.color = mixColor(color, hexColor(0x8c84a8), smoothStep(0.8, 0.95, band) * 0.4);
    }
  },
  tethys: {
    radius: 0.5, tilt: 0.25, spin: 0.3, roughness: 0.7, lights: true, seed: 13,
    paint(x, y, z, lat, lon, out) {
      const height = layeredNoise(x * 1.6, y * 1.6, z * 1.6, 13, 6);
      const step = (height * 14) % 1;
      const contour = 1 - smoothStep(0, 0.07, Math.min(step, 1 - step));
      out.color = mixColor(mixColor(hexColor(0x0a1222), hexColor(0x1c2a44), height), hexColor(0x8fd3ff), contour * 0.55);
      out.light = [contour * 70, contour * 150, contour * 200];
      if (hashCell(Math.floor(lon * 140), Math.floor(lat * 140), 5, 13) > 0.988) {
        out.light = [230, 240, 255];
      }
    }
  },
  anchor: {
    radius: 0.44, tilt: 0.1, spin: 0.4, roughness: 0.45, seed: 15,
    paint(x, y, z, lat, lon, out) {
      let color = mixColor(hexColor(0xc9ccd1), hexColor(0xe4e6e9), layeredNoise(x * 3, y * 3, z * 3, 15, 3));
      const stripe = (Math.abs(lat) / (Math.PI / 12)) % 1;
      color = mixColor(color, hexColor(0x8e939b), (1 - smoothStep(0, 0.06, Math.min(stripe, 1 - stripe))) * 0.8);
      out.color = mixColor(color, hexColor(0xf6f7f8), smoothStep(1.3, 1.38, Math.abs(lat)));
    }
  },
  modulation: {
    radius: 0.44, tilt: 0.4, spin: 0.9, roughness: 0.75, ring: 'wave', seed: 17,
    paint(x, y, z, lat, lon, out) {
      const wave = lat + 0.07 * Math.sin(lon * 6) + 0.04 * Math.sin(lon * 13 + 1);
      const band = 0.5 + 0.5 * Math.sin(wave * 24);
      const color = mixColor(hexColor(0x20252e), hexColor(0x4a5566), smoothStep(0.3, 0.7, band));
      out.color = mixColor(color, hexColor(0x8fb8c8), smoothStep(0.94, 1, band) * 0.5);
    }
  },
  archipelago: {
    radius: 0.48, tilt: 0.3, spin: 0.4, roughness: 0.55, seed: 19,
    paint(x, y, z, lat, lon, out) {
      const land = layeredNoise(x * 2.4, y * 2.4, z * 2.4, 19, 6);
      let color = mixColor(hexColor(0x0b1c2e), hexColor(0x17324c), layeredNoise(x * 5, y * 5, z * 5, 20, 3));
      if (land > 0.56) {
        color = mixColor(hexColor(0x18181b), hexColor(0x2a2a2e), layeredNoise(x * 9, y * 9, z * 9, 21, 3));
      }
      color = mixColor(color, hexColor(0xe9eff3), (1 - smoothStep(0, 0.012, Math.abs(land - 0.56))) * 0.95);
      const mist = layeredNoise(x * 2, y * 5, z * 2, 25, 4);
      out.color = mixColor(color, hexColor(0xc9d3dc), smoothStep(0.6, 0.8, mist) * 0.55);
    }
  },
  deep: {
    radius: 0.44, tilt: 0.35, spin: 0.6, roughness: 0.7, bump: true, ring: 'data', seed: 23,
    paint(x, y, z, lat, lon, out) {
      const crust = layeredNoise(x * 2, y * 2, z * 2, 23);
      const warp = layeredNoise(x * 2, y * 2, z * 2, 27, 3);
      const crack = thinLine(layeredNoise(x * 3 + warp * 2, y * 3 + warp * 2, z * 3 + warp * 2, 31), 0.03);
      out.color = mixColor(mixColor(hexColor(0xc4d4e2), hexColor(0xe6eef5), crust), hexColor(0x132a46), crack);
      out.height = 0.6 - crack * 0.5 + (crust - 0.5) * 0.2;
    }
  },
  plain: {
    radius: 0.44, tilt: 0.2, spin: 0.4, roughness: 0.9, seed: 29,
    paint(x, y, z, lat, lon, out) {
      out.color = mixColor(hexColor(0x55585e), hexColor(0x9a9ca1), layeredNoise(x * 3, y * 3, z * 3, 29));
    }
  }
};

function paintTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function paintRows(kind, count) {
  const style = planetStyles[kind];
  const width = planetSize.width;
  const height = planetSize.height;
  if (planetPixels[kind] === undefined) {
    planetPixels[kind] = {
      row: 0,
      color: new ImageData(width, height),
      bump: style.bump ? new ImageData(width, height) : null,
      light: style.lights ? new ImageData(width, height) : null
    };
  }
  const state = planetPixels[kind];
  const last = Math.min(height, state.row + count);
  const out = {};
  for (; state.row < last; state.row++) {
    const lat = (0.5 - (state.row + 0.5) / height) * Math.PI;
    for (let column = 0; column < width; column++) {
      const lon = (column + 0.5) / width * Math.PI * 2;
      out.color = [0, 0, 0];
      out.height = 0.5;
      out.light = [0, 0, 0];
      style.paint(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon), lat, lon, out);
      const k = (state.row * width + column) * 4;
      state.color.data[k] = out.color[0];
      state.color.data[k + 1] = out.color[1];
      state.color.data[k + 2] = out.color[2];
      state.color.data[k + 3] = 255;
      if (state.bump !== null) {
        state.bump.data.fill(out.height * 255, k, k + 3);
        state.bump.data[k + 3] = 255;
      }
      if (state.light !== null) {
        state.light.data[k] = out.light[0];
        state.light.data[k + 1] = out.light[1];
        state.light.data[k + 2] = out.light[2];
        state.light.data[k + 3] = 255;
      }
    }
  }
  return state.row >= height;
}

function whenIdle(callback) {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(callback);
  } else {
    setTimeout(() => {
      callback({ timeRemaining: () => 10 });
    }, 50);
  }
}

function warmPlanets(deadline) {
  const kinds = Object.keys(planetStyles);
  for (const kind of kinds) {
    let done = false;
    while (done === false && deadline.timeRemaining() > 2) {
      done = paintRows(kind, 4);
    }
    if (done === false) {
      whenIdle(warmPlanets);
      return;
    }
  }
}

function planetTexture(kind) {
  if (space.textures[kind] !== undefined) {
    return space.textures[kind];
  }
  paintRows(kind, planetSize.height);
  const state = planetPixels[kind];
  const toTexture = (image, color) => {
    const texture = paintTexture(planetSize.width, planetSize.height, (ctx) => {
      ctx.putImageData(image, 0, 0);
    });
    if (color === false) {
      texture.colorSpace = THREE.NoColorSpace;
    }
    texture.anisotropy = 4;
    return texture;
  };
  space.textures[kind] = {
    color: toTexture(state.color, true),
    bump: state.bump === null ? null : toTexture(state.bump, false),
    light: state.light === null ? null : toTexture(state.light, true)
  };
  return space.textures[kind];
}

function ringTexture(look) {
  const key = `ring-${look}`;
  if (space.textures[key] !== undefined) {
    return space.textures[key];
  }
  space.textures[key] = paintTexture(1024, 1024, (ctx) => {
    const scale = 512 / 2.3;
    for (let px = Math.floor(1.3 * scale); px < 512; px++) {
      const r = px / scale;
      const u = (r - 1.3) / 1;
      let color = [170, 206, 232];
      let alpha = (0.18 + 0.5 * (0.5 + 0.5 * Math.sin(r * 300) * Math.sin(r * 71))) * Math.pow(Math.sin(Math.PI * u), 0.6);
      if (look === 'blake') {
        const band = (u * 7) % 1;
        color = [226, 228, 236];
        alpha = (1 - smoothStep(0, 0.35, Math.abs(band - 0.5) * 2)) * 0.85 * (1 - smoothStep(0.92, 1, u));
      } else if (look === 'wave') {
        color = [150, 190, 206];
        alpha = (0.5 + 0.5 * Math.cos(u * u * 60)) * 0.75 * Math.pow(Math.sin(Math.PI * u), 0.4);
      }
      ctx.strokeStyle = `rgb(${color[0]} ${color[1]} ${color[2]} / ${alpha})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(512, 512, px, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
  space.textures[key].anisotropy = 8;
  return space.textures[key];
}

function buildDust() {
  const texture = paintTexture(1024, 1024, (ctx) => {
    const noises = spaceRings.map(() => waveNoise());
    const scale = 512 / 7.8;
    for (let px = 1; px < 512; px++) {
      const r = px / scale;
      let alpha = 0.025 * Math.exp(-Math.pow((r - 4.7) / 3.2, 2));
      for (let i = 0; i < spaceRings.length; i++) {
        const ring = spaceRings[i];
        const d = Math.abs(r - ring.radius) / (ring.width / 2);
        if (d < 1) {
          alpha += Math.pow(Math.cos(d * Math.PI / 2), 1.4) * (0.4 + 0.6 * noises[i](r)) * ring.shine;
        }
      }
      ctx.strokeStyle = `rgb(128 120 110 / ${Math.min(alpha, 1)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(512, 512, px, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
  texture.anisotropy = 8;
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(7.8, 160),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, side: THREE.DoubleSide })
  );
  disc.rotation.x = -Math.PI / 2;
  return disc;
}

function buildBelt(ring, dot) {
  const belt = new THREE.Group();
  const half = ring.width / 2;
  const dark = new THREE.Color(`rgb(${rockColors.dark.join(', ')})`);
  const stony = new THREE.Color(`rgb(${rockColors.stony.join(', ')})`);
  const pickRock = () => (Math.random() < ring.stony ? stony : dark);
  const spread = () => ring.radius + Math.max(-1, Math.min(1, bellRandom() * 0.42)) * half;

  const positions = new Float32Array(ring.dust * 3);
  const colors = new Float32Array(ring.dust * 3);
  for (let i = 0; i < ring.dust; i++) {
    const r = spread();
    const angle = Math.random() * Math.PI * 2;
    const base = pickRock();
    const light = 0.6 + Math.random() * 0.8;
    positions.set([r * Math.cos(angle), bellRandom() * 0.045, r * Math.sin(angle)], i * 3);
    colors.set([base.r * light, base.g * light, base.b * light], i * 3);
  }
  const dust = new THREE.BufferGeometry();
  dust.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  dust.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  belt.add(new THREE.Points(dust, new THREE.PointsMaterial({ size: 0.05, map: dot, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false })));

  const rocks = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, flatShading: true }),
    ring.rocks
  );
  const matrix = new THREE.Matrix4();
  const turn = new THREE.Quaternion();
  const spin = new THREE.Euler();
  const size = new THREE.Vector3();
  const spot = new THREE.Vector3();
  const tint = new THREE.Color();
  for (let i = 0; i < ring.rocks; i++) {
    const r = spread();
    const angle = Math.random() * Math.PI * 2;
    const s = 0.016 + Math.pow(Math.random(), 3) * 0.07;
    spot.set(r * Math.cos(angle), bellRandom() * 0.05, r * Math.sin(angle));
    spin.set(Math.random() * 6.3, Math.random() * 6.3, Math.random() * 6.3);
    turn.setFromEuler(spin);
    size.set(s, s * (0.6 + Math.random() * 0.6), s * (0.7 + Math.random() * 0.5));
    matrix.compose(spot, turn, size);
    rocks.setMatrixAt(i, matrix);
    tint.copy(pickRock()).multiplyScalar(0.7 + Math.random() * 0.5);
    rocks.setColorAt(i, tint);
  }
  belt.add(rocks);
  return belt;
}

function buildEmblem() {
  const toPoints = (list) => {
    const points = [];
    for (let i = 0; i < list.length; i += 2) {
      points.push(new THREE.Vector2(list[i] / 500, -list[i + 1] / 500));
    }
    return points;
  };
  const shapes = [];
  for (const [outline, ...holes] of emblemShapes) {
    const shape = new THREE.Shape(toPoints(outline));
    for (const hole of holes) {
      shape.holes.push(new THREE.Path(toPoints(hole)));
    }
    shapes.push(shape);
  }
  const geometry = new THREE.ExtrudeGeometry(shapes, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.018, bevelSegments: 2, curveSegments: 1 });
  geometry.center();
  const emblem = new THREE.Mesh(geometry, [
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, metalness: 0.05 }),
    new THREE.MeshStandardMaterial({ color: 0xc9ccd2, roughness: 0.6, metalness: 0.05 })
  ]);
  emblem.scale.setScalar(1.5);
  emblem.layers.set(1);
  return emblem;
}

function buildPlanet(entry, tape, orbit, phase) {
  const kind = planetKinds[entry.name] ?? 'plain';
  const style = planetStyles[kind];
  const maps = planetTexture(kind);
  const surface = new THREE.MeshStandardMaterial({ map: maps.color, roughness: style.roughness, metalness: 0 });
  if (maps.bump !== null) {
    surface.bumpMap = maps.bump;
    surface.bumpScale = 3;
  }
  if (maps.light !== null) {
    surface.emissiveMap = maps.light;
    surface.emissive = new THREE.Color(0xffffff);
    surface.emissiveIntensity = 0.7;
  }
  const group = new THREE.Group();
  const axis = new THREE.Group();
  axis.rotation.z = style.tilt;
  group.add(axis);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(style.radius, 64, 40), surface);
  axis.add(ball);

  let band = null;
  if (orbit === spaceRings.length - 1) {
    band = new THREE.MeshStandardMaterial({
      map: ringTexture(style.ring ?? 'data'),
      transparent: true,
      alphaTest: 0.15,
      side: THREE.DoubleSide,
      roughness: 1,
      metalness: 0,
      depthWrite: false
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(style.radius * 1.3, style.radius * 2.3, 192), band);
    ring.rotation.x = -Math.PI / 2;
    ring.castShadow = true;
    ring.receiveShadow = true;
    ball.castShadow = true;
    ball.receiveShadow = true;
    axis.add(ring);
  }

  const spark = maps.light === null ? null : new THREE.MeshBasicMaterial({ map: maps.light });

  return { group, ball, surface, band, spark, tape, orbit, phase, radius: style.radius, spin: style.spin, glow: maps.light === null ? 0 : 0.7, lift: 0, dim: 1 };
}

function buildSpace() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: bsSpace, antialias: true, alpha: true });
  } catch (error) {
    console.warn('WebGL is not available, Black Shores keeps the CSS tapes', error);
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.autoClear = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(29, 2, 0.1, 100);

  const shade = new THREE.AmbientLight(0xffffff, 0.05);
  const core = new THREE.PointLight(0xfff4e8, 3.4, 0, 0);
  core.castShadow = true;
  core.shadow.mapSize.set(1024, 1024);
  core.shadow.camera.near = 0.5;
  core.shadow.camera.far = 12;
  core.shadow.bias = -0.002;
  core.shadow.normalBias = 0.01;
  const emblemFill = new THREE.AmbientLight(0x8a9ac0, 0.7);
  emblemFill.layers.set(1);
  const emblemKey = new THREE.DirectionalLight(0xfff1d6, 1.6);
  emblemKey.position.set(5, 9, 10);
  emblemKey.layers.set(1);
  scene.add(shade, core, emblemFill, emblemKey);

  scene.add(buildDust());
  const dot = paintTexture(64, 64, (ctx) => {
    const fade = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    fade.addColorStop(0, 'rgb(255 255 255 / 1)');
    fade.addColorStop(0.45, 'rgb(255 255 255 / 0.5)');
    fade.addColorStop(1, 'rgb(255 255 255 / 0)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 64, 64);
  });
  const belts = [];
  for (const ring of spaceRings) {
    const belt = buildBelt(ring, dot);
    scene.add(belt);
    belts.push(belt);
  }
  const emblem = buildEmblem();
  scene.add(emblem);

  const built = {
    renderer,
    scene,
    camera,
    belts,
    emblem,
    planets: [],
    textures: {},
    target: new THREE.Vector3(0, -1.4, 0),
    view: new THREE.Vector3(0, 8.95, 19.5).normalize(),
    spot: new THREE.Vector3(),
    distance: 21.5,
    width: 0,
    height: 0,
    angle: 0,
    speed: 1,
    clock: 0,
    inView: true,
    ray: new THREE.Raycaster(),
    pointer: new THREE.Vector2(),
    aim: null,
    aimTape: null,
    glow: buildGlow()
  };
  built.ray.layers.enableAll();
  new ResizeObserver(() => {
    fitSpace();
    renderSpace(driftClock / 1000);
  }).observe(bsStage);
  new IntersectionObserver((items) => {
    built.inView = items[0].isIntersecting;
  }).observe(bsStage);
  return built;
}

function fitSpace() {
  const width = bsStage.clientWidth;
  const height = bsStage.clientHeight;
  if (space === null || width === 0 || height === 0) {
    return;
  }
  space.width = width;
  space.height = height;
  space.renderer.setSize(width, height, false);
  if (space.glow !== null) {
    const size = space.renderer.getDrawingBufferSize(space.glow.size);
    space.glow.base.setSize(size.x, size.y);
    space.glow.source.setSize(size.x, size.y);
    space.glow.bloom.setSize(size.x, size.y);
  }
  const camera = space.camera;
  camera.aspect = width / height;
  camera.clearViewOffset();
  const edges = [
    new THREE.Vector3(7.6, 0, 0),
    new THREE.Vector3(-7.6, 0, 0),
    new THREE.Vector3(0, 0, 7.8),
    new THREE.Vector3(0, 0, -7.6),
    new THREE.Vector3(0, 1.7, 0)
  ];
  const project = (distance) => {
    camera.position.copy(space.view).multiplyScalar(distance).add(space.target);
    camera.lookAt(space.target);
    camera.updateMatrixWorld();
    return edges.map((edge) => edge.clone().project(camera));
  };
  let shift = 0;
  for (let pass = 0; pass < 3; pass++) {
    let near = 6;
    let far = 60;
    for (let i = 0; i < 24; i++) {
      const distance = (near + far) / 2;
      const fits = project(distance).every((spot) => Math.abs(spot.x) <= 0.9 && Math.abs(spot.y) <= 0.88);
      if (fits) {
        far = distance;
      } else {
        near = distance;
      }
    }
    space.distance = far;
    const heights = project(far).map((spot) => spot.y);
    shift -= (Math.max(...heights) + Math.min(...heights)) / 2 * height / 2;
    camera.setViewOffset(width, height, 0, shift, width, height);
  }
}

function renderSpace(seconds) {
  if (space === null || space.width === 0 || !space.inView || !bsSection.classList.contains('has-space') || narrowScreen.matches) {
    return;
  }
  const delta = Math.min(Math.max(seconds - space.clock, 0), 0.05);
  space.clock = seconds;
  let ease = 0.12;
  if (reduceMotion) {
    ease = 1;
  }
  const target = hudTape === null ? 1 : 0;
  space.speed += (target - space.speed) * ease * 0.5;
  const step = reduceMotion ? 0 : delta * space.speed;
  space.angle += step * Math.PI * 2 / orbitTime;

  const camera = space.camera;
  camera.position.copy(space.view).multiplyScalar(space.distance).add(space.target);
  camera.position.x -= tilt.y * 0.35;
  camera.position.y -= tilt.x * 0.27;
  camera.lookAt(space.target);
  camera.updateMatrixWorld();

  if (!reduceMotion) {
    space.emblem.rotation.y = 0.55 * Math.sin(seconds * 0.32);
  }
  for (let i = 0; i < space.belts.length; i++) {
    space.belts[i].rotation.y = -space.angle * spaceRings[i].turn;
  }

  const lens = Math.tan(camera.fov * Math.PI / 360);
  for (const planet of space.planets) {
    const ring = spaceRings[planet.orbit];
    const angle = planet.phase + space.angle * ring.turn;
    const hovered = planet.tape === hudTape;
    planet.lift += ((hovered ? 1 : 0) - planet.lift) * ease;
    const dim = hudTape !== null && !hovered ? 0.5 : 1;
    planet.dim += (dim - planet.dim) * ease;
    const scale = 1 + 0.6 * planet.lift;

    planet.group.position.set(ring.radius * Math.cos(angle), 0, ring.radius * Math.sin(angle));
    planet.group.scale.setScalar(scale);
    planet.ball.rotation.y += step * planet.spin * 0.6;
    planet.surface.color.setScalar(planet.dim);
    planet.surface.emissiveIntensity = planet.glow * planet.dim;
    if (planet.band !== null) {
      planet.band.opacity = planet.dim;
    }

    const spot = space.spot.copy(planet.group.position).project(camera);
    const distance = camera.position.distanceTo(planet.group.position);
    const size = Math.max(planet.radius * scale / (distance * lens) * space.height, 44);
    planet.tape.style.setProperty('--planet-x', `${(spot.x * space.width / 2).toFixed(1)}px`);
    planet.tape.style.setProperty('--planet-y', `${(-spot.y * space.height / 2).toFixed(1)}px`);
    planet.tape.style.setProperty('--planet-size', `${size.toFixed(1)}px`);
  }

  space.renderer.setRenderTarget(space.glow === null ? null : space.glow.base);
  space.renderer.clear();
  camera.layers.set(1);
  space.renderer.render(space.scene, camera);
  space.renderer.shadowMap.needsUpdate = true;
  camera.layers.set(0);
  space.renderer.render(space.scene, camera);
  if (space.glow !== null) {
    renderGlow();
  }
}

function clearSpace() {
  bsSection.classList.remove('has-space');
  if (space === null) {
    return;
  }
  for (const planet of space.planets) {
    space.scene.remove(planet.group);
    planet.group.traverse((part) => {
      if (part.geometry) {
        part.geometry.dispose();
      }
      if (part.material) {
        part.material.dispose();
      }
    });
    if (planet.spark !== null) {
      planet.spark.dispose();
    }
  }
  space.planets = [];
  space.aimTape = null;
  bsStage.classList.remove('is-pointing');
}

function fillSpace(sector) {
  if (THREE === null || narrowScreen.matches) {
    return;
  }
  if (space === null) {
    space = buildSpace();
    if (space === null) {
      return;
    }
  }
  const tapes = bsWorld.querySelectorAll('.tape');
  const featured = [];
  const others = [];
  for (let i = 0; i < sector.entries.length; i++) {
    if (sector.entries[i].featured === true) {
      featured.push(i);
    } else {
      others.push(i);
    }
  }
  const half = Math.ceil(others.length / 2);
  const orbits = [featured, others.slice(0, half), others.slice(half)];
  for (let o = 0; o < orbits.length; o++) {
    for (let k = 0; k < orbits[o].length; k++) {
      const index = orbits[o][k];
      const phase = spaceRings[o].phase + k * Math.PI * 2 / orbits[o].length;
      const planet = buildPlanet(sector.entries[index], tapes[index], o, phase);
      space.scene.add(planet.group);
      space.planets.push(planet);
    }
  }
  space.angle = 0;
  space.speed = 1;
  space.clock = driftClock / 1000;
  bsSection.classList.add('has-space');
  fitSpace();
  renderSpace(driftClock / 1000);
}

function refreshWorld() {
  if (currentSector === -1 || readerTape !== null) {
    return;
  }
  hideHud();
  fillWorld(sectorData[currentSector]);
}

function buildGlow() {
  if (glowKit === null) {
    return null;
  }
  const base = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const source = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
  const blend = new glowKit.FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: {
      tBase: { value: base.texture },
      tGlow: { value: source.texture }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D tBase;
      uniform sampler2D tGlow;
      varying vec2 vUv;
      vec3 toScreen(vec3 color) {
        color = max(color, vec3(0.0));
        return mix(color * 12.92, 1.055 * pow(color, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), color));
      }
      void main() {
        vec4 base = texture2D(tBase, vUv);
        vec3 plain = base.a > 0.0001 ? base.rgb / base.a : vec3(0.0);
        vec3 color = toScreen(plain) * base.a + toScreen(texture2D(tGlow, vUv).rgb);
        gl_FragColor = vec4(color, base.a);
      }`
  }));
  return {
    base,
    source,
    blend,
    bloom: new glowKit.UnrealBloomPass(new THREE.Vector2(1, 1), 1.6, 0.6, 0),
    dark: new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide }),
    size: new THREE.Vector2()
  };
}

function renderGlow() {
  const glow = space.glow;
  const renderer = space.renderer;
  const swaps = [];
  space.scene.traverse((part) => {
    if (part.isMesh) {
      swaps.push([part, part.material]);
      part.material = glow.dark;
    }
  });
  for (const planet of space.planets) {
    if (planet.spark !== null) {
      planet.spark.color.setScalar(planet.surface.emissiveIntensity * 1.4);
      planet.ball.material = planet.spark;
    }
  }
  space.camera.layers.enableAll();
  renderer.setRenderTarget(glow.source);
  renderer.setClearColor(0x000000, 1);
  renderer.clear();
  renderer.render(space.scene, space.camera);
  renderer.setClearColor(0x000000, 0);
  space.camera.layers.set(0);
  for (const [part, material] of swaps) {
    part.material = material;
  }
  glow.bloom.render(renderer, null, glow.source, 0, false);
  renderer.setRenderTarget(null);
  renderer.clear();
  glow.blend.render(renderer);
}

function pickPlanet(point) {
  const box = bsSpace.getBoundingClientRect();
  space.pointer.set((point.x - box.left) / box.width * 2 - 1, -(point.y - box.top) / box.height * 2 + 1);
  space.ray.setFromCamera(space.pointer, space.camera);
  const targets = [space.emblem];
  for (const planet of space.planets) {
    targets.push(planet.group);
  }
  const hits = space.ray.intersectObjects(targets, true);
  if (hits.length === 0) {
    return null;
  }
  let part = hits[0].object;
  while (part.parent !== space.scene) {
    part = part.parent;
  }
  return space.planets.find((planet) => planet.group === part) ?? null;
}

function aimSpace() {
  if (space === null || space.aim === null || readerTape !== null || bsHud.classList.contains('is-expanding') || !bsSection.classList.contains('has-space') || narrowScreen.matches) {
    return;
  }
  const planet = pickPlanet(space.aim);
  const tape = planet === null ? null : planet.tape;
  bsStage.classList.toggle('is-pointing', tape !== null);
  if (tape === space.aimTape) {
    return;
  }
  if (space.aimTape !== null) {
    space.aimTape.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
  }
  space.aimTape = tape;
  if (tape !== null) {
    tape.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
  }
}

bsStage.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse' || space === null) {
    return;
  }
  space.aim = { x: event.clientX, y: event.clientY };
  aimSpace();
});

bsStage.addEventListener('pointerleave', () => {
  if (space === null) {
    return;
  }
  space.aim = null;
  bsStage.classList.remove('is-pointing');
  if (space.aimTape !== null) {
    const tape = space.aimTape;
    space.aimTape = null;
    tape.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
  }
});

bsStage.addEventListener('click', (event) => {
  if (space === null || readerTape !== null || !bsSection.classList.contains('has-space') || narrowScreen.matches || event.target.closest('.tape, .bs-reader') !== null) {
    return;
  }
  const planet = pickPlanet({ x: event.clientX, y: event.clientY });
  if (planet !== null) {
    space.aimTape = null;
    bsStage.classList.remove('is-pointing');
    planet.tape.click();
  }
});

let threeLoading = null;
let glowKit = null;

function loadGlow() {
  const addons = 'https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/postprocessing/';
  return Promise.all([import(addons + 'UnrealBloomPass.js'), import(addons + 'Pass.js')])
    .then(([bloom, pass]) => {
      glowKit = { UnrealBloomPass: bloom.UnrealBloomPass, FullScreenQuad: pass.FullScreenQuad };
    })
    .catch((error) => {
      console.warn('Bloom did not load, Black Shores shows the planets without glow', error);
    });
}

function loadThree() {
  if (threeLoading !== null) {
    return;
  }
  threeLoading = import('https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js')
    .then((module) => {
      THREE = module;
      return loadGlow();
    })
    .then(() => {
      refreshWorld();
    })
    .catch((error) => {
      console.warn('three.js did not load, Black Shores keeps the CSS tapes', error);
    });
}

narrowScreen.addEventListener('change', () => {
  refreshWorld();
  if (narrowScreen.matches === false) {
    loadThree();
  }
});

window.addEventListener('load', () => {
  if (narrowScreen.matches === false) {
    whenIdle(warmPlanets);
    loadThree();
  }
});

const homeArt = document.querySelector('.home-art');
const homeIntro = gsap.timeline({
  paused: true,
  defaults: {duration: 0.7, ease: 'power2.out'}
});

const homeArtIn = reduceMotion
  ? gsap.from(homeArt, { autoAlpha: 0, duration: 0.15, paused: true })
  : gsap.from(homeArt, { autoAlpha: 0, scale: 1.08, duration: 1.6, ease: 'power2.out', paused: true });

if (reduceMotion) {
  homeIntro.from('.home-caption >*, .scroll-cue', { autoAlpha: 0, duration: 0.15}) ;
} else {
  homeIntro
    .from('.home-caption .tagline', { autoAlpha: 0, x: 24, filter: 'blur(12px)' }, 0)
    .from('.home-caption h1', { autoAlpha: 0, x: -24, filter: 'blur(12px)', letterSpacing: '0.3rem' }, '<0.08')
    .from('.home-line', { autoAlpha: 0, x: 24, filter: 'blur(12px)' }, '<0.08')
    .from('.scroll-cue', { autoAlpha: 0, x: 24, filter: 'blur(12px)' }, '<0.16');
}
 
homeIntro.play();
homeArt.decode().finally(() => {
  homeArtIn.play();
});

gsap.registerPlugin(MotionPathPlugin, ScrollTrigger, SplitText, ScrollSmoother);
 
if (reduceMotion === false) {
  smoother = ScrollSmoother.create({
    smooth: 1,
    onUpdate: () => {
      if (screenTimeline !== null) {
        return;
      }
      updateCurrentLink();
      if (document.querySelector('.screen.is-open') !== null) {
        updatePaging();
      }
      clearTimeout(scrollTimer);
      if (pager !== null && pager.isEnabled && Math.abs(smoother.scrollTop() - screenTop) < 24) {
        smoothContent.classList.remove('is-scrolling');
        return;
      }
      smoothContent.classList.add('is-scrolling');
      scrollTimer = setTimeout(() => {
        smoothContent.classList.remove('is-scrolling');
      }, 150);
    }
  });
  smoothContent.style.willChange = 'transform';
  window.addEventListener('load', () => {
    setTimeout(warmTransition, 2000);
  });
  pager = ScrollTrigger.observe({
    type: 'wheel',
    tolerance: 10,
    preventDefault: true,
    onDown: () => wheelPage(1),
    onUp: () => wheelPage(-1),
    onStop: settlePage,
    onStopDelay: 0.2
  });
  new ResizeObserver(updatePaging).observe(document.querySelector('#smooth-content'));
  const startScreen = document.getElementById(location.hash.slice(1));
  if (startScreen !== null) {
    smoother.scrollTo(startScreen, false);
  }

}

const menuToggle = document.querySelector('.menu-toggle');
const menuLabel = menuToggle.querySelector('.menu-label');
const pageWrapper = document.querySelector('#smooth-wrapper');
const phoneScreen = window.matchMedia('(max-width: 600px)');

function setMenu(open) {
  if (pageHeader.classList.contains('menu-open') === open) {
    return;
  }
  pageHeader.classList.toggle('menu-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuLabel.textContent = open ? 'Close' : 'Menu';
  pageWrapper.inert = open;
  if (smoother !== null) {
    smoother.paused(open);
  } else {
    document.body.style.overflow = open ? 'hidden' : '';
  }
}

menuToggle.addEventListener('click', () => {
  setMenu(menuToggle.getAttribute('aria-expanded') === 'false');
});

pageHeader.addEventListener('click', (event) => {
  if (event.target.closest('a') !== null) {
    setMenu(false);
  }
}, true);

pageHeader.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && pageHeader.classList.contains('menu-open')) {
    event.stopPropagation();
    setMenu(false);
    menuToggle.focus();
  }
});

phoneScreen.addEventListener('change', () => {
  setMenu(false);
});

const endQuote = document.querySelector('.end-quote p');
const quoteLines = [...endQuote.childNodes]
  .filter((node) => node.nodeType === Node.TEXT_NODE)
  .map((node) => node.textContent.replace(/\s+/g, ' ').trim())
  .filter((line) => line !== '');
const quoteGlyphs = glyphs.replace('/', '');
let quoteSpans = [];
let quoteFrame = 0;

function drawQuote(time) {
  for (let i = 0; i < quoteSpans.length; i++) {
    const line = quoteLines[i];
    const shown = Math.floor(line.length * gsap.utils.clamp(0, 1, time * 1.2 - i * 0.1));
    let out = line.slice(0, shown);
    for (let k = shown; k < line.length; k++) {
      if (line[k] === ' ') {
        out += ' ';
      } else {
        out += quoteGlyphs[Math.floor(Math.random() * quoteGlyphs.length)];
      }
    }
    quoteSpans[i].textContent = out;
  }
}

function decodeQuote() {
  cancelAnimationFrame(quoteFrame);
  const start = performance.now();
  let last = 0;
  const frame = (now) => {
    const time = (now - start) / 1800;
    if (time >= 1) {
      drawQuote(1);
      return;
    }
    if (now - last > 33) {
      drawQuote(time);
      last = now;
    }
    quoteFrame = requestAnimationFrame(frame);
  };
  quoteFrame = requestAnimationFrame(frame);
}

function setupQuote() {
  if (reduceMotion || quoteLines.length === 0) {
    return;
  }
  const spoken = document.createElement('span');
  spoken.className = 'visually-hidden';
  spoken.textContent = quoteLines.join(' ');
  const shown = document.createElement('span');
  shown.setAttribute('aria-hidden', 'true');
  quoteSpans = quoteLines.map((line, index) => {
    if (index > 0) {
      shown.append(document.createElement('br'));
    }
    const span = document.createElement('span');
    span.className = 'quote-line';
    shown.append(span);
    return span;
  });
  endQuote.replaceChildren(spoken, shown);
  drawQuote(0);
  ScrollTrigger.create({
    trigger: endQuote,
    start: 'top 60%',
    onEnter: decodeQuote,
    onLeaveBack: () => {
      cancelAnimationFrame(quoteFrame);
      drawQuote(0);
    }
  });
}

setupQuote();