const skyFiles = { clouds: 'images/sky-clouds.webp', isle: 'images/sky-isle.webp' };
const skyFont = '"Old Standard TT", "Times New Roman", serif';
const skyInk = {
  on: false,
  failed: false,
  filled: false,
  gl: null,
  canvas: null,
  ratio: 1,
  images: {},
  menu: [0, 0, 1, 1]
};
const skyPace = { scale: 1, slow: 0, count: 0 };
const skyPetalLine =
  'M226,-377 48,-335 29,-327 9,-316 -17,-290 -27,-274 -29,-282 -25,-288 -23,-314 -25,-325 -33,-339 -125,-414 -129,-410 -141,-375 -147,-367 -177,-369 -129,-349 -123,-349 -119,-355 -102,-310 -92,-308 -68,-314 -64,-312 -68,-306 -100,-288 -88,-241 -90,-239 -123,-276 -151,-268 -155,-270 -123,-302 -123,-341 -161,-325 -180,-274 -180,-243 -175,-229 -159,-213 -161,-211 -190,-223 -226,-217 -271,-189 -267,-181 -269,-178 -291,-178 -364,-132 -362,-128 -261,-65 -224,-65 -196,-79 -192,-77 -222,-43 -236,-10 -244,178 -90,41 -70,4 -66,-16 -68,-36 -64,-41 -58,-24 -46,-4 -31,10 -3,22 200,41 117,-136 102,-152 84,-162 70,-166 48,-166 40,-170 68,-176 86,-183 109,-199 125,-215Z';

const skyCover = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const skyView = `
uniform vec2 size;
uniform vec4 cam;
uniform vec4 aim;
uniform vec3 ring;
float litBy(float polar) {
  return mix(ring.z, 1.0, 1.0 - smoothstep(ring.x - 0.42, ring.x, polar));
}
vec2 place(float side, float polar) {
  float s = sin(polar);
  vec3 d = vec3(s * sin(side), cos(polar), -s * cos(side));
  vec3 c = vec3(d.x, d.y * aim.y + d.z * aim.x, d.y * aim.x - d.z * aim.y);
  float off = max(length(c.xy), 0.00001);
  float turn = min(atan(off, c.z), cam.w * 1.42);
  return cam.xy + c.xy / off * cam.w * cam.z * tan(turn / cam.w);
}`;

const skyRim = `
uniform vec4 gate;
float starRim(vec2 at) {
  vec2 side = vec2(6.5, at.y > 0.0 ? 9.0 : 10.5);
  vec2 part = pow(abs(at) / side, vec2(${starBend}));
  vec2 slope = ${starBend} * pow(max(abs(at), 0.30) / side, vec2(${starBend} - 1.0)) / side;
  return (part.x + part.y - 1.0) / length(slope);
}`;

const skyShine = `
uniform vec4 ray[4];
uniform vec2 glow[4];
vec2 shineAt(vec2 h) {
  float far = length(h);
  vec2 way = h / max(far, 0.0001);
  vec2 sum = vec2(0.0);
  for (int i = 0; i < 4; i++) {
    float off = (way.x * ray[i].y - way.y * ray[i].x) / (ray[i].z * (0.3 + 0.7 * glow[i].y));
    float front = ray[i].w * glow[i].y;
    float fan = exp(-off * off) * step(0.0, dot(way, ray[i].xy));
    float light = fan * (1.0 - smoothstep(front * 0.70, front, far)) * glow[i].x;
    sum += light * vec2(1.0, far / ray[i].w);
  }
  return vec2(sum.x, sum.y / max(sum.x, 0.0001));
}`;

