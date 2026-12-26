window.addEventListener('scroll', () => {
  if (smoother === null) {
    updateCurrentLink();
  }
});

loadMusic();
loadSkills();
setupGallery();
loadStory();
loadSectors();
setupHome();

gsap.registerPlugin(MotionPathPlugin, ScrollTrigger, SplitText, ScrollSmoother);

if (reduceMotion === false) {
  smoother = ScrollSmoother.create({
    smooth: 1,
    onFocusIn: (self, event) => {
      const index = [...screens].indexOf(event.target.closest('.screen'));
      if (index < 0 || pager === null || pager.isEnabled === false) {
        return true;
      }
      if (screenTimeline === null) {
        screenTop = landingOf(screens[index]);
        self.scrollTop(screenTop);
      }
      return false;
    },
    onUpdate: () => {
      if (screenTimeline !== null || ScrollTrigger.isRefreshing || resizing) {
        return;
      }
      updateCurrentLink();
      if (smoother !== null) {
        screenIndex = nearestScreen();
        heldScreen = currentScreen;
        const { top, height } = heldScreen.getBoundingClientRect();
        screenShift = (heldScreen.offsetTop - landingOf(heldScreen) - top) / height;
      }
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
  new ResizeObserver(() => {
    updatePaging();
    if (ScrollTrigger.isTouch === 1) {
      ScrollTrigger.refresh(true);
    } else if (screensFit() === false) {
      ScrollTrigger.refresh(true);
      if (resizing) {
        keepScreen();
      }
    }
  }).observe(smoothContent);
  const startScreen = document.getElementById(location.hash.slice(1));
  if (startScreen !== null) {
    ScrollTrigger.clearScrollMemory('manual');
    smoother.scrollTo(startScreen, false);
    screenIndex = Math.max([...screens].indexOf(startScreen), 0);
    if (ScrollTrigger.isTouch !== 1) {
      heldScreen = screens[screenIndex];
      resizing = true;
      smoother.smooth(0.01);
      holdUntil = performance.now() + 4000;
      resizeTimer = setTimeout(endResize, 4000);
      for (const kind of ['wheel', 'pointerdown', 'keydown']) {
        window.addEventListener(kind, endHold, { once: true, capture: true, passive: true });
      }
    }
  }
  ScrollTrigger.addEventListener('refresh', keepScreen);
}

function keepScreen() {
  if (screenTimeline === null && (resizing || (pager.isEnabled && ScrollTrigger.isTouch !== 1))) {
    const screen = resizing ? heldScreen : screens[screenIndex];
    screenTop = landingOf(screen);
    smoother.scrollTop(screenTop + (resizing ? screenShift * screen.offsetHeight : 0));
  }
  updateCurrentLink();
  updatePaging();
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(endResize, Math.max(500, holdUntil - performance.now()));
}

function endHold() {
  if (performance.now() < holdUntil) {
    holdUntil = 0;
    endResize();
  }
}

function endResize() {
  if (document.fullscreenElement === null) {
    resizing = false;
    if (ScrollTrigger.isTouch !== 1 && smoother.smooth() < 1) {
      smoother.smooth(1);
    }
    updateCurrentLink();
  }
}

function meetScreen(screen) {
  const seen = screen.getBoundingClientRect().bottom > 0;
  if (screenTimeline === null && seen) {
    arrivals[screen.id].arrive(1);
  } else if (screenTimeline === null || screen !== screens[screenIndex]) {
    arrivals[screen.id].rest?.();
  }
}

function watchArrivals() {
  if (smoother === null) {
    pageHeader.classList.add('is-loose');
    return;
  }
  for (const screen of screens) {
    const arrival = arrivals[screen.id];
    if (arrival === undefined || arrival.loose === undefined) {
      continue;
    }
    const trigger = ScrollTrigger.create({
      trigger: screen,
      start: arrival.loose,
      once: true,
      onEnter: () => meetScreen(screen)
    });
    if (screensFit() === false && trigger.progress === 0) {
      arrival.prepare?.();
    }
  }
}

document.addEventListener('DOMContentLoaded', watchArrivals);
document.fonts.ready.then(() => placeNavStar(currentScreen));
window.addEventListener('resize', () => {
  if (smoother !== null && (ScrollTrigger.isTouch !== 1 || window.innerWidth !== pageWidth)) {
    resizing = true;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(endResize, 2000);
  }
  pageWidth = window.innerWidth;
  placeNavStar(currentScreen);
});

setupQuote();
