const musicPanel = document.querySelector('.music-panel');
const capeBoard = document.querySelector('.cape');
const capeStar = document.querySelector('.cape-star');
const capeBox = { width: 364, side: 44, under: 56 };
const capePainter = `#version 300 es
precision highp float;
uniform vec2 board;
uniform float grain;
uniform float size;
uniform float time;
uniform float drop;
uniform float sway;
uniform vec3 hand;
uniform vec4 waves;
uniform vec4 bands;
uniform float walk;
out vec4 paint;

float spread(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float seam(float y) {
  float t = y / size;
  return 42.0 - 33.0 * sin(3.1416 * (t * 0.98 + 0.04)) + 118.0 * pow(smoothstep(0.56, 1.1, t), 1.7);
}

float hem(float x) {
  float t = clamp((x - 190.0) / 170.0, 0.0, 1.0);
  return size + 2.0 - 34.0 * t * t + 2.4 * sin(x * 0.045 + time * 0.7) + 1.4 * sin(x * 0.09 - time * 0.5);
}

float cloth(vec2 p) {
  vec2 from = p - vec2(420.0, -330.0);
  float turn = atan(from.x, from.y);
  float far = length(from);
  float slow = sin(far * 0.0105 + time * 0.42) * 0.8 + sin(far * 0.021 - time * 0.31 + turn * 3.0) * 0.45;
  float wave = sin(turn * 9.4 + slow * 0.62 + 0.5);
  float fold = sqrt(wave * wave + 0.018) * 1.35;
  wave = sin(turn * 15.2 - slow * 0.8 + 1.9);
  fold += sqrt(wave * wave + 0.03) * 0.5 * smoothstep(380.0, 640.0, far);
  fold += sin(turn * 27.0 + slow * 1.5 + 4.1) * 0.14;
  float loose = smoothstep(330.0, 760.0, far);
  float height = fold * (10.0 + 10.0 * loose) * (1.0 + sway);
  float touch = length(p - hand.xy);
  height -= hand.z * 15.0 * exp(-touch * touch / 3400.0);
  return height;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, board.y * grain - gl_FragCoord.y) / grain - vec2(44.0, 0.0);
  float late = clamp((364.0 - p.x) / 364.0, 0.0, 1.0);
  float down = clamp(drop * 1.34 - late * 0.34, 0.0, 1.0);
  down = 1.0 - pow(1.0 - down, 3.0);
  vec2 q = p;
  q.y += (1.0 - down) * (size + 50.0);
  q.x += sway * 7.0 * sin(q.y * 0.011 + time * 5.0) * smoothstep(40.0, size - 30.0, q.y);

  float slope = (seam(q.y + 1.0) - seam(q.y - 1.0)) * 0.5;
  float inside = (q.x - seam(q.y)) / sqrt(1.0 + slope * slope);
  float below = hem(q.x) - q.y;
  float right = 355.0 + 2.2 * sin(q.y * 0.019 + time * 0.55) - 5.0 * smoothstep(size - 150.0, size - 10.0, q.y) - q.x;
  float edge = min(min(inside, below), right);
  float cover = smoothstep(-0.7, 0.7, edge);

  vec2 s = q - vec2(4.0, 20.0);
  float slopeS = (seam(s.y + 1.0) - seam(s.y - 1.0)) * 0.5;
  float shadeEdge = min(min((s.x - seam(s.y)) / sqrt(1.0 + slopeS * slopeS), hem(s.x) - s.y), 356.0 - s.x);
  float shadow = 0.62 * smoothstep(-30.0, 22.0, shadeEdge);

  float here = cloth(q);
  vec2 lean = vec2(cloth(q + vec2(1.5, 0.0)) - here, cloth(q + vec2(0.0, 1.5)) - here) / 1.5;
  vec3 normal = normalize(vec3(-lean * 1.35, 1.0));
  vec3 lamp = normalize(vec3(-0.55, -0.62, 0.74));
  float light = max(dot(normal, lamp), 0.0);
  float sheen = pow(max(dot(normal, normalize(lamp + vec3(0.0, 0.0, 1.0))), 0.0), 34.0);

  float tall = clamp(q.y / size, 0.0, 1.0);
  vec3 dye = mix(vec3(0.035, 0.23, 0.5), vec3(0.03, 0.115, 0.375), smoothstep(0.04, 0.42, tall));
  dye = mix(dye, vec3(0.035, 0.05, 0.215), smoothstep(0.36, 0.86, tall));
  dye = mix(dye, vec3(0.115, 0.08, 0.33), smoothstep(0.8, 1.05, tall) * 0.65);
  vec3 skin = dye * (0.34 + 0.84 * light) + vec3(0.08, 0.3, 0.66) * sheen * (0.3 - 0.13 * tall);

  float far = length(q - vec2(336.0, -96.0));
  float wash = 0.0;
  for (int i = 0; i < 4; i++) {
    float age = waves[i];
    if (age < 1.0) {
      float ring = far - 60.0 - age * 640.0;
      wash += exp(-ring * ring / 2600.0) * (1.0 - age) * (1.0 - age) * smoothstep(0.02, 0.34, age);
    }
  }
  skin += vec3(0.09, 0.27, 0.56) * wash * 0.5 * (0.5 + light);

  float words = smoothstep(70.0, 90.0, q.y) * smoothstep(size - 104.0, size - 124.0, q.y);
  words *= max(smoothstep(268.0, 214.0, q.x), smoothstep(262.0, 300.0, q.x));
  for (int layer = 0; layer < 2; layer++) {
    float size = layer == 0 ? 15.0 : 31.0;
    vec2 cell = (q + lean * 6.0) / size + float(layer) * 7.3;
    vec2 seat = floor(cell);
    float chance = spread(seat);
    vec2 spot = vec2(spread(seat + 3.1), spread(seat + 8.7)) * 0.7 + 0.15;
    float reach = length((fract(cell) - spot) * size);
    float power = pow(chance, layer == 0 ? 5.0 : 9.0);
    float own = bands[int(floor(spread(seat + 5.5) * 3.99))];
    float blink = 0.62 + 0.38 * sin(time * (0.7 + chance * 1.7) + chance * 40.0) + own * 1.5;
    float point = smoothstep(layer == 0 ? 0.95 : 1.35, 0.1, reach) + 0.2 * exp(-reach * reach / (layer == 0 ? 3.0 : 9.0));
    skin += vec3(0.72, 0.87, 1.0) * point * power * blink * (layer == 0 ? 0.7 : 1.1) * (1.0 - 0.72 * words);
  }

  float hemDark = smoothstep(17.0, 3.0, below);
  skin = mix(skin, vec3(0.018, 0.02, 0.07), hemDark * 0.8);
  skin += vec3(0.3, 0.42, 0.98) * smoothstep(1.7, 0.4, abs(below - 1.4)) * smoothstep(-20.0, 90.0, right) * 0.7;

  float cord = inside;
  float grey = 0.5 + 0.5 * sin(q.y * 0.021 + here * 0.11 + 0.6);
  float shine = pow(grey, 5.0) + 0.16;
  vec3 silver = mix(vec3(0.23, 0.3, 0.46), vec3(0.93, 0.97, 1.0), shine);
  float done = smoothstep(2.0, -2.0, q.y - walk) * step(0.0, walk);
  float near = hand.z * exp(-pow((q.y - hand.y) / 26.0, 2.0));
  silver = mix(silver, vec3(0.62, 0.87, 1.0), max(done * 0.85, near));
  vec3 braid = vec3(0.012, 0.018, 0.045);
  braid = mix(braid, silver, smoothstep(1.0, 0.2, abs(cord - 1.2) - 0.35));
  braid = mix(braid, silver, smoothstep(1.0, 0.2, abs(cord - 6.4) - 0.7));
  braid = mix(braid, silver * 0.8, smoothstep(1.0, 0.2, abs(cord - 11.0) - 0.15));
  skin = mix(skin * (0.4 + 0.6 * smoothstep(11.0, 34.0, cord)), braid, smoothstep(12.6, 11.6, cord));
  skin += vec3(0.2, 0.5, 0.95) * (done * 0.22 + near * 0.42) * exp(-pow(max(cord - 9.0, 0.0) / 12.0, 2.0));
  skin *= 0.4 + 0.6 * smoothstep(0.0, 13.0, right);

  float alpha = cover + shadow * (1.0 - cover);
  float roof = smoothstep(-40.0, 0.0, q.y);
  paint = vec4(skin * cover, alpha) * roof;
}`;
const capeWaves = [1, 1, 1, 1];
const capeBands = [0, 0, 0, 0];
const capeLevels = [0, 0, 0, 0];
const capeSpans = [[1, 5], [5, 14], [14, 40], [40, 110]];
const capeHand = { x: 180, y: 200, power: 0, goalX: 180, goalY: 200, goal: 0 };
const capeNow = { open: false, scale: 1, size: 450, drop: 0, sway: 0, clock: 0, last: 0, frame: 0, walk: 0, beat: 0 };
let capeBegun = null;
let cape = null;

