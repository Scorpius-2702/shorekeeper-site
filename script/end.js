function buildDawn(canvas, image) {
  const board = openCanvas(
    canvas,
    `#version 300 es
    precision highp float;
    uniform sampler2D art;
    uniform vec4 fit;
    uniform vec2 land;
    uniform float dawn;
    out vec4 color;
    void main() {
      vec2 at = (vec2(gl_FragCoord.x, fit.w - gl_FragCoord.y) - fit.xy) / fit.z;
      vec2 uv = at / vec2(3360.0, 1440.0);
      if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) { color = vec4(0.0); return; }
      vec3 tex = texture(art, uv).rgb;
      vec3 wide = textureLod(art, uv, 5.0).rgb;
      float lum = dot(tex, vec3(0.3, 0.59, 0.11));
      float spark = max(lum - dot(wide, vec3(0.3, 0.59, 0.11)), 0.0);
      vec3 night = tex * vec3(0.105, 0.165, 0.30) + spark * vec3(0.30, 0.62, 0.95) * 0.9;
      vec2 away = (at - land) * vec2(1.0, 1.35);
      float when = length(away) / 2500.0 - lum * 0.16 - spark * 0.5;
      float open = smoothstep(when, when + 0.30, dawn * 1.42 - 0.16);
      float front = smoothstep(when - 0.02, when + 0.08, dawn * 1.42 - 0.16) * (1.0 - open);
      vec3 shown = mix(night, tex, open) + front * (spark * 2.2 + lum * lum * 0.35) * vec3(1.0, 0.86, 0.62);
      float cover = 1.0 - smoothstep(0.985, 1.0, open);
      color = vec4(shown * cover, cover);
    }`
  );
  if (board === null) {
    return null;
  }
  const { gl, place } = board;
  const dawn = { value: 0 };
  loadPicture(board, 0, 'art', image);
  gl.uniform2f(place('land'), 1920, 910);
  dawn.size = () => fitCanvas(board, image, 3360);
  dawn.draw = () => {
    gl.uniform1f(place('dawn'), dawn.value);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (dawn.value < 1) {
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
  dawn.size();
  return dawn;
}

const endScreen = document.querySelector('#end');
const endScene = document.querySelector('.end-scene');
const endArt = document.querySelector('.end-art');
const endNight = document.querySelector('.end-night');
const endRing = document.querySelector('.end-ring');
const endTails = document.querySelectorAll('.end-path path');
const endStar = document.querySelector('.end-star');
const endStarShape = endStar.querySelector('svg');
const endName = endScreen.querySelector('figcaption');
const endQuote = document.querySelector('.end-quote p');
const quoteLines = [...endQuote.childNodes]
  .filter((node) => node.nodeType === Node.TEXT_NODE)
  .map((node) => node.textContent.replace(/\s+/g, ' ').trim())
  .filter((line) => line !== '')
  .flatMap((line) => line.split(/(?<=[a-z][.:]) /));
const quoteGlyphs = '01';
const quoteTimes = [
  [0.1, 0.45],
  [0.42, 0.5],
  [0.78, 0.55],
  [1.2, 0.62]
];
const landTime = 1.82;
const brightSky = { value: 1, size: () => true, draw: () => {} };
let quoteSpans = [];
let quoteFrame = -1;
let quoteBeat = 0;
let quoteTimeline = null;
let endTimeline = null;
let endPhase = 'rest';
let starAshore = true;
let dawn = null;
let dawnCalled = false;

function writeLine(index, part) {
  const line = quoteLines[index];
  const span = quoteSpans[index];
  const done = Math.floor(line.length * part);
  const head = part === 0 ? 0 : Math.min(5, line.length - done);
  const written = line.slice(0, done) || (head === 0 ? ' ' : '');
  if (head === 0 && span.textContent === written) {
    return;
  }
  span.textContent = written;
  if (head > 0) {
    const noise = document.createElement('i');
    for (let i = done; i < done + head; i++) {
      noise.textContent += line[i] === ' ' ? ' ' : quoteGlyphs[((i * 5 + quoteBeat * 3) % 7) % 2];
    }
    span.append(noise);
  }
}

function drawQuote(time) {
  const frame = Math.floor(time * 60);
  if (frame === quoteFrame && time < landTime) {
    return;
  }
  quoteFrame = frame;
  quoteBeat = Math.floor(time * 13);
  for (let i = 0; i < quoteLines.length; i++) {
    const [start, length] = quoteTimes[Math.min(i, 3)];
    writeLine(i, gsap.utils.clamp(0, 1, (time - start) / length));
  }
}

function updateNavStar() {
  gsap.set(navStar, { autoAlpha: currentScreen === endScreen && starAshore ? 0 : 1 });
}

function restStar() {
  endPhase = 'rest';
  starAshore = true;
  quoteTimeline?.kill();
  endTimeline?.kill();
  drawQuote(landTime);
  for (const path of endTails) {
    path.removeAttribute('d');
  }
  endStar.classList.remove('is-flying');
  gsap.set([endScene, endRing, endStar, endStarShape, endName], { clearProps: 'all' });
  if (dawn !== null) {
    dawn.value = 1;
    dawn.draw();
  }
}

function nightfall() {
  restStar();
  endPhase = 'night';
  starAshore = false;
  updateNavStar();
  drawQuote(0);
  gsap.set([endStar, endName], { opacity: 0 });
  if (dawn === null) {
    gsap.set(endScene, { autoAlpha: 0 });
    return;
  }
  dawn.value = 0;
  dawn.draw();
}

function decodeQuote() {
  if (endPhase !== 'night') {
    nightfall();
  }
  endPhase = 'landing';
  const pen = { time: 0 };
  gsap.set(endName, { clearProps: 'opacity' });
  quoteTimeline = gsap.timeline();
  quoteTimeline
    .to(pen, { time: landTime, duration: landTime, ease: 'none', onUpdate: () => drawQuote(pen.time) }, 0)
    .from(endName, { opacity: 0, duration: 0.7 }, 2.1);
  if (dawn !== null) {
    buildLanding();
  }
}

function buildLanding() {
  const tall = window.matchMedia('(max-aspect-ratio: 1/1)').matches || phoneScreen.matches;
  const scene = endScene.getBoundingClientRect();
  const from = navStar.getBoundingClientRect();
  const art = endArt.getBoundingClientRect();
  const px = art.width / 3360;
  const to = { x: art.left - scene.left + 1920 * px, y: art.top - scene.top + 874 * px };
  const start = tall
    ? { x: scene.width * 0.72, y: -20 }
    : { x: from.left - scene.left + from.width / 2, y: from.top - scene.top + from.height / 2 };
  const pull = tall
    ? { x: scene.width, y: to.y * 0.5 }
    : { x: start.x + scene.width * 0.3, y: start.y + scene.height * 0.04 };
  for (const path of endTails) {
    path.setAttribute('d', `M${start.x} ${start.y}Q${pull.x} ${pull.y} ${to.x} ${to.y}`);
  }
  const long = endTails[0].getTotalLength();
  const fly = { t: 0 };
  const draw = () => {
    const spot = endTails[0].getPointAtLength(long * fly.t);
    const speed = Math.min(1, fly.t * 3) * Math.min(1, (1 - fly.t) * 8);
    gsap.set(endStar, { x: spot.x, y: spot.y });
    [0.3, 0.17, 0.07].forEach((part, i) => {
      const size = Math.min(long * part * speed, long * fly.t);
      endTails[i].style.strokeDasharray = `${size} ${long * 2}`;
      endTails[i].style.strokeDashoffset = size - long * fly.t;
      endTails[i].style.visibility = size < 1 ? 'hidden' : '';
    });
  };
  draw();
  endStar.classList.add('is-flying');
  endTimeline = gsap.timeline({ onComplete: restStar });
  endTimeline
    .set(endStar, { opacity: 1 }, 0.4)
    .to(fly, { t: 1, duration: landTime - 0.4, ease: 'power2.in', onUpdate: draw }, 0.4)
    .to(dawn, { value: 1, duration: 2.5, ease: 'sine.inOut', onUpdate: () => dawn.draw() }, 1.74)
    .fromTo(
      endRing,
      { scale: 0.05, opacity: 0.95 },
      { scale: 1, opacity: 0, duration: 1.1, ease: 'power2.out', immediateRender: false },
      1.8
    )
    .fromTo(
      endStarShape,
      { scaleX: 1.5, scaleY: 0.4, transformOrigin: '50% 100%' },
      { scaleX: 1, scaleY: 1, duration: 0.7, ease: 'elastic.out(1, 0.5)', immediateRender: false },
      landTime
    )
    .call(
      () => {
        starAshore = true;
        updateNavStar();
      },
      null,
      0.4
    )
    .call(() => endStar.classList.remove('is-flying'), null, landTime);
}

function raiseDawn() {
  dawn = buildDawn(endNight, endArt) ?? brightSky;
  dawn.value = endPhase === 'rest' ? 1 : 0;
  dawn.draw();
  gsap.to(endScene, { autoAlpha: 1, duration: 0.4 });
  if (endPhase === 'landing') {
    buildLanding();
  }
}

function fetchDawn() {
  const decode = () => {
    endArt
      .decode()
      .then(() => whenStill(raiseDawn))
      .catch((error) => {
        console.warn('The dawn picture did not load', error);
      });
  };
  endArt.loading = 'eager';
  if (endArt.complete) {
    decode();
    return;
  }
  endArt.addEventListener('load', () => whenStill(decode), { once: true });
}

function watchEnd() {
  if (screenTimeline === null) {
    updateNavStar();
  }
  if (reduceMotion === false && dawnCalled === false && ['story', 'black-shores', 'end'].includes(currentScreen.id)) {
    dawnCalled = true;
    whenStill(fetchDawn);
  }
}

function setupQuote() {
  const spoken = document.createElement('span');
  spoken.className = 'visually-hidden';
  spoken.textContent = quoteLines.join(' ');
  const shown = document.createElement('span');
  shown.setAttribute('aria-hidden', 'true');
  quoteSpans = quoteLines.map((line) => {
    const span = document.createElement('span');
    span.className = 'quote-line';
    span.textContent = line;
    shown.append(span);
    return span;
  });
  endQuote.replaceChildren(spoken, shown);
  new MutationObserver(watchEnd).observe(pageHeader, { attributes: true, attributeFilter: ['data-screen'] });
  watchEnd();
  if (reduceMotion) {
    return;
  }
  endNight.addEventListener('webglcontextlost', () => {
    dawn = brightSky;
    endNight.hidden = true;
  });
  window.addEventListener('resize', () => {
    if (dawn === null || dawn.size() === false) {
      return;
    }
    if (endPhase === 'landing') {
      restStar();
      updateNavStar();
    } else {
      dawn.draw();
    }
  });
  arrivals.end = {
    loose: 'top 30%',
    star: () => (starAshore ? endStar : null),
    prepare: nightfall,
    enter: (line, { land }) => {
      line.call(land, null, 0.5);
      return true;
    },
    arrive: decodeQuote,
    rest: restStar,
    leave: () => {
      quoteTimeline?.pause();
      endTimeline?.pause();
      gsap.set([endStar, navStar], { autoAlpha: 0 });
      gsap.to(navStar, { autoAlpha: 1, duration: 0.15, delay: 0.26 });
      screenTimeline.call(restStar, null, 0.2);
    }
  };
}
