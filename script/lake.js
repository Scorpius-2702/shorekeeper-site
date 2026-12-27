function buildLake(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    powerPreference: 'low-power',
    failIfMajorPerformanceCaveat: true
  });
  if (gl === null) {
    canvas.hidden = true;
    return Promise.resolve(null);
  }
  const compiler = gl.getExtension('KHR_parallel_shader_compile');
  const programs = [];
  const make = (vertex, fragment) => {
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment]
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, '#version 300 es\nprecision highp float;\n' + source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    programs.push(program);
    const spots = new Map();
    return {
      use: () => gl.useProgram(program),
      at: (name) => {
        if (spots.has(name) === false) {
          spots.set(name, gl.getUniformLocation(program, name));
        }
        return spots.get(name);
      }
    };
  };
  const mirrorPaint = make(
    `
    uniform vec4 near;
    uniform vec4 far;
    uniform vec2 water;
    out vec2 uv;
    void main() {
      vec2 p = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));
      uv = vec2(p.x, 1.0 - p.y);
      vec4 edge = mix(near, far, p.x);
      vec2 at = vec2(edge.x, edge.y + p.y * edge.z) / water;
      gl_Position = vec4(vec2(at.x * 2.0 - 1.0, 1.0 - at.y * 2.0) * edge.w, 0.0, edge.w);
    }`,
    `
    in vec2 uv;
    uniform sampler2D art;
    uniform float light;
    uniform float reach;
    uniform bool words;
    out vec4 color;
    void main() {
      vec4 tex = texture(art, uv);
      float fade = clamp(1.0 - (1.0 - uv.y) / reach, 0.0, 1.0);
      float strength = light * fade * fade;
      color = words ? vec4(tex.rgb * strength, tex.a * strength) : vec4(tex.rgb * strength, 1.0);
    }`
  );
  const waterPaint = make(
    `
    void main() {
      vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
      gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
    }`,
    `
    uniform sampler2D mirror;
    uniform vec2 water;
    uniform float shore;
    uniform float ratio;
    uniform float time;
    uniform float calm;
    uniform float flash;
    uniform float haze;
    uniform vec4 rings[8];
    uniform vec3 star;
    out vec4 color;
    void main() {
      vec2 p = vec2(gl_FragCoord.x / ratio, water.y - gl_FragCoord.y / ratio);
      float grain = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
      if (p.y < 0.0) {
        float high = -p.y / shore;
        vec3 sky = mix(vec3(0.058, 0.104, 0.166), vec3(0.026, 0.043, 0.074), smoothstep(0.0, 0.85, high));
        vec2 back = vec2(p.x, min(-p.y * 0.72 + 20.0, water.y)) / water;
        vec2 blur = vec2(textureSize(mirror, 5));
        vec3 halo = vec3(0.0);
        for (int i = 0; i < 9; i++) {
          vec2 shift = vec2(float(i % 3) - 1.0, float(i / 3) - 1.0) * 1.15 / blur;
          halo += textureLod(mirror, vec2(back.x, 1.0 - back.y) + shift, 5.0).rgb / 9.0;
        }
        sky += halo * haze * (1.0 - high * 0.55);
        sky += vec3(0.36, 0.62, 0.95) * exp(p.y * 0.045) * (0.075 + flash * 0.34);
        color = vec4(sky + grain, 1.0);
        return;
      }
      float t = p.y / water.y;
      float far = 1.0 / (t + 0.09);
      float wx = (p.x - water.x * 0.5) * far * 0.0042;
      float wz = far * 2.6;
      float a = sin(wz * 4.3 + wx * 1.7 + time * 0.8);
      float b = sin(wz * 8.9 - wx * 2.6 - time * 1.15);
      float c = sin(wz * 15.0 + wx * 5.1 + time * 1.9 + a);
      float amp = smoothstep(0.0, 0.3, t) * calm;
      vec2 push = vec2((a * 0.42 + b * 0.36 + c * 0.22) * (0.5 + 3.6 * t), (b * 0.5 - c * 0.3) * (0.4 + 2.4 * t)) * amp;
      float crest = 0.0;
      for (int i = 0; i < 8; i++) {
        float force = rings[i].w;
        if (force <= 0.0) { continue; }
        vec2 d = (p - rings[i].xy) * vec2(1.0, 3.4);
        float r = length(d);
        float age = rings[i].z;
        float wide = 9.0 + age * 26.0;
        float edge = (r - 12.0 - age * 185.0) / wide;
        float wave = exp(-edge * edge) * force * exp(-age * 1.35);
        crest += wave * cos(edge * 3.6);
        push += d / max(r, 1.0) * wave * vec2(10.0, 4.0);
      }
      vec2 uv = (p + push) / water;
      uv.y = 1.0 - uv.y;
      vec3 seen = texture(mirror, uv).rgb;
      vec3 bloom = textureLod(mirror, uv, 5.0).rgb;
      vec3 deep = mix(vec3(0.046, 0.080, 0.128), vec3(0.019, 0.030, 0.050), smoothstep(0.0, 0.9, t));
      vec3 col = deep + seen + bloom * 0.30;
      float wideShore = exp(-pow((p.x / water.x - 0.6) * 1.9, 2.0));
      col += vec3(0.50, 0.78, 1.0) * (exp(-p.y * 0.34) * (0.42 * wideShore + flash * 0.9) + exp(-p.y * 0.035) * (0.05 + flash * 0.2));
      col += vec3(0.42, 0.70, 1.0) * max(crest, 0.0) * 0.34;
      vec2 s = p + push * 1.8 - star.xy;
      col += vec3(1.0, 0.80, 0.46) * exp(-abs(s.x) * 0.20) * exp(-max(s.y, 0.0) * 0.032) * smoothstep(0.0, 14.0, s.y) * star.z * 0.6;
      color = vec4(col + grain, 1.0);
    }`
  );
  const lake = {
    canvas,
    gl,
    mirrorPaint,
    waterPaint,
    mirror: gl.createTexture(),
    frame: gl.createFramebuffer(),
    ratio: 1,
    small: [1, 1],
    width: 1,
    height: 1,
    shore: 0,
    rings: [],
    star: { x: 0, y: 0, light: 1 },
    calm: 1,
    haze: 0.42,
    flash: 0
  };
  canvas.addEventListener('webglcontextlost', () => {
    canvas.hidden = true;
  });
  return new Promise((resolve) => {
    const check = () => {
      if (
        compiler !== null &&
        programs.some((program) => gl.getProgramParameter(program, compiler.COMPLETION_STATUS_KHR) === false)
      ) {
        setTimeout(check, 30);
      } else if (programs.every((program) => gl.getProgramParameter(program, gl.LINK_STATUS))) {
        resolve(lake);
      } else {
        canvas.hidden = true;
        resolve(null);
      }
    };
    setTimeout(check, compiler === null ? 300 : 30);
  });
}

