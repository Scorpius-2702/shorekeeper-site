const musicPanel = document.querySelector('.music-panel');
const skyDust = document.querySelector('.sky-dust');
const skyStars = document.querySelector('.sky-stars');
const skySea = document.querySelector('.sky-sea');
const skyRover = document.querySelector('.sky-rover');
const skyMoment = document.querySelector('.sky-moment');
const starPen = skyStars.getContext('2d');
const seaPen = skySea.getContext('2d');
const skyBands = new Float32Array(16);
const skyDrift = { x: 0, y: 0, goalX: 0, goalY: 0 };
let skySize = null;
let skyOpen = false;
let skyFrame = 0;
let skyLast = 0;
let skyTime = 0;
let skyLevel = 0;
let skyPlace = 0;
let figures = [];
let nearTrack = -1;
let nearSpot = -1;
let iceGlow = null;
let goldGlow = null;

function makeGlow(tint) {
  const dot = document.createElement('canvas');
  dot.width = 64;
  dot.height = 64;
  const pen = dot.getContext('2d');
  const shade = pen.createRadialGradient(32, 32, 0, 32, 32, 32);
  shade.addColorStop(0, '#fff');
  shade.addColorStop(0.1, `rgb(${tint} / 0.85)`);
  shade.addColorStop(0.3, `rgb(${tint} / 0.22)`);
  shade.addColorStop(1, `rgb(${tint} / 0)`);
  pen.fillStyle = shade;
  pen.fillRect(0, 0, 64, 64);
  return dot;
}

function paintDust() {
  const width = skyDust.clientWidth;
  const height = skyDust.clientHeight;
  skyDust.width = width;
  skyDust.height = height;
  const pen = skyDust.getContext('2d');
  let seed = 7;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const belt = [
    [0.05, 0.78, 0.5, '96 72 176', 0.2],
    [0.2, 0.52, 0.42, '54 78 190', 0.13],
    [0.36, 0.6, 0.5, '58 84 196', 0.15],
    [0.52, 0.36, 0.44, '104 74 184', 0.17],
    [0.66, 0.5, 0.48, '52 80 196', 0.15],
    [0.8, 0.24, 0.56, '62 88 214', 0.24],
    [0.93, 0.1, 0.62, '96 84 210', 0.3]
  ];
  for (const [across, down, reach, tint, light] of belt) {
    const x = across * width;
    const y = down * height;
    const wide = Math.min(height, width * 0.6) * reach * 1.5;
    const shade = pen.createRadialGradient(x, y, 0, x, y, wide);
    for (const [at, dim] of [[0, 1], [0.25, 0.8], [0.5, 0.42], [0.75, 0.12], [1, 0]]) {
      shade.addColorStop(at, `rgb(${tint} / ${light * dim})`);
    }
    pen.fillStyle = shade;
    pen.fillRect(x - wide, y - wide, wide * 2, wide * 2);
  }
  for (let i = 0; i < (width * height) / 1500; i++) {
    const big = Math.pow(next(), 7);
    pen.fillStyle = `rgb(206 222 255 / ${0.14 + 0.55 * next() * (0.3 + big)})`;
    pen.beginPath();
    pen.arc(next() * width, next() * height, 0.4 + big * 1.1, 0, 7);
    pen.fill();
  }
}

function plainSky() {
  return Array.from({ length: 9 }, (_, i) => [0.02 + 0.12 * i, 0.06 + 0.11 * i, 0.62 - 0.34 * Math.sin((Math.PI * i) / 8), 0.6]);
}

