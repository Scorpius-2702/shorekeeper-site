const mechanicsStage = document.querySelector('.mechanics-stage');
const stageCanvas = mechanicsStage.querySelector('.stage-lake');
const stageScene = mechanicsStage.querySelector('.stage-scene');
const stageAgain = mechanicsStage.querySelector('.stage-again');
const stageHer = stageScene.querySelector('.scene-her');
const stageRover = stageScene.querySelector('.scene-rover');
const stageFoe = stageScene.querySelector('.scene-foe');
const stageNoise = stageFoe.querySelectorAll('path');
const sceneSize = { width: 760, height: 570, shore: 272 };
const stageHomes = {
  her: { x: 286, y: 198, floor: 340 },
  rover: { x: 446, y: 364, floor: 381 },
  foe: { x: 648, y: 180, floor: 324 },
  realm: { x: 372, y: 368 }
};
const stageView = { scale: 1, left: 0, top: 0 };

for (const [node, { x, y }] of [
  [stageHer, stageHomes.her],
  [stageRover, stageHomes.rover],
  [stageFoe, stageHomes.foe]
]) {
  gsap.set(node, { x, y, svgOrigin: '0 0' });
}
gsap.set(stageNoise, { transformOrigin: '50% 50%' });

let mechanicBlocks = [];
let mechanicNow = -1;
let mechanicGuest = null;
let mechanicWait = null;
let stageSeen = false;
let stageLake = null;
let stageLakeCalled = false;
let stageLights = {};
let stageTime = 2;
let stageUntil = 0;
let stageRunning = false;

function drawPart(parent, kind, attributes = {}, text = '') {
  const part = document.createElementNS('http://www.w3.org/2000/svg', kind);
  for (const [name, value] of Object.entries(attributes)) {
    part.setAttribute(name, value);
  }
  part.textContent = text;
  parent.append(part);
  return part;
}

function groupMechanics(skill) {
  const what = document.querySelector('.skill-what');
  const blocks = [];
  for (const node of [...what.children]) {
    const titled = node.classList.contains('what-title');
    if (blocks.length === 0 || titled) {
      const block = document.createElement('div');
      block.className = 'mechanic';
      block.dataset.act = titled ? node.textContent : skill.name;
      blocks.push(block);
    }
    blocks.at(-1).append(node);
  }
  what.replaceChildren(...blocks);
}

function firstAct({ name, what }) {
  return what[0]?.title || name;
}

function buildRelatedKey(index) {
  const { name, type, image } = skillData[index];
  const key = document.createElement('button');
  key.type = 'button';
  key.className = 'related-key';
  key.style.setProperty('--icon', `url("${new URL(image, document.baseURI)}")`);
  key.append(cardPart('mini-icon'), cardPart('related-name', name), cardPart('related-type', type));
  const call = () => callGuest(index, firstAct(skillData[index]));
  const leave = () => callGuest(-1, null);
  key.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') {
      call();
    }
  });
  key.addEventListener('pointerleave', leave);
  key.addEventListener('focus', () => {
    if (key.matches(':focus-visible')) {
      call();
    }
  });
  key.addEventListener('blur', leave);
  key.addEventListener('click', () => {
    leave();
    openSkill(index);
    if (smoother === null) {
      window.scrollTo(0, skillsScreen.offsetTop);
    } else {
      smoother.scrollTo(skillsScreen.offsetTop, true);
    }
  });
  return key;
}

function buildRelated(skill) {
  const related = document.querySelector('.skill-related');
  related.textContent = '';
  for (const text of skill.related) {
    const item = document.createElement('li');
    const index = skillData.findIndex(({ name }) => text.includes(`${name}:`));
    if (index === -1) {
      buildRichText(item, text);
    } else {
      item.dataset.act = firstAct(skillData[index]);
      const words = document.createElement('p');
      buildRichText(words, text.slice(text.indexOf(':') + 1).trim());
      item.append(buildRelatedKey(index), words);
    }
    related.append(item);
  }
}

function callGuest(index, name) {
  cards.forEach((card, i) => card.classList.toggle('is-lit', i === index));
  mechanicGuest = name;
  waitAct(index === -1 ? 260 : 140);
}

function waitAct(time) {
  clearTimeout(mechanicWait);
  mechanicWait = setTimeout(() => {
    showAct(mechanicGuest ?? mechanicBlocks[mechanicNow]?.dataset.act);
  }, time);
}

function readMechanic(index) {
  if (index === mechanicNow) {
    return;
  }
  mechanicNow = index;
  mechanicBlocks.forEach((block, i) => block.classList.toggle('is-on', i === index));
  waitAct(140);
}

function paintLight(width, height, paint) {
  const { canvas, pen } = echoCanvas(width, height);
  pen.translate(width / 2, height / 2);
  paint(pen);
  return { texture: lakeTexture(stageLake, canvas, true), width, height };
}

