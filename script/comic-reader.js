const comicShade = document.createElement('div');
const comicKeys = document.createElement('div');
const comicPace = 9.5;
const comicWheel = { last: 0, size: 0, way: 0, sum: 0, until: 0, done: false };
const comicWays = document.createElement('span');
let comicReader = null;
let comicWay = localStorage.getItem('comic-way') === 'page' ? 'page' : 'panel';

comicShade.className = 'comic-shade';
comicKeys.className = 'comic-keys';
comicKeys.setAttribute('role', 'group');
comicKeys.setAttribute('aria-label', 'Panels');
viewer.append(comicKeys);
comicWays.className = 'viewer-way';
comicWays.setAttribute('role', 'group');
comicWays.setAttribute('aria-label', 'Read by');
comicWays.innerHTML =
  '<span aria-hidden="true">Read by</span>' +
  '<button type="button" class="way-key" data-way="panel">Panel</button>' +
  '<button type="button" class="way-key" data-way="page">Page</button>';
viewerMeta.append(comicWays);

function hasDesk() {
  return finePointer.matches && narrowScreen.matches === false && tallWindow.matches === false;
}

function readsComic() {
  return viewer.dataset.group === 'comic' && zoom.image !== null && hasDesk();
}

function hasPanels(row) {
  return /\d/.test(row.dataset.panels ?? '');
}

function readsPages(row) {
  return comicWay === 'page' || hasPanels(row) === false;
}

function showWays() {
  comicWays.hidden = viewer.dataset.group !== 'comic' || hasDesk() === false || hasPanels(groupRows[currentSlide]) === false;
  for (const key of comicWays.querySelectorAll('.way-key')) {
    key.setAttribute('aria-pressed', key.dataset.way === comicWay);
  }
}

function setWay(way) {
  if (way === comicWay) {
    return;
  }
  comicWay = way;
  localStorage.setItem('comic-way', way);
  showWays();
  if (comicBook !== null) {
    comicBook.change();
  } else if (comicReader !== null) {
    const from = comicReader.leave();
    stopComic();
    fitImage(false);
    measureViewerLake();
    fitComic(from);
  }
}

function readingWidth(ratio, high) {
  const { width } = stageSize();
  return Math.max(gsap.utils.clamp(640, 1000, width * 0.52), Math.min(high * ratio, width - 250));
}

function panelInView(panels, top, base) {
  const shares = panels.map((panel) => (Math.min(panel.bottom, base) - Math.max(panel.top, top)) / (panel.bottom - panel.top));
  const first = shares.findIndex((share) => share > 0.6);
  return first === -1 ? shares.indexOf(Math.max(...shares)) : first;
}

function starHome() {
  return { x: parseFloat(viewerStar.style.left), y: parseFloat(viewerStar.style.top) };
}

function comicView() {
  const stage = viewerStage.getBoundingClientRect();
  const star = viewerStar.getBoundingClientRect();
  return {
    x: zoom.x,
    y: zoom.y,
    scale: zoom.scale,
    star: { x: star.left - stage.left + 10, y: star.top - stage.top + 28 },
    dark: 0,
    drain: 0,
    corners: [0, 0, 1, 0, 1, 1, 0, 1],
    top: 0,
    base: 1
  };
}

function shadeAround(corners, dark) {
  const points = [0, 2, 4, 6, 0].map((i) => {
    const left = zoom.x + corners[i] * zoom.width * zoom.scale;
    const top = zoom.y + corners[i + 1] * zoom.height * zoom.scale;
    return left.toFixed(1) + 'px ' + top.toFixed(1) + 'px';
  });
  comicShade.style.clipPath = 'polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ' + points.join(', ') + ')';
  comicShade.style.opacity = dark * 0.93;
}

function framePanel(corners) {
  const across = corners.filter((number, i) => i % 2 === 0);
  const down = corners.filter((number, i) => i % 2 === 1);
  return {
    corners,
    left: Math.min(...across),
    right: Math.max(...across),
    top: Math.min(...down),
    bottom: Math.max(...down)
  };
}