const skyPaint = `#version 300 es
precision highp float;
${skyView}
${skyShine}
uniform vec4 focus;
uniform vec3 show;
uniform vec4 rest[2];
uniform vec4 land;
${skyRim}
uniform float warm;
uniform vec3 sun;
uniform vec3 sunWay;
uniform vec4 page;
uniform vec4 pit;
uniform float shine;
uniform vec3 lane;
uniform vec4 menu;
uniform float flow;
uniform float hush;
uniform float detail;
uniform sampler2D clouds;
uniform sampler2D isle;
out vec4 color;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float lightOf(vec3 c) {
  return dot(c, vec3(0.25, 0.5, 0.25));
}

vec3 cloudsAt(vec2 at) {
  vec3 c = texture(clouds, 0.5 + at * 0.4902).rgb;
  return c * c * (0.35 + 0.65 * c);
}

vec3 calmNames(vec3 c, float polar, float fine, float finer) {
  float off = (polar - lane.x) / lane.y;
  vec2 corner = (gl_FragCoord.xy - menu.xy) / menu.zw;
  float far = dot(corner, corner) * (0.35 + 1.5 * fine * (0.5 + finer));
  float calm = max(exp(-off * off), exp(-far)) * lane.z;
  float glare = lightOf(c);
  vec3 blue = vec3(0.10, 0.92, 2.6) * glare;
  return mix(c, blue, 0.9 * min(calm * 4.5, 1.0) * smoothstep(0.015, 0.16, glare)) / (1.0 + 13.0 * calm * glare);
}

vec3 goldRay(vec3 c, vec2 h, float polar) {
  vec2 fan = shineAt(h);
  float far = length(h);
  vec2 way = h / max(far, 0.0001);
  float streak = texture(clouds, 0.5 + 0.5 * sin(way * 7.0 + far * 1.1 + 0.6)).b;
  streak += texture(clouds, 0.5 + 0.5 * sin(way.yx * 19.0 - far * 1.7)).b;
  float light = fan.x * mix(1.0, 0.5 + 0.8 * streak, smoothstep(0.02, 0.3, fan.y));
  float word = (polar - lane.x) / lane.y * 2.0;
  light *= 1.0 - 0.8 * exp(-word * word) * lane.z;
  vec3 gold = mix(vec3(0.17, 0.165, 0.155), vec3(0.30, 0.22, 0.118), smoothstep(0.08, 0.62, fan.x));
  vec3 tint = mix(gold, vec3(0.105, 0.143, 0.188), smoothstep(0.04, 0.34, fan.y));
  tint = mix(tint, vec3(0.045, 0.135, 0.25), smoothstep(0.34, 1.0, fan.y));
  return c * (1.0 + 1.5 * light) + tint * light / (0.34 + 1.6 * fan.y);
}

vec3 pillar(vec2 h, float up) {
  float ahead = dot(h, rest[0].xy);
  if (ahead <= 0.02) {
    return vec3(0.0);
  }
  float w = (h.x * rest[0].y - h.y * rest[0].x) / (0.10 + 0.90 * ahead);
  float rise = up / max(length(vec2(ahead, up)), 0.001);
  float band = 0.86 + 0.14 * sin(w * 420.0 + sin(up * 9.0 + flow) * 2.0);
  float core = exp(-w * w / 0.00016) * band;
  float body = exp(-w * w / 0.0011) * band;
  float mist = 0.010 / (0.010 + w * w) * 0.09;
  vec3 beam = vec3(0.62, 0.88, 1.0) * core * 0.75 + vec3(0.09, 0.32, 0.78) * (body * 0.62 + mist);
  beam += vec3(0.16, 0.44, 0.95) * exp(-(w * w * 26.0 + up * up * 95.0)) * 0.55;
  float menuward = 1.0 - smoothstep(0.72, 0.94, gl_FragCoord.y / size.y);
  return beam * (1.0 - 0.80 * smoothstep(0.0, 0.95, rise)) * menuward * show.x;
}

vec3 islands(vec3 c, vec2 h, float up, float lit) {
  float ahead = dot(h, rest[1].xy);
  vec3 to = vec3(
    h.x * rest[1].y - h.y * rest[1].x,
    up * rest[1].w - ahead * rest[1].z,
    up * rest[1].z + ahead * rest[1].w
  );
  if (to.z <= 0.2) {
    return c;
  }
  vec2 at = to.xy / to.z;
  vec2 uv = vec2((at.x - land.x) / land.z * 0.5 + 0.5, 1.0 - (at.y - land.y) / land.w);
  if (uv.x <= 0.0 || uv.x >= 1.0 || uv.y <= 0.0) {
    return c;
  }
  vec4 rock = textureLod(isle, vec2(uv.x, min(uv.y, 0.995)), detail);
  float ends = smoothstep(0.0, 0.16, uv.x) * (1.0 - smoothstep(0.90, 1.0, uv.x));
  vec3 tone = rock.rgb * rock.rgb;
  tone = tone * (0.9 + 1.2 * tone) + vec3(0.004, 0.015, 0.046) * smoothstep(0.55, 1.0, uv.y) * show.z;
  return mix(c, tone * lit, rock.a * ends * show.y);
}

vec3 skyAt(vec2 h, float up, float grain) {
  vec2 at = h / (1.0 + up);
  float polar = acos(clamp(up, -1.0, 1.0));
  float open = clamp((show.z - 0.12) / 0.88, 0.0, 1.0);
  float melt = mix(smoothstep(0.0, 0.46, abs(up)), 1.0, open);
  vec3 c = cloudsAt(at) * melt;
  float fine = texture(clouds, 0.5 + 0.5 * sin(at.yx * vec2(5.3, 4.7) + vec2(1.3, 0.4) + at.xy * 1.7)).b;
  float finer = texture(clouds, 0.5 + 0.5 * sin(at.xy * vec2(13.7, 12.1) + at.yx * 3.1 + 2.0)).b;
  c *= mix(1.0, (0.40 + 1.45 * fine) * (0.62 + 0.92 * finer), 0.55 * grain);
  float level = lightOf(c);
  c *= (0.55 + 2.1 * level) / (1.0 + level * 0.7);
  float dusk = level * (0.9 + 1.4 * level) / (1.0 + 2.6 * level);
  c = mix(c, vec3(0.045, 0.20, 0.56) * dusk, hush) + vec3(0.0004, 0.0011, 0.0042);
  if (lane.z > 0.0) {
    c = calmNames(c, polar, fine, finer);
  }

  vec2 way = h / max(length(h), 1e-4);
  vec2 axes = vec2(dot(way, vec2(0.7071)), dot(way, vec2(-0.7071, 0.7071)));
  vec4 side = max(vec4(-axes.x, axes.y, axes.x, -axes.y), 0.0);
  c *= mix(dot(focus, vec4(0.25)), dot(focus, side * side), smoothstep(0.12, 0.8, polar));
  c += vec3(0.0030, 0.0165, 0.064) * show.z * (exp(-abs(up) * 19.0) + 0.24 * exp(-abs(up) * 5.0));

  float lit = litBy(polar);
  c *= lit;
  float crest = (polar - ring.x + 0.16) / 0.16;
  c += (vec3(0.05, 0.16, 0.34) + c * 3.0) * exp(-crest * crest) * ring.y * melt;
  if (shine > 0.001) {
    c = goldRay(c, h, polar);
  }
  if (show.x > 0.002) {
    c += pillar(h, up) * lit;
  }
  if (show.y > 0.002) {
    c = islands(c, h, up, lit);
  }
  return c;
}

vec3 wavesAt(vec2 h, float up, float amp) {
  float far = 1.0 / max(-up, 0.004);
  vec2 p = h * far;
  float print = far * far / cam.z * 1.4;
  vec2 lean = vec2(0.0);
  float pitch = 2.1;
  vec2 way = vec2(0.94, 0.34);
  for (int i = 0; i < 6; i++) {
    float keep = 1.0 / (1.0 + print * print * pitch * pitch * 0.6);
    float drift = flow * (0.7 + 0.42 * float(i)) + float(i) * 2.1;
    float wave = dot(p, way) * pitch + drift + 1.4 * sin(dot(p, way.yx * vec2(-1.0, 1.0)) * pitch * 0.37 + float(i));
    lean += way * cos(wave) * amp * keep;
    way = mat2(-0.62, 0.7846, -0.7846, -0.62) * way;
    pitch *= 1.83;
    amp *= 0.84;
  }
  return normalize(vec3(lean.x, 1.0, lean.y));
}

vec3 waterAt(vec2 h, float up) {
  vec3 n = wavesAt(h, up, 0.020);
  vec3 from = vec3(h.x, up, h.y);
  vec3 to = from - 2.0 * dot(from, n) * n;
  to.y = abs(to.y) + 0.0005;
  float facing = clamp(dot(-from, n), 0.0, 1.0);
  float mirror = 0.006 + 0.994 * pow(1.0 - facing, 5.0);
  return skyAt(to.xz, to.y, 0.6) * mirror * vec3(0.42, 0.68, 0.92) + vec3(0.0002, 0.0008, 0.0030) * litBy(1.5);
}

vec3 daySky(vec2 h, float up, float cloudy) {
  float swirl = smoothstep(0.55, 0.72, up);
  float mist = 0.0;
  if (swirl < 1.0) {
    vec2 at = h / (1.0 + up);
    float fine = texture(clouds, 0.5 + 0.5 * sin(at.yx * vec2(5.3, 4.7) + vec2(1.3, 0.4) + at.xy * 1.7)).b;
    mist = lightOf(cloudsAt(at)) * (0.55 + 0.9 * fine);
  }
  if (swirl > 0.0) {
    float far = length(h);
    vec2 one = h / max(far, 0.0001);
    vec2 two = vec2(one.x * one.x - one.y * one.y, 2.0 * one.x * one.y);
    vec2 three = vec2(one.x * two.x - one.y * two.y, one.x * two.y + one.y * two.x);
    vec2 veil = vec2(dot(one, vec2(-0.443, -0.897)), sin(far * 6.0 + 0.5 * dot(two, vec2(0.841, 0.540))));
    vec2 arc = vec2(dot(two, vec2(-0.757, -0.654)), sin(far * 60.0 + 0.8 * dot(three, vec2(0.909, -0.416))));
    float streak = texture(clouds, 0.5 + 0.5 * veil).b * (0.1 + 1.6 * texture(clouds, 0.5 + 0.5 * arc).b);
    mist = mix(mist, streak * smoothstep(0.08, 0.34, far), swirl);
  }
  vec3 high = mix(vec3(0.34, 0.58, 0.92), vec3(0.93, 0.60, 0.30), warm);
  vec3 mid = mix(vec3(0.46, 0.70, 0.95), vec3(0.98, 0.78, 0.50), warm);
  vec3 low = mix(vec3(0.90, 0.93, 0.99), vec3(1.0, 0.95, 0.84), warm);
  vec3 c = mix(mid, high, smoothstep(0.30, 0.95, up));
  c = mix(low, c, smoothstep(0.0, 0.42, up));
  vec3 white = mix(vec3(0.985, 0.975, 1.0), vec3(1.0, 0.98, 0.93), warm);
  return mix(c, white, smoothstep(0.02, 0.42, mist) * 0.85 * cloudy);
}

vec3 daySea(vec2 h, float up) {
  vec3 n = wavesAt(h, up, 0.030);
  vec3 from = vec3(h.x, up, h.y);
  vec3 to = from - 2.0 * dot(from, n) * n;
  to.y = abs(to.y) + 0.0005;
  float facing = clamp(dot(-from, n), 0.0, 1.0);
  float mirror = 0.25 + 0.75 * pow(1.0 - facing, 3.0);
  vec3 deep = mix(vec3(0.56, 0.78, 0.90), vec3(0.95, 0.80, 0.60), warm);
  vec3 c = mix(deep, daySky(to.xz, to.y, 1.0), mirror);
  float shine = max(dot(normalize(to), sunWay), 0.0);
  float glint = min(pow(shine, 900.0) * 1.1 + pow(shine, 150.0) * 0.20, 1.0);
  return mix(c, vec3(1.0, 0.955, 0.80), glint * 0.86);
}

vec3 dayAt(vec2 h, float up, vec2 spot, float top, float rim, float soft) {
  vec3 c = up >= 0.0 ? daySky(h, up, 1.0 - smoothstep(0.64, 0.86, top)) : daySea(h, up);
  vec2 word = max(abs(spot - page.xy) - page.zw, 0.0) / (size.y * 0.15);
  c = mix(c, mix(vec3(0.90, 0.945, 1.0), vec3(1.0, 0.955, 0.87), warm), 0.62 * exp(-dot(word, word)));
  vec3 zenith = mix(vec3(0.042, 0.115, 0.330), vec3(0.235, 0.115, 0.035), warm);
  vec2 dusk = size.x < size.y ? vec2(0.86, 0.945) : vec2(0.74, 0.955);
  c = mix(c, zenith, 0.98 * smoothstep(dusk.x, dusk.y, top));
  if (up >= 0.0) {
    float hot = length(spot - sun.xy) / sun.z;
    c = mix(c, vec3(1.0, 0.985, 0.94), 0.92 * exp(-hot * hot * 4.2) + 0.26 * exp(-hot * 1.7) * soft);
    c = mix(c, vec3(1.0, 0.84, 0.50), 0.72 * exp(-hot * 8.0));
  }
  float inside = 1.0 - smoothstep(-1.2, 1.2, length(spot - pit.xy) - pit.z);
  c = mix(c, vec3(0.012, 0.030, 0.085), pit.w * inside * (1.0 - exp(-24.0 * dot(word, word))));
  return min(c + (0.62 * exp(rim / 0.014) + 0.10 * exp(rim / 0.13)) * soft, 1.0);
}

void main() {
  vec2 o = (gl_FragCoord.xy - cam.xy) / cam.z;
  float r = length(o);
  float turn = cam.w * atan(r / cam.w);
  vec3 c = vec3(r > 0.00001 ? o / r * sin(turn) : vec2(0.0), cos(turn));
  vec3 d = vec3(c.x, c.y * aim.y + c.z * aim.x, c.y * aim.x - c.z * aim.y);
  vec2 h = vec2(d.x * aim.w - d.z * aim.z, -d.z * aim.w - d.x * aim.z);
  vec2 spot = gl_FragCoord.xy;
  float top = spot.y / size.y;
  float rim = gate.w > 0.001 ? starRim((spot - gate.xy) / gate.z) * gate.z : 9999.0;
  vec3 shown = vec3(0.0);
  if (rim > -1.5 || gate.w < 0.999) {
    shown = d.y >= 0.0 ? skyAt(h, d.y, 1.0) : waterAt(h, d.y);
    shown = pow(1.0 - exp(-shown * 1.55), vec3(0.4545));
  }
  if (gate.w > 0.001) {
    float soft = 1.0 - 0.9 * smoothstep(0.86, 0.935, top);
    float past = max(rim, 0.0) / gate.z;
    float glow = 0.46 * exp(-past / 0.018) + 0.13 * exp(-past / 0.24);
    shown *= 1.0 - 0.6 * gate.w * smoothstep(0.86, 0.96, top);
    shown += mix(vec3(0.42, 0.74, 1.0), vec3(1.0, 0.78, 0.42), warm) * glow * gate.w * soft;
    if (rim < 1.0) {
      shown = mix(shown, dayAt(h, d.y, spot, top, rim / gate.z, soft), (1.0 - smoothstep(-1.0, 1.0, rim)) * gate.w);
    }
  }
  float noise = hash(gl_FragCoord.xy) + hash(gl_FragCoord.yx + 71.0) - 1.0;
  color = vec4(shown + noise / 255.0, 1.0);
}`;

