const viewer = document.querySelector('.gallery-viewer');
const viewerStage = viewer.querySelector('.viewer-stage');
const viewerCanvas = viewer.querySelector('.viewer-lake');
const viewerShore = viewer.querySelector('.viewer-shore');
const viewerStar = viewer.querySelector('.viewer-star');
const viewerBar = viewer.querySelector('.viewer-bar');
const viewerClose = viewer.querySelector('.viewer-close');
const viewerTitle = viewer.querySelector('.viewer-title');
const viewerSource = viewer.querySelector('.viewer-source');
const viewerPost = viewer.querySelector('.viewer-post');
const viewerCount = viewer.querySelector('.viewer-count');
const viewerPrev = viewer.querySelector('.viewer-prev');
const viewerNext = viewer.querySelector('.viewer-next');
const viewerMeta = viewer.querySelector('.viewer-meta');
const viewerPageCount = document.createElement('span');
const zoomBox = document.createElement('span');
const zoomOut = document.createElement('button');
const zoomLevel = document.createElement('button');
const zoomIn = document.createElement('button');
const zoomHint = document.createElement('span');
const finePointer = window.matchMedia('(pointer: fine)');

viewerPageCount.className = 'viewer-page';
zoomBox.className = 'viewer-zoom';
zoomBox.setAttribute('role', 'group');
zoomBox.setAttribute('aria-label', 'Zoom');
zoomOut.type = 'button';
zoomOut.className = 'zoom-button';
zoomOut.textContent = '−';
zoomOut.setAttribute('aria-label', 'Zoom out');
zoomLevel.type = 'button';
zoomLevel.className = 'zoom-level';
zoomLevel.title = 'Fit to screen (0)';
zoomIn.type = 'button';
zoomIn.className = 'zoom-button';
zoomIn.textContent = '+';
zoomIn.setAttribute('aria-label', 'Zoom in');
zoomHint.className = 'viewer-hint';
zoomBox.append(zoomOut, zoomLevel, zoomIn);
viewerMeta.insertBefore(zoomHint, viewerCount);
viewerMeta.insertBefore(zoomBox, viewerCount);
viewerMeta.insertBefore(viewerPageCount, viewerCount);

const zoom = { image: null, width: 0, height: 0, fit: 1, scale: 1, x: 0, y: 0, ratio: 1, frame: null };
const pointers = new Map();
let viewerLake = null;
let viewerLakeCalled = false;
let viewerEchoes = [];
let gesture = null;
let wheelLock = 0;

function stageSize() {
  return { width: viewerStage.clientWidth, height: viewerStage.clientHeight };
}

function fitBox(ratio) {
  const box = stageSize();
  const tall = tallWindow.matches;
  const shore = box.height - viewerBar.offsetHeight;
  const room = tall ? box.width : box.width - 200;
  let top = tall ? 58 : 20;
  let width = Math.min(room, (shore - top) * ratio);
  if (tall === false && (box.width + width) / 2 > viewerClose.offsetLeft - 12) {
    top = 62;
    width = Math.min(room, (shore - top) * ratio);
  }
  const height = width / ratio;
  const rest = tall ? (shore - top - height) / 2 : 0;
  return { left: (box.width - width) / 2, top: shore - rest - height, width: width, height: height };
}

function stagePoint(event) {
  const box = viewerStage.getBoundingClientRect();
  return { x: event.clientX - box.left, y: event.clientY - box.top };
}

function maxZoom() {
  return Math.max(zoom.fit * 4, 2);
}

function isZoomed() {
  return zoom.image !== null && zoom.scale > zoom.fit * 1.01;
}

function zoomsFreely() {
  return comicReader === null || comicReader.pulls;
}

function readsAlong() {
  return comicReader !== null && (comicReader.pulls && isZoomed()) === false;
}

function readZoom() {
  const box = stageSize();
  return Math.min(maxZoom(), Math.max(zoom.fit * 2, Math.min(box.width, 960) / zoom.width));
}