function comicPanels(row, number = 0) {
  const page = (row.dataset.panels ?? '').split('/')[number] ?? '';
  const panels = [];
  for (const words of page.split(',')) {
    const numbers = words
      .trim()
      .split(/\s+/)
      .map((word) => parseFloat(word) / 100);
    if (numbers.some(Number.isNaN)) {
      continue;
    }
    const [x, y, width, height] = numbers;
    const corners = numbers.length === 4 ? [x, y, x + width, y, x + width, y + height, x, y + height] : numbers;
    if (corners.length === 8) {
      panels.push(framePanel(corners));
    }
  }
  return panels;
}

function nameArrows(thing, swapped = false) {
  viewerPrev.setAttribute('aria-label', (swapped ? 'Next ' : 'Previous ') + thing);
  viewerNext.setAttribute('aria-label', (swapped ? 'Previous ' : 'Next ') + thing);
}

function fitComic(from = null) {
  if (comicBook !== null) {
    return;
  }
  if (readsComic() === false) {
    stopComic();
    return;
  }
  if (comicReader === null) {
    const row = groupRows[currentSlide];
    zoom.image.style.transition = 'none';
    comicReader = readsPages(row)
      ? liftComic(from ?? { ...comicView(), drain: viewerBar.offsetHeight })
      : guideComic(comicPanels(row), from);
    showZoom();
    if (document.activeElement === viewerClose) {
      viewerStage.focus({ preventScroll: true });
    }
  }
  comicReader.size();
}

function stopComic() {
  if (comicReader === null) {
    return;
  }
  comicReader.stop();
  comicReader = null;
  comicShade.remove();
  clearKeys();
  viewer.classList.remove('is-guided', 'is-lifted', 'is-paged');
  viewerStage.style.clipPath = '';
  viewerStar.style.transform = '';
  viewerStar.style.opacity = '';
  nameArrows('item');
  showZoom();
}

function clearKeys() {
  if (comicKeys.contains(document.activeElement)) {
    viewerStage.focus({ preventScroll: true });
  }
  comicKeys.setAttribute('aria-label', 'Panels');
  comicKeys.replaceChildren();
}