function placeSky() {
  const field = musicList.querySelector('.music-field');
  const size = [musicPanel.clientWidth, musicPanel.clientHeight, field.offsetHeight, devicePixelRatio].join();
  if (size === skySize) {
    return;
  }
  skySize = size;
  iceGlow ??= makeGlow('140 196 255');
  goldGlow ??= makeGlow('255 206 122');
  const ratio = Math.min(devicePixelRatio, 1.5);
  for (const board of [skyStars, skySea]) {
    board.width = Math.round(board.clientWidth * ratio);
    board.height = Math.round(board.clientHeight * ratio);
  }
  starPen.setTransform(ratio, 0, 0, ratio, 0, 0);
  starPen.lineJoin = 'round';
  starPen.globalCompositeOperation = 'lighter';
  paintDust();
  figures = [...musicList.children].map((item, index) => {
    const area = item.querySelector('.music-field');
    const tall = area.offsetHeight;
    const reach = Math.min(item.offsetWidth * 0.8, tall * 1.02);
    const x = musicList.offsetLeft + item.offsetLeft + item.offsetWidth / 2;
    const y = musicList.offsetTop + item.offsetTop + tall / 2;
    const points = (musicTracks[index].sky ?? plainSky()).map(([at, across, down, loud]) => ({
      at,
      x: x + (across - 0.5) * reach,
      y: y + (down - 0.5) * Math.min(reach, tall * 0.86),
      size: 0.55 + 0.75 * loud
    }));
    return { points, x, y, lit: 0, walk: 0, wait: (musicList.children.length - 1 - index) * 0.08 };
  });
}

function hearSky(step) {
  const on = listening();
  if (on) {
    ear.node.getByteFrequencyData(ear.bins);
  }
  const loudness = Math.pow(Math.max(music.volume, 0.05), 0.35);
  let sum = 0;
  for (let i = 0; i < 16; i++) {
    let goal = 0;
    if (on) {
      const from = Math.floor(1 + Math.pow(i / 16, 1.9) * 150);
      const to = Math.max(from + 1, Math.floor(1 + Math.pow((i + 1) / 16, 1.9) * 150));
      for (let k = from; k < to; k++) {
        goal += ear.bins[k];
      }
      goal = gsap.utils.clamp(0, 1, (goal / (to - from) / 255 / loudness) * (0.8 + i * 0.05) - 0.12);
    }
    const gap = goal - skyBands[i];
    skyBands[i] += gap * (1 - Math.exp(-step * (gap > 0 ? 14 : 4)));
    sum += skyBands[i];
  }
  skyLevel = sum / 16;
}

function stepSky(step) {
  skyTime += step;
  figures.forEach((figure, index) => {
    const goal = index === nearTrack ? 1 : index === currentTrack ? 0.8 : 0;
    figure.lit += (goal - figure.lit) * (1 - Math.exp(-step * 7));
    figure.wait -= step;
    if (figure.wait < 0) {
      figure.walk = Math.min(1, figure.walk + step * 1.3);
    }
  });
  const ease = 1 - Math.exp(-step * 3);
  skyDrift.x += (skyDrift.goalX - skyDrift.x) * ease;
  skyDrift.y += (skyDrift.goalY - skyDrift.y) * ease;
  const place = music.duration > 0 ? music.currentTime / music.duration : 0;
  skyPlace += (place - skyPlace) * (1 - Math.exp(-step * 6));
  hearSky(step);
}

function spotOnSky(point, figure) {
  const reach = 0.35 + 0.65 * figure.lit;
  return { x: point.x + skyDrift.x * reach, y: point.y + skyDrift.y * reach };
}

function roadAt(points, place) {
  const next = points.findIndex((point) => point.at > place);
  if (next === 0) {
    return 0;
  }
  if (next === -1) {
    return points.length - 1;
  }
  const from = points[next - 1].at;
  return next - 1 + (place - from) / (points[next].at - from);
}

function traceRoad(spots, reach) {
  const whole = Math.min(Math.floor(reach), spots.length - 1);
  const part = reach - whole;
  starPen.beginPath();
  starPen.moveTo(spots[0].x, spots[0].y);
  for (let i = 1; i <= whole; i++) {
    starPen.lineTo(spots[i].x, spots[i].y);
  }
  const end = { ...spots[whole] };
  if (part > 0 && whole < spots.length - 1) {
    end.x += (spots[whole + 1].x - end.x) * part;
    end.y += (spots[whole + 1].y - end.y) * part;
    starPen.lineTo(end.x, end.y);
  }
  starPen.stroke();
  return end;
}

function drawGlow(glow, spot, wide) {
  starPen.drawImage(glow, spot.x - wide / 2, spot.y - wide / 2, wide, wide);
}