function lakeTexture(lake, source, soft = false) {
  const gl = lake.gl;
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, soft);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  return texture;
}

function pictureEcho(lake, image, width) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.min(900, Math.round(width * Math.min(window.devicePixelRatio, 1.5) * 0.85));
  canvas.height = Math.round((canvas.width * image.naturalHeight) / image.naturalWidth);
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return lakeTexture(lake, canvas);
}

function sizeLake(lake, shore) {
  const { canvas, gl } = lake;
  lake.ratio = Math.min(window.devicePixelRatio, 1.5);
  lake.shore = shore;
  lake.width = canvas.clientWidth;
  lake.height = canvas.clientHeight - shore;
  canvas.width = Math.round(canvas.clientWidth * lake.ratio);
  canvas.height = Math.round(canvas.clientHeight * lake.ratio);
  lake.small = [Math.round(lake.width * lake.ratio * 0.66), Math.round(lake.height * lake.ratio * 0.66)];
  gl.bindTexture(gl.TEXTURE_2D, lake.mirror);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, lake.small[0], lake.small[1], 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.bindFramebuffer(gl.FRAMEBUFFER, lake.frame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, lake.mirror, 0);
}

function stirLake(lake, x, y, force) {
  if (lake === null) {
    return;
  }
  lake.rings.push({ x, y: y - lake.shore, age: 0, force });
  if (lake.rings.length > 8) {
    lake.rings.shift();
  }
}

