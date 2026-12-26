const stairSteps = [
  [
    [[0, 700], [488, 826], [488, 892], [1300, 978], [1590, 1004], [1590, 1100], [1300, 1062], [455, 985],
     [75, 1044], [0, 1060]],
    [[75, 1106], [550, 1170], [1000, 1264], [1700, 1354], [2560, 1472], [1240, 1442], [600, 1327], [0, 1234]]
  ],
  [
    [[70, 1042], [550, 1098], [1000, 1153], [1700, 1243], [2560, 1362], [2560, 1472], [1700, 1354], [1000, 1264],
     [550, 1170], [70, 1106]]
  ],
  [
    [[485, 826], [1000, 850], [1300, 868], [1560, 885], [1560, 1000], [1300, 978], [1000, 948], [485, 892]],
    [[2060, 935], [2380, 965], [2380, 1060], [2060, 1010]]
  ],
  [
    [[796, 680], [1000, 680], [1300, 684], [1620, 688], [1620, 758], [1300, 750], [1000, 744], [796, 734]],
    [[2180, 698], [2560, 704], [2560, 792], [2180, 747]]
  ],
  [
    [[1038, 568], [1300, 564], [1660, 558], [1660, 616], [1300, 616], [1038, 614]],
    [[2060, 546], [2560, 541], [2560, 618], [2060, 618]]
  ],
  [
    [[1236, 484], [1400, 476], [1650, 464], [1650, 518], [1400, 528], [1236, 532]],
    [[2060, 438], [2560, 428], [2560, 514], [2060, 507]]
  ],
  [
    [[1403, 410], [1640, 398], [1640, 442], [1403, 450]],
    [[2000, 393], [2250, 394], [2560, 378], [2560, 428], [2250, 448], [2000, 448]]
  ],
  [
    [[1990, 326], [2250, 312], [2560, 294], [2560, 368], [2250, 384], [1990, 388]]
  ],
  [
    [[1890, 280], [2060, 256], [2250, 246], [2560, 222], [2560, 292], [2250, 312], [2060, 322], [1890, 332]]
  ]
];

const stairBody = [
  [[1280, 258], [1400, 228], [1562, 230], [1582, 254], [1612, 256], [1636, 306], [1690, 250], [1765, 229],
   [1830, 242], [1905, 300], [1952, 320], [2072, 386], [2169, 460], [2164, 498], [2249, 660], [2190, 628],
   [2137, 533], [2117, 513], [2103, 462], [2043, 450], [2013, 418], [1995, 450], [2072, 478], [2040, 492],
   [2062, 553], [2075, 633], [2125, 680], [2193, 627], [2180, 690], [2197, 703], [2213, 743], [2263, 733],
   [2277, 767], [2377, 767], [2387, 800], [2463, 800], [2497, 820], [2560, 810], [2560, 1440], [2400, 1440],
   [2377, 1140], [2350, 1040], [2263, 953], [2190, 867], [2195, 900], [2170, 947], [2157, 1020], [2130, 1053],
   [2050, 1077], [1950, 1042], [1900, 985], [1852, 1040], [1845, 1160], [1822, 1230], [1840, 1310], [1740, 1378],
   [1652, 1342], [1690, 1290], [1715, 1250], [1734, 1190], [1760, 1080], [1771, 960], [1766, 840], [1739, 790],
   [1693, 800], [1639, 890], [1585, 980], [1551, 1040], [1562, 1110], [1540, 1170], [1558, 1205], [1500, 1272],
   [1440, 1287], [1400, 1236], [1430, 1190], [1450, 1150], [1472, 1095], [1492, 1060], [1505, 1000], [1533, 945],
   [1556, 885], [1577, 825], [1597, 765], [1619, 705], [1650, 636], [1660, 595], [1652, 552], [1650, 482],
   [1630, 492], [1612, 436], [1625, 420], [1565, 497], [1520, 500], [1530, 436], [1495, 422], [1382, 428],
   [1445, 380], [1400, 340]],
  [[870, 1005], [945, 945], [1040, 982], [1130, 965], [1240, 1028], [1500, 1018], [1500, 1095], [1200, 1068],
   [1060, 1000]]
];

const stairEnds = [[75, 1050], [490, 870], [800, 690], [1043, 600], [1242, 499]];

