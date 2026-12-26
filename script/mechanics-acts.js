const coreShape = 'M0-13C1.5-4.5 4.5-1.5 13 0C4.5 1.5 1.5 4.5 0 13C-1.5 4.5-4.5 1.5-13 0C-4.5-1.5-1.5-4.5 0-13Z';
const coreSpots = [-164, -127, -90, -53, -16].map((turn) => ({
  x: stageHomes.her.x + 136 * Math.cos((turn * Math.PI) / 180),
  y: stageHomes.her.y + 16 + 130 * Math.sin((turn * Math.PI) / 180)
}));
const realmRings = [
  { reach: 146, points: 8, skip: 3 },
  { reach: 220, points: 12, skip: 3 },
  { reach: 296, points: 16, skip: 3 }
];
const flat = 0.3;

let act = null;
let actRounds = 0;

function drawActor(parent, className, { x, y }) {
  const actor = drawPart(parent, 'g', { class: className });
  gsap.set(actor, { x, y, opacity: 0, svgOrigin: '0 0' });
  return actor;
}

function spread(part, t, time, from = 0.1) {
  gsap.set(part, { svgOrigin: `${part.getAttribute('cx')} ${part.getAttribute('cy')}` });
  act.line.fromTo(
    part,
    { scale: from, opacity: 0.95 },
    {
      scale: 1,
      opacity: 0,
      duration: time,
      ease: 'power2.out',
      immediateRender: false
    },
    t
  );
}

function actRipple(t, { x, y }, reach, time) {
  const ripple = drawPart(act.back, 'ellipse', {
    class: 'act-heal',
    cx: x,
    cy: y,
    rx: reach,
    ry: reach * flat,
    opacity: 0
  });
  spread(ripple, t, time);
}

function actStrike(t, power = 1, from = stageHomes.her) {
  const { line, front } = act;
  const { foe } = stageHomes;
  const far = Math.hypot(foe.x - from.x, foe.y - from.y);
  const turn = (Math.atan2(foe.y - from.y, foe.x - from.x) * 180) / Math.PI;
  const aim = drawPart(front, 'g', { transform: `translate(${from.x} ${from.y}) rotate(${turn})` });
  const trail = drawPart(aim, 'path', {
    class: 'act-trail',
    d: `M44 0H${far - 34}`,
    pathLength: 1,
    'stroke-dasharray': '1 1',
    opacity: 0
  });
  const ray = drawPart(aim, 'path', { class: 'act-ray', d: `M0 0Q-54${-3.4 * power}-150 0Q-54 ${3.4 * power} 0 0Z` });
  gsap.set(ray, { opacity: 0, svgOrigin: '0 0' });
  line
    .fromTo(
      ray,
      { x: 40, scaleX: 0.3, opacity: 0 },
      {
        x: far * 0.55,
        scaleX: 1,
        opacity: 1,
        duration: 0.13,
        ease: 'power1.in',
        immediateRender: false
      },
      t
    )
    .to(ray, { x: far, scaleX: 0.5, duration: 0.12, ease: 'none' }, t + 0.13)
    .to(ray, { opacity: 0, scaleX: 0.05, duration: 0.12, ease: 'power1.out' }, t + 0.25)
    .fromTo(
      trail,
      { attr: { 'stroke-dashoffset': 1 }, opacity: 0.5 * power },
      {
        attr: { 'stroke-dashoffset': 0 },
        duration: 0.25,
        ease: 'power1.in',
        immediateRender: false
      },
      t
    )
    .to(trail, { opacity: 0, duration: 0.45, ease: 'power1.out' }, t + 0.25)
    .to(stageHer, { scale: 1.1, duration: 0.09, ease: 'power2.out' }, t)
    .to(stageHer, { scale: 1, duration: 0.3, ease: 'power2.out' }, t + 0.09);
  actHit(t + 0.24, power);
}

function actHit(t, power = 1) {
  const { line } = act;
  const { foe } = stageHomes;
  act.noise = Math.max(0.16, act.noise - 0.13 * power);
  const calm = act.noise;
  line
    .to(stageFoe, { x: foe.x + 8 * power, duration: 0.07, ease: 'power2.out' }, t)
    .to(stageFoe, { x: foe.x, duration: 0.36, ease: 'power2.out' }, t + 0.07)
    .to(stageNoise, { scaleY: (i) => calm + ((i * 7) % 5) * 0.36, duration: 0.07, ease: 'power2.out' }, t)
    .to(
      stageNoise,
      { scaleY: calm, duration: 0.42, ease: 'power2.out', stagger: { each: 0.012, from: 'center' } },
      t + 0.09
    )
    .call(stirStage, [foe.x, foe.floor, 0.5 * power], t);
}