function drawLake(lake, echoes, time, step) {
  const { canvas, gl, mirrorPaint, waterPaint } = lake;
  for (const ring of lake.rings) {
    ring.age += step;
  }
  lake.rings = lake.rings.filter((ring) => ring.age < 2.6);

  gl.bindFramebuffer(gl.FRAMEBUFFER, lake.frame);
  gl.viewport(0, 0, lake.small[0], lake.small[1]);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  mirrorPaint.use();
  gl.activeTexture(gl.TEXTURE0);
  gl.uniform1i(mirrorPaint.at('art'), 0);
  gl.uniform2f(mirrorPaint.at('water'), lake.width, lake.height);
  for (const echo of echoes) {
    const far = echo.far ?? { x: echo.x + echo.width, base: echo.base, height: echo.height, w: 1 };
    if (echo.x > lake.width || far.x < 0) {
      continue;
    }
    gl.bindTexture(gl.TEXTURE_2D, echo.texture);
    gl.uniform4f(mirrorPaint.at('near'), echo.x, echo.base - lake.shore, echo.height, echo.w ?? 1);
    gl.uniform4f(mirrorPaint.at('far'), far.x, far.base - lake.shore, far.height, far.w);
    gl.uniform1f(mirrorPaint.at('light'), echo.light);
    gl.uniform1f(mirrorPaint.at('reach'), echo.reach);
    gl.uniform1i(mirrorPaint.at('words'), echo.words ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  gl.disable(gl.BLEND);

  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, lake.mirror);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.viewport(0, 0, canvas.width, canvas.height);
  waterPaint.use();
  gl.uniform1i(waterPaint.at('mirror'), 0);
  gl.uniform2f(waterPaint.at('water'), lake.width, lake.height);
  gl.uniform1f(waterPaint.at('ratio'), lake.ratio);
  gl.uniform1f(waterPaint.at('shore'), lake.shore);
  gl.uniform1f(waterPaint.at('time'), time);
  gl.uniform1f(waterPaint.at('calm'), lake.calm);
  gl.uniform1f(waterPaint.at('flash'), lake.flash);
  gl.uniform1f(waterPaint.at('haze'), lake.haze);
  const rings = new Float32Array(32);
  lake.rings.forEach((ring, i) => rings.set([ring.x, ring.y, ring.age, ring.force], i * 4));
  gl.uniform4fv(waterPaint.at('rings'), rings);
  gl.uniform3f(waterPaint.at('star'), lake.star.x, lake.star.y - lake.shore + 2, lake.star.light);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function echoCanvas(width, height) {
  const ratio = Math.min(window.devicePixelRatio, 1.5);
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * ratio);
  canvas.height = Math.ceil(height * ratio);
  const pen = canvas.getContext('2d');
  pen.scale(ratio, ratio);
  return { canvas, pen };
}

function titleEcho(lake, title, reach) {
  const box = title.getBoundingClientRect();
  if (box.width === 0) {
    return null;
  }
  const home = lake.canvas.getBoundingClientRect();
  const style = getComputedStyle(title);
  const size = parseFloat(style.fontSize);
  const { canvas, pen } = echoCanvas(box.width, box.height);
  const range = document.createRange();
  pen.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  pen.fillStyle = '#dfeaf7';
  for (const node of title.childNodes) {
    if (node.nodeType !== Node.TEXT_NODE) {
      continue;
    }
    for (const word of node.data.matchAll(/\S+/g)) {
      range.setStart(node, word.index);
      range.setEnd(node, word.index + word[0].length);
      const spot = range.getBoundingClientRect();
      pen.fillText(word[0], spot.left - box.left, spot.top - box.top + spot.height / 2 + size * 0.31);
    }
  }
  return {
    texture: lakeTexture(lake, canvas),
    x: box.left - home.left,
    base: box.bottom - home.top - size * 0.02,
    width: box.width,
    height: box.height,
    reach: Math.min(1, (size * reach) / box.height),
    words: true
  };
}