function guideComic(panels, from) {
  const end = panels.length + 1;
  const sheet = [0, 0, 1, 0, 1, 1, 0, 1];
  const speed = new Array(17).fill(0);
  let now = null;
  let goal = null;
  let rest = 0;
  let place = 0;
  let near = -1;

  const whole = () => place === 0 || place === end;

  const viewWhole = () => {
    const { left, top, width, height } = zoom.frame;
    const star = { x: 0, y: 0 };
    if (near !== -1) {
      const panel = panels[near];
      star.x = panel.left > 0.3 ? width + 44 : 0;
      star.y = top + (height * (panel.top + panel.bottom)) / 2 + 13 - starHome().y;
    }
    return [
      zoom.width / 2,
      zoom.height / 2,
      Math.log(zoom.fit),
      left + width / 2,
      top + height / 2,
      0,
      star.x,
      star.y,
      0,
      ...sheet
    ];
  };

  const viewPanel = (index) => {
    const { left, right, top, bottom, corners } = panels[index];
    const key = comicKeys.children[index];
    const home = starHome();
    const stage = stageSize();
    const wide = (right - left) * zoom.width;
    const high = (bottom - top) * zoom.height;
    const foot = comicKeys.offsetHeight + 26;
    const fit = (roof) => {
      const scale = Math.min((stage.width - 192) / wide, (stage.height - roof - foot) / high, 1.6);
      return { scale, middle: (roof + stage.height - foot) / 2 };
    };
    let { scale, middle } = fit(18);
    if ((stage.width + wide * scale) / 2 > viewerClose.offsetLeft - 12 && middle - (high * scale) / 2 < 62) {
      ({ scale, middle } = fit(62));
    }
    return [
      ((left + right) / 2) * zoom.width,
      ((top + bottom) / 2) * zoom.height,
      Math.log(scale),
      stage.width / 2,
      middle,
      1,
      comicKeys.offsetLeft - comicKeys.offsetWidth / 2 + key.offsetLeft + key.offsetWidth / 2 - home.x,
      stage.height - comicKeys.offsetHeight + 4 - home.y,
      0,
      ...corners
    ];
  };

  const paint = () => {
    const [x, y, grow, atX, atY, dark, starX, starY, drain, ...corners] = now;
    const scale = Math.exp(grow);
    zoom.scale = scale;
    zoom.x = atX - x * scale;
    zoom.y = atY - y * scale;
    zoom.image.style.transform = 'translate(' + zoom.x + 'px, ' + zoom.y + 'px) scale(' + scale + ')';
    viewerStage.style.clipPath = drain > 0.5 ? 'inset(0 0 ' + drain.toFixed(1) + 'px 0)' : '';
    shadeAround(corners, dark);
    viewerStar.style.transform = 'translate(' + starX + 'px, ' + starY + 'px)';
    viewerStar.style.opacity = Math.abs(1 - 2 * dark);
    if (viewerLake !== null && whole()) {
      const home = starHome();
      viewerLake.star = { x: home.x + starX, y: home.y, light: gsap.utils.clamp(0, 1, 1 + starY / 380) };
      drawLake(viewerLake, viewerEchoes, 2, 0);
    }
  };

  const glide = (time, delta) => {
    const step = Math.min(0.1, delta / 1000);
    const fade = Math.exp(-comicPace * step);
    rest -= step;
    goal.forEach((to, i) => {
      const push = speed[i] + comicPace * (now[i] - to);
      now[i] = to + (now[i] - to + push * step) * fade;
      speed[i] = (speed[i] - comicPace * push * step) * fade;
    });
    if (rest <= 0) {
      stand();
    }
    paint();
  };

  const stand = () => {
    now = [...goal];
    speed.fill(0);
    gsap.ticker.remove(glide);
  };

  const aim = (still = reduceMotion) => {
    goal = whole() ? viewWhole() : viewPanel(place - 1);
    if (still) {
      stand();
      paint();
      return;
    }
    rest = 1.25;
    gsap.ticker.wake();
    gsap.ticker.add(glide);
  };

  const lightKey = (index) => {
    near = index;
    Array.from(comicKeys.children).forEach((key, i) => {
      key.classList.toggle('is-near', i === near);
    });
  };

  const show = (next) => {
    place = next;
    lightKey(-1);
    if (whole() && comicKeys.contains(document.activeElement)) {
      viewerStage.focus({ preventScroll: true });
    }
    viewer.classList.toggle('is-guided', whole() === false);
    nameArrows(whole() ? 'item' : 'panel');
    zoomHint.textContent = place === end ? 'Scroll again for the next comic' : 'Click or scroll to read';
    Array.from(comicKeys.children).forEach((key, i) => {
      if (i === place - 1) {
        key.setAttribute('aria-current', 'true');
      } else {
        key.removeAttribute('aria-current');
      }
    });
    aim();
  };

  const walk = (step, held = false) => {
    if (place + step <= end) {
      show(Math.max(0, place + step));
    } else if (held === false) {
      stepViewer(1);
    }
  };

  const panelAt = (point) => {
    const x = (point.x - zoom.x) / zoom.scale / zoom.width;
    const y = (point.y - zoom.y) / zoom.scale / zoom.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) {
      return -1;
    }
    const gaps = panels.map(({ left, right, top, bottom }) => {
      const across = Math.max(left - x, 0, x - right) * zoom.width;
      const down = Math.max(top - y, 0, y - bottom) * zoom.height;
      return Math.hypot(across, down);
    });
    if (whole() === false && gaps[place - 1] === 0) {
      return place - 1;
    }
    return gaps.indexOf(Math.min(...gaps));
  };

  comicKeys.replaceChildren(
    ...panels.map((panel, i) => {
      const key = document.createElement('button');
      key.type = 'button';
      key.className = 'comic-key';
      key.setAttribute('aria-label', 'Panel ' + (i + 1));
      key.addEventListener('click', () => {
        show(i + 1);
      });
      return key;
    })
  );
  viewerStage.append(comicShade);
  zoomHint.textContent = 'Click or scroll to read';

  return {
    steps: true,
    pulls: false,
    atEnd: () => place === end,
    size: () => {
      if (from === null) {
        aim(true);
        return;
      }
      const { x, y, scale, star, drain, top, base } = from;
      const index = panelInView(panels, top, base);
      const home = starHome();
      const middle = [zoom.width / 2, zoom.height / 2];
      now = [...middle, Math.log(scale), x + middle[0] * scale, y + middle[1] * scale, 0, star.x - home.x, star.y - home.y, drain];
      now.push(...panels[index].corners);
      from = null;
      show(index + 1);
    },
    walk,
    side: (step) => {
      if (whole()) {
        return false;
      }
      walk(step);
      return true;
    },
    hover: (point) => {
      const next = point === null ? -1 : panelAt(point);
      if (next === near) {
        return;
      }
      lightKey(next);
      if (whole()) {
        aim();
      }
    },
    drag: () => {},
    drop: ({ y }) => {
      if (Math.abs(y) > 60) {
        walk(y < 0 ? 1 : -1);
      }
    },
    tap: (point) => {
      const index = panelAt(point);
      if (whole() && index === -1) {
        viewer.close();
      } else if (index === -1 || index === place - 1) {
        walk(1);
      } else {
        show(index + 1);
      }
    },
    pinch: (nearer, point) => {
      const index = panelAt(point);
      if (nearer && whole() && index !== -1) {
        show(index + 1);
      } else if (nearer === false && whole() === false) {
        show(0);
      }
    },
    back: () => {
      if (whole()) {
        return false;
      }
      show(0);
      return true;
    },
    leave: () => ({
      ...comicView(),
      dark: now[5],
      corners: now.slice(9),
      top: whole() ? 0 : panels[place - 1].top
    }),
    stop: () => {
      gsap.ticker.remove(glide);
    }
  };
}