function showZoom() {
  const ready = zoom.image !== null || comicBook !== null;
  const zoomed = zoomsFreely() && isZoomed();
  zoomBox.hidden = ready === false || zoomsFreely() === false;
  zoomHint.hidden = ready === false;
  viewer.classList.toggle('is-zoomed', zoomed);
  if (ready === false || zoomsFreely() === false) {
    return;
  }
  zoomLevel.textContent = Math.round((zoom.scale / zoom.fit) * 100) + '%';
  zoomLevel.disabled = zoomed === false;
  zoomOut.disabled = zoomed === false;
  zoomIn.disabled = zoom.scale >= maxZoom() * 0.99;
  if (finePointer.matches) {
    const rest = comicBook === null ? 'Click or scroll to zoom' : 'Click to zoom · Scroll to turn';
    zoomHint.textContent = zoomed ? 'Drag or scroll to move · Click to fit' : rest;
  } else {
    zoomHint.textContent = zoomed ? 'Drag to move · Tap to fit' : 'Tap or pinch to zoom';
  }
}

function placeImage(animate) {
  const image = zoom.image;
  if (image === null) {
    return;
  }
  const box = stageSize();
  const width = zoom.width * zoom.scale;
  const height = zoom.height * zoom.scale;
  if (width <= box.width) {
    zoom.x = (box.width - width) / 2;
  } else {
    zoom.x = Math.min(0, Math.max(box.width - width, zoom.x));
  }
  if (height <= box.height) {
    zoom.y = zoom.frame.top * (box.height - height) / (box.height - zoom.frame.height);
  } else {
    zoom.y = Math.min(0, Math.max(box.height - height, zoom.y));
  }
  if (comicBook !== null) {
    comicBook.follow(animate);
  } else {
    image.style.transition = animate && reduceMotion === false ? 'transform 0.32s cubic-bezier(0.2, 0, 0, 1)' : 'none';
    image.style.transform = 'translate(' + zoom.x + 'px, ' + zoom.y + 'px) scale(' + zoom.scale + ')';
  }
  showZoom();
}

function zoomAt(scale, x, y, animate) {
  const next = Math.min(maxZoom(), Math.max(zoom.fit, scale));
  const ratio = next / zoom.scale;
  zoom.x = x - (x - zoom.x) * ratio;
  zoom.y = y - (y - zoom.y) * ratio;
  zoom.scale = next;
  placeImage(animate);
}

function zoomCenter(scale) {
  const box = stageSize();
  zoomAt(scale, box.width / 2, box.height / 2, true);
}

function fitImage(keep) {
  if (zoom.image === null || zoom.width === 0) {
    return;
  }
  const factor = keep ? zoom.scale / zoom.fit : 1;
  zoom.frame = fitBox(zoom.width / zoom.height);
  zoom.fit = zoom.frame.width / zoom.width;
  zoom.scale = zoom.fit * factor;
  placeImage(false);
}

function onImage(image) {
  const box = image.getBoundingClientRect();
  return image === zoom.image && box.width > 0;
}

function standStill(item, ratio) {
  if (viewerStage.firstElementChild !== item) {
    viewerStage.replaceChildren(item);
    zoom.image = null;
    showZoom();
  }
  zoom.ratio = ratio;
  zoom.frame = fitBox(ratio);
  item.style.width = zoom.frame.width + 'px';
  item.style.height = zoom.frame.height + 'px';
  item.style.transform = 'translate(' + zoom.frame.left + 'px, ' + zoom.frame.top + 'px)';
}

function checkTrailer(frame, id, poster) {
  fetch('https://www.youtube-nocookie.com/generate_204', { mode: 'no-cors', cache: 'no-store' }).catch(() => {
    if (frame.isConnected === false) {
      return;
    }
    const link = 'https://www.youtube.com/watch?v=' + encodeURIComponent(id);
    const lost = showLost('YouTube did not answer.', fillViewer, link);
    lost.style.setProperty('--poster', poster);
    standStill(lost, 16 / 9);
  });
}

function showImage(file, alt, small) {
  const image = document.createElement('img');
  image.alt = alt;
  image.draggable = false;
  image.className = 'viewer-image';
  if (small !== '') {
    image.style.backgroundImage = 'url("' + small + '")';
  }
  standStill(image, strip.chosen.ratio);
  image.addEventListener('load', () => {
    if (image.isConnected === false) {
      return;
    }
    zoom.image = image;
    zoom.width = image.naturalWidth;
    zoom.height = image.naturalHeight;
    image.style.width = zoom.width + 'px';
    image.style.height = zoom.height + 'px';
    fitImage(false);
    measureViewerLake();
    fitComic();
  });
  image.addEventListener('error', () => {
    if (small !== '' && image.src !== small) {
      image.src = small;
    } else if (image.isConnected) {
      standStill(showLost('This picture did not load.', fillViewer), strip.chosen.ratio);
    }
  });
  image.src = file;
}