function actMote(t, from, to, bend, time = 0.42) {
  const { line, front } = act;
  const mote = drawActor(front, 'act-mote', from);
  drawPart(mote, 'circle', { class: 'act-glow', r: 13 });
  drawPart(mote, 'path', { d: coreShape, transform: 'scale(0.42)' });
  const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 - bend };
  line
    .to(mote, { opacity: 1, duration: 0.1 }, t)
    .to(
      mote,
      {
        motionPath: { path: [from, middle, to].map(({ x, y }) => ({ x, y })), curviness: 1.2 },
        duration: time,
        ease: 'power1.inOut'
      },
      t
    )
    .to(mote, { opacity: 0, duration: 0.12 }, t + time - 0.04);
  return t + time;
}

function actCore(t, index, clock = 0) {
  const { line, front, lights } = act;
  const { x, y } = coreSpots[index];
  const core = drawActor(front, 'act-core', { x, y });
  drawPart(core, 'circle', { class: 'act-glow', r: 28 });
  drawPart(core, 'path', { d: coreShape });
  drawPart(core, 'circle', { class: 'core-heart', r: 2.1 });
  line.fromTo(
    core,
    { opacity: 0, scale: 0.4, rotation: -50 },
    {
      opacity: 1,
      scale: 1,
      rotation: 0,
      duration: 0.42,
      ease: 'power3.out',
      immediateRender: false
    },
    t
  );
  lights.push({ kind: 'core', node: core, floor: stageHomes.her.floor });
  if (clock > 0) {
    const dial = drawPart(front, 'circle', {
      class: 'act-dial',
      cx: x,
      cy: y,
      r: 26,
      pathLength: 1,
      'stroke-dasharray': '1 1',
      'stroke-dashoffset': 1,
      transform: `rotate(-90 ${x} ${y})`
    });
    const word = drawPart(front, 'text', { class: 'act-count', x: x + 38, y: y + 6, opacity: 0 }, '6s');
    line
      .to(word, { opacity: 1, duration: 0.2 }, t + 0.3)
      .to(dial, { attr: { 'stroke-dashoffset': 0 }, duration: clock, ease: 'none' }, t + 0.35)
      .to([dial, word], { opacity: 0, duration: 0.2 }, t + 0.35 + clock);
  }
  return { x, y, core };
}

function actGather(t, index, clock = 0, from = stageHomes.foe) {
  return actCore(actMote(t, from, coreSpots[index], 54), index, clock);
}

function drawWing(pale, from, floor = stageHomes.her.floor) {
  const { front, lights } = act;
  const wing = drawActor(front, pale ? 'act-wing is-pale' : 'act-wing', from);
  drawPart(wing, 'circle', { class: 'act-glow', r: 19 });
  for (const part of butterflyTemplate.content.querySelectorAll('.bf-wing, .bf-body')) {
    wing.append(part.cloneNode(true));
  }
  lights.push({ kind: 'wing', node: wing, floor });
  return wing;
}

function flapWing(wing, t, time, flap = 0.11) {
  const flaps = Math.round(time / flap / 2) * 2 + 1;
  act.line.fromTo(
    wing.querySelectorAll('.bf-wing'),
    { scaleX: 1 },
    {
      scaleX: 0.3,
      svgOrigin: '0 0',
      duration: flap,
      repeat: flaps,
      yoyo: true,
      ease: 'sine.inOut',
      immediateRender: false
    },
    t
  );
}