const skyStarPlace = `#version 300 es
precision highp float;
${skyView}
layout(location = 0) in vec4 star;
uniform vec4 focus;
uniform float trail;
uniform float points;
uniform float grain;
uniform vec3 power;
uniform float faint;
uniform float gap;
uniform float low;
uniform vec2 keep;
uniform vec4 calm;
uniform float shine;
${skyRim}
${skyShine}
out vec4 at;
out vec4 tint;

void main() {
  float t = float(gl_VertexID >> 1) / (points - 1.0);
  float across = float(gl_VertexID & 1) * 2.0 - 1.0;
  float side = star.x - atan(aim.z, aim.w);
  vec2 way = vec2(sin(star.x), cos(star.x));
  vec2 axes = vec2(dot(way, vec2(0.7071)), dot(way, vec2(-0.7071, 0.7071)));
  vec4 near = max(vec4(-axes.x, axes.y, axes.x, -axes.y), 0.0);
  vec2 here = place(side + trail * t, star.y);
  vec2 next = place(side + trail * t + (trail < 0.0 ? -0.002 : 0.002), star.y);
  float span = length(next - here) / 0.002 * abs(trail);
  float behind = step(0.028 * cam.z, length(next - here));
  float drawn = clamp(span / 60.0, 0.0, 1.0);

  float light = mix(0.40, 1.0, star.z) * (1.0 - behind);
  light *= mix(dot(focus, vec4(0.25)), dot(focus, near * near), smoothstep(0.12, 0.8, star.y));
  float spun = star.x + trail * t;
  float caught = shine > 0.001 ? shineAt(vec2(sin(spun), cos(spun)) * sin(star.y)).x : 0.0;
  light *= mix(power.x, power.y, drawn) * (1.0 + 1.7 * caught);
  float band = (star.y - 0.698) / 0.052;
  light *= 1.0 - gap * 0.85 * exp(-band * band);
  vec2 off = abs(here - (calm.xy + calm.zw) * 0.5) - (calm.zw - calm.xy) * 0.5;
  light *= 1.0 - 0.9 * power.z * (1.0 - smoothstep(-8.0, 26.0, max(off.x, off.y)));
  light *= 1.0 - low * smoothstep(0.98, 1.40, star.y);
  if (gate.w > 0.001) {
    light *= smoothstep(0.0, 24.0, starRim((here - gate.xy) / gate.z) * gate.z);
  }
  float whole = litBy(star.y) * smoothstep(faint - 0.10, faint + 0.02, star.z + 0.12 * fract(star.w * 7.31));
  whole *= 1.0 - smoothstep(keep.x - 0.16, keep.x, float(gl_InstanceID) / keep.y);
  light *= whole;

  float radius = (0.66 + 1.30 * star.z) * grain * mix(1.0, 0.80, drawn);
  float wide = radius * mix(3.2, 2.3, drawn) + 1.0;
  float end = gl_VertexID < 2 ? -1.0 : (float(gl_VertexID >> 1) > points - 1.5 ? 1.0 : 0.0);
  vec2 dir = normalize(next - here + vec2(0.00001, 0.0));
  vec2 spot = here + dir * end * wide + vec2(-dir.y, dir.x) * across * wide;
  at = vec4(span * t + end * wide, across * wide, span, radius);
  vec3 hue = mix(vec3(0.60, 0.82, 1.0), vec3(0.94, 0.97, 1.0), fract(star.w * 3.17));
  tint = vec4(mix(hue, vec3(1.0, 0.87, 0.62), min(caught, 1.0) * 0.8), light);
  gl_Position = whole < 0.012 ? vec4(2.0, 2.0, 0.0, 1.0) : vec4(spot / size * 2.0 - 1.0, 0.0, 1.0);
}`;