function measureViewerLake() {
  if (comicBook !== null) {
    comicBook.lake();
    return;
  }
  const { left, width } = zoom.frame;
  const box = stageSize();
  const tall = tallWindow.matches;
  const base = zoom.frame.top + zoom.frame.height;
  const star = { x: tall ? Math.min(box.width - 30, left + width - 26) : left - 22, y: base + (tall ? 27 : 8) };
  Object.assign(viewerShore.style, { left: left + 'px', top: base + 'px', width: width + 'px' });
  Object.assign(viewerStar.style, { left: star.x + 'px', top: star.y + 'px' });
  if (viewerLake === null) {
    return;
  }
  for (const echo of viewerEchoes) {
    viewerLake.gl.deleteTexture(echo.texture);
  }
  viewerEchoes = [{ ...titleEcho(viewerLake, viewerTitle, 1.09), light: 0.5 }];
  if (strip.chosen.image.naturalWidth > 0) {
    const water = (viewerTitle.getBoundingClientRect().top - base) / zoom.frame.height;
    const reach = zoom.frame.height * water > 48 ? Math.min(0.34, water) : 0.34;
    viewerEchoes.unshift({
      texture: pictureEcho(viewerLake, strip.chosen.image, width),
      x: left,
      base: base,
      width: width,
      height: zoom.frame.height,
      light: tall ? 0.3 : 0.5,
      reach: tall ? reach : 0.5
    });
  }
  viewerLake.star = { x: star.x, y: star.y, light: 1 };
  sizeLake(viewerLake, base - Math.min(120, box.height * 0.14));
  drawLake(viewerLake, viewerEchoes, 2, 0);
  viewerCanvas.classList.add('is-ready');
}

function callViewerLake() {
  if (viewerLakeCalled) {
    return;
  }
  viewerLakeCalled = true;
  buildLake(viewerCanvas).then((lake) => {
    if (lake === null) {
      return;
    }
    viewerLake = lake;
    viewerLake.calm = 0.6;
    if (viewer.open) {
      measureViewerLake();
      fitComic();
    }
  });
}

function fillViewer(fromEnd = false) {
  stopComic();
  const row = groupRows[currentSlide];
  const group = row.dataset.group;
  const title = rowTitle(row);
  const ready = groupRows.filter(rowReady);
  const many = ready.length > 1 || isBook(row);
  viewer.dataset.group = group;
  pointers.clear();
  gesture = null;
  viewerPageCount.hidden = true;
  viewerTitle.textContent = title;
  viewerSource.textContent = rowSource(row);
  viewerPost.hidden = group !== 'comic' || Boolean(row.dataset.link) === false;
  viewerPost.href = row.dataset.link || '';
  viewerCount.textContent = (ready.indexOf(row) + 1) + ' / ' + ready.length;
  viewerCount.hidden = ready.length < 2;
  viewerPrev.hidden = many === false;
  viewerNext.hidden = many === false;
  showWays();
  if (isBook(row)) {
    openBook(row, fromEnd ? rowPages(row).length - 1 : 0);
  } else if (group === 'comic') {
    showImage(rowPages(row)[0], title, strip.chosen.image.currentSrc);
  } else if (group === 'art') {
    showImage(row.dataset.full, strip.chosen.image.alt || title, strip.chosen.image.currentSrc);
  } else {
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(row.dataset.youtube) + '?autoplay=1&rel=0';
    frame.title = title;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    const poster = strip.chosen.image.currentSrc === '' ? 'none' : 'url("' + strip.chosen.image.currentSrc + '")';
    frame.style.backgroundImage = poster;
    standStill(frame, 16 / 9);
    checkTrailer(frame, row.dataset.youtube, poster);
  }
  measureViewerLake();
}

function openViewer() {
  if (viewer.open || rowReady(groupRows[currentSlide]) === false) {
    return;
  }
  viewer.showModal();
  fillViewer();
  callViewerLake();
  if (smoother !== null) {
    smoother.paused(true);
  } else {
    document.body.style.overflow = 'hidden';
  }
  if (pager !== null) {
    pager.disable();
  }
}

function stepViewer(step) {
  const total = groupRows.length;
  for (let i = 1; i < total; i++) {
    const index = ((currentSlide + step * i) % total + total) % total;
    if (rowReady(groupRows[index])) {
      showSlide(index);
      fillViewer(step < 0);
      return;
    }
  }
}