function buildStairs(canvas, image) {
  const board = openCanvas(
    canvas,
    `#version 300 es
    precision highp float;
    uniform sampler2D art;
    uniform sampler2D body;
    uniform sampler2D keysA;
    uniform sampler2D keysB;
    uniform sampler2D keysC;
    uniform vec4 fit;
    uniform float glow[9];
    uniform vec3 dawn;
    uniform vec3 lamp;
    uniform float night;
    out vec4 color;
    float weigh(vec3 g, vec3 w) { return dot(max(g - 1.0, 0.0), w); }
    float shut(vec3 g, vec3 w) { return dot(1.0 - min(g, 1.0), w); }
    void main() {
      vec2 at = (vec2(gl_FragCoord.x, fit.w - gl_FragCoord.y) - fit.xy) / fit.z;
      vec2 uv = at / vec2(2560.0, 1440.0);
      if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) { color = vec4(0.0, 0.0, 0.0, night); return; }
      vec3 tex = texture(art, uv).rgb;
      vec3 soft = textureLod(art, uv, 4.6 + log2(float(textureSize(art, 0).x) / 2560.0)).rgb;
      float free = 1.0 - texture(body, uv).r;
      vec3 ga = vec3(glow[0], glow[1], glow[2]), gb = vec3(glow[3], glow[4], glow[5]), gc = vec3(glow[6], glow[7], glow[8]);
      vec3 wa = texture(keysA, uv).rgb, wb = texture(keysB, uv).rgb, wc = texture(keysC, uv).rgb;
      vec3 sa = textureLod(keysA, uv, 3.2).rgb, sb = textureLod(keysB, uv, 3.2).rgb, sc = textureLod(keysC, uv, 3.2).rgb;
      float sharp = (weigh(ga, wa) + weigh(gb, wb) + weigh(gc, wc)) * free;
      float wide = (weigh(ga, sa) + weigh(gb, sb) + weigh(gc, sc)) * free;
      float off = min(shut(ga, wa) + shut(gb, wb) + shut(gc, wc), 1.0) * free;
      float bright = smoothstep(0.16, 0.7, max(tex.b, tex.g));
      vec3 light = tex * (1.08 - tex) * bright * 1.9 * sharp + soft * vec3(0.34, 0.5, 1.0) * 0.55 * wide;
      vec2 away = (at - lamp.xy) * vec2(1.0, 1.5);
      vec3 gold = (tex * 1.5 + soft * 0.6) * vec3(1.0, 0.78, 0.46) * exp(-dot(away, away) / 44000.0) * lamp.z;
      float reach = 1.0 - smoothstep(0.0, 1.0, distance(at, dawn.xy) / dawn.z);
      float dark = night * (1.0 - reach);
      dark = max(dark, night * off * mix(0.45, 1.0, bright));
      color = vec4(light * (1.0 - dark) + gold * free * (1.0 - 0.45 * dark), dark);
    }`
  );
  if (board === null) {
    return null;
  }
  const { gl, place } = board;
  const spots = { glow: place('glow'), dawn: place('dawn'), lamp: place('lamp'), night: place('night') };

  const paint = (width, height, groups) => {
    const sheet = document.createElement('canvas');
    sheet.width = width;
    sheet.height = height;
    const pen = sheet.getContext('2d');
    pen.fillRect(0, 0, width, height);
    pen.scale(width / 2560, height / 1440);
    pen.globalCompositeOperation = 'lighter';
    groups.forEach((shapes, i) => {
      pen.fillStyle = ['#f00', '#0f0', '#00f'][i];
      for (const shape of shapes) {
        pen.beginPath();
        shape.forEach(([x, y]) => pen.lineTo(x, y));
        pen.fill();
      }
    });
    return sheet;
  };
  loadPicture(board, 0, 'art', image);
  loadPicture(board, 1, 'body', paint(512, 288, [stairBody]));
  loadPicture(board, 2, 'keysA', paint(768, 432, stairSteps.slice(0, 3)));
  loadPicture(board, 3, 'keysB', paint(768, 432, stairSteps.slice(3, 6)));
  loadPicture(board, 4, 'keysC', paint(768, 432, stairSteps.slice(6, 9)));

  const stairs = {
    glow: new Float32Array(9).fill(1),
    push: new Float32Array(9),
    lamp: 0,
    night: 0,
    dawnX: 0,
    dawnY: 1440,
    dawnR: 4000
  };
  stairs.size = () => fitCanvas(board, image, 2560);
  stairs.draw = () => {
    gl.uniform1fv(spots.glow, stairs.glow);
    gl.uniform3f(spots.dawn, stairs.dawnX, stairs.dawnY, stairs.dawnR);
    gl.uniform3f(spots.lamp, starAt.x, starAt.y, stairs.lamp);
    gl.uniform1f(spots.night, stairs.night);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const inside = (shape, x, y) => {
    let hit = false;
    for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
      const [ax, ay] = shape[i];
      const [bx, by] = shape[j];
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) {
        hit = !hit;
      }
    }
    return hit;
  };
  stairs.keyAt = (clientX, clientY) => {
    const box = image.getBoundingClientRect();
    const x = ((clientX - box.left) / box.width) * 2560;
    const y = ((clientY - box.top) / box.height) * 1440;
    if (stairBody.some((shape) => inside(shape, x, y))) {
      return -1;
    }
    return stairSteps.findIndex((shapes) => shapes.some((shape) => inside(shape, x, y)));
  };
  stairs.size();
  return stairs;
}