function glowLight(pen, radius, stops) {
  const glow = pen.createRadialGradient(0, 0, 0, 0, 0, radius);
  stops.forEach(([at, color]) => glow.addColorStop(at, color));
  pen.fillStyle = glow;
  pen.fillRect(-radius, -radius, radius * 2, radius * 2);
}

function paintLights() {
  const star = new Path2D(starShape);
  const ice = [
    [0, 'rgb(191 230 255 / 0.6)'],
    [0.2, 'rgb(143 211 255 / 0.24)'],
    [0.5, 'rgb(120 178 255 / 0.07)'],
    [1, 'rgb(110 162 255 / 0)']
  ];
  const gold = [
    [0, 'rgb(255 232 178 / 0.7)'],
    [0.3, 'rgb(255 214 140 / 0.24)'],
    [1, 'rgb(212 176 106 / 0)']
  ];
  const bright = (color, scale) => (pen) => {
    pen.scale(scale, scale);
    pen.fillStyle = color;
    pen.fill(star);
  };
  stageLights = {
    path: paintLight(90, 300, (pen) => {
      pen.scale(0.3, 1);
      glowLight(pen, 150, [
        [0, 'rgb(160 218 255 / 0.62)'],
        [0.4, 'rgb(120 180 255 / 0.26)'],
        [1, 'rgb(90 140 255 / 0)']
      ]);
    }),
    her: paintLight(208, 208, (pen) => {
      glowLight(pen, 104, ice);
      bright('#d9f1ff', 4.8)(pen);
    }),
    rover: paintLight(72, 72, (pen) => {
      glowLight(pen, 36, gold);
      bright('#ffe7b0', 1.75)(pen);
    }),
    foe: paintLight(84, 60, (pen) => {
      pen.strokeStyle = '#a3aed0';
      pen.lineWidth = 2.6;
      pen.lineCap = 'round';
      stageNoise.forEach((bar) => pen.stroke(new Path2D(bar.getAttribute('d'))));
    }),
    core: paintLight(60, 60, (pen) => {
      glowLight(pen, 30, ice);
      bright('#8ec4f5', 1.35)(pen);
    }),
    wing: paintLight(44, 44, (pen) => glowLight(pen, 22, ice))
  };
}

function lightEcho(kind, node, floor, light, stretch = 1.5) {
  const { texture, width, height } = stageLights[kind];
  const { scale, left, top } = stageView;
  const x = Number(gsap.getProperty(node, 'x'));
  const y = Number(gsap.getProperty(node, 'y'));
  const size = Number(gsap.getProperty(node, 'scaleY'));
  const high = height * stretch * size;
  return {
    texture,
    x: left + (x - (width * size) / 2) * scale,
    base: top + (floor * 2 - y - high / 2) * scale,
    width: width * size * scale,
    height: high * scale,
    light: light * Number(gsap.getProperty(node, 'opacity')),
    reach: 3,
    words: true
  };
}

function paintStage(step) {
  if (stageLake === null) {
    return;
  }
  const { scale, left, top } = stageView;
  const { her, rover, foe } = stageHomes;
  const shown = stageRover.style.visibility === 'hidden' ? 0 : Number(gsap.getProperty(stageRover, 'opacity'));
  const fade = act === null ? 0 : Number(gsap.getProperty(act.front, 'opacity'));
  const seen = Number(gsap.getProperty(stageHer, 'opacity'));
  const path = stageLights.path;
  const echoes = [
    {
      texture: path.texture,
      x: left + (Number(gsap.getProperty(stageHer, 'x')) - path.width / 2) * scale,
      base: top + sceneSize.shore * scale,
      width: path.width * scale,
      height: path.height * scale,
      light: 0.6 * seen,
      reach: 9,
      words: true
    },
    lightEcho('foe', stageFoe, foe.floor, 0.5),
    ...(act === null ? [] : act.lights.map(({ kind, node, floor }) => lightEcho(kind, node, floor, 0.6 * fade))),
    lightEcho('her', stageHer, her.floor, 0.74),
    lightEcho('rover', stageRover, rover.floor, shown === 0 ? 0 : 0.7, 1.2)
  ];
  const roverY = Number(gsap.getProperty(stageRover, 'y'));
  stageLake.star.x = left + Number(gsap.getProperty(stageRover, 'x')) * scale;
  stageLake.star.y = top + rover.floor * scale;
  stageLake.star.light = shown * Math.max(0, 1 - (rover.y - roverY) / 90);
  drawLake(stageLake, echoes, stageTime, step);
}

function tickStage() {
  const now = performance.now();
  const moving = act !== null && act.line.isActive();
  if (moving) {
    stageUntil = now + 1400;
  }
  const pace = gsap.utils.clamp(0, 1, (stageUntil - now) / 1100);
  const step = Math.min(0.05, gsap.ticker.deltaRatio() / 60) * pace;
  stageTime += step;
  paintStage(step);
  if (pace === 0) {
    stageRunning = false;
    gsap.ticker.remove(tickStage);
  }
}