function liftComic(from) {
  const echo = { texture: null };
  const roof = 22;
  let width = 0;
  let height = 0;
  let left = 0;
  let shore = 0;
  let most = 0;
  let goal = 0;
  let now = 0;
  let time = 0;
  let wake = 0;
  let mix = reduceMotion ? 0 : 1;
  let pull = { speed: 0, time: 0 };

  const atEdge = (step) => (step > 0 ? goal > most - 1 : goal < 1);

  const tell = () => {
    zoomHint.textContent = atEdge(1) ? 'Scroll again for the next comic' : 'Click or scroll to read';
    viewer.classList.toggle('is-lifted', atEdge(1) === false && atEdge(-1) === false);
  };

  const paint = (step) => {
    const share = most === 0 ? 1 : now / most;
    const stage = stageSize();
    const blend = (to, start) => to + (start - to) * mix;
    const home = starHome();
    zoom.x = blend(left, from.x);
    zoom.y = blend(shore - height + most - now, from.y);
    zoom.scale = blend(width / zoom.width, from.scale);
    zoom.image.style.transform = 'translate(' + zoom.x + 'px, ' + zoom.y + 'px) scale(' + zoom.scale + ')';
    viewerStage.style.clipPath = 'inset(0 0 ' + blend(stage.height - shore, from.drain) + 'px 0)';
    viewerShore.style.transform = 'translateX(' + (zoom.x - left) + 'px) scaleX(' + (zoom.width * zoom.scale) / width + ')';
    if (comicShade.isConnected) {
      shadeAround(from.corners, from.dark * mix);
      if (mix === 0) {
        comicShade.remove();
      }
    }
    const star = { x: blend(home.x + share * (width + 44), from.star.x), y: blend(home.y, from.star.y) };
    viewerStar.style.transform = 'translate(' + (star.x - home.x) + 'px, ' + (star.y - home.y) + 'px)';
    if (viewerLake === null) {
      return;
    }
    const high = zoom.height * zoom.scale;
    const under = Math.max(0, zoom.y + high - shore) / high;
    const over = (100 + mix * 150) / high;
    echo.x = zoom.x;
    echo.width = zoom.width * zoom.scale;
    echo.height = high;
    echo.base = shore - under * high;
    echo.reach = under + over;
    echo.light = 0.5 * ((under + over) / over) ** 2;
    viewerLake.star = { x: star.x, y: star.y, light: 1 };
    drawLake(viewerLake, viewerEchoes, 2 + time, step);
  };

  const rise = (clock, delta) => {
    const step = Math.min(0.1, delta / 1000);
    const before = now;
    now += (goal - now) * (1 - Math.exp(-11 * step));
    if (Math.abs(goal - now) < 0.3) {
      now = goal;
    }
    time += step;
    if (mix > 0) {
      mix = (1 + comicPace * time) * Math.exp(-comicPace * time);
      mix = mix < 0.002 ? 0 : mix;
    }
    const speed = Math.abs(now - before) / step;
    if (speed > 240 && time - wake > 0.28) {
      wake = time;
      const force = Math.min(0.7, speed / 2300);
      stirLake(viewerLake, left + 4, shore + 2, force);
      stirLake(viewerLake, left + width - 4, shore + 2, force);
    }
    paint(step);
    if (now === goal && mix === 0 && (viewerLake === null || viewerLake.rings.length === 0)) {
      gsap.ticker.remove(rise);
    }
  };

  const lift = (to, held = false) => {
    goal = gsap.utils.clamp(0, most, to);
    tell();
    if (reduceMotion || (held && mix === 0)) {
      now = goal;
      paint(0);
    } else {
      gsap.ticker.wake();
      gsap.ticker.add(rise);
    }
  };

  const walk = (step, held = false) => {
    if (atEdge(step) === false) {
      lift(goal + step * (shore - roof) * 0.6);
    } else if (step > 0 && held === false) {
      stepViewer(1);
    }
  };

  return {
    steps: false,
    pulls: false,
    atEdge,
    atEnd: () => atEdge(1),
    size: () => {
      const stage = stageSize();
      const share = most === 0 ? 0 : goal / most;
      const first = height === 0;
      shore = stage.height - viewerBar.offsetHeight;
      width = Math.min(readingWidth(zoom.width / zoom.height, shore - roof), zoom.width * 1.1);
      height = (width * zoom.height) / zoom.width;
      left = (stage.width - width) / 2;
      most = Math.max(0, roof + height - shore);
      goal = first ? gsap.utils.clamp(0, most, from.top * height - 24) : share * most;
      now = goal;
      zoom.frame = { left, top: shore - height, width, height };
      measureViewerLake();
      if (viewerLake !== null) {
        const [words] = viewerEchoes.slice(-1);
        const picture = strip.chosen.image.naturalWidth > 0 ? strip.chosen.image : zoom.image;
        for (const old of viewerEchoes) {
          if (old !== words) {
            viewerLake.gl.deleteTexture(old.texture);
          }
        }
        echo.texture = pictureEcho(viewerLake, picture, width);
        viewerEchoes = [words, echo];
      }
      if (first && from.dark > 0) {
        viewerStage.append(comicShade);
      }
      if (first) {
        lift(goal);
      }
      paint(0);
      tell();
    },
    walk,
    wheel: (dy) => {
      lift(goal + dy);
    },
    turn: (step) => walk(step),
    side: () => false,
    hover: () => {},
    drag: ({ y: dy }, stamp) => {
      const gap = stamp - pull.time;
      pull = { speed: gap > 120 ? 0 : pull.speed * 0.6 + (dy / Math.max(1, gap)) * 400, time: stamp };
      lift(now - dy, true);
    },
    drop: () => {
      lift(now - pull.speed * 0.22);
    },
    tap: (point) => {
      if (point.x < left || point.x > left + width || point.y > shore) {
        viewer.close();
      } else {
        walk(1);
      }
    },
    back: () => false,
    leave: () => ({
      ...comicView(),
      drain: stageSize().height - shore,
      top: (roof - zoom.y) / height,
      base: (shore - zoom.y) / height
    }),
    stop: () => {
      gsap.ticker.remove(rise);
      viewerShore.style.transform = '';
    }
  };
}