function actFly(t, from, wait = 0.12, pale = false, bend = 1) {
  const { line, front } = act;
  const { foe } = stageHomes;
  const time = 0.95;
  const start = t + 0.24 + wait;
  const top = Math.min(from.y, foe.y) - 104 * bend;
  const wake = drawPart(front, 'path', {
    class: pale ? 'act-wake is-pale' : 'act-wake',
    d: `M${from.x} ${from.y}Q${from.x + (foe.x - from.x) * 0.45} ${top} ${foe.x - 6} ${foe.y}`,
    pathLength: 1,
    'stroke-dasharray': '0.2 1.3',
    'stroke-dashoffset': 0.2,
    opacity: 0
  });
  const wing = drawWing(pale, from);
  flapWing(wing, t, wait + time + 0.2);
  line
    .fromTo(
      wing,
      { opacity: 0, scale: 0.5 },
      {
        opacity: 1,
        scale: 1.8,
        duration: 0.24,
        ease: 'power2.out',
        immediateRender: false
      },
      t
    )
    .to(wing, { motionPath: { path: wake }, duration: time, ease: 'power1.in' }, start)
    .to(wing, { rotation: 34 * bend, duration: time, ease: 'sine.inOut' }, start)
    .set(wake, { opacity: 0.6 }, start)
    .to(wake, { attr: { 'stroke-dashoffset': -0.77 }, duration: time, ease: 'power1.in' }, start)
    .to(wake, { attr: { 'stroke-dashoffset': -1 }, opacity: 0, duration: 0.24, ease: 'power1.out' }, start + time)
    .to(wing, { opacity: 0, scale: 0.8, duration: 0.12 }, start + time - 0.03);
  actHit(start + time - 0.03, 0.7);
}

function actBloom(t, { x, y, core }, wait) {
  act.line.to(core, { opacity: 0, scale: 1.7, duration: 0.24, ease: 'power2.out' }, t);
  actFly(t, { x, y }, wait);
}

function actFlock(t) {
  coreSpots.forEach((spot, i) => actFly(t + i * 0.07, spot, 0.45 + i * 0.13, true, i % 2 === 0 ? 1 : 0.4));
}

function actCare(t) {
  const care = stageRover.querySelector('.rover-care');
  const { rover } = stageHomes;
  act.line
    .to(care, { opacity: 1, duration: 0.24, ease: 'power2.out' }, t)
    .to(care, { opacity: 0.3, duration: 0.8, ease: 'power1.inOut' }, t + 0.26)
    .to(stageRover, { y: rover.y - 9, duration: 0.24, ease: 'power2.out' }, t)
    .to(stageRover, { y: rover.y, duration: 0.5, ease: 'sine.inOut' }, t + 0.24);
}

function actHeal(t) {
  const { her, realm } = stageHomes;
  actRipple(t, { x: her.x, y: realm.y }, 316, 1.3);
  act.line.call(stirStage, [her.x, realm.y, 1.2], t).call(stirStage, [her.x, realm.y, 0.8], t + 0.16);
  actCare(t + 0.36);
}

function actRealm(t, index, drawn = false) {
  const { line, back, rings } = act;
  const { reach, points, skip } = realmRings[index];
  const ring = drawActor(back, 'act-realm', stageHomes.realm);
  const place = { rx: reach, ry: reach * flat };
  const tips = Array.from({ length: points }, (none, i) => {
    const turn = ((i + 0.5) * Math.PI * 2) / points;
    return `${((reach - 5) * Math.cos(turn)).toFixed(1)} ${((reach - 5) * flat * Math.sin(turn)).toFixed(1)}`;
  });
  const star = tips.map((tip, i) => `M${tip}L${tips[(i + skip) % points]}`).join('');
  const parts = [
    drawPart(ring, 'ellipse', { class: 'realm-fill', ...place }),
    drawPart(ring, 'path', { class: 'realm-star', d: star }),
    drawPart(ring, 'path', { class: 'realm-tips', d: tips.map((tip) => `M${tip}h.01`).join('') })
  ];
  const edges = ['realm-halo', 'realm-edge'].map((name) =>
    drawPart(ring, 'ellipse', { class: name, ...place, pathLength: 1, 'stroke-dasharray': '1 1' })
  );
  const older = [...rings];
  rings.push(ring);
  if (drawn) {
    gsap.set(ring, { opacity: 1 });
    return ring;
  }
  line
    .set(ring, { opacity: 1 }, t)
    .fromTo(
      edges,
      { attr: { 'stroke-dashoffset': 1 } },
      {
        attr: { 'stroke-dashoffset': 0 },
        duration: 0.95,
        ease: 'power2.inOut',
        immediateRender: false
      },
      t
    )
    .fromTo(
      parts,
      { opacity: 0 },
      {
        opacity: 1,
        duration: 0.7,
        ease: 'power1.out',
        stagger: 0.12,
        immediateRender: false
      },
      t + 0.45
    )
    .call(stirStage, [stageHomes.realm.x, stageHomes.realm.y, 1], t + 0.4);
  if (older.length > 0) {
    line.to(older, { opacity: 0.5, duration: 0.8 }, t);
  }
  return ring;
}

