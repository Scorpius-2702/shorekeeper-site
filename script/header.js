const pageHeader = document.querySelector('header');
const navLinks = document.querySelectorAll('nav a');
const navTargets = [...navLinks].map((link) => document.querySelector(link.getAttribute('href')));
const navStar = document.querySelector('.nav-star');
const placeName = document.querySelector('.place span');
let linkLocked = false;
let currentScreen = null;

function markLink(current) {
  for (const link of navLinks) {
    if (link === current) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

function placeNavStar(screen, time = 0) {
  const link = navLinks[navTargets.indexOf(screen)];
  if (link === undefined) {
    return;
  }
  const x = link.parentElement.offsetLeft + link.offsetWidth / 2;
  gsap.to(navStar, { x, duration: time, ease: 'power2.inOut', overwrite: 'auto' });
}

function markScreen(screen) {
  if (screen === currentScreen) {
    return;
  }
  const link = navLinks[navTargets.indexOf(screen)];
  placeNavStar(screen, currentScreen === null || reduceMotion ? 0 : 0.5);
  currentScreen = screen;
  pageHeader.dataset.screen = screen.id;
  placeName.textContent = link === undefined ? '' : link.textContent;
  markLink(link);
}

function updateCurrentLink() {
  if (linkLocked) {
    return;
  }
  const line = window.innerHeight / 3;
  let current = screens[0];
  for (const screen of screens) {
    if (screen.getBoundingClientRect().top <= line) {
      current = screen;
    }
  }
  markScreen(current);
}

updateCurrentLink();

const menuToggle = document.querySelector('.menu-toggle');
const menuLabel = menuToggle.querySelector('.menu-label');
const pageWrapper = document.querySelector('#smooth-wrapper');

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
  nameMusic();
});