const homeScreen = document.querySelector('#home');
const homeArt = document.querySelector('.home-art');
const homeLight = document.querySelector('.home-light');
const homeStar = document.querySelector('.home-star');
const homePath = document.querySelector('.home-path');
const homeTails = homePath.querySelectorAll('path');
const homePlay = document.querySelector('.home-play');
const homeIntro = gsap.timeline({ paused: true });
const homeClimb = gsap.timeline({ paused: true });
const homeArtIn = gsap.fromTo(
  homeArt,
  { autoAlpha: 0 },
  { autoAlpha: 1, duration: 0.6, ease: 'power2.out', paused: true, immediateRender: false }
);
const starAt = { x: -60, y: 120 };
const earSlow = new Float32Array(9);
const earBands = [
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 6],
  [6, 9],
  [9, 13],
  [13, 20],
  [20, 32],
  [32, 56]
];
let stairs = null;
let stairFrame = 0;
let stairLast = 0;
let stairKey = -1;
let homeInView = true;
let homeRests = true;
let homeEarly = null;
let wordsOut = false;
let wordTweens = [];

function wakeStairs() {
  if (stairFrame === 0 && stairs !== null && homeInView) {
    stairLast = performance.now();
    stairFrame = requestAnimationFrame(tickStairs);
  }
}

function tickStairs(now) {
  if (stairs === null || homeInView === false) {
    stairFrame = 0;
    return;
  }
  const step = gsap.utils.clamp(0, 0.05, (now - stairLast) / 1000);
  stairLast = now;
  let busy = homeClimb.isActive() || listening();
  if (listening()) {
    hearKeys(step);
  }
  if (homeClimb.isActive() === false) {
    for (let i = 0; i < 9; i++) {
      stairs.push[i] *= Math.exp(-step * 4.6);
      const gap = 1 + stairs.push[i] - stairs.glow[i];
      stairs.glow[i] += gap * (1 - Math.exp(-step * 13));
      if (Math.abs(gap) > 0.004 || stairs.push[i] > 0.004) {
        busy = true;
      }
    }
  }
  stairs.draw();
  stairFrame = busy ? requestAnimationFrame(tickStairs) : 0;
}

function strikeKey(key, power) {
  if (stairs === null || key < 0) {
    return;
  }
  stairs.push[key] = Math.max(stairs.push[key], 1.5 * power * (key === 0 ? 0.6 : 1));
  wakeStairs();
}

function setStairs() {
  stairs = buildStairs(homeLight, homeArt);
  if (stairs !== null) {
    stairs.lamp = 0.45;
    placeLamp();
  }
  wakeStairs();
}

function hearKeys(step) {
  ear.node.getByteFrequencyData(ear.bins);
  const level = Math.max(music.volume, 0.05);
  earBands.forEach(([from, to], key) => {
    let sum = 0;
    for (let i = from; i < to; i++) {
      sum += ear.bins[i];
    }
    const loud = sum / (to - from) / 255 / Math.pow(level, 0.35);
    const jump = loud - earSlow[key];
    earSlow[key] += jump * (1 - Math.exp(-step * 7.7));
    if (jump > 0.07) {
      strikeKey(key, Math.min(0.8, jump * 3.2));
    }
  });
}