function actTick(t, reach) {
  const { x, y } = stageHomes.realm;
  actRipple(t, { x, y }, reach, 0.95);
  act.line.call(stirStage, [x, y, 0.8], t);
  actCare(t + 0.18);
}

function actEnter(t) {
  const { x, y } = stageHomes.rover;
  act.line
    .to(stageRover, { opacity: 0, duration: 0.2 }, 0)
    .set(stageRover, { x: x + 330, y: y + 30 }, 0.21)
    .to(stageRover, { opacity: 1, duration: 0.2 }, t)
    .to(
      stageRover,
      {
        motionPath: {
          path: [
            { x: x + 330, y: y + 30 },
            { x: x + 170, y: y - 96 },
            { x, y }
          ],
          curviness: 1.4
        },
        duration: 0.85,
        ease: 'power1.inOut'
      },
      t
    );
  actLand(t + 0.83);
}

function actLand(t) {
  const { x, floor } = stageHomes.rover;
  const ripple = drawPart(act.back, 'ellipse', {
    class: 'act-ripple',
    cx: x,
    cy: floor,
    rx: 62,
    ry: 62 * flat,
    opacity: 0
  });
  spread(ripple, t, 0.6, 0.2);
  act.line.call(stirStage, [x, floor, 0.9], t);
}

function actKeys(full = false) {
  const [far, near] = [
    { left: 346, wide: 216, y: 500 },
    { left: 302, wide: 304, y: 551 }
  ];
  const spot = ({ left, wide, y }, step) => [left + (step * wide) / 5, y].map((value) => value.toFixed(1)).join(' ');
  act.tones = [0, 1, 2, 3, 4].map((i) => {
    const press = drawPart(act.back, 'g');
    const lip = [spot(near, i + 0.02), spot(near, i + 0.98)];
    const d = `M${spot(far, i + 0.03)}L${spot(far, i + 0.97)}L${lip[1]}L${lip[0]}Z`;
    drawPart(press, 'path', { class: 'tone-key', d });
    const pale = drawPart(press, 'path', { class: 'tone-pale', d, opacity: 0 });
    const lit = drawPart(press, 'path', { class: 'tone-lit', d, opacity: full ? 1 : 0 });
    drawPart(press, 'path', { class: 'tone-lip', d: `M${lip.join('L')}` });
    return { x: near.left + ((i + 0.5) * near.wide) / 5, y: 524, press, pale, lit };
  });
}

function actTone(t, index, kind = 'lit') {
  const { press, [kind]: light } = act.tones[index];
  act.line
    .to(press, { y: 4, duration: 0.09, ease: 'power2.out' }, t)
    .to(press, { y: 0, duration: 0.3, ease: 'power2.out' }, t + 0.12)
    .to(light, { opacity: 1, duration: 0.12, ease: 'power1.out' }, t);
}

function actSpend(t) {
  act.tones.forEach(({ press, lit }, i) => {
    act.line
      .to(press, { y: 5, duration: 0.1, ease: 'power2.out' }, t + i * 0.035)
      .to(press, { y: 0, duration: 0.34, ease: 'power2.out' }, t + 0.14 + i * 0.035)
      .to(lit, { opacity: 0, duration: 0.3, ease: 'power1.out' }, t + 0.1 + i * 0.035);
  });
}

function actDive(t) {
  const { her, foe } = stageHomes;
  act.line
    .to(stageHer, { x: her.x + 150, y: her.y - 106, duration: 0.5, ease: 'power2.out' }, t)
    .to(stageHer, { x: foe.x - 44, y: foe.y - 6, duration: 0.24, ease: 'power2.in' }, t + 0.56)
    .to(stageHer, { x: her.x, y: her.y, duration: 0.7, ease: 'power3.inOut' }, t + 0.98);
  actHit(t + 0.78, 1.5);
  return t + 0.8;
}