function drawFigure(figure, index) {
  const spots = figure.points.map((point) => spotOnSky(point, figure));
  const soft = figure.walk * figure.walk * (3 - 2 * figure.walk);
  starPen.lineWidth = 1;
  starPen.strokeStyle = `rgb(150 200 255 / ${0.17 + 0.42 * figure.lit})`;
  if (soft > 0) {
    traceRoad(spots, soft * (spots.length - 1));
  }
  const playing = index === currentTrack && music.duration > 0;
  const road = playing ? roadAt(figure.points, skyPlace) : -1;
  if (playing) {
    starPen.lineWidth = 1.5;
    starPen.strokeStyle = 'rgb(255 210 130 / 0.85)';
    const star = traceRoad(spots, road);
    starPen.globalAlpha = 0.6;
    drawGlow(goldGlow, star, 74 + 46 * skyLevel);
    skyRover.style.transform = `translate3d(${star.x}px, ${star.y}px, 0)`;
  }
  figure.points.forEach((point, i) => {
    const beat = playing ? skyBands[(i * 5) % 16] : 0;
    const shine = 0.56 + 0.12 * Math.sin(skyTime * (0.7 + (i % 5) * 0.3) + i * 2.1 + index);
    const pointed = index === nearTrack && i === nearSpot ? 1 : 0;
    starPen.globalAlpha = Math.min(1, shine + 0.42 * figure.lit + 0.4 * beat + pointed);
    drawGlow(i <= road ? goldGlow : iceGlow, spots[i], 20 * point.size * (0.72 + 0.5 * figure.lit + 0.95 * beat + 0.8 * pointed));
  });
  starPen.globalAlpha = 1;
}

function drawSea() {
  const { width, height } = skySea;
  const ratio = width / skySea.clientWidth;
  seaPen.clearRect(0, 0, width, height);
  for (let y = 0; y < height; y += 2) {
    const d = y / height;
    const from = skyStars.height - 2 - Math.round(y * 3.3 + Math.sin(skyTime * 1.6 + d * 34) * 3 * d);
    if (from < 0) {
      break;
    }
    const sway = (Math.sin(d * 46 - skyTime * 2.1) * (1 + 7 * d) + Math.sin(d * 19 + skyTime * 1.1) * 4 * d) * ratio * (1 + 1.6 * skyLevel);
    seaPen.globalAlpha = Math.pow(1 - d, 0.8);
    seaPen.drawImage(skyStars, 0, from, width, 2, sway, y, width, 2);
  }
  const wide = width / 8;
  skyBands.forEach((loud, i) => {
    if (loud > 0.02) {
      const tall = (10 + loud * 40) * ratio;
      seaPen.globalAlpha = Math.min(1, loud * 0.7);
      seaPen.drawImage(iceGlow, (width * (i + 0.5)) / 16 - wide / 2, -tall / 2, wide, tall);
    }
  });
  seaPen.globalAlpha = 1;
}

function drawSky() {
  starPen.clearRect(0, 0, skyStars.clientWidth, skyStars.clientHeight);
  figures.forEach(drawFigure);
  skyRover.style.visibility = currentTrack !== -1 && music.duration > 0 ? 'inherit' : 'hidden';
  skyDust.style.transform = `translate3d(${skyDrift.x * 0.35}px, ${skyDrift.y * 0.35}px, 0)`;
  drawSea();
}

function tickSky(now) {
  skyFrame = 0;
  if (skyOpen === false || document.hidden) {
    return;
  }
  const step = Math.min((now - skyLast) / 1000, 0.05);
  skyLast = now;
  stepSky(step);
  drawSky();
  wakeSky();
}

function wakeSky() {
  if (skyFrame === 0 && skyOpen && reduceMotion === false) {
    skyFrame = requestAnimationFrame(tickSky);
  }
}

function settleSky() {
  if (skyOpen && reduceMotion) {
    figures.forEach((figure, index) => {
      figure.walk = 1;
      figure.lit = index === nearTrack ? 1 : index === currentTrack ? 0.8 : 0;
    });
    skyPlace = music.duration > 0 ? music.currentTime / music.duration : 0;
    drawSky();
  }
}

function openSky() {
  if (skyOpen || musicList.children.length === 0) {
    return;
  }
  placeSky();
  skyOpen = true;
  skyLast = performance.now();
  figures.forEach((figure, index) => {
    figure.walk = 0;
    figure.wait = 0.16 + (figures.length - 1 - index) * 0.08;
  });
  settleSky();
  wakeSky();
}