const skyStarPaint = `#version 300 es
precision highp float;
in vec4 at;
in vec4 tint;
uniform float tail;
${skyRim}
out vec4 color;
void main() {
  float past = max(max(-at.x, at.x - at.z), 0.0);
  float r = length(vec2(past, at.y)) / at.w;
  float t = clamp(at.x / max(at.z, 1.0), 0.0, 1.0);
  float fade = tail > 1.5 ? 4.0 * t * (1.0 - t) : 1.0 - tail * smoothstep(0.0, 1.0, t) * min(at.z / 30.0, 1.0) * 0.86;
  float glow = exp(-r * r * 1.7) + 0.10 * exp(-r * 1.25);
  float night = gate.w > 0.001 ? smoothstep(-1.0, 3.0, starRim((gl_FragCoord.xy - gate.xy) / gate.z) * gate.z) : 1.0;
  color = vec4(tint.rgb * glow * tint.a * fade * night, 1.0);
}`;

const skyMarkPlace = `#version 300 es
precision highp float;
layout(location = 0) in vec4 mark;
layout(location = 1) in vec3 kind;
uniform vec2 size;
out vec2 at;
out vec3 look;
out vec2 scale;
void main() {
  vec2 corner = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2.0 - 1.0;
  float unit = mark.z / 19.5;
  at = corner * (19.0 + 26.0 * kind.y);
  look = kind;
  scale = vec2(unit, mark.w);
  gl_Position = mark.w < 0.004 ? vec4(2.0, 2.0, 0.0, 1.0) : vec4((mark.xy + at * unit) / size * 2.0 - 1.0, 0.0, 1.0);
}`;

const skyMarkPaint = `#version 300 es
precision highp float;
in vec2 at;
in vec3 look;
in vec2 scale;
uniform sampler2D shape;
out vec4 color;
void main() {
  vec2 uv = vec2(at.x, -at.y) / vec2(26.0, 39.0) + 0.5;
  float far = length(at / vec2(1.0, 1.25));
  float away = max(texture(shape, clamp(uv, 0.004, 0.996)).r, far - 14.0);
  float px = away * scale.x;
  float fill = 1.0 - smoothstep(-0.55, 0.55, px);
  float line = 1.0 - smoothstep(0.35, 1.25, abs(px));
  float edge = clamp(1.0 - far / (19.0 + 26.0 * look.y), 0.0, 1.0);
  float glow = exp(-max(away, 0.0) * 0.62) * 0.50 + exp(-far * 0.115) * 0.30 * look.y;
  float rays = exp(-abs(at.x) * 1.9 - abs(at.y) * 0.10) + exp(-abs(at.y) * 1.9 - abs(at.x) * 0.15);
  glow = (glow + rays * 0.34 * look.y) * edge * edge;
  vec3 tint = mix(vec3(0.28, 0.66, 1.0), vec3(1.0, 0.72, 0.34), look.z);
  vec3 heart = mix(vec3(0.97, 0.99, 1.0), vec3(1.0, 0.925, 0.74), look.z);
  vec3 body = mix(mix(tint, vec3(1.0), 0.42), heart, smoothstep(-0.15, -1.9, away) * 0.9 + 0.1);
  vec3 lit = body * fill + tint * glow;
  vec3 unlit = vec3(0.56, 0.74, 0.94) * line * 0.92 + vec3(0.10, 0.24, 0.46) * fill * 0.55;
  unlit += vec3(0.12, 0.34, 0.68) * exp(-abs(away) * 0.9) * 0.30 * edge;
  color = vec4(mix(unlit, lit, look.x) * scale.y, 1.0);
}`;

const skyWordPlace = `#version 300 es
precision highp float;
${skyView}
layout(location = 0) in vec4 letter;
layout(location = 1) in vec2 word;
out vec2 uv;
out vec2 over;
out vec3 name;
void main() {
  uv = letter.zw;
  over = tan(letter.y * 0.5) * vec2(sin(letter.x), cos(letter.x));
  name = vec3(word, litBy(letter.y));
  gl_Position = vec4(place(letter.x - atan(aim.z, aim.w), letter.y) / size * 2.0 - 1.0, 0.0, 1.0);
}`;

const skyWordPaint = `#version 300 es
precision highp float;
in vec2 uv;
in vec2 over;
in vec3 name;
uniform sampler2D words;
uniform sampler2D clouds;
uniform vec4 show;
uniform vec4 touch;
uniform vec3 warm;
uniform vec2 lane;
out vec4 color;
void main() {
  vec2 ink = texture(words, uv).rg;
  int i = int(name.x + 0.5);
  float touched = touch[i];
  float light = dot(texture(clouds, 0.5 + over * 0.4902).rgb, vec3(0.25, 0.5, 0.25));
  vec3 tint = mix(vec3(0.60, 0.85, 1.0), vec3(0.92, 0.975, 1.0), clamp(light * 1.5 + touched * 0.6, 0.0, 1.0));
  tint = mix(tint, vec3(1.0, 0.90, 0.70), exp(-length(gl_FragCoord.xy - warm.xy) / warm.z) * 0.55);
  float facing = 1.0 - smoothstep(-0.42, 0.26, (length(over) - lane.x) / lane.y);
  float caught = facing * smoothstep(0.25, 0.9, touched);
  tint = mix(tint, vec3(1.0, 0.86, 0.60), caught * 0.9);
  float sweep = (abs(name.y - 0.5) * 2.0 - touched * 1.6 + 0.35) / 0.22;
  float glint = exp(-sweep * sweep) * smoothstep(0.02, 0.2, touched) * (1.0 - smoothstep(0.85, 1.0, touched));
  float body = pow(ink.r, 0.86) * 0.97 * (1.0 + 0.35 * touched);
  vec3 c = tint * min(body + ink.r * glint * 0.6, 1.0);
  c += mix(vec3(0.16, 0.46, 0.92), vec3(0.56, 0.42, 0.22), caught) * ink.g * (0.24 * (1.0 + 0.5 * touched) + 0.5 * glint);
  float calm = min(ink.g * 1.3, 1.0) * 0.46 * mix(0.35, 1.0, smoothstep(0.10, 0.50, light));
  color = vec4(c, min(calm + ink.r * 0.5335, 1.0)) * show[i] * smoothstep(0.2, 0.9, name.z);
}`;