function actPull(t) {
  const { foe } = stageHomes;
  [
    [52, -96],
    [78, 54],
    [-82, 60]
  ].forEach(([x, y], i) => {
    const small = drawActor(act.front, 'scene-foe', { x: foe.x + x, y: foe.y + y });
    small.append(...[...stageNoise].map((bar) => bar.cloneNode()));
    gsap.set(small, { opacity: 1, scale: 0.44 });
    act.lights.push({ kind: 'foe', node: small, floor: foe.floor });
    act.line.to(
      small,
      { x: foe.x + x * 0.62, y: foe.y + y * 0.62, duration: 0.42, ease: 'power3.inOut' },
      t + i * 0.03
    );
  });
}

const mechanicActs = {
  'Basic Attack': () => {
    [0.3, 0.95, 1.6, 2.35].forEach((t, i) => {
      actStrike(t, i === 3 ? 1.35 : 1);
      actGather(t + 0.26, i);
    });
  },
  'Heavy Attack': () => {
    const { line, front } = act;
    const { her } = stageHomes;
    const star = stageHer.querySelectorAll('path');
    actKeys();
    const stamina = drawPart(front, 'circle', {
      class: 'act-dial',
      cx: her.x,
      cy: her.y,
      r: 64,
      pathLength: 1,
      'stroke-dasharray': '1 1',
      transform: `rotate(-90 ${her.x} ${her.y})`,
      opacity: 0
    });
    line
      .to(star, { fillOpacity: 0.12, duration: 0.3 }, 0.3)
      .to(stamina, { opacity: 1, duration: 0.25 }, 0.3)
      .to(stamina, { attr: { 'stroke-dashoffset': 1 }, duration: 3.3, ease: 'none' }, 0.5)
      .to(stamina, { opacity: 0, duration: 0.1 }, 3.75)
      .to(star, { fillOpacity: 1, duration: 0.15 }, 3.85);
    [0.85, 1.85, 2.85].forEach((t, i) =>
      actTone(actMote(t, { x: her.x, y: her.y + 40 }, act.tones[i], -20, 0.5), i, 'pale')
    );
    actStrike(3.9, 1.8);
    [0, 1, 2].forEach((i) => {
      actTone(4.2 + i * 0.1, i);
      actGather(4.3 + i * 0.1, i, 0, act.tones[i]);
    });
  },
  'Mid-air Attack': () => {
    actGather(actDive(0.3), 2);
  },
  'Dodge Counter': () => {
    const { line, front } = act;
    const { her, foe } = stageHomes;
    const up = { x: her.x - 46, y: her.y - 82 };
    const ghost = drawPart(front, 'path', {
      class: 'act-ghost',
      d: starShape,
      transform: `translate(${her.x} ${her.y}) scale(4.8)`,
      opacity: 0
    });
    actBlow(0.4, { x: foe.x - 40, y: foe.y }, { x: her.x + 30, y: her.y });
    line
      .fromTo(ghost, { opacity: 0.5 }, { opacity: 0, duration: 0.6, ease: 'power1.out', immediateRender: false }, 0.82)
      .to(stageHer, { ...up, duration: 0.26, ease: 'power3.out' }, 0.8);
    actStrike(1.35, 1.6, up);
    line.to(stageHer, { x: her.x, y: her.y, duration: 0.6, ease: 'power2.inOut' }, 1.8);
    return 1.62;
  },
  'Chaos Theory': () => {
    actHeal(0.3);
    actFlock(0.6);
    return 2.15;
  },
  'Outer Stellarealm': () => {
    const { line, back } = act;
    const { x, y } = stageHomes.realm;
    const clock = 1.7;
    actRealm(0.2, 0);
    const word = drawPart(
      back,
      'text',
      { class: 'act-count', x, y: y + 82, 'text-anchor': 'middle', opacity: 0 },
      '3s'
    );
    const hand = drawPart(back, 'ellipse', {
      class: 'act-hand',
      cx: x,
      cy: y,
      rx: 158,
      ry: 158 * flat,
      pathLength: 1,
      'stroke-dasharray': '1 1',
      'stroke-dashoffset': 1
    });
    line.to(word, { opacity: 1, duration: 0.3 }, 1.3);
    [1.3, 1.3 + clock, 1.3 + clock * 2].forEach((t) => {
      const full = t + clock - 0.12;
      line
        .fromTo(
          hand,
          { attr: { 'stroke-dashoffset': 1 }, opacity: 1 },
          {
            attr: { 'stroke-dashoffset': 0 },
            duration: clock - 0.12,
            ease: 'none',
            immediateRender: false
          },
          t
        )
        .to(hand, { opacity: 0, duration: 0.1 }, full);
      actTick(full, realmRings[0].reach);
    });
  },
  'Inner Stellarealm': () => {
    actRealm(0, 0, true);
    actEnter(0.4);
    actRealm(1.25, 1);
    actTick(1.9, realmRings[1].reach);
  },
  'Supernal Stellarealm': () => {
    actRealm(0, 0, true);
    actRealm(0, 1, true);
    actEnter(0.4);
    actRealm(1.25, 2);
    actTick(1.9, realmRings[2].reach);
  },
  'Flare Star Butterfly': () => {
    actStrike(0.3);
    actBloom(3.4, actGather(0.56, 2, 2));
    return 4.45;
  },
  Illation: () => {
    actKeys(true);
    const cores = [0, 1, 3, 4].map((i) => actCore(0, i));
    actPull(1.05);
    actSpend(0.9);
    actStrike(1.05, 1.9);
    cores.forEach((core, i) => actBloom(1.45 + i * 0.05, core, 0.1 + i * 0.1));
    return 2.6;
  },
  Transmutation: () => {
    actKeys(true);
    const cores = [0, 1, 3, 4].map((i) => actCore(0, i));
    actSpend(0.8);
    const landed = actDive(0.8);
    cores.forEach((core, i) => actBloom(landed + i * 0.05, core, 0.1 + i * 0.1));
    return landed + 1.15;
  },
  'Empirical Data': () => {
    actKeys();
    [[0], [1], [2, 3], [4]].forEach((tones, i) => {
      const t = 0.3 + i * 0.85;
      actStrike(t, i === 2 ? 1.5 : 1);
      tones.forEach((tone, k) => {
        actTone(actMote(t + 0.26 + k * 0.09, stageHomes.foe, act.tones[tone], -40, 0.5), tone);
      });
    });
  },
  Enlightenment: () => {
    const { her } = stageHomes;
    act.line
      .to(stageHer, { opacity: 0, duration: 0.25 }, 0)
      .set(stageHer, { x: her.x - 170, y: her.y - 180 }, 0.26)
      .to(stageHer, { x: her.x, y: her.y, opacity: 1, duration: 0.65, ease: 'power2.out' }, 0.45);
    actHeal(1);
    actFlock(1.2);
    return 2.75;
  },
  Discernment: () => {
    const { line } = act;
    const { her, realm } = stageHomes;
    const rings = [0, 1, 2].map((i) => actRealm(0, i, true));
    rings.forEach((ring, i) => {
      line.to(
        ring,
        { x: her.x, y: realm.y, scale: 0.06, opacity: 0, duration: 0.75, ease: 'power3.in' },
        0.7 + (2 - i) * 0.08
      );
    });
    line.to(stageHer, { scale: 1.42, duration: 0.3, ease: 'power2.out' }, 1.4).call(flashStage, [], 1.98);
    actStrike(1.74, 2.8);
    actHeal(1.8);
    return 2.12;
  },
  'Binary Butterfly': () => {
    const { line, front } = act;
    const { rover, foe } = stageHomes;
    const time = 6;
    const reach = 96;
    const loop = `M${rover.x - reach} ${rover.y - 8}a${reach} 34 0 1 1 ${reach * 2} 0a${reach} 34 0 1 1-${reach * 2} 0`;
    [false, true].forEach((pale, i) => {
      const start = i * 0.5;
      const wake = drawPart(front, 'path', {
        class: pale ? 'act-wake is-pale' : 'act-wake',
        d: loop,
        pathLength: 1,
        'stroke-dasharray': '0.3 0.7',
        opacity: 0.5
      });
      const wing = drawWing(pale, { x: rover.x - reach + i * reach * 2, y: rover.y - 8 }, rover.floor + 12);
      line
        .set(wing, { opacity: 1 }, 0)
        .to(wing, { motionPath: { path: loop, start, end: start + 3 }, duration: time, ease: 'none' }, 0)
        .fromTo(
          wing,
          { scale: 1.9 },
          { scale: 2.3, duration: time, ease: (t) => -Math.sin((start + t * 3) * Math.PI * 2) },
          0
        )
        .fromTo(
          wake,
          { attr: { 'stroke-dashoffset': 0.3 - start } },
          {
            attr: { 'stroke-dashoffset': -2.7 - start },
            duration: time,
            ease: 'none'
          },
          0
        );
      flapWing(wing, 0, time - 0.3, 0.14);
    });
    actBlow(1.5, { x: foe.x - 40, y: foe.y + 20 }, { x: rover.x + 24, y: rover.y - 12 });
    line
      .to(stageRover, { x: rover.x - 34, y: rover.y - 52, rotation: -16, duration: 0.24, ease: 'power2.out' }, 1.98)
      .to(stageRover, { x: rover.x, y: rover.y, rotation: 0, duration: 0.34, ease: 'power2.in' }, 2.26);
    actLand(2.6);
  }
};