function wakeStage(time = 1400) {
  if (stageLake === null) {
    return;
  }
  stageUntil = Math.max(stageUntil, performance.now() + time);
  if (stageRunning === false && reduceMotion === false) {
    stageRunning = true;
    gsap.ticker.add(tickStage);
  }
}

function stirStage(x, y, force) {
  const { scale, left, top } = stageView;
  stirLake(stageLake, left + x * scale, top + y * scale, force);
}

function measureStage() {
  mechanicsStage.style.setProperty('--head', `${pageHeader.offsetHeight}px`);
  const box = stageScene.getBoundingClientRect();
  const home = mechanicsStage.getBoundingClientRect();
  if (box.width === 0) {
    return;
  }
  stageView.scale = Math.min(box.width / sceneSize.width, box.height / sceneSize.height);
  stageView.left = box.left - home.left + (box.width - sceneSize.width * stageView.scale) / 2;
  stageView.top = box.top - home.top + (box.height - sceneSize.height * stageView.scale) / 2;
  const { scale, left, top } = stageView;
  const { her } = stageHomes;
  mechanicsStage.style.setProperty('--shore', `${top + sceneSize.shore * scale}px`);
  Object.assign(stageAgain.style, { left: `${left + her.x * scale}px`, top: `${top + her.y * scale}px` });
  if (stageLake !== null) {
    sizeLake(stageLake, top + sceneSize.shore * scale);
    paintStage(0);
  }
}

function callStageLake() {
  if (stageLakeCalled) {
    return;
  }
  stageLakeCalled = true;
  buildLake(stageCanvas).then((lake) => {
    if (lake === null) {
      return;
    }
    stageLake = lake;
    stageLake.calm = 0.8;
    stageLake.haze = 0.16;
    paintLights();
    measureStage();
    stageCanvas.classList.add('is-ready');
    wakeStage();
  });
}

function readLine() {
  const box = mechanicsStage.getBoundingClientRect();
  if (box.width < window.innerWidth) {
    return window.innerHeight * 0.58;
  }
  const top = pageHeader.offsetHeight + box.height;
  return top + (window.innerHeight - top) * 0.42;
}

function readStart(index) {
  const top = skillsScreen.offsetTop + skillDetails.offsetTop;
  const end = top + skillDetails.offsetHeight - window.innerHeight;
  const left = mechanicBlocks.length - index;
  return Math.min(top + mechanicBlocks[index].offsetTop - readLine(), end - left * 60);
}

function seeStage(seen) {
  stageSeen = seen;
  if (seen === false) {
    pauseAct();
  } else if (actRounds < 3) {
    playAct();
  } else {
    showAct(act.name, true);
  }
}

function setupMechanics() {
  mechanicBlocks = [...document.querySelectorAll('.mechanic, .skill-related > [data-act]')];
  mechanicNow = -1;
  mechanicsStage.hidden = mechanicBlocks.length === 0;
  if (smoother !== null && narrowScreen.matches === false) {
    const pin = gsap.fromTo(
      mechanicsStage,
      { y: 0 },
      {
        y: () => skillDetails.offsetHeight - mechanicsStage.offsetHeight,
        ease: 'none',
        scrollTrigger: {
          trigger: skillDetails,
          start: () => `top ${pageHeader.offsetHeight}px`,
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true
        }
      }
    );
    readingTriggers.push(pin.scrollTrigger);
  }
  mechanicBlocks.forEach((block, i) => {
    const trigger = ScrollTrigger.create({
      trigger: block,
      start: () => readStart(i),
      end: () => (i === mechanicBlocks.length - 1 ? 'max' : readStart(i + 1)),
      onToggle: ({ isActive }) => {
        if (isActive) {
          readMechanic(i);
        }
      }
    });
    readingTriggers.push(trigger);
    if (block.classList.contains('mechanic')) {
      block.addEventListener('click', (event) => {
        if (event.target.closest('.term') === null) {
          readMechanic(i);
          showAct(block.dataset.act, true);
        }
      });
    }
  });
  const view = ScrollTrigger.create({
    trigger: skillDetails,
    start: 'top 70%',
    end: () => `bottom ${pageHeader.offsetHeight}px`,
    onToggle: ({ isActive }) => seeStage(isActive)
  });
  readingTriggers.push(view);
  measureStage();
  readMechanic(0);
}

function clearMechanics() {
  clearTimeout(mechanicWait);
  mechanicGuest = null;
  mechanicBlocks = [];
  stageSeen = false;
  clearAct(0);
  gsap.set(mechanicsStage, { clearProps: 'transform' });
}

stageAgain.addEventListener('click', () => {
  showAct(mechanicGuest ?? mechanicBlocks[mechanicNow]?.dataset.act, true);
});

window.addEventListener('resize', measureStage);

stageCanvas.addEventListener('webglcontextlost', () => {
  stageLake = null;
  stageCanvas.classList.remove('is-ready');
});