function turnViewer(step) {
  if (comicReader === null || comicReader.side(step) === false) {
    stepViewer(step);
  }
}

function tapImage(point) {
  if (isZoomed()) {
    zoom.scale = zoom.fit;
    placeImage(true);
  } else {
    zoomAt(readZoom(), point.x, point.y, true);
  }
}

viewerStage.addEventListener('pointerdown', (event) => {
  if ((zoom.image === null && comicBook === null) || event.button > 0) {
    return;
  }
  event.preventDefault();
  viewerStage.setPointerCapture(event.pointerId);
  const point = stagePoint(event);
  pointers.set(event.pointerId, point);
  if (pointers.size === 1) {
    gesture = { type: 'tap', startX: point.x, startY: point.y, lastX: point.x, lastY: point.y, time: event.timeStamp, onImage: onImage(event.target) };
  } else if (pointers.size === 2 && zoomsFreely()) {
    comicReader?.drop({ x: 0, y: 0 });
    const [a, b] = Array.from(pointers.values());
    const midX = (a.x + b.x) / 2;
    const midY = (a.y + b.y) / 2;
    gesture = {
      type: 'pinch',
      distance: Math.hypot(a.x - b.x, a.y - b.y) || 1,
      scale: zoom.scale,
      imageX: (midX - zoom.x) / zoom.scale,
      imageY: (midY - zoom.y) / zoom.scale
    };
  }
});

viewerStage.addEventListener('pointermove', (event) => {
  if (pointers.has(event.pointerId) === false || gesture === null) {
    return;
  }
  const point = stagePoint(event);
  pointers.set(event.pointerId, point);
  if (gesture.type === 'pinch' && pointers.size === 2) {
    const [a, b] = Array.from(pointers.values());
    const midX = (a.x + b.x) / 2;
    const midY = (a.y + b.y) / 2;
    zoom.scale = Math.min(maxZoom(), Math.max(zoom.fit, gesture.scale * Math.hypot(a.x - b.x, a.y - b.y) / gesture.distance));
    zoom.x = midX - gesture.imageX * zoom.scale;
    zoom.y = midY - gesture.imageY * zoom.scale;
    placeImage(false);
    return;
  }
  if (gesture.type === 'tap' && Math.hypot(point.x - gesture.startX, point.y - gesture.startY) > 6) {
    gesture.type = isZoomed() && zoomsFreely() ? 'pan' : 'swipe';
    viewer.classList.toggle('is-dragging', gesture.type === 'pan' || comicReader?.steps === false);
  }
  if (gesture.type === 'swipe' && comicReader !== null) {
    const step = { x: point.x - gesture.lastX, y: point.y - gesture.lastY };
    comicReader.drag(step, event.timeStamp, { x: point.x - gesture.startX, y: point.y - gesture.startY });
  }
  if (gesture.type === 'pan') {
    zoom.x += point.x - gesture.lastX;
    zoom.y += point.y - gesture.lastY;
    placeImage(false);
  }
  gesture.lastX = point.x;
  gesture.lastY = point.y;
});

function endPointer(event) {
  if (pointers.has(event.pointerId) === false) {
    return;
  }
  const point = stagePoint(event);
  pointers.delete(event.pointerId);
  if (gesture === null) {
    return;
  }
  if (gesture.type === 'pinch') {
    if (pointers.size === 1) {
      const rest = Array.from(pointers.values())[0];
      gesture = { type: 'pan', startX: rest.x, startY: rest.y, lastX: rest.x, lastY: rest.y, time: event.timeStamp };
    } else if (pointers.size === 0) {
      gesture = null;
      placeImage(true);
    }
    return;
  }
  if (pointers.size > 0) {
    return;
  }
  const done = gesture;
  gesture = null;
  viewer.classList.remove('is-dragging');
  if (event.type === 'pointercancel') {
    comicReader?.drop({ x: 0, y: 0 });
    return;
  }
  if (done.type === 'tap' && event.timeStamp - done.time < 500) {
    if (comicReader !== null) {
      comicReader.tap(point);
    } else if (done.onImage || isZoomed()) {
      tapImage(point);
    } else {
      viewer.close();
    }
  } else if (done.type === 'swipe') {
    const moved = { x: point.x - done.startX, y: point.y - done.startY };
    if (comicReader?.pulls !== true && Math.abs(moved.x) > 60 && Math.abs(moved.x) > Math.abs(moved.y)) {
      turnViewer(moved.x < 0 ? 1 : -1);
    } else {
      comicReader?.drop(moved);
    }
  }
}