function scrollComic(event, dy) {
  const size = Math.abs(dy);
  const step = Math.sign(dy);
  const notch = size > 60 && size === comicWheel.size && event.timeStamp > comicWheel.until + 360;
  const fresh =
    notch || event.timeStamp - comicWheel.last > 140 || size > comicWheel.size * 1.7 + 8 || step === -comicWheel.way;
  Object.assign(comicWheel, { last: event.timeStamp, size, way: step });
  if (event.timeStamp < comicWheel.until || (comicWheel.done && fresh === false)) {
    return;
  }
  if (comicWheel.done || fresh) {
    Object.assign(comicWheel, { done: false, sum: 0 });
  }
  if (comicReader.atEdge(step) === false) {
    comicReader.wheel(dy);
    if (comicReader.atEdge(step)) {
      comicWheel.done = true;
      comicWheel.until = event.timeStamp + (step > 0 && comicReader.atEnd() ? 600 : 200);
    }
    return;
  }
  comicWheel.sum += dy;
  if (Math.abs(comicWheel.sum) > 24) {
    comicWheel.done = true;
    comicWheel.until = event.timeStamp + 420;
    comicReader.turn(step);
  }
}

function wheelComic(event) {
  const unit = event.deltaMode === 1 ? 40 : 1;
  const dy = event.deltaY * unit;
  if (event.ctrlKey && comicReader.steps && Math.abs(dy) > 2 && event.timeStamp > comicWheel.until) {
    comicWheel.until = event.timeStamp + 420;
    comicReader.pinch(dy < 0, stagePoint(event));
  }
  if (event.ctrlKey || Math.abs(event.deltaX * unit) > Math.abs(dy)) {
    return;
  }
  if (comicReader.steps === false) {
    scrollComic(event, dy);
    return;
  }
  const quiet = event.timeStamp - comicWheel.last > 140;
  const harder = Math.abs(dy) > comicWheel.size * 1.7 + 8;
  comicWheel.last = event.timeStamp;
  comicWheel.size = Math.abs(dy);
  if (quiet) {
    comicWheel.sum = 0;
  }
  if (event.timeStamp < comicWheel.until || (comicWheel.done && quiet === false && harder === false)) {
    return;
  }
  comicWheel.done = false;
  comicWheel.sum += dy;
  if (Math.abs(comicWheel.sum) > 24) {
    comicReader.walk(Math.sign(comicWheel.sum));
    comicWheel.sum = 0;
    comicWheel.done = true;
    comicWheel.until = event.timeStamp + (comicReader?.atEnd() ? 900 : 420);
  }
}

