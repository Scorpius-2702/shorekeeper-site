const gallery = document.querySelector('#gallery');
const galleryList = gallery.querySelector('.gallery-list');
const galleryRows = galleryList.querySelectorAll('li');
const galleryTabs = gallery.querySelectorAll('.gallery-tab');
const galleryStar = gallery.querySelector('.gallery-star');
const nearName = gallery.querySelector('.gallery-near');
const slideInfo = gallery.querySelector('.gallery-info');
const slideTitle = slideInfo.querySelector('.gallery-title');
const slideFoot = slideInfo.querySelector('.gallery-foot');
const slideSource = slideInfo.querySelector('.gallery-source');
const openButton = slideInfo.querySelector('.gallery-open');
const openLabel = openButton.querySelector('.gallery-open-label');
const postLink = slideInfo.querySelector('.gallery-post');
const tabsBox = gallery.querySelector('.gallery-tabs');
const openLabels = { trailer: 'Watch', art: 'View', comic: 'Read', ani: 'Watch' };
const dayWords = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
const lakeCanvas = gallery.querySelector('.gallery-lake');
const stripBar = gallery.querySelector('.strip-bar');
const stripPen = stripBar.getContext('2d');
const titlePen = document.createElement('canvas').getContext('2d');
const tallWindow = window.matchMedia('(max-aspect-ratio: 1/1)');
const pictures = new Map();
const lakeStar = { x: 0, y: 0, lift: 0 };
const strip = {
  width: 0,
  height: 0,
  shore: 0,
  base: 0,
  center: 0,
  tall: false,
  place: 0,
  chosen: null,
  titled: null,
  echo: null,
  light: 1,
  waiting: false,
  frame: 0,
  clock: 0,
  time: 0,
  flow: 0,
  pressed: false,
  holding: false,
  moved: false,
  startX: 0,
  pull: 0,
  from: 0,
  timer: null,
  x: 0,
  y: 0,
  open: 0.9,
  flying: false,
  beat: 0,
  face: 1,
  side: 1,
  tilt: 0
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

let groupRows = [];
let currentSlide = 0;
let nearRow = null;
let galleryInView = false;
let groupShift = null;
let stripFlight = null;
let titleSplit = null;
let titleMove = null;
let titleSunk = false;
let slideLake = null;
let lakeCalled = false;

function isRing() {
  return groupRows.length > 2;
}

function wrapPlace(place) {
  const total = groupRows.length;
  return isRing() ? gsap.utils.wrap(0, total, place) : gsap.utils.clamp(0, total - 1, place);
}

function awayFrom(index, place) {
  const half = groupRows.length / 2;
  return isRing() ? wrapPlace(index - place + half) - half : index - place;
}

function measureStrip() {
  strip.tall = tallWindow.matches;
  strip.width = gallery.clientWidth;
  strip.height = gallery.clientHeight;
  strip.shore = strip.height * (strip.tall ? 0.48 : 0.56);
  strip.base = strip.height * (strip.tall ? 0.6 : 0.7);
  strip.center = strip.width * (strip.tall ? 0.5 : 0.62);
  strip.titled = null;
  const high = Math.max(40, strip.base - (strip.tall ? 134 : 96));
  const wide = strip.width * (strip.tall ? 0.84 : 0.54);
  for (const picture of pictures.values()) {
    picture.height = Math.min(high, wide / picture.ratio) * (strip.tall && picture.folds !== null ? 0.9 : 1);
    picture.width = picture.height * picture.ratio;
    picture.row.style.width = picture.width + 'px';
    picture.row.style.height = picture.height + 'px';
    layBook(picture);
  }
}

function centerOf(picture) {
  if (strip.tall && picture.width > strip.width * 0.7) {
    const edge = strip.width * 0.054 + picture.width / 2;
    return picture.foldLeft > 0 ? strip.width - edge : edge;
  }
  return strip.center + (picture.foldLeft - picture.foldRight) * (strip.tall ? 0.42 : 0.5);
}

function placeAround(chosen) {
  const spots = groupRows.map(() => ({ x: 0, scale: 0.1 }));
  const reach = isRing() ? groupRows.length / 2 : groupRows.length - 1;
  const gap = strip.width * (strip.tall ? 0.04 : 0.032);
  const first = pictures.get(groupRows[chosen]);
  spots[chosen] = { x: centerOf(first), scale: 1 };
  for (const way of [-1, 1]) {
    let { x, scale } = spots[chosen];
    let last = first;
    for (let step = 1; step <= reach; step++) {
      const place = chosen + way * step;
      if (isRing() === false && place !== wrapPlace(place)) {
        break;
      }
      const picture = pictures.get(groupRows[wrapPlace(place)]);
      const next = 1 / (1 + (strip.tall ? 1.9 : 1.5) * step);
      const folds = way > 0 ? last.foldRight * scale + picture.foldLeft * next : last.foldLeft * scale + picture.foldRight * next;
      x += way * ((last.width * scale + picture.width * next) / 2 + gap * (scale + next) + folds);
      scale = next;
      last = picture;
      spots[wrapPlace(place)] = { x, scale };
    }
  }
  return spots;
}

function moveStrip() {
  const low = Math.floor(strip.place);
  const mix = strip.place - low;
  const here = placeAround(wrapPlace(low));
  const next = placeAround(wrapPlace(low + 1));
  const half = groupRows.length / 2;
  const mist = groupRows.length > 6 ? 0.9 : 0.45;
  const over = isRing() ? 0 : (strip.place - wrapPlace(strip.place)) * strip.width * 0.24;
  groupRows.forEach((row, i) => {
    const picture = pictures.get(row);
    const away = awayFrom(i, strip.place);
    const far = Math.abs(away);
    const edge = isRing() ? gsap.utils.clamp(0, 1, (half - far) / mist) : 1;
    let scale = here[i].scale + (next[i].scale - here[i].scale) * mix;
    let center = here[i].x + (next[i].x - here[i].x) * mix - over;
    if (Math.abs(awayFrom(i, low) - awayFrom(i, low + 1)) > 1.5) {
      const side = away < 0 ? here[i] : next[i];
      const drift = away - awayFrom(i, away < 0 ? low : low + 1);
      scale = side.scale;
      center = side.x + drift * picture.width * scale * 0.8;
    }
    const depth = scale * (0.72 + 0.28 * picture.rise);
    picture.scale = scale * (0.9 + 0.1 * picture.rise);
    picture.x = center - (picture.width * picture.scale) / 2;
    picture.base = strip.shore + (strip.base - strip.shore) * depth;
    picture.far = far;
    picture.light = far > half - 0.02 && isRing() ? 0 : edge * picture.rise;
    const top = picture.base - picture.height * picture.scale;
    row.style.transform = `translate(${picture.x}px, ${top}px) scale(${picture.scale})`;
    row.style.opacity = picture.light;
    row.style.visibility = picture.light > 0.004 ? '' : 'hidden';
    row.style.zIndex = 100 - Math.round(far * 4);
    row.style.setProperty('--far', Math.min(0.78, far * 0.5 + Math.max(0, far - 1) * 0.05).toFixed(3));
  });
}

function footOf(left, base) {
  return { x: left - (strip.tall ? 0 : 22), y: base + (strip.tall ? 26 : 8) };
}

function aimStrip(picture) {
  const left = centerOf(picture) - picture.width / 2;
  return {
    foot: footOf(left - (strip.tall ? 0 : picture.foldLeft), strip.base),
    perch: { x: left + picture.width - 8, y: strip.base - picture.height - 10 }
  };
}

function stripInUse() {
  return (
    strip.holding ||
    strip.flying ||
    groupShift !== null ||
    gsap.getTweensOf(strip).length > 0 ||
    gsap.getTweensOf(lakeStar).length > 0
  );
}

function placeNearName() {
  const picture = pictures.get(nearRow);
  const shown = groupRows.includes(nearRow) && picture !== strip.chosen && stripInUse() === false;
  nearName.classList.toggle('is-on', shown);
  if (shown === false) {
    return;
  }
  nearName.textContent = rowTitle(nearRow);
  const half = nearName.offsetWidth / 2;
  const middle = picture.x + (picture.width * picture.scale) / 2;
  const x = gsap.utils.clamp(half + 16, strip.width - half - 16, middle);
  const y = picture.base - picture.height * picture.scale - nearName.offsetHeight - 10;
  nearName.style.transform = `translate(${x - half}px, ${y}px)`;
}

function rowPages(row) {
  const pages = row.dataset.pages || '';
  return pages.split(',').map((page) => page.trim()).filter((page) => page !== '');
}

function rowDate(row) {
  const [year, month, day] = row.dataset.date.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return Number.isNaN(date.getTime()) ? row.dataset.date : dayWords.format(date);
}

function rowSource(row) {
  if (row.dataset.group === 'comic') {
    return row.dataset.author ? row.dataset.author + ' · X' : '';
  }
  return row.dataset.date ? rowDate(row) + ' · Kuro Games' : 'Kuro Games';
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

function stripGlow(x, y, radius, color, alpha) {
  const glow = stripPen.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, `rgb(${color} / ${alpha})`);
  glow.addColorStop(0.45, `rgb(${color} / ${alpha * 0.32})`);
  glow.addColorStop(1, `rgb(${color} / 0)`);
  stripPen.fillStyle = glow;
  stripPen.fillRect(x - radius, y - radius, radius * 2, radius * 2);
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

function drawStrip() {
  const ratio = Math.min(window.devicePixelRatio, 2);
  if (stripBar.width !== Math.round(72 * ratio)) {
    stripBar.width = Math.round(72 * ratio);
    stripBar.height = Math.round(72 * ratio);
  }
  stripPen.setTransform(ratio, 0, 0, ratio, 0, 0);
  stripPen.clearRect(0, 0, 72, 72);
  stripPen.translate(36, 40);
  drawWings(strip.open, 1);
}

function paintStrip(step = 0) {
  moveStrip();
  placeNearName();
  drawStrip();
  galleryStar.style.transform = `translate(${lakeStar.x}px, ${lakeStar.y - lakeStar.lift}px)`;
  stripBar.style.transform = `translate(${strip.x}px, ${strip.y}px)`;
  if (slideLake === null) {
    return;
  }
  const echoes = groupRows
    .map((row) => pictures.get(row))
    .filter((picture) => picture.texture !== null && picture.light > 0.004)
    .sort((a, b) => b.far - a.far)
    .flatMap((picture) =>
      bookEchoes(picture, {
        texture: picture.texture,
        x: picture.x,
        base: picture.base,
        width: picture.width * picture.scale,
        height: picture.height * picture.scale,
        light: 0.62 * Math.max(0.2, 1 - picture.far * 0.62) * picture.light * picture.shade,
        reach: 0.86
      })
    );
  if (strip.echo !== null && strip.waiting === false) {
    echoes.push({ ...strip.echo, light: 0.5 * strip.light });
  }
  slideLake.star.x = lakeStar.x;
  slideLake.star.y = lakeStar.y;
  slideLake.star.light = strip.waiting ? 0 : Math.max(0, 1 - lakeStar.lift / 60);
  drawLake(slideLake, echoes, strip.time, step);
}

function wakeStrip() {
  if (strip.frame === 0 && galleryInView && viewer.open === false) {
    strip.frame = requestAnimationFrame(tickStrip);
  }
}

function trailStrip(step) {
  const near = pictures.get(groupRows[wrapPlace(Math.round(strip.place))]);
  const foot = footOf(near.x - (strip.tall ? 0 : near.foldLeft * near.scale), near.base);
  if (reduceMotion) {
    Object.assign(lakeStar, foot);
    strip.x = near.x + near.width * near.scale - 8;
    strip.y = near.base - near.height * near.scale - 10;
    return;
  }
  const quick = 1 - Math.exp(-step * 12);
  const slow = 1 - Math.exp(-step * 3.4);
  lakeStar.x += (foot.x - lakeStar.x) * quick;
  lakeStar.y += (foot.y - lakeStar.y) * quick;
  strip.x += (lakeStar.x + 74 - strip.x) * slow;
  strip.y += (lakeStar.y - 96 + Math.sin(strip.time * 3.2) * 9 - strip.y) * slow;
  strip.beat += step * 25;
  strip.open = 0.5 + 0.5 * Math.cos(strip.beat);
}

function tickStrip(now) {
  const step = gsap.utils.clamp(0, 0.05, (now - strip.clock) / 1000);
  const ripples = slideLake === null ? [] : slideLake.rings;
  const moving = stripInUse();
  const flowing = reduceMotion === false && (moving || ripples.some((ring) => ring.age < 1));
  strip.frame = 0;
  strip.clock = now;
  strip.flow += ((flowing ? 1 : 0) - strip.flow) * Math.min(1, step * (flowing ? 8 : 2.2));
  strip.time += step * strip.flow;
  if (strip.holding) {
    trailStrip(step);
  }
  paintStrip(step);
  if (moving || ripples.length > 0 || strip.flow > 0.03) {
    wakeStrip();
  }
}

function fitTitle(text) {
  const { tall, width, height } = strip;
  const left = parseFloat(getComputedStyle(slideInfo).left);
  const room = tall ? width - left * 2 : Math.max(260, centerOf(strip.chosen) - strip.chosen.width / 2 - strip.chosen.foldLeft - left - 46);
  const big = tall ? width * 0.1 : Math.min(height * 0.066, width * 0.034);
  const small = tall ? width * 0.072 : Math.min(height * 0.0495, width * 0.0235);
  const wide = (words) => titlePen.measureText(words).width / 100;
  const halves = text.split(' | ');
  titlePen.font = 'italic 100px "Bona Nova"';
  let size = Math.max(small, Math.min(big, (room / wide(text)) * 0.985));
  if (halves.length === 2 && wide(text) * small > room) {
    halves[0] += ' |';
    size = Math.min(small, (room / Math.max(...halves.map(wide))) * 0.985);
    slideTitle.replaceChildren(halves[0] + ' ', document.createElement('br'), halves[1]);
  } else {
    slideTitle.textContent = text;
  }
  slideTitle.style.fontSize = size + 'px';
  slideTitle.style.maxWidth = room + 'px';
}

function measureLake() {
  if (slideLake === null) {
    return;
  }
  if (strip.echo !== null) {
    slideLake.gl.deleteTexture(strip.echo.texture);
  }
  strip.echo = titleEcho(slideLake, slideTitle, 1.05);
}

function writeTitle() {
  if (strip.titled !== strip.chosen) {
    strip.titled = strip.chosen;
    fitTitle(rowTitle(strip.chosen.row));
    measureLake();
  }
}

function renewTitle() {
  strip.titled = null;
  if (titleSplit === null) {
    writeTitle();
    wakeStrip();
  }
}

function clearTitle() {
  titleMove?.kill();
  titleSplit?.revert();
  titleMove = null;
  titleSplit = null;
  titleSunk = false;
}

function splitTitle() {
  return SplitText.create(slideTitle, { type: 'words,chars', mask: 'chars' });
}

function riseTitle() {
  clearTitle();
  writeTitle();
  titleSplit = splitTitle();
  strip.light = 0;
  gsap.to(strip, { light: 1, duration: 0.9, delay: 0.2, ease: 'power2.out' });
  titleMove = gsap.from(titleSplit.chars, {
    yPercent: 108,
    duration: 0.62,
    ease: 'power4.out',
    stagger: 0.016,
    onComplete: () => {
      clearTitle();
      writeTitle();
    }
  });
}

function sinkTitle(then) {
  titleMove?.kill();
  titleSplit ??= splitTitle();
  titleSunk = true;
  gsap.to(strip, { light: 0, duration: 0.2 });
  titleMove = gsap.to(titleSplit.chars, {
    yPercent: 108,
    duration: 0.22,
    ease: 'power2.in',
    stagger: { amount: 0.09 },
    onComplete: then
  });
}

function changeTitle() {
  if (titleSunk || titleMove !== null) {
    riseTitle();
  } else {
    sinkTitle(riseTitle);
  }
}

function hopStar(foot, time, hops, lift) {
  lakeStar.y -= lakeStar.lift;
  lakeStar.lift = 0;
  gsap.to(lakeStar, { x: foot.x, duration: time, ease: 'power2.inOut' });
  gsap.to(lakeStar, { y: foot.y, duration: time, ease: 'none' });
  gsap.to(lakeStar, {
    lift,
    duration: time / hops / 2,
    ease: 'power2.out',
    repeat: hops * 2 - 1,
    yoyo: true,
    onRepeat() {
      if (this.iteration() % 2 === 1) {
        stirLake(slideLake, lakeStar.x, lakeStar.y, 0.55);
      }
    },
    onComplete: () => stirLake(slideLake, foot.x, foot.y, 1)
  });
}

function flyStrip(time, delay, path) {
  const fly = { t: 0 };
  stripFlight?.kill();
  strip.flying = true;
  stripFlight = gsap.to(fly, {
    t: 1,
    duration: time,
    delay,
    ease: 'sine.inOut',
    onUpdate: () => {
      path(fly.t, Math.sin(fly.t * Math.PI));
      strip.beat += 0.42 * gsap.ticker.deltaRatio();
      strip.open = 0.5 + 0.5 * Math.cos(strip.beat);
    },
    onComplete: () => {
      strip.flying = false;
      gsap.to(strip, { open: 0.9, duration: 0.4 });
    }
  });
}

function followStar(perch, foot, time) {
  const { x, y } = strip;
  const dip = (foot.y + 14 - (y + perch.y) / 2) * 0.94;
  let touched = false;
  flyStrip(time, 0.12, (t, arc) => {
    strip.x = x + (perch.x - x) * t - arc * 40;
    strip.y = y + (perch.y - y) * t + Math.pow(arc, 1.5) * dip;
    if (touched === false && t > 0.5) {
      touched = true;
      stirLake(slideLake, strip.x, strip.y + 6, 0.8);
    }
  });
}

function lightFoot(delay) {
  gsap.fromTo(
    slideFoot,
    { opacity: 0 },
    { opacity: 1, duration: 0.45, delay, ease: 'power1.out', overwrite: true, clearProps: 'opacity' }
  );
}

function setCurrent(element, current) {
  if (current) {
    element.setAttribute('aria-current', 'true');
  } else {
    element.removeAttribute('aria-current');
  }
}

function markSlide(row) {
  const { group } = row.dataset;
  const focused = galleryList.contains(document.activeElement);
  strip.chosen = pictures.get(row);
  for (const { pick } of pictures.values()) {
    setCurrent(pick, pick === strip.chosen.pick);
    pick.tabIndex = pick === strip.chosen.pick ? 0 : -1;
  }
  if (focused) {
    strip.chosen.pick.focus({ preventScroll: true });
  }
  for (const tab of galleryTabs) {
    setCurrent(tab, tab.dataset.group === group);
  }
  gallery.dataset.group = group;
  const pages = isBook(row) ? rowPages(row).length + ' pages' : '';
  slideSource.textContent = [pages, rowSource(row)].filter((words) => words !== '').join(' · ');
  openLabel.textContent = openLabels[group];
  openButton.hidden = rowReady(row) === false;
  postLink.hidden = group !== 'comic' || Boolean(row.dataset.link) === false;
  postLink.href = row.dataset.link || '';
}

function settleGroup() {
  if (groupShift !== null) {
    groupShift.progress(1);
  }
}

function showSlide(index, animate = true) {
  settleGroup();
  if (groupRows.length === 0) {
    return;
  }
  currentSlide = wrapPlace(index);
  const steps = awayFrom(currentSlide, strip.place);
  const place = strip.place + steps;
  markSlide(groupRows[currentSlide]);
  gsap.killTweensOf([strip, lakeStar]);
  const { foot, perch } = aimStrip(strip.chosen);
  if (animate === false || reduceMotion || viewer.open) {
    stripFlight?.kill();
    gsap.killTweensOf(slideFoot);
    gsap.set(slideFoot, { clearProps: 'opacity' });
    Object.assign(strip, perch, { place, open: 0.9, light: 1, flying: false });
    Object.assign(lakeStar, foot, { lift: 0 });
    clearTitle();
    writeTitle();
    paintStrip();
    wakeStrip();
    return;
  }
  const hops = gsap.utils.clamp(1, 3, Math.round(Math.abs(steps)));
  const time = 0.75 + hops * 0.12;
  changeTitle();
  lightFoot(0.4);
  gsap.to(strip, { place, duration: time, ease: 'power3.inOut' });
  hopStar(foot, time, hops, 34);
  followStar(perch, foot, time + 0.55);
  wakeStrip();
}

function showGroup(group, animate = true) {
  settleGroup();
  if (strip.chosen !== null && strip.chosen.row.dataset.group === group) {
    showSlide(0, animate);
    return;
  }
  const next = [...galleryRows].filter((row) => row.dataset.group === group);
  const old = groupRows.map((row) => pictures.get(row));
  const swap = () => {
    for (const picture of old) {
      picture.rise = 1;
      picture.light = 0;
      picture.row.style.visibility = 'hidden';
    }
    groupRows = next;
    strip.place = 0;
  };
  nearRow = null;
  currentSlide = 0;
  if (lakeCalled) {
    whenStill(sharpenGroup);
  }
  if (animate === false || reduceMotion) {
    swap();
    showSlide(0, false);
    return;
  }
  markSlide(next[0]);
  gsap.killTweensOf([strip, lakeStar]);
  const { foot, perch } = aimStrip(strip.chosen);
  changeTitle();
  lightFoot(0.45);
  groupShift = gsap.timeline({
    onUpdate: wakeStrip,
    onComplete: () => {
      groupShift = null;
      wakeStrip();
    }
  });
  groupShift.to(old, { rise: 0, duration: 0.3, ease: 'power2.in' }, 0).add(swap, 0.3);
  next.forEach((row, i) => {
    const far = next.length > 2 ? Math.min(i, next.length - i) : i;
    groupShift.fromTo(
      pictures.get(row),
      { rise: 0 },
      { rise: 1, duration: 0.62, ease: 'power3.out' },
      0.3 + Math.min(0.24, far * 0.05)
    );
  });
  hopStar(foot, 0.62, 1, 64);
  followStar(perch, foot, 1.3);
  wakeStrip();
}

function stripPointer(event) {
  return (strip.startX - event.clientX) / (strip.width * (strip.tall ? 0.5 : 0.24));
}

function pullStrip(step) {
  if (strip.holding === false) {
    strip.holding = true;
    strip.flying = false;
    strip.pull = strip.place;
    strip.from = Math.round(strip.place);
    gallery.classList.add('is-held');
    gsap.killTweensOf([strip, lakeStar]);
    stripFlight?.kill();
    lakeStar.y -= lakeStar.lift;
    lakeStar.lift = 0;
    if (reduceMotion) {
      strip.light = 0;
    } else if (titleSunk === false) {
      sinkTitle();
      gsap.to(slideFoot, { opacity: 0, duration: 0.2, overwrite: true });
    }
  }
  const last = groupRows.length - 1;
  strip.pull = isRing() ? strip.pull + step : gsap.utils.clamp(-2, last + 2, strip.pull + step);
  strip.place = isRing() ? strip.pull : wrapPlace(strip.pull) + (strip.pull - wrapPlace(strip.pull)) * 0.22;
  wakeStrip();
}

function dropStrip() {
  clearTimeout(strip.timer);
  strip.pressed = false;
  if (strip.holding) {
    strip.holding = false;
    gallery.classList.remove('is-held');
    const moved = strip.place - strip.from;
    const flick = strip.tall && Math.abs(moved) > 0.1 && Math.abs(moved) < 0.5;
    showSlide(flick ? strip.from + Math.sign(moved) : Math.round(strip.place));
  }
}

function readPicture(picture) {
  const { naturalWidth, naturalHeight } = picture.image;
  if (naturalWidth === 0 || Math.abs(naturalWidth / naturalHeight / picture.ratio - 1) < 0.01) {
    return;
  }
  picture.ratio = naturalWidth / naturalHeight;
  measureStrip();
  if (groupRows.includes(picture.row)) {
    showSlide(currentSlide, false);
  }
}

function missPicture({ row, image }) {
  if (image.hasAttribute('srcset')) {
    image.removeAttribute('srcset');
  } else {
    row.classList.add('is-missing');
  }
}

function sharpenGroup() {
  for (const row of groupRows) {
    const { image } = pictures.get(row);
    if (row.dataset.srcset === undefined || image.hasAttribute('srcset')) {
      continue;
    }
    const sharp = new Image();
    sharp.sizes = '(max-aspect-ratio: 1/1) 84vw, 54vw';
    sharp.srcset = row.dataset.srcset;
    sharp
      .decode()
      .then(() =>
        whenStill(() => {
          image.sizes = sharp.sizes;
          image.srcset = sharp.srcset;
        })
      )
      .catch(() => {});
  }
}

function showLake() {
  if (slideLake !== null && lakeCanvas.classList.contains('is-ready') === false) {
    lakeCanvas.classList.add('is-ready');
    paintStrip();
  }
}

function dressPictures() {
  const waiting = [...groupRows, ...galleryRows]
    .map((row) => pictures.get(row))
    .find((picture) => picture.dressed === false);
  if (waiting === undefined || groupRows.includes(waiting.row) === false) {
    showLake();
  }
  if (waiting === undefined || slideLake === null) {
    return;
  }
  const { image } = waiting;
  waiting.dressed = true;
  image
    .decode()
    .then(() =>
      whenStill(() => {
        if (slideLake !== null) {
          waiting.texture = pictureEcho(slideLake, image, waiting.width);
          if (reduceMotion || groupRows.includes(waiting.row) === false) {
            waiting.shade = 1;
            wakeStrip();
          } else {
            gsap.to(waiting, { shade: 1, duration: 0.4, onUpdate: wakeStrip });
          }
        }
        dressPictures();
      })
    )
    .catch(dressPictures);
}

function raiseLake() {
  sharpenGroup();
  document.fonts.load('italic 40px "Bona Nova"', [...galleryRows].map(rowTitle).join('')).then(renewTitle, console.warn);
  buildLake(lakeCanvas).then((lake) =>
    whenStill(() => {
      slideLake = lake;
      dressBooks();
      if (lake === null) {
        return;
      }
      lake.calm = reduceMotion ? 0.55 : 1;
      sizeLake(lake, strip.shore);
      renewTitle();
      dressPictures();
    })
  );
}

function callLake() {
  if (lakeCalled === false) {
    lakeCalled = true;
    whenStill(raiseLake);
  }
}

function restGallery(waiting) {
  strip.waiting = waiting;
  strip.holding = false;
  strip.pressed = false;
  strip.flow = 0;
  clearTimeout(strip.timer);
  gallery.classList.remove('is-held');
  gallery.classList.toggle('is-waiting', waiting);
  gsap.killTweensOf([stripBar, tabsBox]);
  gsap.set([stripBar, tabsBox, galleryStar], { clearProps: 'opacity' });
  if (slideLake !== null) {
    gsap.killTweensOf(slideLake);
    slideLake.flash = 0;
    slideLake.rings = [];
  }
  showSlide(currentSlide, false);
}

function wakeGallery() {
  const { foot, perch } = aimStrip(strip.chosen);
  galleryInView = true;
  strip.waiting = false;
  gallery.classList.remove('is-waiting');
  Object.assign(strip, { x: foot.x + 60, y: foot.y - 26 });
  stirLake(slideLake, foot.x, foot.y, 1.25);
  gsap.delayedCall(0.14, stirLake, [slideLake, foot.x, foot.y, 0.6]);
  if (slideLake !== null) {
    gsap.fromTo(slideLake, { flash: 1 }, { flash: 0, duration: 0.9, ease: 'power2.out' });
  }
  flyStrip(1.25, 0.16, (t, arc) => {
    strip.x = foot.x + 60 + (perch.x - foot.x - 60) * t;
    strip.y = foot.y - 26 + (perch.y - foot.y + 26) * t * t - arc * 26;
  });
  riseTitle();
  gsap.from(stripBar, { opacity: 0, duration: 0.3, delay: 0.2, clearProps: 'opacity' });
  gsap.from([slideFoot, tabsBox], {
    opacity: 0,
    duration: 0.5,
    delay: 0.25,
    stagger: 0.08,
    overwrite: true,
    clearProps: 'opacity'
  });
  paintStrip();
  wakeStrip();
}

function setupGallery() {
  for (const row of galleryRows) {
    const pick = row.querySelector('.gallery-pick');
    let image = pick.querySelector('.gallery-thumb');
    if (image === null) {
      image = document.createElement('img');
      image.className = 'gallery-thumb';
      image.alt = '';
      image.draggable = false;
      image.src = rowPages(row)[0] || row.dataset.full || '';
      pick.prepend(image);
    }
    const picture = {
      row,
      pick,
      image,
      ratio: row.dataset.group === 'comic' ? 0.7 : 16 / 9,
      width: 0,
      height: 0,
      x: 0,
      base: 0,
      scale: 1,
      far: 0,
      light: 0,
      rise: 1,
      shade: 0,
      texture: null,
      dressed: false,
      folds: null,
      foldLeft: 0,
      foldRight: 0,
      breath: 0,
      breathGoal: 0
    };
    pictures.set(row, picture);
    foldBook(picture);
    row.style.visibility = 'hidden';
    if (image.complete && image.naturalWidth === 0) {
      missPicture(picture);
    } else if (image.complete) {
      picture.ratio = image.naturalWidth / image.naturalHeight;
    }
    image.addEventListener('load', () => readPicture(picture));
    image.addEventListener('error', () => missPicture(picture));
  }
  for (const tab of galleryTabs) {
    tab.disabled = [...galleryRows].every((row) => row.dataset.group !== tab.dataset.group);
    tab.addEventListener('click', () => showGroup(tab.dataset.group));
  }
  gallery.classList.add('has-lake');
  measureStrip();
  showGroup(galleryRows[0].dataset.group, false);
  new ResizeObserver(() => {
    if (gallery.clientWidth === strip.width && gallery.clientHeight === strip.height) {
      return;
    }
    measureStrip();
    if (slideLake !== null) {
      sizeLake(slideLake, strip.shore);
    }
    showSlide(currentSlide, false);
  }).observe(gallery);
  new IntersectionObserver(
    (items) => {
      galleryInView = items.at(-1).isIntersecting;
      if (galleryInView) {
        callLake();
        wakeStrip();
      }
    },
    { rootMargin: '-2px' }
  ).observe(gallery);
}

galleryList.addEventListener('click', (event) => {
  const row = event.target.closest('li');
  if (row === null || (strip.moved && event.detail > 0)) {
    return;
  }
  settleGroup();
  const index = groupRows.indexOf(row);
  if (index === currentSlide) {
    openViewer();
  } else if (index >= 0) {
    showSlide(index);
  }
});

openButton.addEventListener('click', () => {
  settleGroup();
  openViewer();
});

galleryList.addEventListener('pointerover', (event) => {
  nearRow = event.pointerType === 'mouse' ? event.target.closest('li') : null;
  breatheBook(nearRow);
  placeNearName();
});

galleryList.addEventListener('pointerleave', () => {
  nearRow = null;
  breatheBook(null);
  placeNearName();
});

gallery.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 || event.isPrimary === false) {
    return;
  }
  strip.moved = false;
  if (event.target.closest('.gallery-info, .gallery-tabs') === null) {
    settleGroup();
    strip.pressed = true;
    strip.startX = event.clientX;
  }
});