viewerStage.addEventListener('pointerup', endPointer);
viewerStage.addEventListener('pointercancel', endPointer);

viewerStage.addEventListener('wheel', (event) => {
  if (zoom.image === null || zoomsFreely() === false || (readsAlong() && event.ctrlKey === false)) {
    return;
  }
  event.preventDefault();
  const point = stagePoint(event);
  const unit = event.deltaMode === 1 ? 40 : 1;
  const dx = (event.shiftKey && event.deltaX === 0 ? event.deltaY : event.deltaX) * unit;
  const dy = (event.shiftKey ? 0 : event.deltaY) * unit;
  if (event.ctrlKey) {
    zoomAt(zoom.scale * Math.exp(-dy * 0.01), point.x, point.y, false);
    return;
  }
  if (event.timeStamp < wheelLock) {
    return;
  }
  if (isZoomed() === false) {
    if (Math.abs(dy) <= Math.abs(dx)) {
      return;
    }
    zoomAt(readZoom(), point.x, point.y, true);
    wheelLock = event.timeStamp + 400;
    return;
  }
  zoom.x -= dx;
  zoom.y -= dy;
  placeImage(false);
}, { passive: false });

viewerStage.addEventListener('gesturestart', (event) => {
  event.preventDefault();
});

zoomIn.addEventListener('click', () => {
  zoomCenter(Math.max(zoom.scale * 1.5, isZoomed() ? 0 : readZoom()));
});
zoomOut.addEventListener('click', () => {
  zoomCenter(zoom.scale / 1.5);
});
zoomLevel.addEventListener('click', () => {
  zoomCenter(zoom.fit);
});

window.addEventListener('resize', () => {
  if (viewer.open === false) {
    return;
  }
  if (comicBook !== null) {
    comicBook.size();
  } else if (zoom.image === null) {
    standStill(viewerStage.firstElementChild, zoom.ratio);
  } else {
    fitImage(comicReader === null);
  }
  measureViewerLake();
  fitComic();
  showWays();
});

viewerCanvas.addEventListener('webglcontextlost', () => {
  viewerLake = null;
  viewerCanvas.classList.remove('is-ready');
});

viewerPrev.addEventListener('click', () => {
  turnViewer(-1);
});
viewerNext.addEventListener('click', () => {
  turnViewer(1);
});
viewerClose.addEventListener('click', () => {
  viewer.close();
});

viewer.addEventListener('click', (event) => {
  if (event.target === viewer || (event.target === viewerStage && zoom.image === null && comicBook === null)) {
    viewer.close();
  }
});

viewer.addEventListener('keydown', (event) => {
  const box = stageSize();
  if (readsAlong() && keyComic(event)) {
    event.preventDefault();
    event.stopPropagation();
  } else if (event.key === 'Escape') {
    event.stopPropagation();
    if (zoomsFreely() && isZoomed()) {
      event.preventDefault();
      zoomCenter(zoom.fit);
    }
  } else if (event.key === 'ArrowLeft') {
    turnViewer(-1);
  } else if (event.key === 'ArrowRight') {
    turnViewer(1);
  } else if (zoomsFreely() === false) {
    return;
  } else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp' || (event.key === ' ' && event.target.closest('button, a') === null)) && isZoomed()) {
    event.preventDefault();
    const step = (event.key === 'ArrowUp' || event.shiftKey ? 1 : -1) * box.height * (event.key === ' ' ? 0.8 : 0.25);
    zoom.y += step;
    placeImage(true);
  } else if ((event.key === '+' || event.key === '=') && zoom.image !== null) {
    zoomCenter(zoom.scale * 1.5);
  } else if (event.key === '-' && zoom.image !== null) {
    zoomCenter(zoom.scale / 1.5);
  } else if (event.key === '0' && zoom.image !== null) {
    zoomCenter(zoom.fit);
  }
});

viewer.addEventListener('close', () => {
  stopComic();
  viewerStage.replaceChildren();
  zoom.image = null;
  pointers.clear();
  gesture = null;
  viewer.classList.remove('is-zoomed', 'is-dragging', 'is-risen');
  if (smoother !== null) {
    smoother.paused(false);
  } else {
    document.body.style.overflow = '';
  }
  updatePaging();
  if (document.activeElement !== openButton) {
    strip.chosen.pick.focus({ preventScroll: true });
  }
  wakeStrip();
});