function keyComic(event) {
  if (event.key === 'Escape') {
    return comicReader.back();
  }
  const space = event.key === ' ' && event.target.closest('button, a') === null;
  let step = 0;
  if (event.key === 'ArrowDown' || event.key === 'PageDown' || (space && event.shiftKey === false)) {
    step = 1;
  } else if (event.key === 'ArrowUp' || event.key === 'PageUp' || space) {
    step = -1;
  }
  if (step === 0) {
    return false;
  }
  if (event.repeat === false || event.timeStamp > comicWheel.until) {
    comicWheel.until = event.timeStamp + 420;
    comicReader.walk(step, event.repeat);
  }
  return true;
}

viewer.addEventListener(
  'wheel',
  (event) => {
    if (readsAlong() && (comicReader.pulls && event.ctrlKey) === false) {
      event.preventDefault();
      wheelComic(event);
    }
  },
  { passive: false }
);

viewerStage.addEventListener('pointermove', (event) => {
  if (comicReader !== null && gesture === null) {
    comicReader.hover(stagePoint(event));
  }
});

viewerStage.addEventListener('pointerleave', () => {
  comicReader?.hover(null);
});

comicWays.addEventListener('click', (event) => {
  const key = event.target.closest('.way-key');
  if (key === null) {
    return;
  }
  setWay(key.dataset.way);
  if (event.detail > 0) {
    viewerStage.focus({ preventScroll: true });
  }
});