window.addEventListener('pointermove', (event) => {
  if (strip.pressed === false || event.isPrimary === false) {
    return;
  }
  if (strip.moved === false && Math.abs(event.clientX - strip.startX) < 6) {
    return;
  }
  const step = stripPointer(event);
  strip.moved = true;
  strip.startX = event.clientX;
  pullStrip(step);
});

window.addEventListener('pointerup', dropStrip);
window.addEventListener('pointercancel', dropStrip);

gallery.addEventListener(
  'wheel',
  (event) => {
    if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    if (strip.pressed || screenTimeline !== null) {
      return;
    }
    settleGroup();
    pullStrip(((event.deltaMode === 1 ? 40 : 1) * event.deltaX) / (strip.width * 0.24));
    clearTimeout(strip.timer);
    strip.timer = setTimeout(dropStrip, 160);
  },
  { passive: false }
);

document.addEventListener('keydown', (event) => {
  const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
  if (step === 0 || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
    return;
  }
  if (viewer.open || screenTimeline !== null || pageHeader.classList.contains('menu-open')) {
    return;
  }
  const inside = gallery.contains(event.target);
  const typing = event.target.closest('input, textarea, select, [contenteditable]') !== null;
  if ((inside === false && currentScreen !== gallery) || typing) {
    return;
  }
  event.preventDefault();
  settleGroup();
  if (groupRows.length < 2 || (event.repeat && Math.abs(awayFrom(currentSlide, strip.place)) > 0.5)) {
    return;
  }
  showSlide((currentSlide + step + groupRows.length) % groupRows.length);
});

lakeCanvas.addEventListener('webglcontextlost', () => {
  slideLake = null;
  lakeCanvas.classList.remove('is-ready');
});

window.addEventListener('load', () => {
  setTimeout(callLake, reduceMotion ? 0 : 2600);
});

arrivals.gallery = {
  loose: 'top 55%',
  star: () => galleryStar,
  prepare: () => restGallery(true),
  arrive: wakeGallery,
  rest: () => restGallery(false),
  leave: () => {
    galleryInView = false;
    gsap.set(galleryStar, { opacity: 0 });
    screenTimeline.call(restGallery, [false], 0.2);
  }
};