const skyLinePlace = `#version 300 es
precision highp float;
${skyView}
layout(location = 0) in vec4 ends;
layout(location = 1) in vec4 kind;
uniform vec4 show;
uniform vec4 drawn;
uniform float grain;
out vec2 at;
out float tone;
void main() {
  float turn = atan(aim.z, aim.w);
  vec2 a = place(ends.x - turn, ends.y);
  vec2 b = place(ends.z - turn, ends.w);
  vec2 way = normalize(b - a + vec2(0.00001, 0.0));
  float along = float(gl_VertexID & 1);
  float wide = kind.x * grain;
  float off = (float(gl_VertexID >> 1) * 2.0 - 1.0) * (wide * 2.4 + 1.0);
  int i = int(kind.w + 0.5);
  at = vec2(off, wide);
  tone = kind.y * show[i] * litBy(ends.y) * smoothstep(kind.z, kind.z + 0.12, drawn[i] * 1.12);
  vec2 spot = mix(a, b, along) + vec2(-way.y, way.x) * off;
  gl_Position = tone < 0.004 ? vec4(2.0, 2.0, 0.0, 1.0) : vec4(spot / size * 2.0 - 1.0, 0.0, 1.0);
}`;

const skyLinePaint = `#version 300 es
precision mediump float;
in vec2 at;
in float tone;
out vec4 color;
void main() {
  float r = at.x / at.y;
  float glow = exp(-r * r * 1.5) + 0.12 * exp(-abs(r) * 1.1);
  color = vec4(vec3(0.55, 0.82, 1.0) * glow * tone, 1.0);
}`;

function skyRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function skyLine(shape) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', shape);
  return { path, total: path.getTotalLength() };
}

function beginKit(gl, vertex, fragment) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment]
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  const compiler = gl.getExtension('KHR_parallel_shader_compile');
  const places = {};
  const place = (name) => {
    places[name] ??= gl.getUniformLocation(program, name);
    return places[name];
  };
  return {
    program,
    compiler,
    place,
    set: (name, ...values) => gl[`uniform${values.length}f`](place(name), ...values)
  };
}

function kitWorks(gl, { program }) {
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
    return true;
  }
  const logs = gl.getAttachedShaders(program).map((shader) => gl.getShaderInfoLog(shader));
  console.warn(gl.getProgramInfoLog(program), ...logs);
  return false;
}

function skyTexture(gl, wrap, load) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  load();
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return texture;
}

function skyPicture(gl, source, wrap = gl.CLAMP_TO_EDGE) {
  return skyTexture(gl, wrap, () => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  });
}

function useTexture(gl, kit, name, texture, unit) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.uniform1i(kit.place(name), unit);
}

function skyList(gl, parts, each = 1) {
  const list = { set: gl.createVertexArray(), buffer: gl.createBuffer(), count: 0 };
  const stride = parts.reduce((sum, part) => sum + part, 0) * 4;
  gl.bindVertexArray(list.set);
  gl.bindBuffer(gl.ARRAY_BUFFER, list.buffer);
  let from = 0;
  parts.forEach((part, place) => {
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, part, gl.FLOAT, false, stride, from);
    gl.vertexAttribDivisor(place, each);
    from += part * 4;
  });
  gl.bindVertexArray(null);
  return { ...list, stride };
}

function fillList(gl, list, data, use = gl.STATIC_DRAW) {
  gl.bindBuffer(gl.ARRAY_BUFFER, list.buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), use);
  list.count = (data.length * 4) / list.stride;
}

function keepStill() {
  skyInk.failed = true;
  skyInk.on = false;
  skyInk.canvas?.remove();
  bsSection.classList.remove('has-sky');
  bsSection.classList.add('is-painted');
  greetSky();
}

function greetSky() {
  if (skyLand.dark && screenTimeline === null) {
    lightSky();
  }
  wakeBs();
}

function openSky() {
  const canvas = document.createElement('canvas');
  canvas.className = 'bs-canvas';
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
    failIfMajorPerformanceCaveat: true
  });
  if (gl === null) {
    keepStill();
    return;
  }
  Object.assign(skyInk, { canvas, gl });
  bsView.prepend(canvas);
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    keepStill();
  });
  skyInk.kits = {
    sky: beginKit(gl, skyCover, skyPaint),
    stars: beginKit(gl, skyStarPlace, skyStarPaint),
    marks: beginKit(gl, skyMarkPlace, skyMarkPaint),
    words: beginKit(gl, skyWordPlace, skyWordPaint),
    lines: beginKit(gl, skyLinePlace, skyLinePaint),
    figure: beginKit(gl, figurePlace, figurePaint)
  };
  const waits = Object.entries(skyFiles).map(([name, src]) => {
    const image = new Image();
    image.src = src;
    skyInk.images[name] = image;
    return image.decode();
  });
  waits.push(document.fonts.load(`30px ${skyFont}`).catch(() => {}));
  Promise.all(waits).then(startSky, keepStill);
}

function startSky() {
  const { gl, kits, canvas } = skyInk;
  if (skyInk.failed) {
    return;
  }
  const list = Object.values(kits);
  const waiting = ({ program, compiler }) =>
    compiler !== null && gl.getProgramParameter(program, compiler.COMPLETION_STATUS_KHR) === false;
  if (list.some(waiting)) {
    setTimeout(startSky, 40);
    return;
  }
  if (list.every((kit) => kitWorks(gl, kit)) === false) {
    keepStill();
    return;
  }
  fillSky();
  layCanvas();
  layDust();
  layWords();
  skyInk.on = true;
  skyStill = false;
  canvas.classList.add('is-on');
  bsSection.classList.add('has-sky');
  showFigure(true);
  greetSky();
}

function starField(wide, high) {
  const { path, total } = skyLine(starShape);
  const spots = Array.from({ length: 151 }, (_, i) => path.getPointAtLength((total * i) / 150));
  const pen = document.createElement('canvas').getContext('2d');
  const shape = new Path2D(starShape);
  const field = new Float32Array(wide * high);
  for (let row = 0; row < high; row++) {
    const y = ((row + 0.5) / high - 0.5) * 39;
    for (let col = 0; col < wide / 2; col++) {
      const x = ((col + 0.5) / wide - 0.5) * 26;
      let best = Infinity;
      for (let i = 1; i < spots.length; i++) {
        const from = spots[i - 1];
        const bx = spots[i].x - from.x;
        const by = spots[i].y - from.y;
        const part = ((x - from.x) * bx + (y - from.y) * by) / (bx * bx + by * by + 1e-9);
        const t = Math.min(Math.max(part, 0), 1);
        const dx = x - from.x - bx * t;
        const dy = y - from.y - by * t;
        best = Math.min(best, dx * dx + dy * dy);
      }
      const far = Math.sqrt(best) * (pen.isPointInPath(shape, x, y) ? -1 : 1);
      field[row * wide + col] = far;
      field[row * wide + wide - 1 - col] = far;
    }
  }
  return field;
}

function backStars(random) {
  const small = document.createElement('canvas');
  small.width = 96;
  small.height = 96;
  const pen = small.getContext('2d', { willReadFrequently: true });
  pen.drawImage(skyInk.images.clouds, 0, 0, 96, 96);
  const light = pen.getImageData(0, 0, 96, 96).data;
  const total = skyPlan.tall ? 2200 : 4200;
  const stars = [];
  while (stars.length < total * 4) {
    const up = random();
    const side = random() * Math.PI * 2;
    const polar = Math.acos(up);
    const far = Math.tan(polar / 2);
    const col = Math.floor((0.5 + 0.49 * far * Math.sin(side)) * 96);
    const row = Math.floor((0.5 + 0.49 * far * Math.cos(side)) * 96);
    const cloud = light[(row * 96 + col) * 4 + 2] / 255;
    if (polar < 0.05 || random() > 0.3 + 0.95 * cloud) {
      continue;
    }
    stars.push(side, polar, Math.pow(random(), 4.2 - 1.6 * cloud), random() * 100);
  }
  return new Float32Array(stars);
}