function actBlow(t, from, to) {
  const blow = drawPart(act.front, 'path', { class: 'act-blow', d: 'M0-38Q-22 0 0 38', opacity: 0 });
  const turn = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI - 180;
  gsap.set(blow, { svgOrigin: '0 0', rotation: turn });
  act.line
    .fromTo(
      blow,
      { ...from, opacity: 0 },
      { ...to, opacity: 0.95, duration: 0.55, ease: 'power1.in', immediateRender: false },
      t
    )
    .to(
      blow,
      {
        x: to.x + (to.x - from.x) * 0.4,
        y: to.y + (to.y - from.y) * 0.4,
        opacity: 0,
        duration: 0.3,
        ease: 'none'
      },
      t + 0.55
    );
}

function flashStage() {
  if (stageLake !== null) {
    gsap.fromTo(stageLake, { flash: 0.55 }, { flash: 0, duration: 0.9, ease: 'power2.out' });
  }
}

function restActors(time) {
  const { her, rover, foe } = stageHomes;
  const settings = { rotation: 0, scale: 1, opacity: 1, duration: time, ease: 'power2.inOut', overwrite: true };
  gsap.to(stageHer, { x: her.x, y: her.y, ...settings });
  gsap.to(stageRover, { x: rover.x, y: rover.y, ...settings });
  gsap.to(stageFoe, { x: foe.x, y: foe.y, ...settings });
  gsap.to(stageNoise, { scaleY: 1, duration: time, overwrite: true });
  gsap.to(stageHer.querySelectorAll('path'), { fillOpacity: 1, duration: time, overwrite: true });
  gsap.to(stageRover.querySelector('.rover-care'), { opacity: 0, duration: time, overwrite: true });
}