function showPlaying() {
  const on = musicToggle.getAttribute('aria-pressed') === 'true';
  const track = musicTracks[Math.max(currentTrack, 0)];
  homePlay.setAttribute('aria-pressed', String(on));
  homePlay.querySelector('path').setAttribute('d', on ? 'M5 3h5v18H5zM14 3h5v18h-5z' : 'M5 3v18l15-9z');
  if (track !== undefined) {
    homePlay.querySelector('span').textContent = trackNames(track)[0];
    homePlay.hidden = false;
  }
}

function buildWords(tall) {
  const title = SplitText.create('.home-name', { type: 'chars', mask: 'chars' });
  const greet = SplitText.create('.tagline', { type: 'words', mask: 'words' });
  homeIntro.from(
    title.chars,
    {
      yPercent: 105,
      duration: 0.7,
      ease: 'power4.out',
      stagger: { each: tall ? 0.035 : 0.028, from: 'end' }
    },
    0
  );
  homeIntro.from(greet.words, { yPercent: 110, duration: 0.55, ease: 'power4.out', stagger: 0.05 }, 0);
  homeIntro.from(homePlay, { autoAlpha: 0, x: tall ? 0 : 18, duration: 0.5, ease: 'power3.out' }, 0);
  wordTweens = homeIntro.getChildren(false);
  homeIntro.eventCallback('onComplete', () => {
    title.revert();
    greet.revert();
    gsap.set(homePlay, { clearProps: 'all' });
  });
}

function sayWords(times) {
  if (wordsOut) {
    return;
  }
  wordsOut = true;
  wordTweens.forEach((tween, i) => tween.startTime(times[i]));
  homeIntro.play(0);
}

function setStar() {
  homeStar.style.setProperty('--sx', starAt.x);
  homeStar.style.setProperty('--sy', starAt.y);
}

function curve(knots) {
  const last = knots.length - 1;
  const slope = (i) => (knots[i + 1][1] - knots[i][1]) / (knots[i + 1][0] - knots[i][0]);
  const lean = knots.map((knot, i) => {
    if (i === 0 || i === last || slope(i - 1) * slope(i) <= 0) {
      return 0;
    }
    return (2 * slope(i - 1) * slope(i)) / (slope(i - 1) + slope(i));
  });
  return (time) => {
    const t = gsap.utils.clamp(knots[0][0], knots[last][0], time);
    let i = 0;
    while (i < last - 1 && t > knots[i + 1][0]) {
      i += 1;
    }
    const [from, a] = knots[i];
    const [to, b] = knots[i + 1];
    const long = to - from;
    const k = (t - from) / long;
    return (
      a * (1 + 2 * k) * (1 - k) * (1 - k) +
      lean[i] * long * k * (1 - k) * (1 - k) +
      b * k * k * (3 - 2 * k) -
      lean[i + 1] * long * k * k * (1 - k)
    );
  };
}

function runStar(paths, spread) {
  const { time, x, y, wave, reach } = paths;
  const clock = { t: 0 };
  const smooth = gsap.utils.pipe(gsap.utils.clamp(0, 1), (k) => k * k * (3 - 2 * k));
  const points = [];
  for (let t = 0; t <= time; t += 0.02) {
    points.push(`${x(t).toFixed(1)} ${(y(t) - 30).toFixed(1)}`);
  }
  for (const tail of homeTails) {
    tail.setAttribute('d', `M${points.join('L')}`);
  }
  const long = homeTails[0].getTotalLength();
  const steps = Array.from({ length: 81 }, (_, i) => (i * time) / 80);
  const gone = [0];
  for (let i = 1; i < steps.length; i++) {
    gone.push(gone[i - 1] + Math.hypot(x(steps[i]) - x(steps[i - 1]), y(steps[i]) - y(steps[i - 1])));
  }
  const flown = curve(steps.map((t, i) => [t, (gone[i] / gone[80]) * long]));
  homeClimb.set(homeStar, { autoAlpha: 1 }, 0);
  homeClimb.to(
    clock,
    {
      t: time,
      duration: time,
      ease: 'none',
      onUpdate: () => {
        const { t } = clock;
        starAt.x = x(t);
        starAt.y = y(t);
        setStar();
        const now = wave(t);
        for (let i = 0; i < 9; i++) {
          const gap = now - spread(i);
          stairs.glow[i] = smooth((gap + 1.3) / 1.6) * (1 + (i === 0 ? 0.45 : 0.95) * Math.exp(-gap * gap * 1.5));
        }
        stairs.dawnX = x(t - 0.05) + 150;
        stairs.dawnY = y(t - 0.05) + 30;
        stairs.dawnR = Math.max(1, reach(t));
        stairs.lamp = 1 - 0.55 * smooth((t - time + 1.2) / 1.2);
        const far = flown(t);
        const speed = (far - flown(t - 0.05)) / 0.05;
        [0.34, 0.24, 0.12].forEach((part, i) => {
          const size = Math.min(speed * part, far);
          homeTails[i].style.strokeDasharray = `${size} ${long * 2}`;
          homeTails[i].style.strokeDashoffset = size - far;
          homeTails[i].style.visibility = size < 4 ? 'hidden' : '';
        });
      }
    },
    0
  );
}