function petalDust(random) {
  const { path, total } = skyLine(skyPetalLine);
  const pen = document.createElement('canvas').getContext('2d');
  const shape = new Path2D(skyPetalLine);
  const dust = [];
  const put = (x, y, light) => dust.push([x - skyFlower.x, skyFlower.y - y, light, random() * 100]);
  for (let at = 0; at < total; at += 1.8 + random() * 2.6) {
    const spot = path.getPointAtLength(at);
    const off = (random() + random() - 1) * 5;
    put(spot.x + off, spot.y + (random() + random() - 1) * 5, 0.05 + Math.pow(random(), 3.2) * 0.42);
  }
  for (let left = 620; left > 0;) {
    const x = -370 + random() * 600;
    const y = -420 + random() * 620;
    if (pen.isPointInPath(shape, x, y)) {
      put(x, y, Math.pow(random(), 6) * 0.3);
      left -= 1;
    }
  }
  return dust;
}

function fillSky() {
  const { gl, images } = skyInk;
  skyInk.clouds = skyPicture(gl, images.clouds, gl.MIRRORED_REPEAT);
  skyInk.isle = skyPicture(gl, images.isle);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  skyInk.shape = skyTexture(gl, gl.CLAMP_TO_EDGE, () => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, 130, 196, 0, gl.RED, gl.FLOAT, starField(130, 196));
  });
  const random = skyRandom(2512);
  skyInk.starList = backStars(random);
  skyInk.petals = petalDust(random);
  skyInk.stars = skyList(gl, [4]);
  skyInk.dust = skyList(gl, [4]);
  skyInk.heads = skyList(gl, [4]);
  skyInk.lines = skyList(gl, [4, 4]);
  skyInk.marks = skyList(gl, [4, 3]);
  skyInk.words = skyList(gl, [4, 2], 0);
  skyInk.order = gl.createBuffer();
  skyInk.arc = gl.createVertexArray();
  skyInk.dots = gl.createVertexArray();
  skyInk.images = {};
  skyInk.filled = true;
}

function layCanvas() {
  const { gl, canvas } = skyInk;
  const ratio = Math.min(devicePixelRatio || 1, 1.5) * skyPace.scale;
  const wide = Math.round(skyPlan.W * ratio);
  const high = Math.round(skyPlan.H * ratio);
  if (canvas.width !== wide || canvas.height !== high) {
    canvas.width = wide;
    canvas.height = high;
    gl.viewport(0, 0, wide, high);
  }
  skyInk.ratio = ratio;
}

function watchPace(dt) {
  if (skyInk.on === false || dt <= 0) {
    return;
  }
  skyPace.count += 1;
  skyPace.slow += dt > 0.021 ? 1 : 0;
  if (skyPace.count < 50 && skyPace.slow < 25) {
    return;
  }
  const poor = skyPace.slow / skyPace.count > 0.5;
  Object.assign(skyPace, { slow: 0, count: 0 });
  if (poor && skyPace.scale > 0.6) {
    skyPace.scale = Math.max(0.6, skyPace.scale - 0.2);
    layCanvas();
  }
}

function layDust() {
  const { gl, dust, petals } = skyInk;
  const { flower, rooms } = skyPlan;
  const data = petals.flatMap(([x, y, light, seed]) => {
    const { side, polar } = skyFind(flower.x + x * flower.size, flower.y + y * flower.size, rooms[0]);
    return [side, polar, light, seed];
  });
  fillList(gl, dust, data);
}

function drawAtlas(size, pad) {
  const pen = document.createElement('canvas').getContext('2d');
  pen.font = `${size}px ${skyFont}`;
  const texts = skyNames.map((name) => name.word.textContent);
  const boxes = texts.map((text) => pen.measureText(text));
  const wide = Math.ceil(Math.max(...boxes.map((box) => box.width))) + pad * 2;
  const row = Math.ceil(size * 1.3) + pad * 2;
  pen.canvas.width = wide;
  pen.canvas.height = row * texts.length;
  pen.fillRect(0, 0, wide, row * texts.length);
  pen.font = `${size}px ${skyFont}`;
  pen.globalCompositeOperation = 'lighter';
  texts.forEach((text, i) => {
    const box = boxes[i];
    const left = Math.round((wide - box.width) / 2);
    const base = Math.round(row * (i + 0.5) + (box.fontBoundingBoxAscent - box.fontBoundingBoxDescent) / 2);
    pen.fillStyle = '#f00';
    pen.fillText(text, left, base);
    pen.save();
    pen.fillStyle = '#fff';
    pen.shadowColor = '#0f0';
    pen.shadowOffsetX = wide * 3;
    for (const blur of [0.16, 0.55, 1.1]) {
      pen.shadowBlur = blur * size;
      pen.fillText(text, left - wide * 3, base);
    }
    pen.restore();
  });
  return { canvas: pen.canvas, wide, row, widths: boxes.map((box) => box.width) };
}

function letterSpot(name, x, y) {
  const { ring, shore } = skyPlan;
  const way = name.over ? 1 : -1;
  const angle = name.angle + (way * x) / ring;
  const far = ring + way * y;
  return skyFind(Math.sin(angle) * far, Math.cos(angle) * far, shore);
}