function closeSky() {
  skyOpen = false;
  pointAt(-1, -1);
}

function pointAt(track, spot) {
  nearTrack = track;
  nearSpot = spot;
  const point = figures[track]?.points[spot];
  const seconds = musicList.children[track]?.seconds;
  const shown = point !== undefined && seconds > 0;
  if (shown) {
    const { x, y } = spotOnSky(point, figures[track]);
    const turn = Math.atan2(point.y - figures[track].y, point.x - figures[track].x);
    skyMoment.textContent = clockTime(point.at * seconds);
    skyMoment.style.transform = `translate(${x + 40 * Math.cos(turn)}px, ${y + 26 * Math.sin(turn)}px) translate(-50%, -50%)`;
  }
  skyMoment.classList.toggle('is-shown', shown);
  settleSky();
}

function findSpot(event) {
  const item = event.target.closest('.music-list li');
  const track = [...musicList.children].indexOf(item);
  const box = musicPanel.getBoundingClientRect();
  const x = event.clientX - box.left;
  const y = event.clientY - box.top;
  if (event.pointerType === 'mouse' && reduceMotion === false) {
    skyDrift.goalX = (0.5 - x / box.width) * 22;
    skyDrift.goalY = (0.5 - y / box.height) * 12;
  }
  let least = event.pointerType === 'mouse' ? 20 : 26;
  let spot = -1;
  figures[track]?.points.forEach((point, i) => {
    const star = spotOnSky(point, figures[track]);
    const far = Math.hypot(star.x - x, star.y - y);
    if (far < least) {
      least = far;
      spot = i;
    }
  });
  if (track !== nearTrack || spot !== nearSpot) {
    pointAt(track, spot);
  }
}

function playFrom(track, part) {
  if (track === currentTrack && music.duration > 0) {
    music.currentTime = part * music.duration;
    if (musicToggle.getAttribute('aria-pressed') === 'false') {
      setMusic(true);
    }
    return;
  }
  music.addEventListener(
    'loadedmetadata',
    () => {
      if (currentTrack === track) {
        music.currentTime = part * music.duration;
      }
    },
    { once: true }
  );
  pickTrack(track);
}

musicPanel.addEventListener('pointermove', findSpot);
musicPanel.addEventListener('pointerdown', findSpot);

musicPanel.addEventListener('pointerleave', (event) => {
  if (event.pointerType === 'mouse') {
    pointAt(-1, -1);
  }
});

musicList.addEventListener(
  'click',
  (event) => {
    const track = [...musicList.children].indexOf(event.target.closest('li'));
    if (track === nearTrack && nearSpot !== -1) {
      event.stopPropagation();
      playFrom(track, figures[track].points[nearSpot].at);
    }
  },
  true
);

musicList.addEventListener('focusin', (event) => {
  if (event.target.matches(':focus-visible')) {
    pointAt([...musicList.children].indexOf(event.target.closest('li')), -1);
  }
});

musicList.addEventListener('focusout', () => {
  pointAt(-1, -1);
});

musicList.addEventListener('keydown', (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  const track = [...musicList.children].indexOf(event.target.closest('li'));
  if (step !== undefined && figures[track] !== undefined) {
    event.preventDefault();
    event.stopPropagation();
    const last = figures[track].points.length - 1;
    pointAt(track, gsap.utils.clamp(-1, last, (track === nearTrack ? nearSpot : -1) + step));
  }
});

for (const kind of ['animationstart', 'transitionend', 'transitioncancel']) {
  musicPanel.addEventListener(kind, (event) => {
    if (event.target === musicPanel) {
      if (getComputedStyle(musicPanel).visibility === 'visible') {
        openSky();
      } else {
        closeSky();
      }
    }
  });
}

music.addEventListener('statechange', settleSky);
music.addEventListener('timeupdate', settleSky);

window.addEventListener('resize', () => {
  if (skyOpen) {
    placeSky();
    settleSky();
  }
});

document.addEventListener('visibilitychange', () => {
  skyLast = performance.now();
  wakeSky();
});

window.addEventListener('load', () => {
  setTimeout(whenStill, 3400, () => {
    if (musicList.children.length > 0) {
      placeSky();
    }
  });
});