function clearAct(time = 0.25) {
  if (act === null) {
    return;
  }
  const { line, wait, back, front } = act;
  act = null;
  line.kill();
  wait?.kill();
  gsap.to([back, front], {
    opacity: 0,
    duration: time,
    overwrite: true,
    onComplete: () => {
      back.remove();
      front.remove();
    }
  });
}

function playAct() {
  if (act !== null && stageSeen && screenTimeline === null && reduceMotion === false) {
    act.line.play();
    wakeStage();
  }
}

function pauseAct() {
  act?.line.pause();
}

function restAct() {
  actRounds += 1;
  if (actRounds < 3) {
    act.wait = gsap.delayedCall(2.6, () => startAct(act.name));
  }
}

function startAct(name) {
  clearAct(reduceMotion ? 0 : 0.25);
  restActors(reduceMotion ? 0 : 0.3);
  if (mechanicActs[name] === undefined) {
    console.warn('No act for the mechanic:', name);
    wakeStage();
    return;
  }
  const line = gsap.timeline({ paused: true, onComplete: restAct });
  const back = drawPart(stageScene.querySelector('.scene-back'), 'g');
  const front = drawPart(stageScene.querySelector('.scene-front'), 'g');
  act = { name, line, back, front, lights: [], tones: [], rings: [], noise: 1, wait: null };
  line.fromTo([back, front], { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'none' }, 0);
  const still = mechanicActs[name]() ?? line.duration();
  if (reduceMotion) {
    line.time(still, true);
    paintStage(0);
    return;
  }
  act.wait = gsap.delayedCall(0.32, playAct);
}

function showAct(name, again = false) {
  if (act?.name === name && again === false) {
    return;
  }
  actRounds = 0;
  startAct(name);
}