function layWords() {
  const { gl, ratio } = skyInk;
  const { nameType } = skyPlan;
  const zoom = ratio * 1.5;
  const size = nameType * zoom;
  const { canvas, wide, row, widths } = drawAtlas(size, Math.ceil(size * 1.4));
  const cells = 18;
  const verts = [];
  const order = [];
  skyNames.forEach((name, i) => {
    name.half = widths[i] / zoom / 2;
    for (let c = 0; c <= cells; c++) {
      const along = c / cells;
      const x = (along - 0.5) * wide;
      for (const up of [0, 1]) {
        const { side, polar } = letterSpot(name, x / zoom, ((up - 0.5) * row) / zoom);
        verts.push(side, polar, along, (i + 1 - up) / skyNames.length, i, x / widths[i] + 0.5);
      }
      if (c < cells) {
        const a = (i * (cells + 1) + c) * 2;
        order.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
  });
  fillList(gl, skyInk.words, verts);
  gl.bindVertexArray(skyInk.words.set);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, skyInk.order);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(order), gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  skyInk.letters = order.length;
  gl.deleteTexture(skyInk.atlas ?? null);
  skyInk.atlas = skyPicture(gl, canvas);
  clearLetters();
  layTrails();
}

function clearLetters() {
  const { shore, ring, nameType } = skyPlan;
  const stars = skyInk.starList.slice();
  for (let i = 0; i < stars.length; i += 4) {
    const far = 2 * shore.lens * Math.tan(stars[i + 1] / 2);
    const angle = Math.PI - stars[i] + shore.turn;
    const under = (name) => Math.abs(wrapAngle(angle - name.angle)) * ring < name.half + 5;
    if (Math.abs(far - ring) < nameType * 0.72 && skyNames.some(under)) {
      stars[i + 2] = -1;
    }
  }
  fillList(skyInk.gl, skyInk.stars, stars);
}

function layTrails() {
  const { gl, heads, lines } = skyInk;
  const { tall, ring, nameType, shore } = skyPlan;
  const spots = [];
  const ends = [];
  skyInk.headParts = skyNames.map((name, sector) => {
    const from = spots.length / 4;
    const random = skyRandom(41 + sector * 7);
    const find = (angle, far) => skyFind(Math.sin(angle * skyDeg) * far, Math.cos(angle * skyDeg) * far, shore);
    const trail = (start, long, far, wide, tone) => {
      const count = Math.max(4, Math.ceil(long / 2.2));
      let a = find(start, far);
      for (let i = 1; i <= count; i++) {
        const b = find(start - (long * i) / count, far);
        const t = (i - 0.5) / count;
        ends.push(a.side, a.polar, a.side + wrapAngle(b.side - a.side), b.polar);
        ends.push(wide, tone * Math.pow(1 - t, 1.5), t, sector);
        a = b;
      }
    };
    const half = (item) => item.half / ring / skyDeg;
    const next = skyNames[(sector + 1) % 4];
    const start = shoreAngle(sector) - half(name);
    const room = ((start - shoreAngle(next.sector) - half(next) + 720) % 360) - 3;
    const lanes = tall ? 9 : 17;
    for (let i = 0; i < lanes; i++) {
      const level = -0.46 + (1.34 * (i + random())) / lanes;
      const strong = Math.pow(random(), 2.2);
      const lag = 2.4 + Math.pow(random(), 1.3) * room * 0.46;
      const long = Math.min(room - lag, room * (0.22 + 0.78 * random()));
      const far = ring + (name.over ? level : -level) * nameType;
      trail(start - lag, long, far, 0.5 + strong * 0.35, 0.16 + 0.62 * strong);
      const { side, polar } = find(start - lag, far);
      spots.push(side, polar, 0.08 + 0.5 * strong, random() * 100);
    }
    return { from, count: spots.length / 4 - from };
  });
  fillList(gl, heads, spots);
  fillList(gl, lines, ends);
}

function sizeSky() {
  const box = document.querySelector('.music-box').getBoundingClientRect();
  skyInk.menu = [(box.left + box.right) / 2, (box.top + box.bottom) / 2, box.width / 2 + 52, box.height / 2 + 30];
  if (skyInk.filled && skyInk.failed === false) {
    layCanvas();
    layDust();
    layWords();
  }
}

function skyGate() {
  const open = skyRead.at;
  if (dayStar === null || open < 0.001) {
    return { x: 0, y: 0, unit: 0, show: 0 };
  }
  const { gate } = skyPlan;
  return {
    x: skyMix(dayStar.x, gate.x, open),
    y: skyMix(dayStar.y, gate.y, open),
    unit: Math.exp(skyMix(Math.log(dayStar.big / 19.5), Math.log(gate.unit), open)),
    show: skyStep(0, 0.12, open)
  };
}

function sendGate(kit) {
  const { ratio, canvas } = skyInk;
  const { x, y, unit, show } = skyGate();
  kit.set('gate', x * ratio, canvas.height - y * ratio, Math.max(unit * ratio, 0.001), show);
}

function pageSpot() {
  const { ratio, canvas } = skyInk;
  const [left, top, right, low] = skyPlan.page.map((side) => side * ratio);
  return [(left + right) / 2, canvas.height - (top + low) / 2, (right - left) / 2, (low - top) / 2];
}

function rayShape({ goal }) {
  if (goal === null) {
    return [0, 1, 1, 1];
  }
  const { ring, nameType, shore } = skyPlan;
  const [half, polar] =
    goal.half === undefined
      ? [0.1, goal.polar * 1.2]
      : [(goal.half / ring) * 1.05, 2 * Math.atan((ring + nameType * 0.9) / (2 * shore.lens))];
  return [Math.sin(goal.side), Math.cos(goal.side), half, Math.sin(polar)];
}

function sendRay(kit) {
  const { gl } = skyInk;
  const { x, y } = skyAim(0, 0);
  const home = 1 - skyStep(8, 70, Math.hypot(x - roverAt.x, y - roverAt.y));
  const lit = home > 0 && skyRay.some((ray) => ray.power.at > 0.001);
  kit.set('shine', lit ? 1 : 0);
  if (lit) {
    gl.uniform4fv(kit.place('ray'), skyRay.flatMap(rayShape));
    gl.uniform2fv(
      kit.place('glow'),
      skyRay.flatMap(({ power, front }) => [power.at * home, front.at])
    );
  }
}

function useKit(kit) {
  const { gl, ratio, canvas } = skyInk;
  const lit = skyLand.on || skyLand.dark;
  gl.useProgram(kit.program);
  kit.set('size', canvas.width, canvas.height);
  kit.set('cam', skyEye.x * ratio, canvas.height - skyEye.y * ratio, skyEye.lens * ratio, skyEye.bend);
  kit.set('aim', skyEye.sin, skyEye.cos, Math.sin(skyEye.turn), Math.cos(skyEye.turn));
  kit.set('ring', lit ? skyLand.ring : 4, lit ? skyLand.crest : 0, skyDusk);
  return kit;
}

function skyFocus() {
  const away = skyAway.at;
  return skyHover.map((move, i) => {
    const near = skyMix(1, skyMix(0.42, 1.26, move.at), skyAnyHover.at);
    return (1 - away) * near + away * skyMix(0.8, 1.08, skyOpen[i].at);
  });
}

function drawSky() {
  if (skyInk.on === false) {
    return;
  }
  const { gl } = skyInk;
  const focus = skyFocus();
  const long = skyTrail();
  gl.disable(gl.BLEND);
  gl.bindVertexArray(null);
  drawDome(focus);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
  drawStars(focus, long);
  drawNames(long);
  drawFigure();
  drawMarks();
  gl.bindVertexArray(null);
}

function drawDome(focus) {
  const { gl, kits, ratio, canvas, clouds, isle, menu } = skyInk;
  const { rooms, land, shore, ring, nameType } = skyPlan;
  const read = skyRead.at;
  const away = skyAway.at;
  const kit = useKit(kits.sky);
  const horizon = skyMix(0.12, 1, skyStep(1.55, 0.6, skyCam.pitch.at));
  kit.set('focus', ...focus);
  kit.set('show', skyOpen[1].at, skyOpen[2].at * (1 - read), horizon);
  kit.set('land', land.x, land.foot, land.half, land.high);
  sendGate(kit);
  kit.set('warm', skyWarm.at);
  kit.set('page', ...pageSpot());
  const { x, y, pit, show } = figureMove;
  const hollow = figureRadius() * pit.at * 0.97 * ratio;
  kit.set('pit', x.at * ratio, canvas.height - y.at * ratio, hollow, show.at * skyStep(0.2, 0.34, pit.at));
  const { side, polar } = skyFind(roverAt.x - skyEye.x, skyEye.y - roverAt.y, { ...skyEye, pitch: skyCam.pitch.at });
  kit.set('sunWay', Math.sin(polar) * Math.sin(side), Math.cos(polar), Math.sin(polar) * Math.cos(side));
  kit.set('sun', roverAt.x * ratio, canvas.height - roverAt.y * ratio, skyPlan.H * 0.34 * ratio);
  sendRay(kit);
  kit.set('lane', 2 * Math.atan(ring / (2 * shore.lens)), (nameType * 1.05) / shore.lens, 1 - skyStep(0, 0.4, away));
  kit.set('menu', menu[0] * ratio, canvas.height - menu[1] * ratio, menu[2] * ratio, menu[3] * ratio);
  kit.set('flow', skyFlow.at);
  kit.set('hush', Math.max(skyTime.at, away * 0.42, read * 0.3, skyAnyHover.at * 0.3));
  kit.set('detail', Math.max(Math.log2(1024 / (land.half * 2 * skyEye.lens * ratio)), 0));
  gl.uniform4fv(
    kit.place('rest'),
    [rooms[1], rooms[2]].flatMap(({ turn, pitch }) => [
      Math.sin(turn),
      Math.cos(turn),
      Math.sin(pitch),
      Math.cos(pitch)
    ])
  );
  useTexture(gl, kit, 'clouds', clouds, 0);
  useTexture(gl, kit, 'isle', isle, 1);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function trailPoints(long) {
  return Math.min(Math.max(Math.ceil(Math.abs(long) / (3.4 * skyDeg)) + 1, 2), 28);
}

function starGrain() {
  return skyInk.ratio * Math.max(Math.min(skyPlan.u, 1.25), 0.85);
}

function drawStars(focus, long) {
  const { gl, kits, ratio, canvas, stars, dust } = skyInk;
  const { calm } = skyPlan;
  const read = skyRead.at;
  const away = skyAway.at;
  const time = skyTime.at;
  const kit = useKit(kits.stars);
  sendGate(kit);
  const points = trailPoints(long);
  const keep = skyMix(1.16, 0.46, skyStep(6 * skyDeg, 46 * skyDeg, Math.abs(long)));
  kit.set('focus', ...focus);
  kit.set('calm', calm[0] * ratio, canvas.height - calm[3] * ratio, calm[2] * ratio, canvas.height - calm[1] * ratio);
  kit.set('grain', starGrain() * skyMix(0.86, 1.12, away));
  kit.set('low', 1 - skyStep(1.55, 1.2, skyCam.pitch.at));
  kit.set('power', 1, skyMix(0.62, 0.36, time), 1 - away);
  kit.set('faint', skyMix(0.02, -0.12, away));
  kit.set('tail', skyMix(1, 0.75, time));
  kit.set('gap', time);
  kit.set('trail', long);
  kit.set('points', points);
  kit.set('keep', keep, stars.count);
  sendRay(kit);
  gl.bindVertexArray(stars.set);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, points * 2, Math.round(stars.count * Math.min(keep, 1)));
  kit.set('keep', 9, 1e6);
  kit.set('faint', -1);
  kit.set('shine', 0);
  if (skyOpen[0].at > 0.01) {
    kit.set('power', 1.35 * skyOpen[0].at * skyMix(1, 0.5, read), 0.6 * skyOpen[0].at, 0);
    gl.bindVertexArray(dust.set);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, points * 2, dust.count);
  }
  if (time > 0.01) {
    drawArc(kit, time);
  }
}