function buildFall() {
  runStar(
    {
      time: 2.7,
      x: curve([[0, 2310], [0.6, 1950], [1.35, 1452], [2.7, 1452]]),
      y: curve([[0, -480], [0.6, 60], [1.15, 420], [1.5, 474], [2.7, 474]]),
      wave: curve([[0, -2], [0.7, -1.4], [1.3, 0], [2.7, 6.6]]),
      reach: curve([[0, 1], [0.7, 300], [1.4, 1100], [2.7, 3200]])
    },
    (key) => Math.abs(key - 5)
  );
  homeClimb.to(stairs, { night: 0, duration: 1.4, ease: 'sine.inOut' }, 1.2);
  homeClimb.call(sayWords, [[0, 0.64, 0.89]], 0.35);
}

function buildClimb() {
  const beats = [0.56, 1.02, 1.44, 1.82, 2.2];
  const lifts = [58, 52, 46, 40];
  const x = [[0, -60], ...beats.map((time, i) => [time, stairEnds[i][0] + 20]), [3.5, stairEnds[4][0] + 20]];
  const y = [[0, 620], [beats[0], stairEnds[0][1]]];
  for (let i = 1; i < 5; i++) {
    const top = beats[i - 1] + (beats[i] - beats[i - 1]) * 0.62;
    y.push([top, stairEnds[i][1] - lifts[i - 1]], [beats[i], stairEnds[i][1]]);
  }
  y.push([3.5, stairEnds[4][1]]);
  runStar(
    {
      time: 3.5,
      x: curve(x),
      y: curve(y),
      wave: curve([[0, -0.9], ...beats.map((time, i) => [time, i + 1]), [3.5, 10]]),
      reach: curve([[0, 1], [0.3, 120], [beats[0], 520], [beats[2], 1250], [beats[4], 2100], [3.5, 3600]])
    },
    (key) => (key === 0 ? 1.5 : key)
  );
  homeClimb.to(stairs, { night: 0, duration: 1.5, ease: 'sine.inOut' }, 1.7);
  homeClimb.call(sayWords, [[0.86, 0.42, 0]], beats[1]);
}

function wakeHome(tall) {
  homeEarly.kill();
  setStairs();
  if (stairs === null) {
    homeArtIn.play();
    sayWords([0, 0.3, 0.45]);
    gsap.set(homeStar, { autoAlpha: 1 });
    return;
  }
  stairs.night = 0.94;
  stairs.dawnX = 75;
  stairs.dawnY = 1050;
  stairs.dawnR = 1;
  stairs.glow.fill(0);
  if (tall) {
    buildFall();
  } else {
    buildClimb();
  }
  homeClimb.eventCallback('onComplete', () => {
    homeStar.style.removeProperty('--sx');
    homeStar.style.removeProperty('--sy');
    homePath.style.visibility = 'hidden';
  });
  homeClimb.progress(0.0001).progress(0);
  stairs.draw();
  gsap.set(homeArt, { autoAlpha: 1 });
  homeClimb.play(0);
  wakeStairs();
}

function placeLamp() {
  const style = getComputedStyle(homeStar);
  starAt.x = Number(style.getPropertyValue('--sx'));
  starAt.y = Number(style.getPropertyValue('--sy'));
}

