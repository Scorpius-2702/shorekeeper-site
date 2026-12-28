const paperTall = 1000;
const paperEye = { y: 440, far: 2600 };
const paperPixels = 1800;
const comicBooks = new Map();
let comicBook = null;

function isBook(row) {
  return row.dataset.group === 'comic' && rowPages(row).length > 1;
}

function bookPages(row) {
  if (comicBooks.has(row) === false) {
    const { ratio } = pictures.get(row);
    const pages = rowPages(row).map((file) => ({ file, ratio, image: null, lost: false, loading: null }));
    comicBooks.set(row, pages);
  }
  return comicBooks.get(row);
}

function opensLeft(row) {
  return row.dataset.read === 'right-to-left';
}

function pagePanels(row, number, ratio) {
  const panels = comicPanels(row, number);
  if (panels.length > 0) {
    return panels;
  }
  const bands = ratio > 1 ? [[0, 1]] : [[0, 0.36], [0.32, 0.68], [0.64, 1]];
  return bands.map(([top, bottom]) => framePanel([0, top, 1, top, 1, bottom, 0, bottom]));
}

async function shrinkPage(file) {
  const full = new Image();
  full.src = file;
  await full.decode();
  const canvas = document.createElement('canvas');
  const pen = canvas.getContext('2d');
  canvas.width = Math.min(600, full.naturalWidth);
  canvas.height = Math.round((canvas.width * full.naturalHeight) / full.naturalWidth);
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(full, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((done) => {
    canvas.toBlob(done, 'image/webp', 0.9);
  });
  const small = new Image();
  small.src = URL.createObjectURL(blob);
  await small.decode();
  return small;
}

async function fetchPage(page) {
  try {
    const small = new Image();
    small.src = page.file.replace(/\.\w+$/, '-600.webp');
    page.image = await small.decode().then(() => small, () => shrinkPage(page.file));
    page.ratio = page.image.naturalWidth / page.image.naturalHeight;
  } catch (error) {
    page.lost = true;
    console.warn('Comic page not found: ' + page.file);
  }
}

function loadPage(page) {
  page.loading ??= fetchPage(page);
  return page.loading;
}

function edgeAt(eye, { x, z }, top, base) {
  const w = 1 + z / eye.far;
  return { x: eye.x + (x - eye.x) / w, top: eye.y + (top - eye.y) / w, base: eye.y + (base - eye.y) / w, w };
}

function sheetMatrix({ left, right }, width, height) {
  const across = (right.x * right.w - left.x * left.w) / width;
  const slope = (right.top * right.w - left.top * left.w) / width;
  const lean = (right.w - left.w) / width;
  const down = ((left.base - left.top) * left.w) / height;
  const numbers = [across, slope, 0, lean, 0, down, 0, 0, 0, 0, 1, 0, left.x * left.w, left.top * left.w, 0, left.w];
  return 'matrix3d(' + numbers.map((number) => number.toFixed(7)).join(', ') + ')';
}

function sheetLine({ left, right }, across) {
  const w = left.w + (right.w - left.w) * across;
  const [x, top, base] = ['x', 'top', 'base'].map(
    (name) => (left[name] * left.w + (right[name] * right.w - left[name] * left.w) * across) / w
  );
  return { x, top, base };
}

function sheetSpot(sheet, point) {
  const { left, right } = sheet;
  const start = left.x * left.w;
  const across = (start - point.x * left.w) / (point.x * (right.w - left.w) - (right.x * right.w - start));
  const { top, base } = sheetLine(sheet, across);
  return { across, down: (point.y - top) / (base - top) };
}

function sheetEcho({ left, right, tone }, texture, light, reach) {
  return {
    texture,
    x: left.x,
    base: left.echo ?? left.base,
    height: left.base - left.top,
    w: left.w,
    far: { x: right.x, base: right.echo ?? right.base, height: right.base - right.top, w: right.w },
    light: light * (1 - tone),
    reach
  };
}

function foldBook(picture) {
  if (isBook(picture.row) === false) {
    return;
  }
  picture.folds = bookPages(picture.row)
    .slice(1)
    .map((page) => {
      const paper = document.createElement('span');
      paper.className = 'fold';
      picture.row.append(paper);
      return { page, paper, sheet: null, texture: null };
    });
  picture.pick.addEventListener('focus', () => breatheBook(picture.row));
  picture.pick.addEventListener('blur', () => breatheBook(null));
}

function layBook(picture) {
  const { width, height, folds, breath } = picture;
  if (folds === null || width === 0) {
    return;
  }
  const left = opensLeft(picture.row);
  const widths = folds.map(({ page }) => page.ratio * height);
  const share = Math.min(0.105 + 0.05 * breath, ((strip.tall ? 0.26 : 0.42) + 0.16 * breath) / folds.length);
  const line = [{ x: width, z: 0 }];
  widths.forEach((wide, i) => {
    const run = wide * share;
    line.push({ x: line[i].x + run, z: i % 2 === 0 ? Math.sqrt(wide ** 2 - run ** 2) : 0 });
  });
  const eye = { x: line.at(-1).x + width * 0.12, y: height * 0.4, far: height * 4.4 };
  const edges = line.map((joint) => edgeAt(eye, joint, 0, height));
  const across = edges.at(-1).x - width;
  picture.foldLeft = left ? across : 0;
  picture.foldRight = left ? 0 : across;
  folds.forEach((fold, i) => {
    const [near, far] = [edges[i], edges[i + 1]];
    const flip = (edge) => ({ ...edge, x: width - edge.x });
    fold.sheet = { ...(left ? { left: flip(far), right: flip(near) } : { left: near, right: far }), tone: i % 2 === 0 ? 0.46 : 0.14 };
    fold.paper.style.width = widths[i] + 'px';
    fold.paper.style.height = height + 'px';
    fold.paper.style.transform = sheetMatrix(fold.sheet, widths[i], height);
    fold.paper.style.zIndex = -1 - i;
    fold.paper.style.setProperty('--tone', fold.sheet.tone);
  });
}

function breatheBook(row) {
  for (const picture of pictures.values()) {
    const breath = picture.row === row ? 1 : 0;
    if (picture.folds === null || picture.breathGoal === breath) {
      continue;
    }
    picture.breathGoal = breath;
    gsap.to(picture, {
      breath,
      duration: reduceMotion ? 0.01 : 0.5,
      ease: 'power3.out',
      overwrite: 'auto',
      onUpdate: () => {
        layBook(picture);
        wakeStrip();
      }
    });
  }
}

function bookEchoes(picture, cover) {
  const { folds, x, base, height, scale } = picture;
  if (folds === null) {
    return [cover];
  }
  const place = (edge) => ({
    x: x + edge.x * scale,
    top: base + (edge.top - height) * scale,
    base: base + (edge.base - height) * scale,
    w: edge.w
  });
  const echoes = folds
    .filter(({ texture }) => texture !== null)
    .map(({ sheet, texture }) =>
      sheetEcho({ left: place(sheet.left), right: place(sheet.right), tone: sheet.tone }, texture, cover.light, cover.reach)
    );
  return [...echoes.reverse(), cover];
}

function dressFold(picture, fold) {
  const { image } = fold.page;
  if (image === null) {
    return;
  }
  fold.paper.style.backgroundImage = 'url("' + image.src + '")';
  if (slideLake !== null) {
    fold.texture = pictureEcho(slideLake, image, picture.width);
  }
  layBook(picture);
  wakeStrip();
}

async function dressBooks() {
  const rows = new Set([...groupRows, ...galleryRows]);
  for (const row of [...rows].filter(isBook)) {
    const picture = pictures.get(row);
    await loadPage(bookPages(row)[0]);
    for (const fold of picture.folds) {
      await loadPage(fold.page);
      whenStill(() => dressFold(picture, fold));
    }
  }
}

function foldNear(joint, seat) {
  return (joint <= seat ? seat - joint : joint - seat - 1) % 2;
}

function foldJoints(widths, turn, deep) {
  const low = Math.floor(turn);
  const mix = turn - low;
  const joints = [];
  for (let i = 0; i <= widths.length; i++) {
    const narrow = Math.min(widths[i - 1] ?? Infinity, widths[i] ?? Infinity);
    const z = (foldNear(i, low) * (1 - mix) + foldNear(i, low + 1) * mix) * deep * narrow;
    const last = joints[i - 1];
    const x = i === 0 ? 0 : last.x + Math.sqrt(Math.max(0, widths[i - 1] ** 2 - (z - last.z) ** 2));
    joints.push({ x, z });
  }
  return joints;
}

function foldToFit(widths, turn, room) {
  let low = 0.3;
  let high = 0.994;
  for (let i = 0; i < 18; i++) {
    const middle = (low + high) / 2;
    if (foldJoints(widths, turn, middle).at(-1).x > room) {
      low = middle;
    } else {
      high = middle;
    }
  }
  return high;
}

function foldTone(from, to, width) {
  const slope = (to.z - from.z) / width;
  return Math.abs(slope) * (slope > 0 ? 0.4 : 0.16);
}

function openBook(row, page = 0) {
  const cover = viewerStage.childElementCount === 0 ? strip.chosen.pick.getBoundingClientRect() : null;
  viewerStage.replaceChildren();
  zoom.image = null;
  viewer.classList.add('is-book');
  viewer.classList.toggle('opens-left', opensLeft(row));
  viewerPageCount.hidden = false;
  comicBook = unfoldBook(row, page);
  comicReader = comicBook.reader;
  if (document.activeElement === viewerClose && comicReader.pulls === false) {
    viewerStage.focus({ preventScroll: true });
  }
  comicBook.size();
  comicBook.rise(cover);
  comicBook.sharpen();
}

function unfoldBook(row, page) {
  const pages = bookPages(row);
  const last = pages.length - 1;
  const desk = hasDesk();
  const way = opensLeft(row) ? -1 : 1;
  const seatOf = (number) => (way === 1 ? number : last - number);
  const stops = pages.flatMap(({ ratio }, number) => pagePanels(row, number, ratio).map((panel) => ({ number, panel })));
  const end = stops.length + 1;
  const far = paperEye.far * (desk ? Math.max(1, last / 3) : 1);
  const keys = [];
  const speed = {};
  const view = { scale: 1, base: 0, room: 0, roof: 22 };
  const pull = { on: false, from: 0, speed: 0, time: 0 };
  let paged = desk && readsPages(row);
  let lift = 0;
  let wake = 0;
  let widths = [];
  let flat = [];
  let title = null;
  let now = null;
  let goal = null;
  let shown = [];
  let rest = 0;
  let clock = 0;
  let place = 0;
  let here = desk && paged === false ? 0 : page;
  let near = -1;

  const leaves = pages.map(() => {
    const paper = document.createElement('div');
    paper.className = 'leaf';
    viewerStage.append(paper);
    return { paper, width: 600, height: 600, tall: 0, texture: null, sharp: null };
  });
  if (desk) {
    viewerStage.append(comicShade);
  }

  const whole = () => desk === false || (paged === false && (place === 0 || place === end));

  const sizeLeaf = (leaf, width, height) => {
    Object.assign(leaf, { width, height });
    leaf.paper.style.width = width + 'px';
    leaf.paper.style.height = height + 'px';
  };

  const dressLeaf = (number) => {
    const { image, ratio, lost } = pages[number];
    const leaf = leaves[number];
    leaf.paper.setAttribute('role', lost ? 'note' : 'img');
    leaf.paper.setAttribute('aria-label', rowTitle(row) + ', page ' + (number + 1) + (lost ? ', did not load' : ''));
    leaf.paper.classList.toggle('is-lost', lost);
    leaf.paper.style.backgroundImage = image === null ? '' : 'url("' + image.src + '")';
    leaf.paper.replaceChildren();
    if (lost) {
      leaf.paper.append('This page did not load.');
    }
    leaf.sharp = null;
    sizeLeaf(leaf, 600, 600 / ratio);
  };

  const showSharp = (number) => {
    const leaf = leaves[number];
    const { sharp } = leaf;
    if (sharp === null || sharp.isConnected || sharp.naturalWidth === 0 || (rest > 0 && number !== here)) {
      return;
    }
    const width = Math.min(sharp.naturalWidth, paperPixels / Math.min(window.devicePixelRatio, 3));
    leaf.tall = sharp.naturalHeight;
    leaf.paper.append(sharp);
    sizeLeaf(leaf, width, (width * sharp.naturalHeight) / sharp.naturalWidth);
  };

  const sharpen = () => {
    const reach = desk ? 2 : 1;
    pages.forEach(({ file, image }, number) => {
      const leaf = leaves[number];
      const wanted = Math.abs(number - here) <= reach || (desk && pages.length < 6);
      if (wanted === false && leaf.sharp !== null) {
        dressLeaf(number);
      } else if (wanted && leaf.sharp === null && image !== null) {
        const sharp = new Image();
        sharp.alt = '';
        sharp.draggable = false;
        sharp.src = file;
        leaf.sharp = sharp;
        sharp
          .decode()
          .then(() => {
            if (leaf.sharp === sharp && comicBook?.leaves === leaves) {
              showSharp(number);
              paint();
            }
          })
          .catch(() => console.warn('Comic page not found: ' + file));
      }
    });
  };

  const bend = (joints, x) => {
    const seat = gsap.utils.clamp(0, last, flat.findLastIndex((edge) => edge <= x));
    const share = (x - flat[seat]) / widths[seat];
    const [from, to] = [joints[seat], joints[seat + 1]];
    return { x: from.x + (to.x - from.x) * share, z: from.z + (to.z - from.z) * share };
  };

  const look = (state) => {
    const deep = (state.deep + (0.985 - state.deep) * state.tight) * state.fold;
    const joints = foldJoints(widths, state.turn, deep);
    const at = bend(joints, state.x);
    const middle = desk ? joints.at(-1).x / 2 : at.x;
    const scale = Math.exp(state.grow);
    const high = stageSize().height;
    const ebb = (1 - state.wet) * (high - view.base) + Math.max(0, 1 - state.wet * 6) * 3 * high;
    const over = state.y + (view.base + ebb - state.atY) / scale;
    const surf = Math.min(paperTall, over);
    const low = over - (0.56 * paperTall * view.scale) / scale;
    const eye = {
      x: at.x + (middle - at.x) * state.fold * (1 - state.wet),
      y: paperEye.y + (low - paperEye.y) * state.wet,
      far
    };
    const put = (joint, top, base) => {
      const edge = edgeAt(eye, joint, top, base);
      return {
        x: state.atX + (edge.x - eye.x) * scale,
        top: state.atY + (edge.top - state.y) * scale,
        base: state.atY + (edge.base - state.y) * scale,
        w: edge.w
      };
    };
    return { joints, put, surf };
  };

  const sheetsOf = ({ joints, put, surf }, state) => {
    const edges = joints.map((joint) => {
      const edge = put(joint, 0, paperTall);
      return { ...edge, echo: 2 * put(joint, surf, surf).base - edge.base };
    });
    return widths.map((width, seat) => ({
      number: seatOf(seat),
      left: edges[seat],
      right: edges[seat + 1],
      tone: foldTone(joints[seat], joints[seat + 1], width) + gsap.utils.clamp(0, 1.5, Math.abs(seat - state.turn)) * 0.46 * state.wet
    }));
  };

  const cornersOf = (corners) => Object.fromEntries(corners.map((number, i) => ['c' + i, number]));

  const middleOf = (number) => flat[seatOf(number)] + widths[seatOf(number)] / 2;

  const aimWhole = () => {
    const turn = seatOf(near === -1 ? here : near);
    const deep = desk ? foldToFit(widths, turn, view.room / view.scale) : 0.93;
    const wide = foldJoints(widths, turn, deep).at(-1).x;
    const scale = desk ? Math.min(view.scale, view.room / wide) : view.scale;
    return {
      x: desk ? flat.at(-1) / 2 : middleOf(here),
      y: paperTall / 2,
      grow: Math.log(scale),
      atX: stageSize().width / 2,
      atY: view.base - (paperTall / 2) * scale,
      dark: 0,
      fold: 1,
      deep,
      tight: 0,
      wet: 0,
      turn,
      ...cornersOf([-3000, -200, 9000, -200, 9000, 1200, -3000, 1200])
    };
  };

  const pageScale = () => readingWidth(pages[here].ratio, view.base - view.roof) / widths[seatOf(here)];

  const pageLift = () => Math.max(0, view.roof + paperTall * pageScale() - view.base);

  const aimPage = () => {
    const scale = pageScale();
    return {
      x: middleOf(here),
      y: paperTall - (pageLift() - lift) / scale,
      grow: Math.log(scale),
      atX: stageSize().width / 2,
      atY: view.base,
      dark: 0,
      fold: 1,
      deep: 0.9,
      tight: 0,
      wet: 1,
      turn: seatOf(here),
      ...cornersOf([-3000, -200, 9000, -200, 9000, 1200, -3000, 1200])
    };
  };

  const aimPanel = () => {
    const { number, panel } = stops[place - 1];
    const stage = stageSize();
    const seat = seatOf(number);
    const width = (panel.right - panel.left) * widths[seat];
    const height = (panel.bottom - panel.top) * paperTall;
    const foot = 70;
    const fit = (roof) => ({
      scale: Math.min(
        (stage.width - 192) / width,
        (stage.height - roof - foot) / height,
        (1.6 * (leaves[number].tall || paperPixels)) / paperTall
      ),
      middle: (roof + stage.height - foot) / 2
    });
    let { scale, middle } = fit(18);
    if ((stage.width + width * scale) / 2 > viewerClose.offsetLeft - 12 && middle - (height * scale) / 2 < 62) {
      ({ scale, middle } = fit(62));
    }
    return {
      x: flat[seat] + ((panel.left + panel.right) / 2) * widths[seat],
      y: ((panel.top + panel.bottom) / 2) * paperTall,
      grow: Math.log(scale),
      atX: stage.width / 2,
      atY: middle,
      dark: 1,
      fold: 0,
      deep: now.deep,
      tight: 0,
      wet: 0,
      turn: seat,
      ...cornersOf(panel.corners.map((share, i) => (i % 2 === 0 ? flat[seat] + share * widths[seat] : share * paperTall)))
    };
  };

  const aimStar = (state) => {
    if (paged) {
      const wide = widths[seatOf(here)] * pageScale() + 44;
      const share = pageLift() === 0 ? 1 : lift / pageLift();
      return { starX: stageSize().width / 2 + (share - 0.5) * wide * way, starY: view.base + 8 };
    }
    if (whole() === false) {
      const box = comicKeys.querySelector('[aria-current]').getBoundingClientRect();
      return { starX: box.left + box.width / 2, starY: stageSize().height - comicKeys.offsetHeight + 4 };
    }
    if (desk === false) {
      return { starX: stageSize().width - 34, starY: view.base + 27 };
    }
    const sheets = sheetsOf(look(state), state);
    if (near !== -1) {
      const { x, base } = sheetLine(sheets[seatOf(near)], 0.5);
      return { starX: x, starY: base + 26 };
    }
    const edge = way === 1 ? sheets[0].left : sheets[last].right;
    return { starX: edge.x - 20 * way, starY: edge.base + 8 };
  };

  const echoesOf = (sheets, surf) => {
    const under = 1 - surf / paperTall;
    const over = 0.17 + (110 / paperTall / Math.exp(now.grow) - 0.17) * now.wet;
    const back = [...sheets].sort((a, b) => Math.abs(seatOf(b.number) - now.turn) - Math.abs(seatOf(a.number) - now.turn));
    const echoes = [];
    for (const sheet of back) {
      const leaf = leaves[sheet.number];
      const { image } = pages[sheet.number];
      if (leaf.texture === null && image !== null) {
        leaf.texture = pictureEcho(viewerLake, image, 480);
      }
      if (leaf.texture !== null) {
        echoes.push(sheetEcho(sheet, leaf.texture, 0.44 * ((under + over) / over) ** 2, under + over));
      }
    }
    return title === null ? echoes : [...echoes, title];
  };

  const paint = (step = 0) => {
    const seen = look(now);
    const under = 1 - seen.surf / paperTall;
    shown = sheetsOf(seen, now);
    for (const sheet of shown) {
      const { paper, width, height } = leaves[sheet.number];
      paper.style.transform = sheetMatrix(sheet, width, height);
      if (desk) {
        paper.style.clipPath = under < 0.0005 ? '' : 'inset(0 0 ' + (under * 100).toFixed(3) + '% 0)';
        paper.style.setProperty('--under', (-under * height).toFixed(1) + 'px');
      }
      paper.style.zIndex = 60 - Math.round(Math.abs(seatOf(sheet.number) - now.turn) * 2);
      paper.style.setProperty('--tone', sheet.tone.toFixed(3));
      paper.style.setProperty('--lip', (1 - now.dark).toFixed(2));
    }
    viewerStar.style.transform = 'translate(' + now.starX + 'px, ' + now.starY + 'px)';
    if (desk) {
      const corners = [0, 2, 4, 6, 0].map((i) => {
        const down = now['c' + (i + 1)];
        const { x, top } = seen.put(bend(seen.joints, now['c' + i]), down, down);
        return x.toFixed(1) + 'px ' + top.toFixed(1) + 'px';
      });
      comicShade.style.clipPath = 'polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ' + corners.join(', ') + ')';
      comicShade.style.opacity = now.dark * 0.93;
      viewerStar.style.opacity = Math.abs(1 - 2 * now.dark);
    }
    if (viewerLake !== null && now.dark < 0.96 && isZoomed() === false) {
      viewerLake.star = { x: now.starX, y: now.starY, light: 1 - now.dark };
      drawLake(viewerLake, echoesOf(shown, seen.surf), 2 + clock, step);
    }
  };

  const stand = () => {
    now = { ...goal };
    rest = 0;
    gsap.ticker.remove(glide);
    Object.keys(speed).forEach((name) => delete speed[name]);
    leaves.forEach((leaf, number) => showSharp(number));
  };

  const glide = (time, delta) => {
    const step = Math.min(0.1, delta / 1000);
    const fade = Math.exp(-comicPace * step);
    rest -= step;
    clock += step;
    for (const [name, to] of Object.entries(goal)) {
      const push = (speed[name] ?? 0) + comicPace * (now[name] - to);
      now[name] = to + (now[name] - to + push * step) * fade;
      speed[name] = ((speed[name] ?? 0) - comicPace * push * step) * fade;
    }
    const rush = Math.abs(speed.y ?? 0) * Math.exp(now.grow);
    if (paged && rush > 240 && clock - wake > 0.28) {
      wake = clock;
      const { left, right } = shown.find(({ number }) => number === here);
      stirLake(viewerLake, left.x + 4, view.base + 2, Math.min(0.7, rush / 2300));
      stirLake(viewerLake, right.x - 4, view.base + 2, Math.min(0.7, rush / 2300));
    }
    if (rest <= 0) {
      stand();
    }
    paint(step);
  };

  const start = () => {
    rest = 1.3;
    gsap.ticker.wake();
    gsap.ticker.add(glide);
  };

  const aim = (still = reduceMotion) => {
    goal = paged ? aimPage() : whole() ? aimWhole() : aimPanel();
    Object.assign(goal, aimStar(goal));
    if (still) {
      stand();
      paint();
      return;
    }
    for (let i = 0; i < 8; i++) {
      if (whole() || paged) {
        goal['c' + i] = now['c' + i];
      } else if (now.dark < 0.02) {
        now['c' + i] = goal['c' + i];
      }
    }
    start();
  };

  const frame = () => {
    if (desk) {
      return;
    }
    const width = pages[here].ratio * paperTall;
    const box = { width: width * view.scale, height: paperTall * view.scale };
    const left = (stageSize().width - box.width) / 2;
    const top = view.base - box.height;
    Object.assign(zoom, { image: leaves[here].paper, width, height: paperTall, fit: view.scale, scale: view.scale });
    Object.assign(zoom, { x: left, y: top, frame: { left, top, ...box } });
  };

  const atEdge = (step) => (step > 0 ? lift > pageLift() - 1 : lift < 1);

  const label = () => {
    const thing = desk === false || paged ? 'page' : whole() ? 'item' : 'panel';
    const ends = paged ? here === last && atEdge(1) : place === end;
    viewer.classList.toggle('is-guided', whole() === false && paged === false);
    viewer.classList.toggle('is-paged', paged);
    viewer.classList.toggle('is-lifted', paged && ends === false && (here > 0 || atEdge(-1) === false));
    nameArrows(thing, way === -1 && thing !== 'item');
    viewerPageCount.textContent = desk ? pages.length + ' pages' : 'Page ' + (here + 1) + ' / ' + pages.length;
    viewerPageCount.hidden = paged;
    showZoom();
    if (desk) {
      zoomHint.textContent = ends ? 'Scroll again for the next comic' : 'Click or scroll to read';
    }
    for (const { button, number, stop } of keys) {
      const lit = whole() === false && (stop === -1 ? number === here : stop === place);
      button.parentElement.classList.toggle('is-here', whole() === false && number === here);
      button.classList.toggle('is-near', near !== -1 && number === near);
      setCurrent(button, lit);
    }
  };

  const show = (next) => {
    place = next;
    near = -1;
    here = place === 0 ? 0 : place === end ? last : stops[place - 1].number;
    if (whole() && comicKeys.contains(document.activeElement)) {
      viewerStage.focus({ preventScroll: true });
    }
    label();
    aim();
    sharpen();
  };

  const raise = (to) => {
    lift = gsap.utils.clamp(0, pageLift(), to);
    label();
    aim();
  };

  const turnTo = (number, base = false) => {
    here = gsap.utils.clamp(0, last, number);
    lift = base ? pageLift() : 0;
    frame();
    label();
    aim();
    sharpen();
    if (number !== here) {
      stepViewer(number < 0 ? -1 : 1);
    }
  };

  const turnPage = (step) => {
    if (step > 0) {
      turnTo(here + 1);
    } else if (here > 0) {
      turnTo(here - 1, true);
    }
  };

  const walk = (step, held = false) => {
    if (paged) {
      if (atEdge(step) === false) {
        raise(lift + step * (view.base - view.roof) * 0.6);
      } else if (held === false) {
        turnPage(step);
      }
    } else if (desk === false) {
      if (here + step >= 0 && (here + step <= last || held === false)) {
        turnTo(here + step);
      }
    } else if (place + step <= end) {
      show(Math.max(0, place + step));
    } else if (held === false) {
      stepViewer(1);
    }
  };

  const spotAt = (point) => {
    const front = [...shown].sort((a, b) => Math.abs(seatOf(a.number) - now.turn) - Math.abs(seatOf(b.number) - now.turn));
    for (const sheet of front) {
      const { across, down } = sheetSpot(sheet, point);
      if (sheet.right.x - sheet.left.x < 4 || across < 0 || across > 1 || down < 0 || down > 1) {
        continue;
      }
      const gapTo = ({ panel }) =>
        Math.hypot(
          Math.max(panel.left - across, 0, across - panel.right) * widths[seatOf(sheet.number)],
          Math.max(panel.top - down, 0, down - panel.bottom) * paperTall
        );
      const current = stops[place - 1];
      if (current?.number === sheet.number && gapTo(current) === 0) {
        return { number: sheet.number, stop: place };
      }
      const near = stops.filter(({ number }) => number === sheet.number).reduce((a, b) => (gapTo(b) < gapTo(a) ? b : a));
      return { number: sheet.number, stop: stops.indexOf(near) + 1 };
    }
    return null;
  };

  const layKeys = () => {
    const middle = stageSize().width / 2;
    const words = paged ? viewerMeta : comicWays;
    const left = paged ? viewerTitle.getBoundingClientRect().right : 0;
    const free = Math.min(middle - left, words.getBoundingClientRect().left - middle);
    const room = Math.min(middle * 1.2, 1100, free * 2 - 40) - pages.length * 12;
    const wide = Math.min(81, room / stops.length);
    const single = paged || wide < 22;
    keys.length = 0;
    clearKeys();
    comicKeys.classList.toggle('is-tight', paged && room / pages.length < 19);
    comicKeys.setAttribute('aria-label', paged ? 'Pages' : 'Panels');
    comicKeys.style.setProperty('--key', (single ? Math.min(81, room / pages.length) : wide) + 'px');
    comicKeys.replaceChildren(
      ...pages.map((page, number) => {
        const group = document.createElement('div');
        const first = stops.findIndex((stop) => stop.number === number) + 1;
        const count = single ? 1 : stops.filter((stop) => stop.number === number).length;
        group.className = 'page-keys';
        for (let i = 0; i < count; i++) {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'comic-key';
          button.setAttribute('aria-label', 'Page ' + (number + 1) + (single ? '' : ', panel ' + (i + 1)));
          button.addEventListener('click', () => (paged ? turnTo(number) : show(first + i)));
          if (paged) {
            const mark = document.createElement('span');
            mark.textContent = number + 1;
            button.append(mark);
          }
          keys.push({ button, number, stop: single ? -1 : first + i });
          group.append(button);
        }
        return group;
      })
    );
  };

  const measure = () => {
    const stage = stageSize();
    const foot = stage.height - viewerBar.offsetHeight;
    const top = desk ? 26 : 66;
    widths = pages.map((page, seat) => pages[seatOf(seat)].ratio * paperTall);
    flat = [0];
    widths.forEach((width, seat) => flat.push(flat[seat] + width));
    view.scale = (foot - top) / (paperTall * 1.05);
    if (desk === false) {
      view.scale = Math.min(view.scale, (stage.width * 0.87) / Math.max(...widths));
    }
    view.base = desk ? foot - 22 : (top + foot + paperTall * view.scale) / 2;
    view.room = Math.min(stage.width - 250, 2 * (viewerClose.offsetLeft - 16) - stage.width);
  };

  const size = () => {
    if (now !== null && hasDesk() !== desk) {
      stopComic();
      openBook(row, here);
      return;
    }
    const share = now === null || pageLift() === 0 ? 0 : lift / pageLift();
    measure();
    lift = share * pageLift();
    frame();
    label();
    if (desk) {
      layKeys();
      label();
    }
    aim(true);
  };

  const change = () => {
    const next = readsPages(row);
    if (desk === false || next === paged) {
      return;
    }
    if (next) {
      const { number, panel } = stops[place - 1] ?? { number: here, panel: { top: 0 } };
      here = number;
      paged = true;
      lift = gsap.utils.clamp(0, pageLift(), panel.top * paperTall * pageScale() - 24);
      near = -1;
      label();
      aim();
      sharpen();
    } else {
      const scale = pageScale();
      const base = 1 - (pageLift() - lift) / scale / paperTall;
      const own = stops.filter(({ number }) => number === here);
      const index = panelInView(own.map(({ panel }) => panel), base - (view.base - view.roof) / scale / paperTall, base);
      paged = false;
      show(stops.indexOf(own[index]) + 1);
    }
    layKeys();
    label();
  };

  const rise = (cover) => {
    if (reduceMotion) {
      return;
    }
    now.tight = 1;
    if (cover !== null) {
      viewer.classList.add('is-risen');
      const scale = cover.height / paperTall;
      Object.assign(now, { grow: Math.log(scale), atX: 0, atY: cover.bottom - (paperTall / 2) * scale });
      now.atX = cover.left - sheetsOf(look(now), now)[seatOf(here)].left.x;
    }
    Object.assign(now, aimStar(now));
    stirLake(viewerLake, stageSize().width / 2, view.base, 1);
    paint();
    aim();
  };

  const reader = {
    get steps() {
      return paged === false;
    },
    pulls: desk === false,
    atEdge,
    atEnd: () => (desk && paged === false ? place === end : here === last),
    walk,
    wheel: (dy) => {
      raise(lift + dy);
    },
    turn: turnPage,
    side: (step) => {
      if (desk === false || paged) {
        turnTo(here + step * way);
      } else if (whole()) {
        return false;
      } else {
        walk(step * way);
      }
      return true;
    },
    hover: (point) => {
      const next = desk && point !== null ? spotAt(point)?.number ?? -1 : -1;
      if (next === near) {
        return;
      }
      near = next;
      label();
      if (whole()) {
        aim();
      }
    },
    drag: (step, stamp, moved) => {
      if (paged) {
        const gap = stamp - pull.time;
        pull.speed = gap > 120 ? 0 : pull.speed * 0.6 + (step.y / Math.max(1, gap)) * 400;
        pull.time = stamp;
        raise(lift - step.y);
        now.y = goal.y;
        speed.y = 0;
        return;
      }
      if (desk) {
        return;
      }
      const wide = widths[seatOf(here)] * view.scale;
      if (pull.on === false) {
        gsap.ticker.remove(glide);
        rest = 0;
        Object.assign(pull, { on: true, from: now.turn, speed: 0 });
      }
      const gap = Math.max(1, stamp - pull.time);
      pull.speed = gap > 120 ? 0 : pull.speed * 0.5 - ((step.x / gap) * 500) / wide;
      pull.time = stamp;
      const raw = pull.from - moved.x / wide;
      const kept = gsap.utils.clamp(0, last, raw);
      const low = Math.min(last - 1, Math.floor(kept));
      const middles = [low, low + 1].map((seat) => middleOf(seatOf(seat)));
      now.turn = kept + (raw - kept) * 0.25;
      now.x = middles[0] + (middles[1] - middles[0]) * (now.turn - low);
      paint();
    },
    drop: (moved) => {
      if (paged) {
        raise(lift - pull.speed * 0.22);
        return;
      }
      if (desk) {
        if (Math.abs(moved.y) > 60) {
          walk(moved.y < 0 ? 1 : -1);
        }
        return;
      }
      if (pull.on === false) {
        return;
      }
      pull.on = false;
      const from = Math.round(pull.from);
      const aimed = now.turn + pull.speed * 0.22;
      const past = (from === last && moved.x < -90) || (from === 0 && moved.x > 90);
      const step = past ? -Math.sign(moved.x) : gsap.utils.clamp(-1, 1, Math.round(aimed + Math.sign(aimed - from) * 0.22 - from));
      const seat = past ? from + step : gsap.utils.clamp(0, last, from + step);
      speed.turn = pull.speed;
      turnTo(seatOf(seat));
    },
    tap: (point) => {
      const spot = spotAt(point);
      if (paged) {
        if (spot === null || point.y > view.base) {
          viewer.close();
        } else if (spot.number === here) {
          walk(1);
        } else {
          turnTo(spot.number);
        }
      } else if (desk === false && (isZoomed() || spot?.number === here)) {
        tapImage(point);
      } else if (whole() && spot === null) {
        viewer.close();
      } else if (desk === false) {
        turnTo(spot.number);
      } else if (spot === null || spot.stop === place) {
        walk(1);
      } else {
        show(spot.stop);
      }
    },
    pinch: (nearer, point) => {
      const spot = spotAt(point);
      if (nearer && whole() && spot !== null) {
        show(spot.stop);
      } else if (nearer === false && whole() === false) {
        show(0);
      }
    },
    back: () => {
      if (whole() || paged) {
        return false;
      }
      show(0);
      return true;
    },
    stop: () => {
      gsap.ticker.remove(glide);
      if (viewerLake !== null) {
        for (const { texture } of [...leaves, title ?? { texture: null }]) {
          viewerLake.gl.deleteTexture(texture);
        }
      }
      comicBook = null;
      viewer.classList.remove('is-book', 'opens-left');
    }
  };

  pages.forEach((page, number) => {
    dressLeaf(number);
    if (page.image === null && page.lost === false) {
      loadPage(page).then(() => {
        if (comicBook?.leaves !== leaves) {
          return;
        }
        dressLeaf(number);
        sharpen();
        if (Math.abs(widths[seatOf(number)] / (page.ratio * paperTall) - 1) > 0.01) {
          size();
        } else {
          paint();
        }
      });
    }
  });

  return {
    leaves,
    reader,
    size,
    change,
    rise,
    sharpen,
    lake: () => {
      if (viewerLake === null) {
        return;
      }
      viewerLake.gl.deleteTexture(title?.texture ?? null);
      title = { ...titleEcho(viewerLake, viewerTitle, 1.09), light: 0.5 };
      sizeLake(viewerLake, view.base - Math.min(120, stageSize().height * 0.14));
      viewerCanvas.classList.add('is-ready');
      paint();
    },
    follow: (animate) => {
      const { scale } = zoom;
      const spot = { grow: Math.log(scale), atX: zoom.x + (zoom.width * scale) / 2, atY: zoom.y + (paperTall / 2) * scale };
      Object.assign(goal, spot);
      if (animate && reduceMotion === false) {
        start();
        return;
      }
      Object.assign(now, spot);
      Object.assign(speed, { grow: 0, atX: 0, atY: 0 });
      paint();
    },
    get state() {
      return { place, here, end, near, now, goal, paged, lift, most: pageLift() };
    }
  };
}
