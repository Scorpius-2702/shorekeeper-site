let smoother = null;
let pager = null;
const headerSpace = getComputedStyle(document.documentElement).scrollPaddingTop;

function scrollToScreen(screen) {
  if (smoother === null) {
    screen.scrollIntoView();
    return;
  }
  finishScreen();
  let position = 'top top';
  if (screen === bsSection && (pager === null || pager.isEnabled === false)) {
    position = 'top ' + headerSpace;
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
    if (pager !== null && (pager.isEnabled || screenTimeline !== null)) {
      goToScreen([...screens].indexOf(target));
      return;
    }
    const from = middleScreen();
    if (target !== screens[from] && screensFit()) {
      goToScreen([...screens].indexOf(target), from);
      return;
    }
    smoother.scrollTo(target, true, target === bsSection ? 'top ' + headerSpace : 'top top');

  });
}

let screenTimeline = null;
let wheelReady = true;
const smoothContent = document.querySelector('#smooth-content');
let scrollTimer = null;
const horizon = document.querySelector('.horizon');
const horizonLine = horizon.querySelector('.horizon-line');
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
let screenShift = 0;
let heldScreen = screens[0];
let resizing = false;
let resizeTimer = null;
let pageWidth = window.innerWidth;
let screenDone = null;
let settleTween = null;
const screenVeil = document.querySelector('.screen-veil');
const rover = document.querySelector('.rover');
const roverTail = rover.querySelector('.rover-tail');
const screenEdge = 40;
const sweepAt = 0.15;
const sweepTime = 0.57;
const sweepEase = gsap.parseEase('power2.inOut');
const look = { sweep: 0, glow: 0, veil: 0 };
const setHorizonY = gsap.quickSetter(horizon, 'y', 'px');
const setVeilY = gsap.quickSetter(screenVeil, 'y', 'px');
const arrivals = {};

function landingOf(screen) {
  if (screen === bsSection && screen.classList.contains('is-open')) {
    return screen.offsetTop - parseFloat(headerSpace);
  }
  return screen.offsetTop;
}

function navSpot(screen) {
  const link = navLinks[navTargets.indexOf(screen)] || navLinks[navLinks.length - 1];
  const box = link.getBoundingClientRect();
  const star = navStar.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: star.top + star.height * 0.46, size: star.height };
}

function starSpot(screen) {
  const star = arrivals[screen.id]?.star?.();
  if (!star) {
    return navSpot(screen);
  }
  const box = star.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height * 0.46, size: box.height };
}

function lineReaches(y, down, height) {
  const part = (down ? height - y : y) / (height + screenEdge);
  let low = 0;
  let high = 1;
  for (let i = 0; i < 24; i++) {
    const middle = (low + high) / 2;
    if (sweepEase(middle) < part) {
      low = middle;
    } else {
      high = middle;
    }
  }
  return sweepAt + low * sweepTime;
}

function sendRover(line, from, to, time, rise, land) {
  const move = { t: 0 };
  let lastX = from.x;
  let lastY = from.y;
  gsap.set(rover, { x: from.x, y: from.y, scale: from.size / 30, autoAlpha: 1 });
  gsap.set(roverTail, { scaleX: 0 });
  line.to(move, {
    t: 1,
    duration: time,
    ease: 'none',
    onUpdate: () => {
      const t = move.t;
      const x = from.x + (to.x - from.x) * t;
      const y = from.y + (to.y - from.y) * t - rise * 4 * t * (1 - t);
      const far = Math.hypot(x - lastX, y - lastY) / gsap.ticker.deltaRatio();
      gsap.set(rover, { x, y, scale: (from.size + (to.size - from.size) * t) / 30 });
      if (far > 0.5) {
        gsap.set(roverTail, {
          rotation: Math.atan2(y - lastY, x - lastX) * 180 / Math.PI,
          scaleX: Math.min(1, far / 26) * Math.min(1, (1 - t) * 5)
        });
      }
      lastX = x;
      lastY = y;
    },
    onComplete: () => {
      gsap.set(rover, { autoAlpha: 0 });
      land();
    }
  }, 0);
}