function restHome() {
  homeRests = true;
  homeEarly?.kill();
  wordsOut = true;
  homeIntro.progress(1);
  homeClimb.progress(1);
  gsap.set([homeArt, homeStar], { autoAlpha: 1 });
  if (stairs !== null) {
    stairs.glow.fill(1);
    stairs.push.fill(0);
    stairs.night = 0;
    stairs.lamp = 0.45;
    placeLamp();
    stairs.draw();
  }
}

function layStairs() {
  if (homeArt.complete === false || homeArt.naturalWidth > 0) {
    return;
  }
  const far = [1375, 1030, 730, 590, 460];
  const lips = stairEnds.map(([x, y], i) => {
    const under = `${x + (2560 - x) * 0.22} ${y + (far[i] - y) * 0.22 + 17}`;
    return `M${x} ${y}L2560 ${far[i]}M${under}L2560 ${far[i] + 17}`;
  });
  homePath.classList.add('is-stairs');
  for (const tail of homeTails) {
    tail.setAttribute('d', lips.join(''));
  }
  homeArt.addEventListener('load', () => {
    homePath.classList.remove('is-stairs');
    homePath.style.visibility = 'hidden';
  });
}

function setupHome() {
  const openedAt = document.getElementById(location.hash.slice(1));
  const tall = homeScreen.clientWidth / homeScreen.clientHeight <= 29 / 20;
  if (getComputedStyle(homeArt).visibility === 'hidden' && (openedAt === null || openedAt === homeScreen)) {
    homeRests = false;
    gsap.set([homeArt, homeStar], { autoAlpha: 0 });
    buildWords(tall);
    homeEarly = gsap.delayedCall(0.4, sayWords, [[0, 0.3, 0.45]]);
  }
  homeScreen.classList.add('is-awake');
  const painted = homeArt.decode();
  painted.catch(layStairs);
  if (reduceMotion) {
    return;
  }
  painted.then(() => {
    if (homeRests === false && homeInView && screenTimeline === null) {
      homeRests = true;
      wakeHome(tall);
      return;
    }
    restHome();
    whenStill(setStairs);
  }, restHome);
  homeLight.addEventListener('webglcontextlost', () => {
    restHome();
    stairs = null;
    homeLight.hidden = true;
  });
  homeScreen.addEventListener('pointermove', (event) => {
    if (stairs === null || homeClimb.isActive()) {
      return;
    }
    const key = stairs.keyAt(event.clientX, event.clientY);
    if (key !== stairKey) {
      stairKey = key;
      strikeKey(key, 0.6);
      strikeKey(key - 1, 0.2);
      strikeKey(Math.min(key + 1, 8), 0.2);
    }
  });
  window.addEventListener('resize', () => {
    if (stairs !== null && stairs.size()) {
      stairs.draw();
    }
  });
  new IntersectionObserver(
    (items) => {
      if (screenTimeline === null) {
        homeInView = items.at(-1).isIntersecting;
        wakeStairs();
      }
    },
    { rootMargin: '-1px' }
  ).observe(homeScreen);
}

homePlay.addEventListener('click', () => {
  setMusic(musicToggle.getAttribute('aria-pressed') === 'false');
});

music.addEventListener('statechange', showPlaying);
music.addEventListener('hear', wakeStairs);

new MutationObserver(showPlaying).observe(musicList, { childList: true });

arrivals.home = {
  star: () => homeStar,
  prepare: () => {
    restHome();
    gsap.set(homeStar, { autoAlpha: 0 });
  },
  arrive: () => {
    arrivals.home.rest();
    strikeKey(5, 0.95);
    gsap.delayedCall(0.09, () => {
      strikeKey(4, 0.55);
      strikeKey(6, 0.55);
    });
    gsap.delayedCall(0.18, () => {
      strikeKey(3, 0.3);
      strikeKey(7, 0.3);
    });
  },
  rest: () => {
    homeInView = true;
    gsap.set(homeStar, { autoAlpha: 1 });
  },
  leave: () => {
    homeInView = false;
    homeIntro.pause();
    homeClimb.pause();
    gsap.set(homeStar, { autoAlpha: 0 });
    screenTimeline.call(restHome, null, 0.2);
  }
};
