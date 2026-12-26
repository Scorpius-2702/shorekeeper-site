function twoDigits(n) {
  if (n < 10) {
    return `0${n}`;
  }
  return `${n}`;
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrowScreen = window.matchMedia('(max-width: 1000px)');
const phoneScreen = window.matchMedia('(max-width: 600px)');

const screens = document.querySelectorAll('.screen');

function hideMissing({ type, target }) {
  if (target instanceof HTMLImageElement && target.alt === '') {
    target.classList.toggle('no-picture', type === 'error');
  }
}

document.addEventListener('error', hideMissing, true);
document.addEventListener('load', hideMissing, true);
for (const image of document.images) {
  if (image.complete && image.naturalWidth === 0 && image.currentSrc !== '') {
    hideMissing({ type: 'error', target: image });
  }
}

function showLost(text, again, link = '') {
  const box = document.createElement('div');
  box.className = 'lost-box';
  const line = document.createElement('p');
  line.textContent = text;
  const ways = document.createElement('p');
  ways.className = 'lost-ways';
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Try again';
  button.addEventListener('click', () => {
    box.remove();
    again();
  });
  ways.append(button);
  if (link !== '') {
    const way = document.createElement('a');
    way.href = link;
    way.target = '_blank';
    way.rel = 'noopener';
    way.textContent = 'Watch on YouTube';
    ways.append(way);
  }
  box.append(buildStarMark('lost-star'), line, ways);
  return box;
}

async function readData(file, place, text, again) {
  try {
    const response = await fetch(file);
    return await response.json();
  } catch (error) {
    place.append(showLost(text, again));
    throw error;
  }
}

function whenIdle(callback) {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(callback);
  } else {
    setTimeout(() => {
      callback({ timeRemaining: () => 10 });
    }, 50);
  }
}

function whenStill(callback) {
  if (screenTimeline !== null) {
    gsap.delayedCall(0.2, whenStill, [callback]);
    return;
  }
  whenIdle(() => {
    if (screenTimeline === null) {
      callback();
    } else {
      whenStill(callback);
    }
  });
}

function startCanvas(canvas, painter) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    powerPreference: 'low-power',
    failIfMajorPerformanceCaveat: true
  });
  if (gl === null) {
    return null;
  }
  const program = gl.createProgram();
  const add = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  };
  add(
    gl.VERTEX_SHADER,
    `#version 300 es
    void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`
  );
  add(gl.FRAGMENT_SHADER, painter);
  gl.linkProgram(program);
  return { gl, program, compiler: gl.getExtension('KHR_parallel_shader_compile') };
}

function canvasReady({ gl, program, compiler }) {
  return compiler === null || gl.getProgramParameter(program, compiler.COMPLETION_STATUS_KHR);
}

function openCanvas(canvas, painter, begun = startCanvas(canvas, painter)) {
  if (begun === null) {
    return null;
  }
  const { gl, program } = begun;
  if (gl.getProgramParameter(program, gl.LINK_STATUS) === false) {
    console.warn(gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  gl.clearColor(0, 0, 0, 0);
  return { gl, place: (name) => gl.getUniformLocation(program, name) };
}

function loadPicture({ gl, place }, unit, name, picture) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.uniform1i(place(name), unit);
}

function fitCanvas({ gl, place }, image, pixels) {
  const canvas = gl.canvas;
  const ratio = Math.min(devicePixelRatio, 1.5);
  const width = Math.round(canvas.clientWidth * ratio);
  const height = Math.round(canvas.clientHeight * ratio);
  if (canvas.width === width && canvas.height === height) {
    return false;
  }
  canvas.width = width;
  canvas.height = height;
  gl.viewport(0, 0, width, height);
  const art = image.getBoundingClientRect();
  const box = canvas.getBoundingClientRect();
  gl.uniform4f(
    place('fit'),
    (art.left - box.left) * ratio,
    (art.top - box.top) * ratio,
    (art.width / pixels) * ratio,
    height
  );
  return true;
}