function seamAt(y) {
  const t = y / capeNow.size;
  const soft = gsap.utils.clamp(0, 1, (t - 0.56) / 0.54);
  const rise = soft * soft * (3 - 2 * soft);
  return 42 - 33 * Math.sin(3.1416 * (t * 0.98 + 0.04)) + 118 * Math.pow(rise, 1.7);
}

function dropCape() {
  cape = { plain: true };
  musicPanel.classList.add('is-plain');
}

function buildCape() {
  if (cape !== null) {
    return;
  }
  const made = openCanvas(capeBoard, capePainter, capeBegun ?? undefined);
  if (made === null) {
    dropCape();
    return;
  }
  cape = { plain: false, gl: made.gl };
  for (const name of ['board', 'grain', 'size', 'time', 'drop', 'sway', 'hand', 'waves', 'bands', 'walk']) {
    cape[name] = made.place(name);
  }
}

function placeTracks() {
  const top = musicList.offsetTop - musicList.scrollTop;
  for (const track of musicList.querySelectorAll('.music-track')) {
    const y = (top + track.parentElement.offsetTop + track.offsetHeight * 0.45) / capeNow.scale;
    track.style.setProperty('--start', `${(seamAt(y) + 31) * capeNow.scale}px`);
  }
}

function placeCape() {
  const scale = musicPanel.clientWidth / capeBox.width;
  const height = musicPanel.clientHeight / scale;
  capeNow.scale = scale;
  capeNow.size = height - 20;
  placeTracks();
  if (cape.plain) {
    return;
  }
  const wide = capeBox.width + capeBox.side * 2;
  const high = height + capeBox.under;
  const ratio = Math.min(devicePixelRatio, 1.5) * scale;
  capeBoard.width = Math.round(wide * ratio);
  capeBoard.height = Math.round(high * ratio);
  cape.gl.viewport(0, 0, capeBoard.width, capeBoard.height);
  cape.gl.uniform2f(cape.board, wide, high);
  cape.gl.uniform1f(cape.grain, ratio);
  cape.gl.uniform1f(cape.size, capeNow.size);
}

