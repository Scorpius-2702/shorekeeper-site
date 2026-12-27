const storyAlias = storyScreen.querySelector('.story-alias');
const storyFacts = storyScreen.querySelector('.story-facts');
const storyAbout = storyScreen.querySelector('.story-about');
const storyTags = storyScreen.querySelectorAll('.story-tags li');
const [tagLight, tagOrb, tagStars] = storyTags;

const orbit = {
  canvas: storyScreen.querySelector('.story-orbit'),
  gl: null,
  pen: null,
  kits: null,
  frame: null,
  grid: [0, 0],
  asked: false,
  lit: false,
  running: false,
  held: false,
  wide: 1,
  high: 1,
  ratio: 1,
  rem: 16,
  sharp: 1,
  slow: 0,
  frames: 0,
  art: { x: 0, y: 0, scale: 1, wide: 1, high: 1 },
  center: { x: 0, y: 0 },
  long: 1,
  short: 1,
  depth: 1,
  tilt: -0.17,
  reach: 0,
  rest: 70,
  tail: -1,
  waiting: false,
  from: null,
  touch: null,
  seen: 70,
  goal: 70,
  speed: 0,
  lean: -1,
  way: -1,
  near: 1,
  turn: 0,
  last: 0
};
const orbitAct = { phase: 70, night: 0, trail: 1, open: 1, five: 5, tags: 3 };
const fiveGaps = [9.5, 17.5, 25, 32, 38.5];
const fiveSides = [0.42, -0.5, 0.2, 0.62, -0.28];
let orbitTimeline = null;
let orbitTimer = null;