function drawArc(kit, time) {
  const { gl, arc } = skyInk;
  const events = skyStars.filter((star) => star.sector === 3);
  if (events.length < 2) {
    return;
  }
  const last = events.at(-1);
  gl.bindVertexArray(arc);
  gl.vertexAttrib4f(0, last.side - 0.1, last.polar, 0.62, 0.5);
  kit.set('trail', (events[0].side - last.side + 0.2) * time);
  kit.set('power', time, time * 0.9, 0);
  kit.set('gap', 0);
  kit.set('tail', 2);
  kit.set('points', 40);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 80, 1);
}

function drawNames(long) {
  const { gl, kits, ratio, canvas, heads, headParts, lines, words, atlas, clouds, letters } = skyInk;
  const shown = 1 - skyStep(0, bsLayer === 'shore' ? 0.22 : 0.3, skyAway.at);
  if (shown < 0.004) {
    return;
  }
  const formed = 1 - skyStep(3 * skyDeg, 34 * skyDeg, Math.abs(long));
  const touch = skyHover.map((move) => move.at);
  const light = touch.map((at) => shown * skyMix(1, skyMix(0.86, 1.18, at), skyAnyHover.at));

  const stars = kits.stars;
  const points = trailPoints(long);
  const part = skyMix(1, 0.2, skyStep(12 * skyDeg, 46 * skyDeg, Math.abs(long)));
  gl.useProgram(stars.program);
  sendGate(stars);
  gl.bindVertexArray(heads.set);
  gl.bindBuffer(gl.ARRAY_BUFFER, heads.buffer);
  stars.set('focus', 1, 1, 1, 1);
  stars.set('low', 0);
  stars.set('gap', 0);
  stars.set('grain', starGrain());
  stars.set('trail', long);
  stars.set('points', points);
  headParts.forEach(({ from, count }, i) => {
    stars.set('power', 1.25 * light[i], 0.375 * light[i], 0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, from * 16);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, points * 2, Math.ceil(count * part));
  });

  const line = useKit(kits.lines);
  line.set('show', ...touch.map((at) => shown * skyMix(1, skyMix(0.5, 1.7, at), skyAnyHover.at)));
  line.set('drawn', ...touch.map((at) => formed * skyMix(0.62, 1, at)));
  line.set('grain', ratio);
  gl.bindVertexArray(lines.set);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, lines.count);

  const word = useKit(kits.words);
  word.set('show', ...light.map((value) => Math.min(value, shown) * formed));
  word.set('touch', ...touch);
  word.set('lane', skyPlan.ring / (2 * skyPlan.shore.lens), skyPlan.nameType / (2 * skyPlan.shore.lens));
  word.set('warm', roverAt.x * ratio, canvas.height - roverAt.y * ratio, 150 * skyPlan.u * ratio);
  useTexture(gl, word, 'words', atlas, 2);
  useTexture(gl, word, 'clouds', clouds, 0);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.bindVertexArray(words.set);
  gl.drawElements(gl.TRIANGLES, letters, gl.UNSIGNED_SHORT, 0);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
}

function drawMarks() {
  const { gl, kits, ratio, canvas, marks, shape } = skyInk;
  const read = skyRead.at;
  const landing = skyLand.on || skyLand.dark;
  const list = [];
  const put = (x, y, size, show, lit, halo, gold) => {
    list.push(x * ratio, canvas.height - y * ratio, size * ratio, show, lit, halo, gold);
  };
  const { x, y } = skyAim(0, 0);
  const gone = skyLand.dark ? 1 : skyStep(3, 34, Math.hypot(x - roverAt.x, y - roverAt.y));
  put(x, y, skyPlan.star, 0.8 * (1 - read) * gone, 0, 0, 0);
  for (const star of skyStars) {
    const light = landing ? skyStep(star.homePolar - 0.02, star.homePolar + 0.4, skyLand.ring) : 1;
    const hover = skyMix(1, skyMix(0.5, 1, skyHover[star.sector].at), skyAnyHover.at);
    const alone = star.sector === 3 ? 1 : 1 - skyTime.at;
    const show =
      (star.read.at > 0.01 ? 1 - skyStep(0.02, 0.2, star.read.at) : 1 - read) * skyMix(0.35, 1, light) * hover * alone;
    const near = skyMix(0.35, 1, skyOpen[star.sector].at) * (star.first ? 1 : 0.72) * (1 + 0.4 * star.point.at);
    put(star.x, star.y, star.size, show, star.lit * light, star.lit * near, 0);
  }
  const burst = skyLand.on ? 0.9 * Math.exp(-skyLand.t * 3.2) : 0;
  const beam = Math.max(...skyRay.map((ray) => ray.power.at));
  const flare = skyLand.dark ? 0 : skyMix(0.55, 0.3, skyAway.at) + 0.3 * beam + burst;
  put(roverAt.x, roverAt.y, roverAt.size * (1 + 0.07 * beam), flare * (1 - read), 1, 1, 1);
  const kit = kits.marks;
  gl.useProgram(kit.program);
  kit.set('size', canvas.width, canvas.height);
  useTexture(gl, kit, 'shape', shape, 3);
  fillList(gl, marks, list, gl.DYNAMIC_DRAW);
  gl.bindVertexArray(marks.set);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, marks.count);
}
