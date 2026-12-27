const comicShade = document.createElement('div');
const comicKeys = document.createElement('div');
const comicPace = 9.5;
const comicWheel = { last: 0, size: 0, sum: 0, until: 0, done: false };
let comicReader = null;

comicShade.className = 'comic-shade';
comicKeys.className = 'comic-keys';
comicKeys.setAttribute('role', 'group');
comicKeys.setAttribute('aria-label', 'Panels');
viewer.append(comicKeys);

function hasDesk() {
  return finePointer.matches && narrowScreen.matches === false && tallWindow.matches === false;
}

function readsComic() {
  return viewer.dataset.group === 'comic' && zoom.image !== null && hasDesk();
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

function fitComic() {
  if (comicBook !== null) {
    return;
  }
  if (readsComic() === false) {
    stopComic();
    return;
  }
  if (comicReader === null) {
    const panels = comicPanels(groupRows[currentSlide]);
    zoom.image.style.transition = 'none';
    comicReader = panels.length > 0 ? guideComic(panels) : liftComic();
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
  comicKeys.replaceChildren();
  viewer.classList.remove('is-guided', 'is-lifted');
  viewerStage.style.clipPath = '';
  viewerStar.style.transform = '';
  viewerStar.style.opacity = '';
  nameArrows('item');
  showZoom();
}

function guideComic(panels) {
  const end = panels.length + 1;
  const sheet = [0, 0, 1, 0, 1, 1, 0, 1];
  const speed = new Array(16).fill(0);
  let now = null;
  let goal = null;
  let rest = 0;
  let place = 0;
  let near = -1;

  const whole = () => place === 0 || place === end;

  const starHome = () => ({ x: parseFloat(viewerStar.style.left), y: parseFloat(viewerStar.style.top) });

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
      ...corners
    ];
  };

  const paint = () => {
    const [x, y, grow, atX, atY, dark, starX, starY, ...corners] = now;
    const scale = Math.exp(grow);
    zoom.scale = scale;
    zoom.x = atX - x * scale;
    zoom.y = atY - y * scale;
    zoom.image.style.transform = 'translate(' + zoom.x + 'px, ' + zoom.y + 'px) scale(' + scale + ')';
    const points = [0, 2, 4, 6, 0].map((i) => {
      const left = zoom.x + corners[i] * zoom.width * scale;
      const top = zoom.y + corners[i + 1] * zoom.height * scale;
      return left.toFixed(1) + 'px ' + top.toFixed(1) + 'px';
    });
    comicShade.style.clipPath = 'polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ' + points.join(', ') + ')';
    comicShade.style.opacity = dark * 0.93;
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
      aim(true);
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
    stop: () => {
      gsap.ticker.remove(glide);
    }
  };
}

function liftComic() {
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
  let pull = { speed: 0, time: 0 };

  const paint = (step) => {
    const share = most === 0 ? 1 : now / most;
    const star = share * (width + 44);
    zoom.y = roof - now;
    zoom.image.style.transform = 'translate(' + left + 'px, ' + zoom.y + 'px) scale(' + zoom.scale + ')';
    viewerStar.style.transform = 'translate(' + star + 'px, 0)';
    if (viewerLake === null) {
      return;
    }
    const under = Math.max(0, roof - now + height - shore) / height;
    const over = 0.42 * Math.min(1, (shore - roof) / height);
    echo.base = shore - under * height;
    echo.reach = under + over;
    echo.light = 0.5 * ((under + over) / over) ** 2;
    viewerLake.star = { x: left - 22 + star, y: shore + 8, light: 1 };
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
    const speed = Math.abs(now - before) / step;
    if (speed > 240 && time - wake > 0.28) {
      wake = time;
      const force = Math.min(0.7, speed / 2300);
      stirLake(viewerLake, left + 4, shore + 2, force);
      stirLake(viewerLake, left + width - 4, shore + 2, force);
    }
    paint(step);
    if (now === goal && (viewerLake === null || viewerLake.rings.length === 0)) {
      gsap.ticker.remove(rise);
    }
  };

  const lift = (to, held = false) => {
    goal = gsap.utils.clamp(0, most, to);
    viewer.classList.add('is-lifted');
    if (held || reduceMotion) {
      now = goal;
      paint(0);
    } else {
      gsap.ticker.wake();
      gsap.ticker.add(rise);
    }
  };

  zoomHint.textContent = 'Scroll to lift the page';

  return {
    steps: false,
    pulls: false,
    size: () => {
      const stage = stageSize();
      const share = most === 0 ? 0 : goal / most;
      shore = stage.height - viewerBar.offsetHeight;
      width = Math.min(gsap.utils.clamp(640, 1000, stage.width * 0.52), zoom.width * 1.1);
      height = (width * zoom.height) / zoom.width;
      left = (stage.width - width) / 2;
      most = Math.max(0, roof + height - shore);
      goal = share * most;
      now = goal;
      zoom.x = left;
      zoom.scale = width / zoom.width;
      zoom.frame = { left, top: shore - height, width, height };
      measureViewerLake();
      viewerStage.style.clipPath = 'inset(0 0 ' + (stage.height - shore) + 'px 0)';
      if (viewerLake !== null) {
        const [words] = viewerEchoes.slice(-1);
        const picture = strip.chosen.image.naturalWidth > 0 ? strip.chosen.image : zoom.image;
        for (const old of viewerEchoes) {
          if (old !== words) {
            viewerLake.gl.deleteTexture(old.texture);
          }
        }
        Object.assign(echo, { texture: pictureEcho(viewerLake, picture, width), x: left, width, height });
        viewerEchoes = [words, echo];
      }
      paint(0);
    },
    walk: (step) => {
      lift(goal + step * (shore - roof) * 0.6);
    },
    wheel: (dy) => {
      lift(goal + dy);
    },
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
        lift(goal > most - 2 ? 0 : goal + (shore - roof) * 0.82);
      }
    },
    back: () => false,
    stop: () => {
      gsap.ticker.remove(rise);
    }
  };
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
    comicReader.wheel(dy);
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