const orbitBase = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float ratio;
uniform vec3 art;
uniform sampler2D form;
const vec2 full = vec2(1472.0, 1600.0);
float solid(float b) { return smoothstep(0.10, 0.20, b); }`;

const orbitPlace = `${orbitBase}
vec4 spot(vec2 p) { return vec4(p.x / size.x * 2.0 - 1.0, 1.0 - p.y / size.y * 2.0, 0.0, 1.0); }`;

const orbitPaint = `${orbitBase}
out vec4 color;
vec2 here() { return vec2(gl_FragCoord.x, size.y * ratio - gl_FragCoord.y) / ratio; }
float her(vec2 p) {
  vec2 uv = (p - art.xy) / art.z / full;
  return uv.y > 1.0 ? 0.0 : solid(textureLod(form, uv, 0.0).b);
}
vec3 hue(float k) {
  vec3 a = mix(vec3(0.78, 0.98, 1.0), vec3(0.42, 0.72, 1.0), smoothstep(0.0, 0.35, k));
  a = mix(a, vec3(0.44, 0.46, 1.0), smoothstep(0.3, 0.7, k));
  return mix(a, vec3(0.80, 0.46, 1.0), smoothstep(0.66, 1.0, k));
}`;

const lightCover = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const lightPaint = `${orbitBase}
uniform vec2 grid;
uniform vec3 orb;
uniform float reach;
uniform float night;
out vec4 color;
float rise(float b) { return (b - 0.62) * 860.0; }
float open(vec3 from, vec3 to) {
  float free = 1.0;
  for (int i = 1; i <= 16; i++) {
    float k = float(i) / 16.0;
    k = k * k * 0.92;
    vec3 at = mix(from, to, k);
    float b = textureLod(form, at.xy / full, 1.0 + 3.5 * k).b;
    float over = rise(b) - at.z;
    float soft = 40.0 + 300.0 * k;
    free = min(free, 1.0 - solid(b) * smoothstep(8.0, 8.0 + soft, over) * (1.0 - smoothstep(240.0, 420.0, over)));
  }
  return free;
}
float beyond(vec2 p, vec2 to) {
  float sum = 0.0;
  for (int i = 0; i < 4; i++) {
    float w = float(i);
    float b = textureLod(form, (p + to * (5.0 + w * w * 3.4)) / full, 0.6 + w * 0.7).b;
    sum += (1.0 - solid(b)) * (0.42 - 0.115 * w);
  }
  return sum;
}
void main() {
  vec2 p = gl_FragCoord.xy / grid * full;
  vec2 uv = p / full;
  vec2 e = 0.8 / vec2(textureSize(form, 0));
  vec3 s = 0.25 * (texture(form, uv + e).rgb + texture(form, uv - e).rgb
    + texture(form, uv + vec2(e.x, -e.y)).rgb + texture(form, uv + vec2(-e.x, e.y)).rgb);
  float body = solid(s.b);
  vec2 slant = (s.rg * 2.0 - 1.0) * body;
  vec3 face = vec3(slant, sqrt(max(1.0 - dot(slant, slant), 0.04)));
  vec3 here = vec3(p, mix(-900.0, rise(s.b), body));
  vec3 way = orb - here;
  float far = length(way);
  float back = smoothstep(160.0, -240.0, orb.z);
  float free = back < 1.0 ? mix(open(here + face * 10.0, orb), 1.0, back * (1.0 - body)) : 1.0 - body;
  float lit = smoothstep(-0.05, 0.95, dot(face, way / far)) * free * mix(0.62, 1.0, body);
  float power = 1.0 - exp(-3.1 * lit / (1.0 + pow(far / reach, 2.3)));
  power *= 1.0 - smoothstep(1360.0, 1580.0, p.y);
  float rim = 0.0;
  if (back > 0.0) {
    vec2 to = normalize(way.xy + 0.001);
    rim = body * back * max(beyond(p, to), beyond(p, -to) * 0.85) / (1.0 + pow(length(way.xy) / 760.0, 2.6));
  }
  float hollow = 1.0 - 0.45 * smoothstep(0.02, 0.24, textureLod(form, uv, 5.0).b - s.b) * body;
  vec3 dark = vec3(0.23, 0.30, 0.46) * hollow;
  vec3 bright = mix(vec3(0.62, 0.82, 1.06), vec3(1.0), smoothstep(0.1, 0.75, power)) * power;
  vec3 light = dark + max(vec3(1.04, 1.07, 1.12) - dark, 0.0) * bright;
  color = vec4(mix(vec3(1.0), light, night) / 1.25, rim * night);
}`;

const nightPlace = `${orbitPlace}
uniform vec2 box;
void main() { gl_Position = spot(vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * box); }`;

const nightPaint = `${orbitPaint}
uniform sampler2D photo;
uniform sampler2D light;
uniform vec2 box;
uniform float night;
uniform float narrow;
uniform float rem;
uniform vec3 gaze;
float glint(vec2 away, float big) {
  vec2 q = abs(away) / vec2(big * 0.62, big);
  float body = sqrt(q.x) + sqrt(q.y);
  return smoothstep(1.08, 0.82, body) + 0.35 * exp(-dot(away, away) / (big * big * 0.16));
}
float shown(vec2 p) {
  float y = p.y / rem;
  float top = narrow > 0.5
    ? mix(mix(0.92, 0.72, clamp(y / 4.2, 0.0, 1.0)), 0.0, clamp((y - 4.2) / 4.4, 0.0, 1.0))
    : mix(mix(0.74, 0.40, clamp(y / 4.2, 0.0, 1.0)), 0.0, clamp((y - 4.2) / 4.8, 0.0, 1.0));
  float foot = 0.55 * clamp((p.y / box.y - 0.7) / 0.3, 0.0, 1.0);
  vec4 stops = narrow > 0.5 ? vec4(0.44, 0.60, 0.76, 0.92) : vec4(0.58, 0.78, 0.92, 1.0);
  vec2 mids = narrow > 0.5 ? vec2(0.5, 0.1) : vec2(0.62, 0.18);
  float at = narrow > 0.5 ? p.y / box.y : p.x / box.x;
  float mask = at < stops.y ? mix(1.0, mids.x, clamp((at - stops.x) / (stops.y - stops.x), 0.0, 1.0))
    : at < stops.z ? mix(mids.x, mids.y, (at - stops.y) / (stops.z - stops.y))
    : mix(mids.y, 0.0, clamp((at - stops.z) / (stops.w - stops.z), 0.0, 1.0));
  return mask * (1.0 - top) * (1.0 - foot);
}
void main() {
  vec2 p = here();
  vec2 at = (p - art.xy) / art.z;
  vec3 base = texture(photo, at / vec2(1472.0, 2616.0)).rgb;
  vec4 lamp = texture(light, at / full);
  vec3 seen = base * lamp.rgb * 1.25 + vec3(0.66, 0.84, 1.08) * lamp.a * (0.30 + base * 1.15);
  seen += vec3(0.86, 0.95, 1.0) * gaze.z * (glint(at - vec2(728.0, 526.0) - gaze.xy, 17.0) + glint(at - vec2(905.0, 588.0) - gaze.xy * 0.8, 14.0));
  float peak = max(seen.r, max(seen.g, seen.b));
  seen = mix(seen, 1.0 - exp(-seen * 1.6), smoothstep(0.86, 1.5, peak) * night);
  vec3 part = seen / max(base, vec3(0.004));
  float keep = clamp(min(part.r, min(part.g, part.b)), 0.0, 1.0);
  float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5;
  float cover = shown(p);
  vec3 add = max(seen - base * keep + grain / 255.0 * night, 0.0) * cover;
  color = vec4(add + (1.0 - keep) * (1.0 - cover) * vec3(13.0, 18.0, 28.0) / 255.0, 1.0 - keep);
}`;

const pathPlace = `${orbitPlace}
uniform vec2 center;
uniform vec4 oval;
uniform vec2 arc;
uniform float spread;
out vec3 way;
vec2 place(float a) {
  vec2 e = vec2(cos(a) * oval.x, sin(a) * oval.y);
  return center + vec2(e.x * oval.z - e.y * oval.w, e.x * oval.w + e.y * oval.z);
}
void main() {
  float k = float(gl_VertexID >> 1) / 300.0;
  float side = float(gl_VertexID & 1) * 2.0 - 1.0;
  float a = mix(arc.x, arc.y, k);
  vec2 at = place(a);
  vec2 along = normalize(place(a + 0.004) - at);
  vec2 e = vec2(sin(a) * oval.x, cos(a) * oval.y);
  float bend = pow(dot(e, e), 1.5) / (oval.x * oval.y);
  float wide = 2.0 + spread * pow(k, 0.8);
  wide = spread > 0.0 ? wide * bend / (bend + wide * 0.6) : 2.6;
  gl_Position = spot(at + vec2(-along.y, along.x) * side * wide);
  way = vec3(k, side, a);
}`;

const pathPaint = `${orbitPaint}
in vec3 way;
uniform float spread;
uniform float power;
void main() {
  float open = sin(way.z) < 0.0 ? 1.0 - her(here()) : 1.0;
  if (spread > 0.0) {
    float fade = pow(1.0 - way.x, 0.75) * smoothstep(0.0, 0.03, way.x);
    float edge = 1.0 - smoothstep(0.55, 1.0, abs(way.y));
    float grain = 0.72 + 0.28 * sin(way.y * 9.0 + way.x * 2.0);
    vec3 light = hue(way.y * 0.5 + 0.5) * fade * edge * grain * power * open;
    color = vec4(light, max(light.r, max(light.g, light.b)) * 0.5);
    return;
  }
  float light = exp(-way.y * way.y * 5.0) * power * open * (0.5 + 0.3 * sin(way.z));
  color = vec4(vec3(0.60, 0.80, 1.0) * light, light * 0.6);
}`;

const markPlace = `${orbitPlace}
uniform vec3 place;
out vec2 at;
void main() {
  at = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2.0 - 1.0;
  gl_Position = spot(place.xy + at * place.z);
}`;

const markPaint = `${orbitPaint}
in vec2 at;
uniform vec3 place;
uniform float ball;
uniform float power;
uniform float turn;
uniform float behind;
uniform vec3 tint;
float star(vec2 p, float big) {
  vec2 q = abs(p) / vec2(big * 0.68, big);
  float body = sqrt(q.x) + sqrt(q.y);
  float soft = fwidth(body) * 1.2;
  return smoothstep(1.0 + soft, 1.0 - soft, body);
}
void main() {
  vec2 p = at * place.z;
  float r = length(p);
  float open = behind > 0.5 ? 1.0 - her(here()) : 1.0;
  if (ball < 0.5) {
    float big = place.z * 0.34;
    float shape = star(p, big);
    float halo = (exp(-r * r / (big * big * 0.5)) * 0.6 + exp(-r / (big * 0.8)) * 0.22) * smoothstep(1.0, 0.7, length(at));
    color = vec4((mix(vec3(1.0), tint, 0.25) * shape + tint * halo) * power * open, shape * power * open);
    return;
  }
  float big = place.z * 0.30;
  vec2 q = p / big;
  float d = length(q);
  float soft = fwidth(d) * 1.2;
  float glass = smoothstep(1.0 + soft, 1.0 - soft, d);
  float up = sqrt(max(1.0 - d * d, 0.0));
  float a = atan(p.y, p.x);
  vec3 inside = hue(0.5 + 0.5 * sin(a + 0.9)) * pow(1.0 - up, 2.4) * 1.25;
  float swirl = exp(-pow((d - 0.74 - 0.05 * sin(a * 3.0 + turn)) * 9.0, 2.0));
  inside += hue(0.5 + 0.5 * sin(a * 2.0 - turn)) * swirl * 0.42;
  vec2 shine = q - vec2(-0.42, -0.46);
  inside += vec3(0.9, 0.97, 1.0) * exp(-dot(shine, shine) * 26.0) * 0.7 + vec3(0.30, 0.52, 0.95) * 0.16;
  float core = star(p, big * 0.60);
  vec3 light = inside * glass + tint * (exp(-d * d / 0.12) * 0.8 + exp(-d * 2.1) * 0.42);
  vec2 ring = mat2(0.94, 0.34, -0.34, 0.94) * q / vec2(1.0, 0.30);
  float off = length(ring) - 1.62;
  float hidden = ring.y < 0.0 ? glass : 0.0;
  light += hue(0.5 + 0.5 * sin(atan(ring.y, ring.x) + turn)) * exp(-off * off * 420.0) * (1.0 - hidden) * 0.95;
  light = light * smoothstep(1.0, 0.76, length(at)) + vec3(1.0) * core;
  color = vec4(light, max(glass * 0.62, core)) * power * open;
}`;

function orbitSpot(degrees, side = 0) {
  const a = (degrees * Math.PI) / 180;
  const x = Math.cos(a) * orbit.long;
  const y = Math.sin(a) * orbit.short + side;
  const c = Math.cos(orbit.tilt);
  const s = Math.sin(orbit.tilt);
  return { x: orbit.center.x + x * c - y * s, y: orbit.center.y + x * s + y * c, z: Math.sin(a) * orbit.depth };
}

function orbitGoal(degrees) {
  return degrees + 360 * Math.round((orbitAct.phase - degrees) / 360);
}

function phaseAt(x, y) {
  const c = Math.cos(orbit.tilt);
  const s = Math.sin(orbit.tilt);
  const dx = x - orbit.center.x;
  const dy = y - orbit.center.y;
  const along = (dx * c + dy * s) / orbit.long;
  const across = -dx * s + dy * c;
  if (narrowScreen.matches) {
    return (Math.atan2(across / orbit.short, along) * 180) / Math.PI;
  }
  const behind = across < -orbit.short * 0.45;
  const words = (storyHead.offsetLeft - orbit.center.x) / orbit.long;
  const front = (Math.acos(gsap.utils.clamp(-0.5, behind ? words - 0.06 : 0.94, along)) * 180) / Math.PI;
  return behind ? -front : front;
}

function layOrbit() {
  if (storyScreen.classList.contains('is-open') && narrowScreen.matches === false) {
    return;
  }
  const { rest } = orbit;
  const home = storyScreen.getBoundingClientRect();
  const photo = storyPhoto.getBoundingClientRect();
  const scale = Math.max(photo.width / 1472, photo.height / 2616);
  const [left, top] = getComputedStyle(storyPhoto).objectPosition.split(' ').map((part) => parseFloat(part) / 100);
  const wide = orbit.canvas.clientWidth;
  const high = orbit.canvas.clientHeight;
  const box = { wide: storyArt.offsetWidth, high: storyArt.offsetHeight };
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  Object.assign(orbit, { wide, high, rem, depth: 532 * scale });
  orbit.art = {
    x: photo.left - home.left + (photo.width - 1472 * scale) * left,
    y: photo.top - home.top + (photo.height - 2616 * scale) * top,
    scale,
    ...box
  };
  if (narrowScreen.matches) {
    orbit.center = { x: wide * 0.53, y: box.high * 0.56 };
    Object.assign(orbit, { tilt: -0.17, long: wide * 0.425, short: box.high * 0.33, rest: 62, tail: 1, reach: wide });
  } else {
    orbit.center = { x: orbit.art.x + 862 * scale, y: Math.min(orbit.art.y + 700 * scale, high * 0.5) };
    orbit.tilt = -Math.min(0.17, 0.805 * (high / wide) ** 2);
    Object.assign(orbit, { long: wide * 0.634, short: Math.min(172 * scale, high * 0.118), rest: 70, tail: -1 });
    orbit.reach = storyHead.offsetLeft + 60;
  }
  laySigns();
  sizeOrbit();
  if (orbit.running === false && orbit.waiting === false) {
    restOrbit();
    return;
  }
  if (orbit.rest !== rest) {
    stopArrival();
    orbit.goal = orbitGoal(orbit.rest);
  }
  drawOrbit();
}

function laySigns() {
  const { art, rest, tail } = orbit;
  const from = { x: storyHead.offsetLeft, y: storyHead.offsetTop };
  const put = (tag, x, y) => {
    tag.style.left = `${x - from.x}px`;
    tag.style.top = `${y - from.y}px`;
  };
  const side = parseFloat(getComputedStyle(storyHead).paddingRight);
  let end = orbit.wide - side;
  if (narrowScreen.matches) {
    [[tagOrb, 0], [tagStars, 30], [tagLight, 70]].forEach(([tag, gap]) => {
      const spot = orbitSpot(rest + tail * gap);
      const half = tag.offsetWidth / 2;
      const x = Math.max(Math.min(spot.x, end - half), side + half);
      put(tag, x, spot.y + (gap === 0 ? 76 : 46) * art.scale + 14);
      end = x - half - orbit.rem;
    });
    placeTabStar();
    return;
  }
  const unit = art.scale / 0.6055;
  const alias = from.y + storyAlias.offsetTop + storyAlias.offsetHeight;
  const factsTop = Math.max(orbitSpot(6 - rest).y + 5 * unit, alias + 15);
  const edge = from.x + storyFacts.offsetLeft;
  const lower = [...storyFacts.children].map((row) => {
    const right = edge + row.offsetLeft + row.offsetWidth;
    return factsTop + row.offsetTop + row.offsetHeight + 21 - orbitSpot(phaseOver(right)).y;
  });
  orbit.center.y += Math.max(0, ...lower);
  storyHead.style.setProperty('--facts-y', `${factsTop - from.y}px`);
  storyHead.style.setProperty('--about-y', `${orbitSpot(phaseOver(from.x + storyAbout.offsetLeft)).y + 24 * unit - from.y}px`);
  const mark = (tag, phase, x, y) => {
    const spot = orbitSpot(phase);
    put(tag, Math.min(spot.x + x * unit, end - tag.offsetWidth / 2), spot.y + y * unit);
  };
  mark(tagOrb, rest, 0, 68);
  mark(tagStars, rest - 32, 22, 48);
  mark(tagLight, rest - 54, 4, 30);
  placeTabStar();
}

function phaseOver(x) {
  let phase = orbit.rest;
  while (orbitSpot(phase).x < x && phase > 0) {
    phase -= 0.5;
  }
  return phase;
}

function sizeOrbit() {
  const { canvas, gl } = orbit;
  const sharp = orbit.running ? orbit.sharp : 1;
  orbit.ratio = Math.min(devicePixelRatio, 1.5) * sharp;
  const wide = Math.round(orbit.wide * orbit.ratio);
  const high = Math.round(orbit.high * orbit.ratio);
  if (canvas.width !== wide || canvas.height !== high) {
    canvas.width = wide;
    canvas.height = high;
  }
  if (gl === null) {
    return;
  }
  const grid = narrowScreen.matches || sharp < 1 ? [368, 400] : [736, 800];
  if (orbit.grid[0] !== grid[0]) {
    orbit.grid = grid;
    gl.activeTexture(gl.TEXTURE2);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, ...grid, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  }
}

function lampTone(degrees) {
  const k = 0.5 + 0.5 * Math.sin((degrees * Math.PI) / 180 - 0.5);
  return [0.67 - 0.1 * k, 0.69 + 0.08 * k, 0.98 - 0.05 * k];
}

function drawOrbit() {
  const { canvas, gl, kits, art, center, tilt } = orbit;
  const { phase, night, trail, open, five, tags } = orbitAct;
  [tagOrb, tagStars, tagLight].forEach((tag, i) => {
    tag.style.opacity = gsap.utils.clamp(0, 1, tags - i) * orbit.near;
  });
  if (gl === null || orbit.wide === 0) {
    sketchOrbit();
    return;
  }
  const orb = orbitSpot(phase);
  const lit = orbit.lit && night > 0.002;
  const begin = (kit) => {
    gl.useProgram(kit.program);
    gl.uniform1i(kit.place('form'), 0);
    kit.set('size', orbit.wide, orbit.high);
    kit.set('ratio', orbit.ratio);
    kit.set('art', art.x, art.y, art.scale);
    return kit;
  };
  if (lit) {
    const { set } = begin(kits.light);
    gl.bindFramebuffer(gl.FRAMEBUFFER, orbit.frame);
    gl.viewport(0, 0, ...orbit.grid);
    gl.disable(gl.BLEND);
    set('grid', ...orbit.grid);
    set('orb', (orb.x - art.x) / art.scale, (orb.y - art.y) / art.scale, orb.z / art.scale);
    set('reach', narrowScreen.matches ? 1200 : 620);
    set('night', night);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.enable(gl.BLEND);
  }
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clear(gl.COLOR_BUFFER_BIT);
  if (lit) {
    const { set, place } = begin(kits.night);
    gl.uniform1i(place('photo'), 1);
    gl.uniform1i(place('light'), 2);
    set('box', art.wide, art.high);
    set('night', night);
    set('narrow', narrowScreen.matches ? 1 : 0);
    set('rem', orbit.rem);
    const look = (gap, span) => gsap.utils.clamp(-1, 1, gap / art.scale / span);
    const shine = night * gsap.utils.clamp(0, 1, (orb.z / orbit.depth) * 2.4);
    set('gaze', look(orb.x - art.x - 816 * art.scale, 900) * 12, look(orb.y - art.y - 560 * art.scale, 700) * 6, shine);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  const path = begin(kits.path);
  path.set('center', center.x, center.y);
  path.set('oval', orbit.long, orbit.short, Math.cos(tilt), Math.sin(tilt));
  const line = (from, to, spread, power) => {
    path.set('arc', (from * Math.PI) / 180, (to * Math.PI) / 180);
    path.set('spread', spread);
    path.set('power', power * trail);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 602);
  };
  const size = narrowScreen.matches ? art.scale * 1.35 : art.scale;
  line(0, 360, 0, 0.4);
  line(phase, phase + orbit.lean * 62, (30 + 90 * open) * size, 0.9);
  const marks = begin(kits.marks);
  const mark = (spot, big, ball, power, tint) => {
    marks.set('place', spot.x, spot.y, big * size * (1 + (spot.z / orbit.depth) * 0.22));
    marks.set('ball', ball);
    marks.set('power', power);
    marks.set('turn', orbit.turn);
    marks.set('behind', spot.z < 0 ? 1 : 0);
    marks.set('tint', ...tint);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  fiveGaps.forEach((gap, i) => {
    const spot = orbitSpot(phase + orbit.lean * gap, fiveSides[i] * 1.33 * gap * size);
    mark(spot, 66 - i * 4, 0, gsap.utils.clamp(0, 1, five - i), [0.55, 0.78, 1]);
  });
  mark(orb, 178, 1, 1, lampTone(phase));
}

function sketchOrbit() {
  const { pen, rest, tail } = orbit;
  if (pen === null || orbit.wide === 0) {
    return;
  }
  const narrow = narrowScreen.matches;
  const size = narrow ? orbit.art.scale * 1.35 : orbit.art.scale;
  const line = (from, to, spread) => {
    pen.beginPath();
    for (let i = 0; i <= 60; i++) {
      const { x, y } = orbitSpot(from + ((to - from) * i) / 60, spread * (i / 60) ** 0.8);
      pen.lineTo(x, y);
    }
    pen.stroke();
  };
  pen.setTransform(orbit.ratio, 0, 0, orbit.ratio, 0, 0);
  pen.clearRect(0, 0, orbit.wide, orbit.high);
  pen.lineWidth = 1;
  pen.strokeStyle = 'rgb(153 204 255 / 0.3)';
  line(narrow ? -35 : -80, 180, 0);
  const orb = orbitSpot(rest);
  const end = orbitSpot(rest + tail * 58);
  pen.globalCompositeOperation = 'lighter';
  pen.globalAlpha = 0.17;
  pen.lineWidth = 13 * size;
  for (let i = -12; i <= 12; i++) {
    const beam = pen.createLinearGradient(orb.x, orb.y, end.x, end.y);
    const tone = gsap.utils.interpolate(['#b678f5', '#5a5cff', '#4f93ff', '#7fd6f2'], i / 24 + 0.5);
    beam.addColorStop(0, tone);
    beam.addColorStop(1, `rgb(${gsap.utils.splitColor(tone).slice(0, 3).join(' ')} / 0)`);
    pen.strokeStyle = beam;
    line(rest, rest + tail * 58, i * 7.4 * size);
  }
  pen.globalAlpha = 1;
  pen.globalCompositeOperation = 'source-over';
  const star = new Path2D(starShape);
  const shine = ({ x, y }, high) => {
    pen.save();
    pen.translate(x, y);
    pen.scale(high / 9, high / 9);
    pen.fill(star);
    pen.restore();
  };
  pen.fillStyle = '#fff';
  pen.shadowColor = '#7fb8ff';
  pen.shadowBlur = 26 * size * orbit.ratio;
  fiveGaps.forEach((gap, i) => {
    shine(orbitSpot(rest + tail * gap, fiveSides[i] * 1.33 * gap * size), (26 - i * 1.6) * size);
  });
  const big = 64 * size;
  const glass = pen.createRadialGradient(orb.x - big * 0.4, orb.y - big * 0.45, 0, orb.x, orb.y, big);
  glass.addColorStop(0, 'rgb(226 246 255 / 0.85)');
  glass.addColorStop(0.3, 'rgb(62 104 206 / 0.5)');
  glass.addColorStop(0.78, 'rgb(86 112 236 / 0.6)');
  glass.addColorStop(1, 'rgb(206 138 255 / 0.95)');
  const ring = (from, to) => {
    pen.beginPath();
    pen.ellipse(orb.x, orb.y, big * 1.62, big * 0.48, -0.35, from, to);
    pen.stroke();
  };
  pen.lineWidth = 1.6;
  pen.strokeStyle = '#a9b8ff';
  ring(Math.PI, Math.PI * 2);
  pen.fillStyle = glass;
  pen.beginPath();
  pen.arc(orb.x, orb.y, big, 0, Math.PI * 2);
  pen.fill();
  ring(0, Math.PI);
  pen.fillStyle = '#fff';
  shine(orb, big * 0.6);
  pen.shadowBlur = 0;
}

function stepOrbit(time) {
  const dt = (time - orbit.last) / 1000;
  const step = Math.min(dt, 0.05);
  orbit.last = time;
  let busy = orbitTimeline !== null;
  if (busy && step > 0) {
    orbit.speed = gsap.utils.clamp(-300, 300, (orbitAct.phase - orbit.seen) / step);
  } else if (busy === false) {
    busy = pullOrbit(step);
  }
  orbit.turn += Math.abs(orbitAct.phase - orbit.seen) * 0.014;
  orbit.seen = orbitAct.phase;
  if (busy) {
    drawOrbit();
    paceOrbit(dt);
    requestAnimationFrame(stepOrbit);
    return;
  }
  orbit.running = false;
  if (orbit.held) {
    sizeOrbit();
    drawOrbit();
  } else {
    restOrbit();
  }
}

function pullOrbit(step) {
  const { art, held, tail } = orbit;
  orbit.speed += ((orbit.goal - orbitAct.phase) * 30 - orbit.speed * 10.6) * step;
  orbitAct.phase += orbit.speed * step;
  if (held === false) {
    orbit.way = tail;
  } else if (Math.abs(orbit.speed) > 14) {
    orbit.way = -Math.sign(orbit.speed);
  }
  const orb = orbitSpot(orbitAct.phase);
  const far = Math.hypot(orb.x - art.x - 818 * art.scale, orb.y - art.y - 600 * art.scale) / art.scale;
  const close = 1 - gsap.utils.clamp(0, 1, (far - 640) / 700);
  const away = Math.abs(orbitAct.phase - orbitGoal(orbit.rest));
  let busy = Math.abs(orbit.speed) > 0.05 || Math.abs(orbit.goal - orbitAct.phase) > 0.03;
  const ease = (box, name, goal, rate) => {
    box[name] += (goal - box[name]) * (1 - Math.exp(-step * rate));
    busy ||= Math.abs(goal - box[name]) > 0.003;
  };
  const night = held ? 0.92 * close * close * (3 - 2 * close) : 0;
  ease(orbitAct, 'night', night, night > orbitAct.night ? 3.6 : 2.6);
  ease(orbitAct, 'trail', 1, 6);
  ease(orbitAct, 'open', Math.abs(orbit.speed) > 60 ? 0 : held ? 0.4 : 1, 5);
  ease(orbitAct, 'five', 5, 6);
  ease(orbitAct, 'tags', 3, 9);
  ease(orbit, 'near', 1 - gsap.utils.clamp(0, 1, (away - 2) / 7), 10);
  ease(orbit, 'lean', orbit.way, 4.5);
  return busy;
}

function paceOrbit(dt) {
  orbit.frames += 1;
  orbit.slow += dt > 0.024 ? 1 : 0;
  if (orbit.frames < 30) {
    return;
  }
  if (orbit.slow > 15 && orbit.sharp > 0.6) {
    orbit.sharp -= 0.2;
    sizeOrbit();
    drawOrbit();
  }
  Object.assign(orbit, { frames: 0, slow: 0 });
}

function wakeOrbit() {
  if (orbit.running || orbit.gl === null) {
    return;
  }
  orbit.running = true;
  sizeOrbit();
  orbit.last = performance.now();
  requestAnimationFrame(stepOrbit);
}

function orbitShown() {
  return narrowScreen.matches || (storyPart === 'profile' && storyScreen.classList.contains('is-open') === false);
}

function stopArrival() {
  if (orbitTimeline !== null) {
    orbitTimeline.kill();
    orbitTimeline = null;
  }
}

function endArrival() {
  orbitTimeline = null;
}

function poseOrbit(act) {
  stopArrival();
  Object.assign(orbitAct, act);
  Object.assign(orbit, {
    waiting: false,
    held: false,
    speed: 0,
    goal: orbit.rest,
    near: 1,
    seen: act.phase,
    lean: orbit.tail,
    way: orbit.tail
  });
}

function restOrbit() {
  poseOrbit({ phase: orbit.rest, night: 0, trail: 1, open: 1, five: 5, tags: 3 });
  sizeOrbit();
  drawOrbit();
}

function hideOrbit() {
  if (reduceMotion || orbitShown() === false) {
    restOrbit();
    return;
  }
  poseOrbit({ phase: orbit.rest + orbit.tail * 198, night: 1, trail: 0, open: 0, five: 0, tags: 0 });
  orbit.waiting = true;
  drawOrbit();
}

function playOrbit(late = false) {
  if (reduceMotion || orbitShown() === false) {
    restOrbit();
    return;
  }
  if (orbit.gl === null) {
    restOrbit();
    orbitTimeline = gsap.from(orbitAct, { tags: 0, duration: 0.6, ease: 'none', onUpdate: drawOrbit, onComplete: endArrival });
    return;
  }
  const start = late ? 0.5 : 0;
  const phase = orbit.rest + orbit.tail * 198;
  poseOrbit({ phase, night: late ? 0 : 1, trail: 0, open: 0, five: 0, tags: late ? 3 : 0 });
  orbit.from = null;
  orbitTimeline = gsap.timeline({ onComplete: endArrival });
  orbitTimeline
    .to(orbitAct, { night: 1, duration: start, ease: 'power1.inOut' }, 0)
    .to(orbitAct, { phase: orbit.rest, duration: 1.9, ease: 'power2.inOut' }, start)
    .to(orbitAct, { trail: 1, duration: 0.5, ease: 'power1.out' }, start + 0.25)
    .to(orbitAct, { five: 5, duration: 0.7, ease: 'none' }, start + 0.8)
    .to(orbitAct, { open: 1, duration: 0.9, ease: 'power2.out' }, start + 1.3)
    .to(orbitAct, { tags: 3, duration: 0.6, ease: 'none' }, start + 1.3)
    .to(orbitAct, { night: 0, duration: 0.8, ease: 'sine.inOut' }, start + 1.4);
  drawOrbit();
  wakeOrbit();
}

function guideOrbit(event) {
  if (orbit.gl === null || reduceMotion || screenTimeline !== null || orbit.waiting || orbitShown() === false) {
    return;
  }
  if (orbit.touch !== null && event.type === 'pointermove') {
    const across = Math.abs(event.clientX - orbit.touch.x);
    if (across < 12 || across < Math.abs(event.clientY - orbit.touch.y)) {
      return;
    }
  }
  const home = storyScreen.getBoundingClientRect();
  const x = event.clientX - home.left;
  const y = event.clientY - home.top;
  if (x > orbit.reach || y > orbit.art.high) {
    freeOrbit();
    return;
  }
  if (orbitTimeline !== null) {
    orbit.from ??= { x, y };
    if (Math.hypot(x - orbit.from.x, y - orbit.from.y) < 40) {
      return;
    }
    stopArrival();
  }
  clearTimeout(orbitTimer);
  orbit.held = true;
  orbit.goal = orbitGoal(phaseAt(x, y));
  wakeOrbit();
}

function freeOrbit() {
  clearTimeout(orbitTimer);
  if (orbit.held) {
    orbit.held = false;
    orbit.goal = orbitGoal(orbit.rest);
    wakeOrbit();
  }
}

function touchOrbit(event) {
  if (event.pointerType !== 'mouse') {
    guideOrbit(event);
    orbitTimer = setTimeout(freeOrbit, 1100);
  }
}

function holdPicture(unit, picture) {
  const { gl } = orbit;
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
  gl.generateMipmap(gl.TEXTURE_2D);
}

function loseOrbit() {
  const canvas = orbit.canvas.cloneNode();
  orbit.canvas.replaceWith(canvas);
  Object.assign(orbit, { canvas, gl: null, pen: canvas.getContext('2d'), lit: false });
  layOrbit();
}

async function openOrbit() {
  if (orbit.asked) {
    return;
  }
  orbit.asked = true;
  const gl = orbit.canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
    failIfMajorPerformanceCaveat: true
  });
  if (gl === null) {
    loseOrbit();
    return;
  }
  const kits = {
    light: beginKit(gl, lightCover, lightPaint),
    night: beginKit(gl, nightPlace, nightPaint),
    path: beginKit(gl, pathPlace, pathPaint),
    marks: beginKit(gl, markPlace, markPaint)
  };
  const form = new Image();
  form.src = 'images/story-form.webp';
  const lit = await Promise.all([form.decode(), storyPhoto.decode()]).then(() => true, () => false);
  const waiting = ({ program, compiler }) =>
    compiler !== null && gl.getProgramParameter(program, compiler.COMPLETION_STATUS_KHR) === false;
  while (Object.values(kits).some(waiting)) {
    await new Promise((done) => setTimeout(done, 40));
  }
  if (Object.values(kits).every((kit) => kitWorks(gl, kit)) === false) {
    loseOrbit();
    return;
  }
  orbit.canvas.addEventListener('webglcontextlost', loseOrbit);
  Object.assign(orbit, { gl, kits, lit, frame: gl.createFramebuffer() });
  for (const unit of [0, 1, 2]) {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, unit === 2 ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR);
    if (unit === 2) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, orbit.frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
  }
  holdPicture(0, lit ? form : new ImageData(1, 1));
  if (lit) {
    holdPicture(1, storyPhoto);
    storyPhoto.addEventListener('load', () => holdPicture(1, storyPhoto));
  }
  gl.clearColor(0, 0, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  layOrbit();
  if (currentScreen === storyScreen && screenTimeline === null && orbit.waiting === false) {
    playOrbit(true);
  }
}

storyScreen.addEventListener('pointerdown', (event) => {
  orbit.touch = event.pointerType === 'mouse' ? null : { x: event.clientX, y: event.clientY };
});
storyScreen.addEventListener('pointermove', guideOrbit);
storyScreen.addEventListener('pointerup', touchOrbit);
storyScreen.addEventListener('pointercancel', freeOrbit);
storyScreen.addEventListener('pointerleave', (event) => {
  if (event.pointerType === 'mouse') {
    freeOrbit();
  }
});

new ResizeObserver(layOrbit).observe(storyArt);
document.fonts.ready.then(layOrbit);
document.addEventListener('DOMContentLoaded', () => {
  if (location.hash === '#story') {
    openOrbit();
  }
});
window.addEventListener('load', () => {
  setTimeout(whenStill, 3000, openOrbit);
});