function drawCape() {
  if (cape.plain) {
    return;
  }
  const { gl } = cape;
  gl.uniform1f(cape.time, capeNow.clock);
  gl.uniform1f(cape.drop, capeNow.drop);
  gl.uniform1f(cape.sway, capeNow.sway);
  gl.uniform3f(cape.hand, capeHand.x, capeHand.y, capeHand.power);
  gl.uniform4f(cape.waves, ...capeWaves);
  gl.uniform4f(cape.bands, ...capeBands);
  gl.uniform1f(cape.walk, currentTrack === -1 ? -1 : capeNow.walk);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function hearCape(step) {
  const on = listening();
  const loudness = Math.pow(Math.max(music.volume, 0.05), 0.35);
  if (on) {
    ear.node.getByteFrequencyData(ear.bins);
  }
  let rise = 0;
  capeSpans.forEach(([from, to], i) => {
    let level = 0;
    if (on) {
      for (let k = from; k < to; k++) {
        level += ear.bins[k];
      }
      level = Math.min(1, level / (to - from) / 255 / loudness);
    } else if (music.paused === false) {
      level = 0.3 + 0.25 * Math.sin(capeNow.clock * (1.3 + i * 0.6) + i);
    }
    const jump = level - capeLevels[i];
    rise = Math.max(rise, jump);
    capeLevels[i] += jump * (1 - Math.exp(-step * 5));
    capeBands[i] += (Math.max(0, jump) * 2.4 + level * 0.25 - capeBands[i]) * (1 - Math.exp(-step * (jump > 0 ? 18 : 5)));
  });
  capeNow.beat += step;
  if (rise > 0.13 && capeNow.beat > 0.42) {
    capeNow.beat = 0;
    capeWaves[capeWaves.indexOf(Math.max(...capeWaves))] = 0;
  }
}

function moveCapeStar(ease) {
  const place = music.duration > 0 ? music.currentTime / music.duration : 0;
  capeNow.walk += (76 + (capeNow.size - 106) * place - capeNow.walk) * ease;
  const x = (seamAt(capeNow.walk) + 6) * capeNow.scale;
  capeStar.style.transform = `translate(${x}px, ${capeNow.walk * capeNow.scale}px)`;
}

function tickCape(now) {
  const step = Math.min(0.05, (now - capeNow.last) / 1000);
  capeNow.last = now;
  capeNow.clock += step;
  const ease = 1 - Math.exp(-step * 9);
  capeHand.x += (capeHand.goalX - capeHand.x) * ease;
  capeHand.y += (capeHand.goalY - capeHand.y) * ease;
  capeHand.power += (capeHand.goal - capeHand.power) * ease;
  for (let i = 0; i < 4; i++) {
    capeWaves[i] = Math.min(1, capeWaves[i] + step / 1.5);
  }
  hearCape(step);
  moveCapeStar(1 - Math.exp(-step * 7));
  drawCape();
  capeNow.frame = capeNow.open || capeNow.drop > 0 ? requestAnimationFrame(tickCape) : 0;
}

function wakeCape() {
  if (capeNow.frame === 0) {
    capeNow.last = performance.now();
    capeNow.frame = requestAnimationFrame(tickCape);
  }
}

function holdCape() {
  moveCapeStar(1);
  drawCape();
}

function openCape() {
  if (capeNow.open) {
    return;
  }
  capeNow.open = true;
  buildCape();
  placeCape();
  gsap.killTweensOf(capeNow);
  if (reduceMotion) {
    Object.assign(capeNow, { drop: 1, sway: 0 });
    holdCape();
    return;
  }
  gsap.to(capeNow, { drop: 1, duration: 0.72, ease: 'power1.out' });
  gsap.fromTo(capeNow, { sway: 1 }, { sway: 0, duration: 1.5, ease: 'power2.out' });
  wakeCape();
}

function closeCape() {
  if (capeNow.open === false) {
    return;
  }
  capeNow.open = false;
  gsap.killTweensOf(capeNow);
  gsap.to(capeNow, { drop: 0, sway: 0.4, duration: reduceMotion ? 0 : 0.26, ease: 'power2.in' });
}

musicPanel.addEventListener('transitionstart', (event) => {
  if (event.target === musicPanel && event.propertyName === 'visibility') {
    if (getComputedStyle(musicPanel).getPropertyValue('--open').trim() === '1') {
      openCape();
    } else {
      closeCape();
    }
  }
});

musicPanel.addEventListener('pointermove', (event) => {
  const box = musicPanel.getBoundingClientRect();
  capeHand.goalX = (event.clientX - box.left) / capeNow.scale;
  capeHand.goalY = (event.clientY - box.top) / capeNow.scale;
  capeHand.goal = 1;
});

musicPanel.addEventListener('pointerleave', () => {
  capeHand.goal = 0;
});

music.addEventListener('timeupdate', () => {
  if (reduceMotion && capeNow.open) {
    holdCape();
  }
});

musicList.addEventListener('scroll', placeTracks);

musicList.addEventListener('wheel', (event) => {
  if (musicList.scrollHeight > musicList.clientHeight) {
    event.stopPropagation();
  }
}, { passive: true });

capeBoard.addEventListener('webglcontextlost', dropCape);

window.addEventListener('resize', () => {
  if (capeNow.open) {
    placeCape();
    if (reduceMotion) {
      holdCape();
    }
  }
});

function warmCape() {
  if (cape !== null) {
    return;
  }
  capeBegun ??= startCanvas(capeBoard, capePainter);
  if (capeBegun !== null && canvasReady(capeBegun) === false) {
    setTimeout(warmCape, 60);
    return;
  }
  buildCape();
  placeCape();
  drawCape();
}

window.addEventListener('load', () => {
  setTimeout(whenStill, 3800, warmCape);
});