function finishScreen() {
  if (settleTween !== null) {
    settleTween.progress(1);
  }
  if (screenTimeline !== null) {
    screenTarget = screenIndex;
    screenTimeline.progress(1);
  }
}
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
  const top = landingOf(target);
  const height = window.innerHeight;
  const down = index > from;
  const above = landingOf(old) - old.offsetTop;
  const offset = above < 0 ? -old.getBoundingClientRect().top : smoother.scrollTop() - old.offsetTop;
  const slice = gsap.utils.clamp(above, Math.max(old.offsetHeight - height, 0), offset);
  const start = starSpot(old);
  history.replaceState(null, '', '#' + target.id);
  linkLocked = true;
  markScreen(target);
  screenIndex = index;
  screenTarget = index;
  screenTop = top;
  screenShift = 0;
  heldScreen = target;
  screenDone = done;
  smoothContent.classList.add('is-scrolling');

  gsap.set(old, {
    y: top - old.offsetTop - slice,
    position: 'relative',
    zIndex: 4,
    backgroundColor: getComputedStyle(document.body).backgroundColor,
    willChange: 'transform'
  });
  look.sweep = 0;
  look.glow = 0;
  look.veil = 0;
  screenVeil.classList.toggle('is-up', down === false);
  horizonLine.style.setProperty('--from', start.x / window.innerWidth * 100 + '%');
  gsap.set(horizonLine, { scaleX: 0.12 });

  const draw = () => {
    const travel = look.sweep * (height + screenEdge);
    setHorizonY(down ? height - travel : travel);
    setVeilY(down ? -travel : travel);
    screenVeil.style.opacity = look.veil;
    horizonGlow.style.opacity = look.glow;
    horizonLine.style.opacity = look.glow;
  };
  draw();
  arrivals[target.id]?.prepare?.();

  screenTimeline = gsap.timeline({
    paused: true,
    onUpdate: draw,
    onComplete: () => {
      screenTimeline = null;
      screenVeil.style.opacity = '0';
      gsap.set(old, { clearProps: 'transform,position,zIndex,backgroundColor,willChange,visibility' });
      gsap.set([horizonGlow, horizonLine, rover], { opacity: 0 });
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
  smoother.scrollTop(top);
  ScrollTrigger.update();
  const goal = starSpot(target);
  const land = () => {
    if (screenTarget === index) {
      arrivals[target.id]?.arrive?.(down ? 1 : -1);
    } else {
      arrivals[target.id]?.rest?.();
    }
  };
  arrivals[old.id]?.leave?.();
  screenTimeline
    .to(look, { veil: 1, duration: 0.17, ease: 'power1.out' }, 0)
    .set(old, { visibility: 'hidden' }, 0.17)
    .to(look, { sweep: 1, duration: sweepTime, ease: 'power2.inOut' }, sweepAt)
    .to(look, { glow: 1, duration: 0.15 }, 0.04)
    .to(horizonLine, { scaleX: 1, duration: 0.34, ease: 'power2.out' }, 0.04)
    .to(look, { glow: 0, duration: 0.18, ease: 'power1.in' }, 0.54);
  const own = arrivals[target.id]?.enter?.(screenTimeline, { start, down, height, land }) === true;
  if (own === false) {
    sendRover(screenTimeline, start, goal, Math.max(0.26, lineReaches(goal.y, down, height)), down ? 46 : 70, land);
  }
  screenTimeline.play();
}

function warmTransition() {
  if (smoother === null || screenTimeline !== null) {
    return;
  }
  const parts = [horizonGlow, horizonLine, screenVeil];
  gsap.set(horizon, { y: window.innerHeight / 2 });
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
  const top = landingOf(target);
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
  pageHeader.classList.toggle('is-loose', fits === false);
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
  return landingOf(screen);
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
